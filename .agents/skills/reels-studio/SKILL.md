---
name: reels-studio
description: Workflows, commands, episode JSON schema, and asset/audio rules for Reels Studio (EN / Cantonese / Mandarin Remotion + Three.js + FFmpeg + Edge TTS).
---
# Reels Studio Project Guide

## What's Inside
- **Compositions (`1080×1920`, `30 fps`):**
  - `LebronStickHudReel` (`src/compositions/LebronStickHudReel.tsx`) — 14-beat `45s` English timeline reel with CC/CC0 Ken Burns photos, era wipes, stat cards, persistent safe-zone Year HUD (`YEAR 01 · 2003` → `YEAR 24 · 2026`), and ≤ 5-word subtitles.
  - `StickHudReel-EN` (`src/compositions/StickHudReel.tsx`) — CPU-friendly 2D stick-head + HUD template.
  - `VinylToyReel-YUE` / `VinylToyReel-ZH` (`src/compositions/VinylToyReel.tsx`) — 3D glossy vinyl-toy / capsule-character template (uses `--gl=swangle` on CPU VMs, `REMOTION_GL=angle` on GPU).
- **Audio & TTS scripts:**
  - `scripts/generate_tts.py` — Edge TTS with retry/backoff (`6` attempts, capped `1.5s–6.0s` delay, `0.4s` gap between beats). Defaults: `yue` -> `zh-HK-WanLungNeural`, `zh` -> `zh-CN-YunxiNeural`, `en` -> `en-US-AndrewMultilingualNeural`.
  - `scripts/build_lebron_tts.py` — Per-beat Edge TTS + `WordBoundary` timestamps + silence trimming + `45s` timeline packing.
  - `scripts/build_lebron_audio.py` — Pure-Python CC0 `124 BPM` sports-trap BGM + 14 SFX cues + `-18 dB` (VO) / `-10 dB` (pause/outro) ducking + two-pass FFmpeg `loudnorm` (`-14 LUFS`, `48 kHz` stereo).
  - `scripts/render_reel.mjs` / `scripts/batch_render.sh` — JSON-driven rendering pipeline.
- **Asset credits & docs:** `credits.txt`, `docs/ai_video_market_research.md`, `docs/reels_breakdown_and_test_plan.md`, `docs/reference-reels.json`.
- **Fonts:** `fonts-noto-cjk` (TC + SC) + `@remotion/google-fonts/Inter`.
- **Python venv:** `.venv/bin/python` (`edge-tts` and `Pillow` installed).

## Common Commands (run from repo root)
```bash
# Type-check & list compositions
npm run build
npx remotion compositions src/index.ts --gl=swangle

# Render sample JSON-driven reels
npm run render:yue
node scripts/render_reel.mjs episodes/yue-height-whatif.json out/yue-height-whatif.mp4 --with-tts
bash scripts/batch_render.sh --with-tts

# Render LeBron 45s timeline reel (silent render + mastered -14 LUFS audio mux)
.venv/bin/python -u scripts/build_lebron_tts.py
python3 -u scripts/build_lebron_audio.py
npx remotion render src/index.ts LebronStickHudReel out/lebron_video_silent.mp4 --codec=h264 --pixel-format=yuv420p --gl=swangle --muted
ffmpeg -y -i out/lebron_video_silent.mp4 -i public/audio/lebron_master_mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart -shortest out/lebron_v1_test.mp4

# Optional faster-whisper word alignment
./setup-vm.sh --with-whisper
```

## Production Rules for New Reels
- **Safe zones (`1080×1920`):** Keep all text/HUD/badges below `top: 140px`, above `bottom: 220px`, and left of `right: 120px` (safe column `x: 56..956`).
- **CC photo sourcing:** Use Wikimedia Commons API or Openverse API only (no Getty/AP/Reuters watermarks or NBA broadcast clips). Prefer `CC BY` / `CC0` / `Public domain` when avoiding ShareAlike obligations, and save attribution in `credits.txt`.
- **Audio mastering:** Duck BGM to `-18 dB` under VO and `-10 dB` on pauses/outro; normalize final output to `-14 LUFS` at `48 kHz` AAC.
- **Note on non-blocking warnings:** `package.json` uses `zod@^3.24.2` while Remotion `4.0.551` logs a warning expecting `4.6.7`, and npm notes `esbuild@0.28.1` postinstall is blocked by `allowScripts`; builds and renders succeed cleanly as-is.
