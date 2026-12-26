# Reverse-Engineered Reels Breakdown & Testing Blueprint (`Antigravity + VM`)

> [!IMPORTANT]
> **Key Discovery:** Your 7 examples are **mostly NOT Hongguo-style live-action AI video (Seedance/Kling/Veo)**. **5 of the 7 reels** appear to be **code-driven / programmatic 3D or 2D animation** (rigid geometry, zero morphing artifacts, dynamic HUD pills)—and Reel #2 literally names the exact free stack: **Google Antigravity + HyperFrames + FFmpeg + Whisper + Edge TTS**. That makes your `Antigravity + VM` setup **ideal** for testing at near-\$0 per video in API cost.

---

## 1. Teardown of Your 7 Instagram Reel Examples

*Note: Logged-out Instagram does not expose view counts, follower counts, or exact durations. Metrics below are only the visibly observed likes/comments, posting dates, and labels. Tool stacks are inferred from visual evidence except Reel #2, which states its stack directly in the caption.*

| # | Creator & ID | Lang | Observed Engagement & Age | Visual Style & Hook | AI Label? | Likely Stack | Monetization Play Observed |
| :-: | :--- | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `@gmz3vo` (`DhWKBSrhhO4`) | EN | **10.9K likes**, 32 comments *(~18h)* | Stylized 3D car chase (`2026 Ford Mustang`) + tuxedo cat bank robber; HUD card + bold yellow/white word captions | No | **Programmatic 3D** (`Blender bpy` or `Three.js` + asset packs) + TTS + FFmpeg | Pure viral comedy reach (needs TikTok >1m / YouTube / sponsors) |
| 2 | `@aadit.yaai` (`DhU8PNHi-Hw`) | EN | **5.2K likes**, **2,204 comments** *(~1d)* | Sleek dark-mode 2D/2.5D UI motion graphics; red-underlined minimal captions | No | **Explicitly stated:** `Antigravity + HyperFrames + FFmpeg + Whisper + Edge TTS` (\$0 stack) | **Comment-bait DM funnel** (`Comment "REELS"`) → leads / products / newsletter |
| 3 | `@goofdilemma` (`DhWPYB_TT12`) | EN | **73.5K likes**, 87 comments *(~17h)* | Low-poly blocky 3D classroom POV comedy (*"High During a Group Presentation"*); bloodshot-eye reaction zoom | No | **Programmatic low-poly 3D** (`Blender bpy` / `Three.js` / Roblox-like rig) + snappy cuts | Highest viral velocity on your list; pure entertainment (weak native IG payout) |
| 4 | `@if_macauvibe` (`DhXEzKphFeu`) | **YUE** | **2.0K likes**, 16 comments *(~10h)* | 3D **vinyl-toy / capsule-body** office characters; height-chart HUD pills (`165 cm` → `今日 182 cm`, `+12 cm`); `"如果每起飛一次就長高1cm？"` | No | **Programmatic 3D** (`Three.js` / `Blender`) + HTML/Canvas HUD pills + Cantonese TTS | Cross-posted **`IG/抖音`**; "What if..." curiosity series in underserved Macau/HK niche |
| 5 | `@stick_storiess` (`DgQZAVyB8rT`) | EN | **3.6K likes**, 12 comments *(~3w)* | **Hybrid:** Reusable 2D stick-head character over warm sunset AI/illustrated office scenes (`Jane Street quant`); top dark-blue status HUD | No | **AI/illustrated stills** + 2D PNG/SVG rig + **HyperFrames/Remotion** HUD + TTS + Whisper | Repeatable `"A day at [Company/Role]"` series in high-RPM **finance/tech** niche |
| 6 | `@dseecon.innercircle` (`DhSj8GKuyRS`) | **YUE + EN** | **3.3K likes**, **164 comments** *(~2d)* | Same 3D **vinyl-toy figurine** look, hyper-local HK references (Maryknoll, Waterloo Road, 九龍城小巴, `法定古蹟`) | No | **Programmatic 3D** (`Three.js` / `Blender`) + Cantonese/EN slang TTS + topic pills | **Best business model in your list:** funnels viewers to **Inner Circle DSE Econ AI study app** in bio |
| 7 | `@shogo.labs` (`DhXIjSDhQvy`) | EN | **3.1K likes**, 47 comments *(~9h)* | Cinematic Pixar/clay 3D room, warm lighting, glowing purple holograms, speaker pills (`FOUNDER` / `SHOGO` / `CLAUDE`) | **Yes (`AI content`)** | **Generative AI Video** (Nano Banana/Flux keyframes → Kling/Seedance/Veo I2V + lip-sync + ElevenLabs) *or* Blender + AI | Niche startup/AI satire (`Shogo Buddy` series); strong tech-sponsor & SaaS affiliate fit |

### What Stands Out Immediately
- **Why Reels #1, #3, #4, #6 look so clean:** Rigid 3D capsule/low-poly/vinyl-toy meshes **never suffer AI face morphing, extra fingers, or outfit drift**—every character looks 100% identical across shots, camera angles, and episodes.
- **Why the two Cantonese reels (#4 & #6) punch above their weight:** Hyper-local cultural references (Macau/HK height jokes, Waterloo Road, Maryknoll, minibus shortages) have **tiny creator competition** compared to English memes, yet spark high comment/share density—and `#6` converts views directly into a paid/AI product funnel!
- **One format, 3 monetization tiers in your own examples:**
  - *Lowest monetization:* Pure comedy (`#1`, `#3`) — massive likes (`73.5K`), weak IG native income.
  - *Medium monetization:* Tech/career series + DM funnels (`#2`, `#5`, `#7`) — high-value viewers, strong YouTube/TikTok RPMs & sponsors.
  - *Highest monetization:* Local Cantonese education/utility funnel (`#4`, `#6`) — turns even a few thousand likes into customers, students, or local brand deals.

---

## 2. Three Production Archetypes You Can Build With `Antigravity + VM`

| Archetype | Matching Examples | Marginal Cost / Reel | VM Spec Needed | Trilingual Scaling (`EN / ZH / YUE`) | Best For Testing First? |
| :--- | :--- | :--- | :--- | :--- | :-: |
| **A. 2D/2.5D Hybrid + Code HUD** | `#2` (`@aadit.yaai`), `#5` (`@stick_storiess`) | **~\$0.00 – \$0.20** *(stills optional)* | **CPU-only VM works fast** (Node 22 + HyperFrames + FFmpeg + Whisper) | **Trivial:** swap `script.json` + TTS + re-render | **YES — Fastest Day-1 Test** |
| **B. Programmatic 3D Vinyl-Toy / Low-Poly** | `#1`, `#3`, `#4`, `#6` | **~\$0.00** *(pure compute)* | **Three.js:** CPU works (SwiftShader, ~1–5 min/reel) or fast w/ GPU.<br>**Blender `bpy`:** strongly prefers GPU VM | **Trivial:** same 3D scene + camera code, swap voice/HUD/subtitles | **YES — Best Differentiator & Reusable Series** |
| **C. Cinematic Generative AI Video** | `#7` (`@shogo.labs`) | **~\$15 – \$100 / min** *(w/ 2–3x rerolls)* | Any VM (cloud APIs) or **24GB VRAM GPU** (local Wan 2.2 / LTX-2.5) | Harder: lip-sync must be re-run per language | **Later — Test only after hooks work in A/B** |

> [!TIP]
> **Note on tooling already available:** This workspace already has `remotion-best-practices` and `threejs-*` skills installed, and **HyperFrames** (open-source Apache 2.0 by HeyGen) can be added to any Node.js v22+ VM alongside `FFmpeg` and `Whisper`. Start with **one** engine (`HyperFrames` or `Three.js + Remotion`) rather than trying to mix Blender + ComfyUI + cloud video APIs on day one.

---

## 3. Critical Stack Piece for You: Trilingual TTS (`EN / Mandarin / Cantonese`)

Because Cantonese has **6 tones**, colloquial written slang (`錯哂`, `靜哂`, `唔變`), and heavy **Cantonese + English code-switching** (`shortage`, `Maryknoll`), your TTS choice makes or breaks the reel:

| TTS Tool | Cost | English | Mandarin | Cantonese (`yue` / `zh-HK`) | When to Use |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Edge TTS** (`zh-HK-HiuMaanNeural`, `zh-HK-WanLungNeural`, `zh-CN-*`, `en-US-*`) | **\$0 (Free)** | Good | Good | Decent for standard written Chinese; **weak/robotic on HK slang & fast code-switching** | **Day-1 pipeline testing** & timing validation |
| **CosyVoice** *(Alibaba open-source)* | **\$0 self-hosted** *(GPU VM)* | Very good | Excellent | **Excellent** native Cantonese tone rules + cross-lingual cloning | Best **free-per-video** upgrade if you rent a GPU VM |
| **Fish Audio** | Low API / free tier | Very good | Very good | Strong community HK & bilingual voices | Fast API upgrade during testing without hosting a model |
| **MiniMax Speech** | API per char | Very good | Excellent | Very natural casual flow + 10s voice cloning | Commercial-grade Cantonese/Mandarin skits |
| **ElevenLabs** | Paid tier | **Best** (acting/comedy) | Very good | Very expressive, occasional rare-slang misses | Flagship English comedy / character acting (like `#7`) |

**Practical testing trick:** Build your script schema so **audio drives the timeline**. Generate the TTS clip → extract **word-level timestamps** via `faster-whisper` (or forced alignment for Chinese/Cantonese chars—note Whisper sometimes transcribes Cantonese into standard Mandarin characters, so keep your **original script text** for display captions and use Whisper *only* for timing!). Then drive camera cuts, HUD pill pop-ins, and subtitles off those timestamps.

---

## 4. Recommended 2-Week Testing Plan (Budget: <\$20–\$30 Total)

Since your goal right now is **testing**, optimize for **learning velocity per dollar**, not perfection.

```mermaid
flowchart LR
    S["Week 1: Build 1 Reusable<br/>Pipeline Template (VM)"] --> T["Test 3 Formats x 2 Languages<br/>(6 Reels Total)"]
    T --> M["Measure Retention (3s Hook),<br/>Completion, Saves & Shares"]
    M --> W["Week 2: Double Down on<br/>1 Winning Format + Real TTS"]
```

1. **Pick 1 core VM template to build first (Archetype B "Vinyl-Toy / Capsule 3D" OR Archetype A "Stick-Story + HUD"):**
   - **Recommended pick:** **Three.js vinyl-toy / capsule character scene** (matches `#4`, `#6`, and `#1`/`#3` simplicity) **OR** **2D stick-head + illustrated stills + HyperFrames HUD** (matches `#5` — easiest CPU render!).
   - Build a **single JSON-driven script format** supporting: `hook_text`, `top_hud_pills`, `speaker_name`, `subtitle_display_text`, `tts_text` (lets you spell Cantonese phonetically/colloquially for TTS without messing up on-screen text!), and `scene_id` / `camera_preset`.
2. **Test 3 distinct content pillars (2 reels each = 6–9 test reels total, posted across IG Reels + YouTube Shorts + TikTok):**
   - **Pillar 1 (Cantonese hyper-local "What if..." / everyday satire):** Like `@if_macauvibe` / `@dseecon.innercircle` — cheap to make, high comment/share signal in HK/Macau/Guangdong diaspora.
   - **Pillar 2 (English "A day as..." / curiosity / career-finance explainer):** Like `@stick_storiess` — tests Tier-1 reach and high-RPM future YouTube long-form potential.
   - **Pillar 3 (Mandarin adaptation of the winning Pillar 1 or 2 script):** Cross-post test (`Douyin` / `Xiaohongshu` / `IG` / `YT Shorts`) to verify how well one codebase translates across languages.
3. **Keep separate accounts by language!**
   - **Do not** mix English, Mandarin, and Cantonese reels on the same Instagram account—it confuses the recommendation graph and tanks retention. Run **1 EN account + 1 Cantonese/Traditional-ZH account** (and optionally 1 Mandarin account later).
4. **Add sound effects + 0–2s visual motion immediately:**
   - Even in simple test renders, add subtle pop/whoosh SFX when HUD pills appear, fast cuts every 2–4 seconds, and bold readable captions—viewers scroll away from silent/static intros instantly.
5. **Kill / scale criteria after 10–15 test reels:**
   - Watch **3-second hold rate**, **avg watch duration / completion %**, and **shares + saves per 1,000 views** (not raw likes alone).
   - **If Cantonese + hyper-local wins:** upgrade TTS to Fish Audio / CosyVoice / MiniMax, pick a **real monetization angle early** (utility tool, education, local sponsors, or comment-DM funnel — *not* IG payouts).
   - **If English wins:** test stretching winners to **>1 min on TikTok** (Creator Rewards) and compiling **8+ min episodic compilations on YouTube Long-Form** (where real AdSense RPM lives).
   - **Only pay for Kling / Seedance / Veo (`#7` style)** once you already have proven scripts/hooks in code-driven reels and want to test cinematic upgrade ROI on your best concept.
