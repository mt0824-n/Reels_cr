#!/usr/bin/env python3
"""
Optional word-level timestamp extractor using faster-whisper.
Use this when upgrading from Edge TTS to ElevenLabs / MiniMax / CosyVoice / human audio.

Important for Cantonese: keep your ORIGINAL display script for captions!
Use Whisper timestamps only for timing, since Whisper sometimes transcribes Cantonese
into standard written Mandarin characters.

Usage:
  .venv/bin/python scripts/align_whisper.py public/audio/my_voice.mp3 --language yue --out out/timestamps.json
"""

import argparse
import json
import sys
from pathlib import Path

try:
    from faster_whisper import WhisperModel
except ImportError:
    print(
        "faster-whisper not installed. Re-run ./setup-vm.sh --with-whisper or pip install faster-whisper",
        file=sys.stderr,
    )
    sys.exit(1)


def main() -> None:
    parser = argparse.ArgumentParser(description="Extract word timestamps via faster-whisper.")
    parser.add_argument("audio_path", type=Path)
    parser.add_argument("--model", default="small", help="tiny, base, small, medium, large-v3")
    parser.add_argument("--language", default=None, help="en, zh, yue (omit for auto-detect)")
    parser.add_argument("--device", default="cpu", help="cpu or cuda")
    parser.add_argument("--compute-type", default="int8", help="int8 (CPU) or float16 (CUDA)")
    parser.add_argument("--out", type=Path, default=Path("out/timestamps.json"))
    args = parser.parse_args()

    model = WhisperModel(args.model, device=args.device, compute_type=args.compute_type)
    segments, info = model.transcribe(
        str(args.audio_path),
        language=args.language,
        word_timestamps=True,
    )

    output = {
        "language": info.language,
        "duration": round(info.duration, 3),
        "segments": [],
    }
    for seg in segments:
        output["segments"].append(
            {
                "start": round(seg.start, 3),
                "end": round(seg.end, 3),
                "text": seg.text.strip(),
                "words": [
                    {
                        "word": w.word.strip(),
                        "start": round(w.start, 3),
                        "end": round(w.end, 3),
                    }
                    for w in (seg.words or [])
                ],
            }
        )

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[Whisper] Saved {len(output['segments'])} segments to {args.out}")


if __name__ == "__main__":
    main()
