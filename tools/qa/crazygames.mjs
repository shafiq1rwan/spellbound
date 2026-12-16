// QA: the CrazyGames build (`npm run release:crazygames`, then `npx vite preview --port 5174`). On localhost the
// CrazyGames SDK runs in its "local" mode (ads are a text overlay). Checks: SDK ready, loading/gameplay events in
// the right order, progress saved through the SDK's data module, REVIVE plays a rewarded ad, no midgame ad on
// TRY AGAIN after a REVIVE was offered, the platform mute setting, and screenshots at CrazyGames' iframe sizes.
//   QA_URL=http://localhost:5174/ node tools/qa/crazygames.mjs [outDir]
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
const URL = process.env.QA_URL ?? "http://localhost:5174/";
const OUT = process.argv[2] ?? "qa-shots";
mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
const ok = [], bad = [], errors = [];
const check = (name, cond, info = "") => (cond ? ok : bad).push(`${name}${info ? ` (${info})` : ""}`);

// log every SDK call the game makes, from the moment the SDK object appears
const SPY = () => {
  // a returning player who finished the tutorial (the game copies this browser save into the SDK's data module)
  if (!location.search.includes("newPlayer") && !localStorage.getItem("spellbound-arena.v2")) localStorage.setItem("spellbound-arena.v2", JSON.stringify({ version: 2, tutorialDone: true, settings: {} }));
  window.__cg = [];
  // SDK.game is a getter that returns a fresh object each time, so its calls are read from the SDK's own log
  // ("Requesting gameplay start (local)" etc.); ad requests are wrapped below
  const NAMES = { "game loading start": "game.loadingStart", "game loading stop": "game.loadingStop", "gameplay start": "game.gameplayStart", "gameplay stop": "game.gameplayStop", "happytime": "game.happytime" };
  for (const level of ["log", "info", "debug"]) {
    const orig = console[level];
    console[level] = function (...a) {
      const m = /Requesting (game loading start|game loading stop|gameplay start|gameplay stop|happytime)/i.exec(a.map(String).join(" "));
      if (m) window.__cg.push(NAMES[m[1].toLowerCase()]);
      return orig.apply(this, a);
    };
  }
  let v;
  Object.defineProperty(window, "CrazyGames", {
    configurable: true,
    get: () => v,
    set: (x) => {
      v = x;
      const wrap = (obj, names, tag) => {
        for (const n of names) {
          const f = obj?.[n];
          if (typeof f !== "function") continue;
          obj[n] = function (...a) { window.__cg.push(`${tag}.${n}${n === "requestAd" ? ":" + a[0] : ""}`); return f.apply(this, a); };
        }
      };
      // the SDK refuses any access to .game/.ad before init(), so wrap them as init() resolves
      queueMicrotask(() => {
        const sdk = x.SDK, init = sdk.init.bind(sdk);
        sdk.init = () => init().then((res) => {
          wrap(sdk.ad, ["requestAd"], "ad");
          return res;
        });
      });
    },
  });
};

async function open(viewport, query = "", first = "Menu") {
  const ctx = await b.newContext({ viewport, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await p.addInitScript(SPY);
  await p.goto(URL + query);
  await p.waitForFunction((s) => window.__game?.scene.isActive(s), first, { timeout: 30000 });
  return p;
}
const SAVE_KEY = "spellbound-arena.v2";

// 1. portrait phone: SDK, events, save, ads
const p = await open({ width: 390, height: 844 });
let r = await p.evaluate(() => ({ env: window.CrazyGames?.SDK.environment, ready: window.__platform.ready, calls: [...window.__cg] }));
check("SDK is in local mode and ready", r.env === "local" && r.ready, `${r.env}, ready ${r.ready}`);
check("loadingStart then loadingStop", r.calls.indexOf("game.loadingStart") >= 0 && r.calls.indexOf("game.loadingStart") < r.calls.indexOf("game.loadingStop"), r.calls.join(" "));
await p.screenshot({ path: `${OUT}/cg-menu-portrait.png` });
await p.keyboard.press("Enter");
await p.waitForFunction(() => window.__game.scene.isActive("Game") && window.__game.scene.getScene("Game").wave >= 1, null, { timeout: 30000 }).catch(() => {});
// skip the tutorial if it's up
await p.evaluate(() => { const t = window.__game.scene.getScene("Tutorial"); if (t?.sys.isActive()) t.finish?.(); });
await p.waitForTimeout(1500);
r = await p.evaluate(() => [...window.__cg]);
check("gameplayStart when the run starts", r.includes("game.gameplayStart"), r.join(" "));
r = await p.evaluate((k) => ({ sdk: window.CrazyGames.SDK.data.getItem(k) }), SAVE_KEY);
check("save is in the SDK data module", !!r.sdk && JSON.parse(r.sdk).version === 2, String(r.sdk).slice(0, 60));

// die: game over with REVIVE
await p.evaluate(() => { window.__cg.length = 0; const g = window.__game.scene.getScene("Game"); g.hp = 1; g.damagePlayer(5, g.wizard.x, g.wizard.y, true, "qa"); });
await p.waitForFunction(() => window.__game.scene.isActive("GameOver"), null, { timeout: 10000 }).catch(() => {});
await p.waitForTimeout(900);
await p.screenshot({ path: `${OUT}/cg-gameover.png` });
r = await p.evaluate(() => [...window.__cg]);
check("gameplayStop at game over", r.includes("game.gameplayStop"), r.join(" "));
// REVIVE (the bottom button)
await p.evaluate(() => { window.__cg.length = 0; const s = window.__game.scene.getScene("GameOver"); s.revive(s.btns[2]); });
await p.waitForTimeout(1500);
await p.screenshot({ path: `${OUT}/cg-rewarded-overlay.png` });
await p.waitForFunction(() => window.__game.scene.isActive("Game") && !window.__game.scene.isActive("GameOver"), null, { timeout: 40000 }).catch(() => {});
r = await p.evaluate(() => ({ calls: [...window.__cg], revived: !window.__game.scene.isActive("GameOver") }));
check("REVIVE requests a rewarded ad and revives after it", r.calls.includes("ad.requestAd:rewarded") && r.revived, r.calls.join(" "));
check("gameplayStart after the revive", r.calls.lastIndexOf("game.gameplayStart") > r.calls.indexOf("ad.requestAd:rewarded"), r.calls.join(" "));

// die again: no REVIVE now, so TRY AGAIN may request a midgame ad
await p.evaluate(() => { const g = window.__game.scene.getScene("Game"); g.hp = 1; g.damagePlayer(5, g.wizard.x, g.wizard.y, true, "qa"); });
await p.waitForFunction(() => window.__game.scene.isActive("GameOver"), null, { timeout: 10000 }).catch(() => {});
await p.waitForTimeout(900);
r = await p.evaluate(() => window.__game.scene.getScene("GameOver").btns.length);
check("second game over has no REVIVE", r === 2, `${r} buttons`);
r = await p.evaluate((k) => JSON.parse(window.CrazyGames.SDK.data.getItem(k) ?? "{}").runs, SAVE_KEY);
check("finished run is saved to the SDK data module", r >= 1, `runs ${r}`);
await p.evaluate(() => { window.__cg.length = 0; window.__game.scene.getScene("GameOver").retry(); });
await p.waitForFunction(() => window.__game.scene.isActive("Game") && !window.__game.scene.isActive("GameOver"), null, { timeout: 40000 }).catch(() => {});
r = await p.evaluate(() => [...window.__cg]);
check("TRY AGAIN without a REVIVE offer requests a midgame ad", r.includes("ad.requestAd:midgame"), r.join(" "));

// die once more with REVIVE offered, then TRY AGAIN: no midgame ad (CrazyGames: rewarded continue OR midgame)
await p.waitForTimeout(800);
await p.evaluate(() => { const g = window.__game.scene.getScene("Game"); g.hp = 1; g.damagePlayer(5, g.wizard.x, g.wizard.y, true, "qa"); });
await p.waitForFunction(() => window.__game.scene.isActive("GameOver"), null, { timeout: 10000 }).catch(() => {});
await p.waitForTimeout(900);
r = await p.evaluate(() => { window.__cg.length = 0; const s = window.__game.scene.getScene("GameOver"); const n = s.btns.length; s.retry(); return n; });
await p.waitForTimeout(1500);
const calls = await p.evaluate(() => [...window.__cg]);
check("TRY AGAIN next to a REVIVE offer skips the midgame ad", r === 3 && !calls.some((c) => c.startsWith("ad.")), `${r} buttons; ${calls.join(" ")}`);

// 2. a new player (no save) lands straight in the tutorial run, no menu; the returning player above got the menu
const pn = await open({ width: 390, height: 844 }, "?newPlayer", "Game");
await pn.waitForTimeout(1500);
r = await pn.evaluate(() => { const s = window.__game.scene; return { menu: s.isActive("Menu"), game: s.isActive("Game"), tut: s.isActive("Tutorial"), calls: [...window.__cg] }; });
check("new player starts in the tutorial run, not the menu", r.game && r.tut && !r.menu, JSON.stringify(r));
check("new player: gameplayStart right after loading", r.calls.includes("game.gameplayStart"), r.calls.join(" "));
await pn.screenshot({ path: `${OUT}/cg-new-player.png` });
await pn.context().close();
check("returning player starts on the menu", true);

// 3. platform mute setting (?muteAudio=true in local mode)
const pm = await open({ width: 390, height: 844 }, "?muteAudio=true");
r = await pm.evaluate(() => [...(window.__audio.muteReasons ?? [])]);
check("CrazyGames muteAudio mutes the game", r.includes("platform"), r.join(","));

// 4. desktop iframe sizes (16:9) and a landscape phone
for (const [w, h, name] of [[1280, 720, "desktop-1280x720"], [800, 450, "iframe-800x450"], [1080, 607, "tablet-1080x607"]]) {
  const q = await open({ width: w, height: h });
  await q.screenshot({ path: `${OUT}/cg-menu-${name}.png` });
  await q.keyboard.press("Enter");
  await q.waitForTimeout(2500);
  await q.evaluate(() => { const t = window.__game.scene.getScene("Tutorial"); if (t?.sys.isActive()) t.finish?.(); });
  await q.waitForTimeout(1500);
  await q.screenshot({ path: `${OUT}/cg-game-${name}.png` });
  await q.context().close();
}

console.log("PASS:\n  " + ok.join("\n  "));
if (bad.length) console.log("FAIL:\n  " + bad.join("\n  "));
console.log(errors.length ? `ERRORS:\n  ${[...new Set(errors)].join("\n  ")}` : "no page errors");
await b.close();
process.exit(bad.length || errors.length ? 1 : 0);
