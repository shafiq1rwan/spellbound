// CrazyGamesAdapter — the only file that talks to the CrazyGames HTML5 SDK v3 (https://docs.crazygames.com/sdk/intro/).
// Same surface as PokiAdapter (src/core/Poki.ts), so the game calls `Platform.*` and never knows which portal
// it runs on. The SDK script tag is added to index.html by vite.config.ts in `--mode crazygames` builds.
// API used: SDK.init(), SDK.environment, game.loadingStart/Stop(), game.gameplayStart/Stop(), game.happytime(),
// game.settings.muteAudio + addSettingsChangeListener(), ad.requestAd("midgame" | "rewarded", callbacks),
// data.getItem/setItem (progress save). Outside CrazyGames and localhost the SDK reports "disabled" and every
// call is skipped, so the build still runs anywhere.
import { Audio } from "./Audio";
import { Save } from "./Save";

type AdError = { code?: string; message?: string };
type CGSettings = { muteAudio?: boolean; disableChat?: boolean };
type CGSDK = {
  init: () => Promise<void>;
  environment: "uninitialized" | "local" | "crazygames" | "disabled";
  game: {
    loadingStart: () => void;
    loadingStop: () => void;
    gameplayStart: () => void;
    gameplayStop: () => void;
    happytime: () => void;
    settings?: CGSettings;
    addSettingsChangeListener?: (fn: (s: CGSettings) => void) => void;
  };
  ad: {
    requestAd: (type: "midgame" | "rewarded", cb: { adStarted?: () => void; adFinished?: () => void; adError?: (e: AdError) => void }) => void;
  };
  data?: { getItem: (k: string) => string | null; setItem: (k: string, v: string) => void };
};
declare global {
  interface Window { CrazyGames?: { SDK: CGSDK } }
}

class CrazyGamesAdapter {
  ready = false;
  private playing = false;
  private inBreak = false;
  private loaded = false;
  /** an ad came back "adsDisabled" (Basic Launch has no ads): stop offering the rewarded REVIVE */
  private adsOff = false;
  private initPromise: Promise<void> | null = null;

  start() {
    this.initPromise ??= this.init();
    return this.initPromise;
  }

  private sdk(): CGSDK | null {
    return this.ready && window.CrazyGames ? window.CrazyGames.SDK : null;
  }

  /** never wait more than this for the SDK (on other domains init() takes 7 s, then the SDK is disabled) */
  private static MAX_WAIT_MS = 3000;

  private async init(): Promise<void> {
    const sdk = window.CrazyGames?.SDK;
    if (!sdk) { console.info("[crazygames] SDK unavailable, running standalone"); return; }
    try {
      const ok = await Promise.race([
        sdk.init().then(() => true, () => false),
        new Promise<boolean>((r) => setTimeout(() => r(false), CrazyGamesAdapter.MAX_WAIT_MS)),
      ]);
      if (!ok || (sdk.environment !== "crazygames" && sdk.environment !== "local")) {
        console.info("[crazygames] SDK not active here:", sdk.environment);
        return;
      }
      this.ready = true;
      if (!this.loaded) sdk.game.loadingStart();
      // the platform's mute toggle wins over the game's own volume settings
      this.applySettings(sdk.game.settings);
      sdk.game.addSettingsChangeListener?.((s) => this.applySettings(s));
      // progress lives in the SDK's data module (synced to the player's CrazyGames account)
      if (sdk.data) {
        Save.useStore(sdk.data);
        Audio.setVolumes(Save.settings.sfx, Save.settings.music);
      }
    } catch (e) {
      this.ready = false;
      console.info("[crazygames] SDK init failed, running standalone", e);
    }
  }

  private applySettings(s?: CGSettings) {
    Audio.mute("platform", !!s?.muteAudio);
  }

  /** no custom-event API on CrazyGames (its dashboard has playtime, conversion and retention) */
  measure(_category: string, _what: string, _action: string) {}

  loadingFinished() {
    this.loaded = true;
    try { this.sdk()?.game.loadingStop(); } catch { /* ignore */ }
  }
  gameplayStart() {
    if (this.playing || this.inBreak) return;
    this.playing = true;
    try { this.sdk()?.game.gameplayStart(); } catch { /* ignore */ }
  }
  gameplayStop() {
    if (!this.playing) return;
    this.playing = false;
    try { this.sdk()?.game.gameplayStop(); } catch { /* ignore */ }
  }
  /** a small celebration on the site (CrazyGames asks for it sparingly): beating the Guardian */
  happytime() {
    try { this.sdk()?.game.happytime(); } catch { /* ignore */ }
  }

  rewardedAvailable() {
    return (!!this.sdk() && !this.adsOff) || import.meta.env.DEV;
  }

  /** resolves true only when the video finished; adError (no fill, ad blocker, ads disabled) means no reward */
  async rewardedBreak(): Promise<boolean> {
    if (!this.sdk()) {
      if (!import.meta.env.DEV) return false;
      await new Promise((r) => setTimeout(r, 600)); // dev: simulate a watched ad
      return true;
    }
    return this.ad("rewarded");
  }

  /** natural break (before the next run). Always resolves; a cooldown or no fill just skips it */
  async commercialBreak(): Promise<void> {
    if (!this.sdk()) return;
    await this.ad("midgame");
  }

  private async ad(type: "midgame" | "rewarded"): Promise<boolean> {
    const sdk = this.sdk();
    if (!sdk || this.inBreak) return false;
    this.gameplayStop();
    this.inBreak = true;
    const ok = await new Promise<boolean>((resolve) => {
      try {
        sdk.ad.requestAd(type, {
          // mute only once the ad actually starts (CrazyGames ad rules)
          adStarted: () => Audio.mute("ad", true),
          adFinished: () => resolve(true),
          adError: (e) => {
            if (e?.code === "adsDisabled") this.adsOff = true;
            resolve(false);
          },
        });
      } catch { resolve(false); }
    });
    Audio.mute("ad", false);
    this.inBreak = false;
    return ok;
  }
}

export const CrazyGames = new CrazyGamesAdapter();
