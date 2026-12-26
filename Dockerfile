FROM ubuntu:24.04

ENV DEBIAN_FRONTEND=noninteractive
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates curl git ffmpeg fonts-noto-cjk \
    python3 python3-venv python3-pip \
    libnss3 libdbus-1-3 libatk1.0-0 libasound2t64 \
    libxrandr2 libxkbcommon-dev libxfixes3 libxcomposite1 \
    libxdamage1 libxext6 libxinerama1 libxrender1 libxtst6 \
    libgbm1 libpango-1.0-0 libcairo2 libcups2 libdrm2 \
    libxss1 libatk-bridge2.0-0 libnspr4 \
 && curl -fsSL https://deb.nodesource.com/setup_22.x | bash - \
 && apt-get install -y --no-install-recommends nodejs \
 && rm -rf /var/lib/apt/lists/*

COPY package.json tsconfig.json remotion.config.ts ./
RUN npm install && npx remotion browser ensure

RUN python3 -m venv /app/.venv && /app/.venv/bin/pip install --no-cache-dir edge-tts

COPY src ./src
COPY episodes ./episodes
COPY scripts ./scripts
COPY public ./public
COPY docs ./docs

ENV REMOTION_GL=swangle
CMD ["bash", "scripts/batch_render.sh", "--with-tts"]
