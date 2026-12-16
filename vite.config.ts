import { defineConfig, loadEnv } from "vite";

const CRAZYGAMES_SDK = "https://sdk.crazygames.com/crazygames-sdk-v3.js";

// Relative base so the build works from any folder (Poki and CrazyGames both take a zip of dist/).
// `--mode crazygames` (.env.crazygames) targets CrazyGames: its SDK must be a script tag in index.html, loaded
// before the game code, so it's added here; Poki's SDK is loaded by src/core/Poki.ts instead.
export default defineConfig(({ mode }) => ({
  plugins: [{
    name: "crazygames-sdk",
    transformIndexHtml: () =>
      loadEnv(mode, process.cwd()).VITE_PLATFORM === "crazygames"
        ? [{ tag: "script", attrs: { src: CRAZYGAMES_SDK }, injectTo: "head-prepend" as const }]
        : [],
  }],
  base: "./",
  build: {
    target: "es2020",
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1600,
    rollupOptions: { output: { manualChunks: { phaser: ["phaser"] } } },
  },
  server: { host: true, port: 5173 },
}));
