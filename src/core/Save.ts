// SaveManager: localStorage with graceful fallback (private mode / blocked storage). On CrazyGames the SDK's
// data module replaces localStorage once the SDK is ready (useStore), so progress follows the player's account.
export interface Store { getItem(k: string): string | null; setItem(k: string, v: string): void }
const local: Store = { getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) };
export interface Settings {
  sfx: number;
  music: number;
  quality: "high" | "low";
  reducedMotion: boolean;
  debugRunes: boolean;
}
export interface SaveData {
  version: 2;
  bestTimeMs: number;
  bestWave: number;
  bestKills: number;
  bestScore: number;
  runs: number;
  tutorialDone: boolean;
  settings: Settings;
}

const KEY = "spellbound-arena.v2";
const DEFAULTS: SaveData = {
  version: 2, bestTimeMs: 0, bestWave: 0, bestKills: 0, bestScore: 0, runs: 0, tutorialDone: false,
  // reducedMotion = Settings > SCREEN SHAKE: OFF. Off by default since v1.9.1; players can turn it on
  settings: { sfx: 0.8, music: 0.5, quality: "high", reducedMotion: true, debugRunes: false },
};

class SaveManager {
  data: SaveData = structuredClone(DEFAULTS);
  private store: Store = local;

  /** switch to another store and reload from it; the first time, it gets a copy of this browser's save */
  useStore(s: Store) {
    try {
      if (s.getItem(KEY) == null) {
        const prev = local.getItem(KEY);
        if (prev) s.setItem(KEY, prev);
      }
    } catch {
      return; // e.g. CrazyGames' data module switched off: stay on localStorage
    }
    this.store = s;
    this.load();
  }

  load() {
    try {
      const raw = this.store.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        this.data = { ...structuredClone(DEFAULTS), ...parsed, settings: { ...DEFAULTS.settings, ...(parsed.settings ?? {}) } };
      }
    } catch {
      this.data = structuredClone(DEFAULTS);
    }
    return this.data;
  }
  save() {
    try { this.store.setItem(KEY, JSON.stringify(this.data)); } catch { /* storage unavailable: keep in memory */ }
  }
  get settings() {
    return this.data.settings;
  }
  /** returns which records were beaten */
  submitRun(r: { timeMs: number; wave: number; kills: number; score: number }) {
    const d = this.data;
    const beat = { time: r.timeMs > d.bestTimeMs, wave: r.wave > d.bestWave, score: r.score > d.bestScore };
    d.bestTimeMs = Math.max(d.bestTimeMs, r.timeMs);
    d.bestWave = Math.max(d.bestWave, r.wave);
    d.bestKills = Math.max(d.bestKills, r.kills);
    d.bestScore = Math.max(d.bestScore, r.score);
    d.runs++;
    this.save();
    return beat;
  }
}

export const Save = new SaveManager();

export function fmtTime(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
