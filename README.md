# Reels Studio — Portable VM Bundle (`EN / Mandarin / Cantonese`)

Self-contained **video-as-code** starter kit built for your `Antigravity + VM` testing plan. Generates **1080×1920 vertical Reels** with **zero per-video AI API cost** using **Remotion + Three.js + FFmpeg + Edge TTS**.

## What's Inside

- `docs/ai_video_market_research.md` — Full market research report (Hongguo, PineDrama, YouTube/IG/TikTok RPMs, unit costs, legal risks, multi-perspective advice)
- `docs/reels_breakdown_and_test_plan.md` — Teardown of your 7 Instagram Reel examples + 2-week testing plan
- `docs/reference-reels.json` — Structured metadata for those 7 Reels
- `src/compositions/VinylToyReel.tsx` — **Archetype B:** Reusable 3D glossy vinyl-toy / capsule-character template (`@if_macauvibe` / `@dseecon.innercircle` style) driven 100% deterministically by `useCurrentFrame()`
- `src/compositions/StickHudReel.tsx` — **Archetype A:** Fast CPU-friendly 2D stick-head + illustrated backdrop + dark HUD template (`@stick_storiess` / `@aadit.yaai` style)
- `episodes/` — 3 ready-to-render sample JSON scripts (`yue-height-whatif.json`, `zh-coffee-tax.json`, `en-quant-day.json`)
- `scripts/generate_tts.py` — Free **Edge TTS** voiceover generator (auto-measures real durations via `ffprobe` and syncs beats!)
- `scripts/align_whisper.py` — Optional **faster-whisper** word-level timestamp extractor
- `scripts/render_reel.mjs` & `scripts/batch_render.sh` — One-command rendering pipeline
- `setup-vm.sh` — One-shot Ubuntu 22.04 / 24.04 installer
- `Dockerfile` — Optional container build

---

## Quick Start on a Remote Ubuntu VM

### 1. Upload & unzip
```bash
scp reels-studio-vm.zip user@YOUR_VM_IP:~/
ssh user@YOUR_VM_IP
unzip reels-studio-vm.zip -d reels-studio
cd reels-studio
```

### 2. Run one-shot setup
```bash
chmod +x setup-vm.sh scripts/*.sh scripts/*.py
./setup-vm.sh
# Or include faster-whisper:
# ./setup-vm.sh --with-whisper
```

### 3. Render your first Reels!
```bash
# Fast silent visual check (no TTS needed yet)
npm run render:yue
npm run render:en

# Full pipeline: free Edge TTS audio + synced beat durations + MP4 render
node scripts/render_reel.mjs episodes/yue-height-whatif.json out/yue-height-whatif.mp4 --with-tts
node scripts/render_reel.mjs episodes/zh-coffee-tax.json out/zh-coffee-tax.mp4 --with-tts
node scripts/render_reel.mjs episodes/en-quant-day.json out/en-quant-day.mp4 --with-tts

# Or batch render all 3 at once
bash scripts/batch_render.sh --with-tts
```

Outputs land in `out/*.mp4` (1080×1920, 30 fps, H.264).

### 4. Interactive Preview (Remotion Studio)
```bash
npx remotion studio --host 0.0.0.0 --port 3000
```
Forward port `3000` over SSH (`ssh -L 3000:localhost:3000 user@YOUR_VM_IP`) and open `http://localhost:3000`.

---

## GPU vs CPU Rendering Tips

- **CPU-only VM (default):** Uses `REMOTION_GL=swangle` (software WebGL / SwiftShader). `StickHudReel` renders very fast; `VinylToyReel` (3D) works out of the box but takes ~1–5 min per 15–30s reel depending on CPU cores.
- **GPU VM (`/dev/dri` or NVIDIA):** Set `REMOTION_GL=angle` for much faster 3D renders:
  ```bash
  REMOTION_GL=angle bash scripts/batch_render.sh --with-tts
  ```

---

## Editing Scripts & Scaling Trilingual Content

Each file in `episodes/*.json` controls everything:
- `displayText` — On-screen bold captions (keep HK colloquial slang / numbers crisp!)
- `ttsText` — What TTS actually reads (spell numbers/slang phonetically if needed, e.g. `1cm` → `一厘米`, `7:25 AM` → `Seven twenty-five A M`)
- `highlightWord` — Substring highlighted in `accentColor` (e.g. `#FFD60A`)
- `camera` — `establishing` | `closeup` | `ruler` | `side` | `dramatic`
- `pose` — `idle` | `wave` | `shock` | `talk` | `celebrate`
- `heightMeters` — Smoothly animates the 3D protagonist's height next to the wooden ruler
- `metricLabel` / `metricValue` — Top-right HUD stat pill

---

## Cantonese / Mandarin / English TTS Upgrade Path

Default `scripts/generate_tts.py` uses **Edge TTS ($0 free)**:
- Cantonese (`yue`): `zh-HK-WanLungNeural` (male) or `zh-HK-HiuMaanNeural` (female)
- Mandarin (`zh`): `zh-CN-YunxiNeural` (male) or `zh-CN-XiaoxiaoNeural` (female)
- English (`en`): `en-US-AndrewMultilingualNeural`

Edge TTS is great for **day-1 pipeline testing**, though Cantonese feels broadcast-style on heavy HK slang / English code-switching. Once a format shows strong retention/shares, swap the audio generator to:
1. **CosyVoice** (open-source, self-host on GPU VM — excellent native Cantonese tones & cross-lingual voice cloning)
2. **Fish Audio** (great HK/bilingual community voices + simple API)
3. **MiniMax Speech** (natural casual Cantonese + 10s voice cloning)
4. **ElevenLabs** (best emotional acting for English comedy & character voices)

Use `scripts/align_whisper.py` to get word-level timestamps when using external voices (always keep your original `displayText` for Cantonese subtitles).

---

## Quick Note on Remotion Versions & Licensing

- All `@remotion/*` packages are pinned lock-step at `4.0.551` (with React 19 + `@react-three/fiber` v9 + `three` ^0.175). If npm ever reports a version mismatch, run `npx remotion upgrade` or install matching versions via `npx remotion add`.
- Remotion is **free for individuals & teams up to 3 people** (larger companies require a license). If you ever need an Apache 2.0 alternative for 2D/HTML motion graphics, check out HeyGen's **HyperFrames** (`npx hyperframes`).
