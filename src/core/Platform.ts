// Which portal SDK this build talks to, chosen at build time: `vite build --mode crazygames` (VITE_PLATFORM in
// .env.crazygames) gets CrazyGames, every other build gets Poki. Both adapters have the same methods; the game
// only ever calls `Platform.*`.
import { Poki } from "./Poki";
import { CrazyGames } from "./CrazyGames";
import { IS_CRAZYGAMES } from "../config/game";

export const Platform = IS_CRAZYGAMES ? CrazyGames : Poki;
