#!/usr/bin/env node
/**
 * One-command renderer for Reels Studio.
 *
 * Usage:
 *   node scripts/render_reel.mjs episodes/yue-height-whatif.json out/yue-height-whatif.mp4
 *   node scripts/render_reel.mjs episodes/yue-height-whatif.json out/yue-height-whatif.mp4 --with-tts
 *   REMOTION_GL=angle node scripts/render_reel.mjs episodes/yue-height-whatif.json out/yue.mp4
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const positional = args.filter((a) => !a.startsWith("--"));

if (positional.length < 2) {
  console.error("Usage: node scripts/render_reel.mjs <episode.json> <output.mp4> [--with-tts]");
  process.exit(1);
}

let episodePath = path.resolve(positional[0]);
const outputPath = path.resolve(positional[1]);
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, "..");

if (!fs.existsSync(episodePath)) {
  console.error(`Episode file not found: ${episodePath}`);
  process.exit(1);
}

if (flags.has("--with-tts")) {
  const venvPython =
    process.platform === "win32"
      ? path.join(rootDir, ".venv", "Scripts", "python.exe")
      : path.join(rootDir, ".venv", "bin", "python");
  const pythonBin = fs.existsSync(venvPython) ? venvPython : "python3";
  const syncedPath = episodePath.replace(/\.json$/i, ".synced.json");

  console.log(`[Render] Generating TTS with ${pythonBin}...`);
  const tts = spawnSync(
    pythonBin,
    [path.join(rootDir, "scripts", "generate_tts.py"), episodePath, "--out-json", syncedPath],
    { stdio: "inherit" },
  );
  if (tts.status !== 0) {
    process.exit(tts.status ?? 1);
  }
  episodePath = syncedPath;
}

const episode = JSON.parse(fs.readFileSync(episodePath, "utf8"));
const compositionMap = {
  "vinyl-3d:yue": "VinylToyReel-YUE",
  "vinyl-3d:zh": "VinylToyReel-ZH",
  "vinyl-3d:en": "VinylToyReel-YUE",
  "stick-hud:en": "StickHudReel-EN",
  "stick-hud:yue": "StickHudReel-EN",
  "stick-hud:zh": "StickHudReel-EN",
};
const key = `${episode.archetype ?? "vinyl-3d"}:${episode.language ?? "en"}`;
const compId = compositionMap[key] ?? "VinylToyReel-YUE";
const gl = process.env.REMOTION_GL ?? "swangle";

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
console.log(`[Render] Composition=${compId} GL=${gl} Props=${episodePath}`);

const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";
const render = spawnSync(
  npxCmd,
  [
    "remotion",
    "render",
    "src/index.ts",
    compId,
    outputPath,
    `--props=${episodePath}`,
    `--gl=${gl}`,
  ],
  { cwd: rootDir, stdio: "inherit" },
);

process.exit(render.status ?? 1);
