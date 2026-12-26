#!/usr/bin/env python3
"""
Free Edge TTS generator for trilingual Reels (EN / Cantonese / Mandarin).

Reads an episode JSON, synthesizes each beat's `ttsText`, measures real audio
duration with ffprobe, concatenates beats into public/audio/<episodeId>.mp3,
and writes a synced episode JSON with updated `durationSec` and `audioFile`.

Usage:
  .venv/bin/python scripts/generate_tts.py episodes/yue-height-whatif.json
  .venv/bin/python scripts/generate_tts.py episodes/en-quant-day.json --voice en-US-AndrewMultilingualNeural
"""

import argparse
import asyncio
import json
import subprocess
import sys
import tempfile
from pathlib import Path

try:
    import edge_tts
except ImportError:
    print("Missing edge-tts. Run ./setup-vm.sh or pip install edge-tts", file=sys.stderr)
    sys.exit(1)

DEFAULT_VOICES = {
    "en": "en-US-AndrewMultilingualNeural",
    "yue": "zh-HK-WanLungNeural",
    "zh": "zh-CN-YunxiNeural",
}

DEFAULT_RATES = {
    "en": "+8%",
    "yue": "+10%",
    "zh": "+8%",
}


def probe_duration(path: Path) -> float:
    result = subprocess.run(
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
        capture_output=True,
        text=True,
        check=True,
    )
    return float(result.stdout.strip())


def make_silence(path: Path, seconds: float) -> None:
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=24000:cl=mono",
            "-t",
            f"{seconds:.3f}",
            "-c:a",
            "libmp3lame",
            "-q:a",
            "4",
            str(path),
        ],
        capture_output=True,
        check=True,
    )


async def synth_beat(
    text: str, voice: str, rate: str, out_path: Path, max_attempts: int = 6
) -> None:
    last_err: Exception | None = None
    for attempt in range(1, max_attempts + 1):
        try:
            communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate)
            await asyncio.wait_for(communicate.save(str(out_path)), timeout=25)
            return
        except (edge_tts.exceptions.EdgeTTSException, asyncio.TimeoutError, OSError) as err:
            last_err = err
            if attempt == max_attempts:
                break
            delay = min(1.5 * attempt, 6.0)
            print(
                f"    retry {attempt}/{max_attempts - 1} after {type(err).__name__} (waiting {delay:.1f}s)...",
                flush=True,
            )
            await asyncio.sleep(delay)
    assert last_err is not None
    raise last_err


async def main() -> None:
    parser = argparse.ArgumentParser(description="Generate Edge TTS audio synced to an episode JSON.")
    parser.add_argument("episode_json", type=Path, help="Path to episode JSON file")
    parser.add_argument("--voice", type=str, default=None, help="Override Edge TTS voice name")
    parser.add_argument("--rate", type=str, default=None, help="Speech rate, e.g. +10%")
    parser.add_argument("--pad", type=float, default=0.22, help="Pause seconds after each beat")
    parser.add_argument("--out-json", type=Path, default=None, help="Output synced episode JSON path")
    args = parser.parse_args()

    episode_path = args.episode_json.resolve()
    data = json.loads(episode_path.read_text(encoding="utf-8"))
    lang = data.get("language", "en")
    voice = args.voice or DEFAULT_VOICES.get(lang, DEFAULT_VOICES["en"])
    rate = args.rate or DEFAULT_RATES.get(lang, "+5%")
    episode_id = data["episodeId"]

    root_dir = Path(__file__).resolve().parent.parent
    audio_dir = root_dir / "public" / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)
    final_mp3 = audio_dir / f"{episode_id}.mp3"

    print(f"[TTS] Episode={episode_id} lang={lang} voice={voice} rate={rate}", flush=True)

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        concat_entries = []
        silence_file = tmp_dir / "silence.mp3"
        make_silence(silence_file, args.pad)

        for idx, beat in enumerate(data["beats"]):
            if idx > 0:
                await asyncio.sleep(0.4)
            beat_mp3 = tmp_dir / f"beat_{idx:02d}.mp3"
            text = beat.get("ttsText") or beat["displayText"]
            await synth_beat(text=text, voice=voice, rate=rate, out_path=beat_mp3)
            dur = probe_duration(beat_mp3)
            beat["durationSec"] = round(dur + args.pad, 2)
            concat_entries.append(beat_mp3)
            concat_entries.append(silence_file)
            print(f"  - beat {idx + 1} ({beat['id']}): {dur:.2f}s (+{args.pad:.2f}s pad)", flush=True)

        list_file = tmp_dir / "concat.txt"
        lines = [f"file '{p.as_posix()}'" for p in concat_entries]
        list_file.write_text("\n".join(lines) + "\n", encoding="utf-8")

        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                str(list_file),
                "-c:a",
                "libmp3lame",
                "-b:a",
                "128k",
                str(final_mp3),
            ],
            capture_output=True,
            check=True,
        )

    data["audioFile"] = f"audio/{episode_id}.mp3"
    out_json = args.out_json or episode_path.with_name(f"{episode_path.stem}.synced.json")
    out_json.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    total_sec = sum(b["durationSec"] for b in data["beats"])
    print(f"[TTS] Wrote audio: {final_mp3}")
    print(f"[TTS] Wrote synced JSON: {out_json} (total ~{total_sec:.2f}s)")


if __name__ == "__main__":
    asyncio.run(main())
