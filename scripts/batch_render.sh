#!/usr/bin/env bash
set -euo pipefail

# Batch render all 3 sample trilingual reels (EN / Cantonese / Mandarin)
# Usage:
#   bash scripts/batch_render.sh              # Silent fast visual test
#   bash scripts/batch_render.sh --with-tts   # Synthesize Edge TTS + render MP4s

EXTRA_FLAG="${1:-}"
mkdir -p out

node scripts/render_reel.mjs episodes/yue-height-whatif.json out/yue-height-whatif.mp4 ${EXTRA_FLAG}
node scripts/render_reel.mjs episodes/zh-coffee-tax.json out/zh-coffee-tax.mp4 ${EXTRA_FLAG}
node scripts/render_reel.mjs episodes/en-quant-day.json out/en-quant-day.mp4 ${EXTRA_FLAG}

echo "Done! Rendered MP4s:"
ls -lh out/*.mp4
