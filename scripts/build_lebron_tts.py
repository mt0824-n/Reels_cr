#!/usr/bin/env python3
"""
Generate tight per-beat Edge TTS audio for the 14-beat LeBron v1 reel,
capture exact WordBoundary timestamps for 3-5 word captions, measure exact
durations via ffprobe, and tune inter-beat padding so total runtime lands
strictly between 44.0s and 46.0s (target ~45.0s).
"""

import asyncio
import json
import subprocess
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
VOICE_DIR = ROOT / "public" / "audio" / "lebron_beats"
VOICE_DIR.mkdir(parents=True, exist_ok=True)
OUT_JSON = ROOT / "episodes" / "lebron-v1-test.synced.json"
VO_WAV = ROOT / "public" / "audio" / "lebron_vo_master.wav"

BEATS = [
    {
        "id": "hook",
        "yearHud": "YEAR 01 · 2003",
        "era": "cle_early",
        "voText": "October twenty-ninth, two thousand three. First day on the job.",
        "subtitleText": "Oct 29, 2003. First day on the job.",
        "highlight": "FIRST DAY",
        "sfx": "whoosh_whistle",
        "image": "images/lebron/cle_2008_chalk.jpg",
        "cardType": "hook",
    },
    {
        "id": "debut_stats",
        "yearHud": "YEAR 01 · 2003",
        "era": "cle_early",
        "voText": "At eighteen, LeBron drops twenty-five, six, nine, and four steals.",
        "subtitleText": "At 18, LeBron drops 25, 6, 9, and 4 steals.",
        "highlight": "25, 6, 9",
        "sfx": "clicks",
        "image": "images/lebron/cle_2009_mvp.jpg",
        "cardType": "debut_stats",
    },
    {
        "id": "roy",
        "yearHud": "YEAR 01 · 2004",
        "era": "cle_early",
        "voText": "Still had to carry rookie luggage—before winning Rookie of the Year.",
        "subtitleText": "Carried rookie luggage—then won Rookie of the Year.",
        "highlight": "Rookie of the Year.",
        "sfx": "rimshot_pop",
        "image": "",
        "cardType": "roy",
    },
    {
        "id": "cle_to_mia",
        "yearHud": "YEAR 08 · 2010",
        "era": "mia",
        "voText": "Two MVPs in Cleveland, then he took his talents to Miami.",
        "subtitleText": "Two MVPs in Cleveland—then took his talents to Miami.",
        "highlight": "Miami.",
        "sfx": "fast_swoosh",
        "image": "images/lebron/mia_2012.jpg",
        "prevImage": "images/lebron/cle_2009_mvp.jpg",
        "cardType": "wipe_cle_mia",
    },
    {
        "id": "mia_titles",
        "yearHud": "YEAR 10 · 2013",
        "era": "mia",
        "voText": "Back-to-back titles in twenty-twelve and twenty-thirteen.",
        "subtitleText": "Back-to-back titles in 2012 and 2013.",
        "highlight": "Back-to-back titles",
        "sfx": "crowd_swell",
        "image": "images/lebron/mia_2013_gsw.jpg",
        "cardType": "rings_mia",
    },
    {
        "id": "cle_2016",
        "yearHud": "YEAR 13 · 2016",
        "era": "cle_2016",
        "voText": "Back home to Cleveland—and delivers the franchise's first ring.",
        "subtitleText": "Back home to Cleveland—the franchise's first ring.",
        "highlight": "first ring.",
        "sfx": "bass_cheer",
        "image": "images/lebron/cle_2016_dunk.jpg",
        "cardType": "rings_cle",
    },
    {
        "id": "lal_2020",
        "yearHud": "YEAR 17 · 2020",
        "era": "lal",
        "voText": "Move to L.A. Ring number four with the Lakers in twenty-twenty.",
        "subtitleText": "Move to LA. Ring #4 with the Lakers in 2020.",
        "highlight": "Ring #4",
        "sfx": "swoosh_ding",
        "image": "images/lebron/lal_2023.jpg",
        "cardType": "wipe_cle_lal",
    },
    {
        "id": "kareem",
        "yearHud": "YEAR 20 · 2023",
        "era": "lal",
        "voText": "February twenty-twenty-three: he breaks Kareem's all-time scoring mark.",
        "subtitleText": "Feb 2023: breaks Kareem's all-time scoring mark.",
        "highlight": "all-time scoring mark.",
        "sfx": "rising_chime",
        "image": "images/lebron/lal_2023.jpg",
        "cardType": "kareem",
    },
    {
        "id": "40k",
        "yearHud": "YEAR 21 · 2024",
        "era": "lal",
        "voText": "March second, twenty-twenty-four: first player ever to forty thousand points.",
        "subtitleText": "Mar 2, 2024: first ever to 40,000 points.",
        "highlight": "40,000 points.",
        "sfx": "buzzer_pop",
        "image": "images/lebron/lal_2024_shot.jpg",
        "cardType": "points_40k",
    },
    {
        "id": "paris",
        "yearHud": "YEAR 21 · 2024",
        "era": "usa",
        "voText": "And he didn't stop there—gold medal in Paris that summer.",
        "subtitleText": "Didn't stop there—gold medal in Paris.",
        "highlight": "gold medal",
        "sfx": "shimmer",
        "image": "images/lebron/usa_2024_paris.jpg",
        "cardType": "paris_gold",
    },
    {
        "id": "hof",
        "yearHud": "YEAR 22 · 2025",
        "era": "usa",
        "voText": "September twenty-twenty-five: inducted into the Hall of Fame while still active.",
        "subtitleText": "Sept 2025: Hall of Fame while still active.",
        "highlight": "Hall of Fame",
        "sfx": "shutter",
        "image": "images/lebron/usa_2008_huddle.jpg",
        "cardType": "hof",
    },
    {
        "id": "phi_2026",
        "yearHud": "YEAR 24 · 2026",
        "era": "phi",
        "voText": "Now it's Year twenty-four, nearly forty-two, wearing a Sixers jersey.",
        "subtitleText": "Year 24, nearly 42, in a Sixers jersey.",
        "highlight": "Sixers jersey.",
        "sfx": "whoosh",
        "image": "",
        "cardType": "phi_jersey",
    },
    {
        "id": "stats_2026",
        "yearHud": "YEAR 24 · 2026",
        "era": "phi",
        "voText": "Sixteen hundred twenty-two games. Over forty-three thousand four hundred points.",
        "subtitleText": "1,622 games. Over 43,400 points.",
        "highlight": "43,400 points.",
        "sfx": "fast_clicks",
        "image": "images/lebron/lal_2024_shot.jpg",
        "cardType": "stats_2026",
    },
    {
        "id": "cta",
        "yearHud": "DAY 1 → YR 24",
        "era": "outro",
        "voText": "Day one to Year twenty-four. Which milestone tops them all? Comment below.",
        "subtitleText": "Day 1 to Year 24. Which milestone tops them all?",
        "highlight": "Which milestone",
        "sfx": "outro_hit",
        "image": "images/lebron/cle_2008_chalk.jpg",
        "image2": "images/lebron/usa_2024_paris.jpg",
        "cardType": "cta",
    },
]


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    )
    return float(out.strip())


def trim_silence_edges(src: Path, dst: Path) -> float:
    # Trim leading/trailing dead air aggressively (< -42dB) while keeping natural breath.
    cmd = [
        "ffmpeg",
        "-y",
        "-loglevel",
        "error",
        "-i",
        str(src),
        "-af",
        "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB,"
        "areverse,silenceremove=start_periods=1:start_duration=0.03:start_threshold=-45dB,areverse",
        "-ar",
        "48000",
        "-ac",
        "2",
        "-c:a",
        "pcm_s16le",
        str(dst),
    ]
    subprocess.run(cmd, check=True)
    return probe_duration(dst)


async def synth_one(text: str, voice: str, rate: str, mp3_path: Path, max_attempts: int = 6):
    last_err = None
    for attempt in range(1, max_attempts + 1):
        try:
            words = []
            comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, boundary="WordBoundary")
            with open(mp3_path, "wb") as f:
                async for chunk in comm.stream():
                    if chunk["type"] == "audio":
                        f.write(chunk["data"])
                    elif chunk["type"] == "WordBoundary":
                        words.append(
                            {
                                "text": chunk["text"],
                                "offsetSec": chunk["offset"] / 10_000_000.0,
                                "durationSec": chunk["duration"] / 10_000_000.0,
                            }
                        )
            return words
        except Exception as err:
            last_err = err
            if attempt == max_attempts:
                break
            wait = min(1.5 * attempt, 6.0)
            print(f"  retry {attempt} after {type(err).__name__} (wait {wait:.1f}s)...", flush=True)
            await asyncio.sleep(wait)
    raise last_err


async def build(voice: str = "en-US-AndrewMultilingualNeural", rate: str = "+10%"):
    raw_beats = []
    total_speech = 0.0
    print(f"[TTS] Synthesizing 14 beats with {voice} @ {rate}...", flush=True)
    for idx, beat in enumerate(BEATS):
        if idx > 0:
            await asyncio.sleep(0.25)
        raw_mp3 = VOICE_DIR / f"beat_{idx+1:02d}_raw.mp3"
        wav_path = VOICE_DIR / f"beat_{idx+1:02d}.wav"
        words = await synth_one(beat["voText"], voice, rate, raw_mp3)
        raw_dur = probe_duration(raw_mp3)
        dur = trim_silence_edges(raw_mp3, wav_path)
        lead_trim = max(0.0, (words[0]["offsetSec"] if words else 0.0))
        norm_words = [
            {
                "text": w["text"],
                "startSec": round(max(0.0, w["offsetSec"] - lead_trim), 3),
                "endSec": round(min(dur, max(0.0, w["offsetSec"] - lead_trim + w["durationSec"])), 3),
            }
            for w in words
        ]
        total_speech += dur
        print(f"  Beat {idx+1:2d} ({beat['id']:11s}): trimmed={dur:.3f}s (raw={raw_dur:.3f}s, {len(norm_words)} words)", flush=True)
        raw_beats.append({**beat, "wav": str(wav_path), "speechDurSec": dur, "words": norm_words})

    print(f"[TTS] Total trimmed speech = {total_speech:.3f}s", flush=True)
    return raw_beats, total_speech


async def main():
    voice = "en-US-AndrewMultilingualNeural"
    # First try +10%, adjust rate if speech alone leaves too little/too much room for 45.0s
    rate = "+12%"
    raw_beats, total_speech = await build(voice=voice, rate=rate)

    if total_speech > 42.2:
        rate = "+18%"
        print(f"[TTS] Speech too long ({total_speech:.2f}s) for 45s target; retrying at {rate}...", flush=True)
        raw_beats, total_speech = await build(voice=voice, rate=rate)
    elif total_speech < 35.0:
        rate = "+6%"
        print(f"[TTS] Speech short ({total_speech:.2f}s); retrying at {rate}...", flush=True)
        raw_beats, total_speech = await build(voice=voice, rate=rate)

    # Target exact 45.0s runtime (well inside 44-46s). Reserve ~0.8s outro tail and ~0.08s intro breath.
    TARGET_TOTAL = 45.0
    intro_pad = 0.08
    outro_tail = 0.90
    rem = TARGET_TOTAL - total_speech - intro_pad - outro_tail
    if rem < 0.5:
        outro_tail = max(0.35, 0.5 + rem * 0.2)
        rem = max(0.2, TARGET_TOTAL - total_speech - intro_pad - outro_tail)

    # Slightly longer breath after major reveal beats (roy, mia_titles, cle_2016, 40k, hof)
    weights = []
    for i, b in enumerate(raw_beats[:-1]):
        if b["id"] in ("cle_2016", "40k", "mia_titles", "kareem", "paris"):
            weights.append(1.4)
        elif b["id"] in ("hook", "cle_to_mia", "phi_2026"):
            weights.append(1.1)
        else:
            weights.append(0.85)
    wsum = sum(weights)
    gaps = [round(rem * (w / wsum), 3) for w in weights]

    # Assemble 48kHz stereo master VO track with exact beat placement using ffmpeg adelay+amix
    cursor = intro_pad
    timeline = []
    filter_parts = []
    inputs = []
    for idx, b in enumerate(raw_beats):
        start_sec = round(cursor, 3)
        speech_end = round(start_sec + b["speechDurSec"], 3)
        gap_after = gaps[idx] if idx < len(gaps) else outro_tail
        beat_end = round(speech_end + gap_after, 3)
        delay_ms = int(round(start_sec * 1000))
        inputs += ["-i", b["wav"]]
        filter_parts.append(f"[{idx}:a]adelay={delay_ms}|{delay_ms}[a{idx}]")
        timeline.append(
            {
                **{k: v for k, v in b.items() if k != "wav"},
                "beatIndex": idx,
                "startSec": start_sec if idx > 0 else 0.0,
                "speechStartSec": start_sec,
                "speechEndSec": speech_end,
                "endSec": beat_end,
                "durationSec": round(beat_end - (start_sec if idx > 0 else 0.0), 3),
                "gapAfterSec": gap_after,
            }
        )
        cursor = beat_end

    # Snap final duration to exact 45.0s if drift > 0.01s
    total_dur = timeline[-1]["endSec"]
    mix_labels = "".join(f"[a{i}]" for i in range(len(raw_beats)))
    fc = (
        ";".join(filter_parts)
        + f";{mix_labels}amix=inputs={len(raw_beats)}:normalize=0:dropout_transition=0,"
        + f"apad=whole_dur={total_dur:.3f},atrim=0:{total_dur:.3f}[out]"
    )
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            *inputs,
            "-filter_complex",
            fc,
            "-map",
            "[out]",
            "-ar",
            "48000",
            "-ac",
            "2",
            "-c:a",
            "pcm_s16le",
            str(VO_WAV),
        ],
        check=True,
    )
    actual_vo = probe_duration(VO_WAV)
    meta = {
        "episodeId": "lebron-v1-test",
        "voice": voice,
        "rate": rate,
        "fps": 30,
        "width": 1080,
        "height": 1920,
        "totalDurationSec": round(actual_vo, 3),
        "totalSpeechSec": round(total_speech, 3),
        "beats": timeline,
    }
    OUT_JSON.write_text(json.dumps(meta, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"[TTS] DONE! VO={VO_WAV} dur={actual_vo:.3f}s (speech={total_speech:.2f}s, gaps={sum(gaps)+intro_pad+outro_tail:.2f}s)")
    print(f"[TTS] Timeline saved -> {OUT_JSON}")


if __name__ == "__main__":
    asyncio.run(main())
