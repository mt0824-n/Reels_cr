#!/usr/bin/env bash
set -euo pipefail

# One-shot, idempotent VM setup for Ubuntu 22.04 / 24.04 (Debian-based Linux)
# Installs: Node 20+, FFmpeg, Noto CJK fonts (TC + SC), Chromium shared libs,
#           npm dependencies, Remotion headless browser, and Python venv (edge-tts, pillow).
# Pass --with-whisper to also install faster-whisper for word-level alignment.

WITH_WHISPER=0
if [[ "${1:-}" == "--with-whisper" ]]; then
  WITH_WHISPER=1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "${SCRIPT_DIR}"

resolve_pkg() {
  local base="$1"
  if apt-cache show "${base}t64" >/dev/null 2>&1; then
    echo "${base}t64"
  else
    echo "${base}"
  fi
}

echo "==> [1/6] Checking system packages (FFmpeg, CJK fonts, Chromium libs)..."
ALSA_PKG="$(resolve_pkg libasound2)"
ATK_PKG="$(resolve_pkg libatk1.0-0)"
CUPS_PKG="$(resolve_pkg libcups2)"
ATK_BRIDGE_PKG="$(resolve_pkg libatk-bridge2.0-0)"

REQUIRED_PKGS=(
  ca-certificates
  curl
  git
  unzip
  ffmpeg
  fonts-noto-cjk
  python3
  python3-venv
  python3-pip
  libnss3
  libdbus-1-3
  "${ATK_PKG}"
  "${ALSA_PKG}"
  libxrandr2
  libxkbcommon-dev
  libxfixes3
  libxcomposite1
  libxdamage1
  libxext6
  libxinerama1
  libxrender1
  libxtst6
  libgbm1
  libpango-1.0-0
  libcairo2
  "${CUPS_PKG}"
  libdrm2
  libxss1
  "${ATK_BRIDGE_PKG}"
  libnspr4
)

MISSING_PKGS=()
for pkg in "${REQUIRED_PKGS[@]}"; do
  if ! dpkg-query -W -f='${Status}' "${pkg}" 2>/dev/null | grep -q 'install ok installed'; then
    MISSING_PKGS+=("${pkg}")
  fi
done

if [[ ${#MISSING_PKGS[@]} -gt 0 ]]; then
  echo "Installing missing packages: ${MISSING_PKGS[*]}"
  sudo env DEBIAN_FRONTEND=noninteractive apt-get update
  sudo env DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends "${MISSING_PKGS[@]}"
else
  echo "All required apt packages already installed."
fi

echo "==> [2/6] Checking Node.js (requires v20+)..."
if ! command -v node >/dev/null 2>&1 || [[ "$(node -v | sed 's/v//' | cut -d. -f1)" -lt 20 ]]; then
  echo "Installing Node.js 22 LTS via NodeSource..."
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo env DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends nodejs
fi
node -v
npm -v

echo "==> [3/6] Installing Node dependencies..."
if [[ ! -x node_modules/.bin/remotion ]]; then
  npm install --no-audit --no-fund
else
  echo "node_modules already installed."
fi

echo "==> [4/6] Ensuring Remotion Chrome Headless Shell..."
npx --no-install remotion browser ensure

echo "==> [5/6] Setting up Python venv (edge-tts, pillow)..."
if [[ ! -x .venv/bin/python ]]; then
  python3 -m venv .venv
fi
if ! .venv/bin/python -c "import edge_tts, PIL" >/dev/null 2>&1; then
  .venv/bin/pip install --upgrade pip --no-input
  .venv/bin/pip install edge-tts pillow --no-input
else
  echo "edge-tts and pillow already installed in .venv."
fi
if [[ "${WITH_WHISPER}" -eq 1 ]]; then
  if ! .venv/bin/python -c "import faster_whisper" >/dev/null 2>&1; then
    echo "Installing faster-whisper..."
    .venv/bin/pip install faster-whisper --no-input
  fi
fi

echo "==> [6/6] Verifying TypeScript compilation..."
npm run build

echo ""
echo "================================================================="
echo "Setup complete! Quick commands:"
echo "  Visual test (no audio):   npm run render:yue"
echo "  With free Edge TTS audio: node scripts/render_reel.mjs episodes/yue-height-whatif.json out/yue.mp4 --with-tts"
echo "  All 3 sample reels:       bash scripts/batch_render.sh --with-tts"
echo "  LeBron 45s timeline reel: npx remotion render src/index.ts LebronStickHudReel out/lebron.mp4 --gl=swangle"
echo "  GPU VM boost:             REMOTION_GL=angle bash scripts/batch_render.sh --with-tts"
echo "  Interactive preview:      npx remotion studio --host 0.0.0.0 --port 3000"
echo "================================================================="
