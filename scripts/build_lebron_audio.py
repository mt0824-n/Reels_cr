#!/usr/bin/env python3
"""
Synthesize a 100% original CC0 124-BPM cinematic sports-trap BGM + storyboard SFX,
mix with the exact 45.0s LeBron voiceover track using smooth -18 dB / -10 dB BGM
ducking keyed to each beat's speech window, and master to -14 LUFS (48 kHz stereo).
"""

import array
import json
import math
import random
import re
import subprocess
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TIMELINE_PATH = ROOT / "episodes" / "lebron-v1-test.synced.json"
VO_WAV = ROOT / "public" / "audio" / "lebron_vo_master.wav"
RAW_MIX_WAV = ROOT / "public" / "audio" / "lebron_mix_raw.wav"
MASTER_WAV = ROOT / "public" / "audio" / "lebron_master_mix.wav"
BGM_ONLY_WAV = ROOT / "public" / "audio" / "lebron_bgm_ducked.wav"

SR = 48000
TWO_PI = 2.0 * math.pi


def clamp(x: float, lo: float = -1.0, hi: float = 1.0) -> float:
    return lo if x < lo else (hi if x > hi else x)


def write_stereo_wav(path: Path, left: list[float], right: list[float]) -> None:
    n = len(left)
    pcm = array.array("h", [0] * (n * 2))
    for i in range(n):
        pcm[2 * i] = int(clamp(left[i]) * 32767.0)
        pcm[2 * i + 1] = int(clamp(right[i]) * 32767.0)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def read_stereo_wav(path: Path) -> tuple[list[float], list[float]]:
    with wave.open(str(path), "rb") as wf:
        assert wf.getframerate() == SR and wf.getnchannels() == 2 and wf.getsampwidth() == 2
        raw = wf.readframes(wf.getnframes())
    pcm = array.array("h")
    pcm.frombytes(raw)
    inv = 1.0 / 32768.0
    left = [pcm[i] * inv for i in range(0, len(pcm), 2)]
    right = [pcm[i + 1] * inv for i in range(0, len(pcm), 2)]
    return left, right


def add_mono(buf_l: list[float], buf_r: list[float], start_s: float, samples: list[float], gain_l: float = 1.0, gain_r: float | None = None) -> None:
    if gain_r is None:
        gain_r = gain_l
    i0 = int(start_s * SR)
    n = len(buf_l)
    for k, v in enumerate(samples):
        idx = i0 + k
        if 0 <= idx < n:
            buf_l[idx] += v * gain_l
            buf_r[idx] += v * gain_r


def synth_kick(dur: float = 0.28) -> list[float]:
    n = int(dur * SR)
    out = [0.0] * n
    ph = 0.0
    for i in range(n):
        t = i / SR
        freq = 44.0 + 128.0 * math.exp(-t * 28.0)
        ph += TWO_PI * freq / SR
        env = math.exp(-t * 9.5)
        click = math.exp(-t * 160.0) * 0.45 * math.sin(TWO_PI * 1900.0 * t)
        out[i] = math.tanh((math.sin(ph) * env + click) * 1.45) * 0.85
    return out


def synth_snare(rng: random.Random, dur: float = 0.19) -> list[float]:
    n = int(dur * SR)
    out = [0.0] * n
    lp = 0.0
    for i in range(n):
        t = i / SR
        nz = rng.uniform(-1.0, 1.0)
        lp = lp * 0.45 + nz * 0.55  # snappy bright noise
        hp = nz - lp * 0.2
        env_n = math.exp(-t * 20.0)
        body = math.sin(TWO_PI * (195.0 * math.exp(-t * 9.0) + 120.0) * t) * math.exp(-t * 32.0) * 0.45
        out[i] = clamp((hp * env_n * 0.65 + body) * 0.9)
    return out


def synth_hat(rng: random.Random, dur: float = 0.06, open_hat: bool = False) -> list[float]:
    n = int(dur * SR)
    out = [0.0] * n
    prev = 0.0
    decay = 14.0 if open_hat else 68.0
    for i in range(n):
        t = i / SR
        nz = rng.uniform(-1.0, 1.0)
        hp = nz - prev  # crisp 1st-diff high-pass
        prev = nz * 0.88
        out[i] = hp * math.exp(-t * decay) * (0.28 if open_hat else 0.22)
    return out


def synth_808(freq: float, dur: float = 0.85) -> list[float]:
    n = int(dur * SR)
    out = [0.0] * n
    ph = 0.0
    for i in range(n):
        t = i / SR
        atk = min(1.0, t / 0.008)
        env = atk * math.exp(-t * 2.4)
        ph += TWO_PI * freq / SR
        val = math.sin(ph) + 0.18 * math.sin(2.0 * ph)
        out[i] = math.tanh(val * 1.4) * env * 0.52
    return out


def synth_brass_stab(freqs: list[float], dur: float = 0.65) -> tuple[list[float], list[float]]:
    n = int(dur * SR)
    out_l = [0.0] * n
    out_r = [0.0] * n
    lp_l = 0.0
    lp_r = 0.0
    for i in range(n):
        t = i / SR
        atk = min(1.0, t / 0.025)
        rel = math.exp(-t * 3.1)
        env = atk * rel
        vl = 0.0
        vr = 0.0
        for f in freqs:
            fl = f * 0.996
            fr = f * 1.004
            # Soft sawtooth approx (first 3 harmonics)
            vl += math.sin(TWO_PI * fl * t) + 0.45 * math.sin(TWO_PI * 2 * fl * t) + 0.2 * math.sin(TWO_PI * 3 * fl * t)
            vr += math.sin(TWO_PI * fr * t) + 0.45 * math.sin(TWO_PI * 2 * fr * t) + 0.2 * math.sin(TWO_PI * 3 * fr * t)
        vl /= len(freqs) * 1.65
        vr /= len(freqs) * 1.65
        cutoff = 0.18 + 0.35 * math.exp(-t * 5.0)
        lp_l += cutoff * (vl - lp_l)
        lp_r += cutoff * (vr - lp_r)
        out_l[i] = lp_l * env * 0.46
        out_r[i] = lp_r * env * 0.46
    return out_l, out_r


def synth_whoosh(rng: random.Random, dur: float = 0.36, bright: bool = True) -> list[float]:
    n = int(dur * SR)
    out = [0.0] * n
    lp = 0.0
    for i in range(n):
        t = i / SR
        u = t / dur
        env = math.sin(math.pi * u) ** 1.6
        coeff = (0.04 + 0.55 * (u if bright else (1.0 - u))) if bright else (0.06 + 0.28 * math.sin(math.pi * u))
        nz = rng.uniform(-1.0, 1.0)
        lp += coeff * (nz - lp)
        out[i] = lp * env * 0.65
    return out


def synth_whistle(dur: float = 0.42) -> list[float]:
    n = int(dur * SR)
    out = [0.0] * n
    ph = 0.0
    for i in range(n):
        t = i / SR
        trill = 1.0 + 0.045 * math.sin(TWO_PI * 34.0 * t)
        freq = 2780.0 * trill
        ph += TWO_PI * freq / SR
        atk = min(1.0, t / 0.015)
        rel = min(1.0, (dur - t) / 0.08)
        amp = atk * rel * (0.72 + 0.28 * math.sin(TWO_PI * 34.0 * t))
        out[i] = (math.sin(ph) + 0.2 * math.sin(2 * ph)) * amp * 0.16
    return out


def synth_click(freq: float = 1400.0, dur: float = 0.032) -> list[float]:
    n = int(dur * SR)
    return [math.sin(TWO_PI * freq * (i / SR)) * math.exp(-(i / SR) * 140.0) * 0.36 for i in range(n)]


def synth_ding(freq: float = 1046.5, dur: float = 0.85) -> list[float]:
    n = int(dur * SR)
    out = [0.0] * n
    for i in range(n):
        t = i / SR
        v = math.sin(TWO_PI * freq * t) * math.exp(-t * 4.2)
        v += 0.45 * math.sin(TWO_PI * freq * 2.0 * t) * math.exp(-t * 6.5)
        v += 0.22 * math.sin(TWO_PI * freq * 3.01 * t) * math.exp(-t * 9.0)
        out[i] = v * 0.30
    return out


def synth_buzzer(dur: float = 0.52) -> list[float]:
    n = int(dur * SR)
    out = [0.0] * n
    for i in range(n):
        t = i / SR
        env = min(1.0, t / 0.008) * min(1.0, (dur - t) / 0.05)
        # Classic arena horn/buzzer harmonic cluster
        v = 0.0
        for h in (1, 2, 3, 4, 5):
            v += math.sin(TWO_PI * 192.0 * h * t) / (h ** 0.7)
            v += 0.6 * math.sin(TWO_PI * 201.0 * h * t) / (h ** 0.8)
        out[i] = math.tanh(v * 0.55) * env * 0.22
    return out


def synth_crowd_swell(rng: random.Random, dur: float = 1.8) -> list[float]:
    n = int(dur * SR)
    out = [0.0] * n
    lp = 0.0
    hp = 0.0
    for i in range(n):
        t = i / SR
        u = t / dur
        env = math.sin(math.pi * (u ** 0.75)) ** 1.3
        nz = rng.uniform(-1.0, 1.0)
        lp += 0.14 * (nz - lp)
        hp = 0.92 * (hp + lp - (out[i - 1] * 0.05 if i > 0 else 0.0))
        mod = 0.78 + 0.22 * math.sin(TWO_PI * 6.5 * t)
        out[i] = clamp(lp * env * mod * 0.55)
    return out


def synth_shutter(rng: random.Random) -> list[float]:
    n = int(0.16 * SR)
    out = [0.0] * n
    for offset_s, amp in ((0.0, 0.55), (0.062, 0.40)):
        i0 = int(offset_s * SR)
        for k in range(int(0.028 * SR)):
            t = k / SR
            idx = i0 + k
            if idx < n:
                nz = rng.uniform(-1.0, 1.0)
                out[idx] += (nz * 0.7 + math.sin(TWO_PI * 3200.0 * t) * 0.3) * math.exp(-t * 165.0) * amp
    return out


def synth_riser(dur: float = 1.1) -> list[float]:
    n = int(dur * SR)
    out = [0.0] * n
    ph = 0.0
    for i in range(n):
        u = i / n
        freq = 220.0 * (4.0 ** u)
        ph += TWO_PI * freq / SR
        out[i] = math.sin(ph) * (u ** 2.2) * 0.18
    return out


def build_bgm(total_sec: float, rng: random.Random) -> tuple[list[float], list[float]]:
    n = int(total_sec * SR)
    bgm_l = [0.0] * n
    bgm_r = [0.0] * n

    bpm = 124.0
    beat = 60.0 / bpm
    bar = beat * 4.0

    kick = synth_kick()
    snare = synth_snare(rng)
    hat = synth_hat(rng)
    hat_open = synth_hat(rng, dur=0.14, open_hat=True)

    # Heroic minor progression: Am | F | C | G
    roots = [55.00, 43.65, 65.41, 49.00]
    chords = [
        [220.00, 261.63, 329.63],  # Am
        [174.61, 220.00, 261.63],  # F
        [261.63, 329.63, 392.00],  # C
        [196.00, 246.94, 293.66],  # G
    ]

    num_bars = int(math.ceil(total_sec / bar))
    for b in range(num_bars):
        t0 = b * bar
        ci = b % 4
        # Kick pattern (syncopated sports trap)
        for pos in (0.0, 1.5, 2.5):
            add_mono(bgm_l, bgm_r, t0 + pos * beat, kick, 0.85, 0.85)
        if b % 2 == 1:
            add_mono(bgm_l, bgm_r, t0 + 3.25 * beat, kick, 0.65, 0.65)
        # Snare on 2 & 4
        for pos in (1.0, 3.0):
            add_mono(bgm_l, bgm_r, t0 + pos * beat, snare, 0.62, 0.62)
        # 8th hi-hats + alternating trap roll every 4th bar
        for e in range(8):
            pan_l = 0.72 if e % 2 == 0 else 0.42
            pan_r = 0.42 if e % 2 == 0 else 0.72
            add_mono(bgm_l, bgm_r, t0 + e * 0.5 * beat, hat_open if e == 7 else hat, pan_l * 0.7, pan_r * 0.7)
        if b % 4 == 3:
            for s in range(4):
                add_mono(bgm_l, bgm_r, t0 + (3.5 + s * 0.125) * beat, hat, 0.55, 0.55)
        # 808 sub bass on beat 1 & 2.5
        bass = synth_808(roots[ci], dur=beat * 1.65)
        add_mono(bgm_l, bgm_r, t0, bass, 0.68, 0.68)
        bass2 = synth_808(roots[ci], dur=beat * 1.1)
        add_mono(bgm_l, bgm_r, t0 + 2.5 * beat, bass2, 0.52, 0.52)
        # Brass/pad chord stab on bar downbeat (subtle cinematic energy)
        sl, sr = synth_brass_stab(chords[ci], dur=beat * 2.2)
        add_mono(bgm_l, bgm_r, t0, sl, 0.52, 0.0)
        add_mono(bgm_l, bgm_r, t0, sr, 0.0, 0.52)
        # Soft fade-out in final 0.55s
    fade_n = int(0.55 * SR)
    for i in range(fade_n):
        idx = n - fade_n + i
        if 0 <= idx < n:
            g = 1.0 - (i / fade_n) ** 1.5
            bgm_l[idx] *= g
            bgm_r[idx] *= g
    # Normalize raw BGM peak to ~0.85 before ducking envelope
    peak = max(max(abs(x) for x in bgm_l), max(abs(x) for x in bgm_r), 1e-6)
    scale = 0.85 / peak
    return [x * scale for x in bgm_l], [x * scale for x in bgm_r]


def build_sfx(timeline: dict, rng: random.Random) -> tuple[list[float], list[float]]:
    total_sec = timeline["totalDurationSec"]
    n = int(total_sec * SR)
    sl = [0.0] * n
    sr = [0.0] * n

    for b in timeline["beats"]:
        t0 = b["startSec"]
        sfx = b["sfx"]
        if sfx == "whoosh_whistle":
            add_mono(sl, sr, 0.0, synth_whoosh(rng, 0.34, True), 0.55, 0.55)
            add_mono(sl, sr, 0.14, synth_whistle(0.36), 0.65, 0.65)
        elif sfx == "clicks":
            for k in range(6):
                add_mono(sl, sr, t0 + 0.08 + k * 0.09, synth_click(1250 + k * 140), 0.55, 0.45)
        elif sfx == "rimshot_pop":
            add_mono(sl, sr, t0 + 0.04, synth_click(720, 0.08), 0.7, 0.7)
            add_mono(sl, sr, t0 + 0.18, synth_snare(rng, 0.14), 0.42, 0.42)
        elif sfx == "fast_swoosh":
            add_mono(sl, sr, max(0.0, t0 - 0.12), synth_whoosh(rng, 0.28, True), 0.72, 0.58)
        elif sfx == "crowd_swell":
            add_mono(sl, sr, max(0.0, t0 - 0.1), synth_crowd_swell(rng, 1.85), 0.36, 0.36)
            add_mono(sl, sr, t0 + 0.12, synth_ding(880.0, 0.55), 0.35, 0.35)
        elif sfx == "bass_cheer":
            add_mono(sl, sr, t0, synth_808(46.0, 0.95), 0.95, 0.95)
            add_mono(sl, sr, t0 + 0.02, synth_crowd_swell(rng, 2.0), 0.42, 0.42)
        elif sfx == "swoosh_ding":
            add_mono(sl, sr, max(0.0, t0 - 0.10), synth_whoosh(rng, 0.26, False), 0.62, 0.62)
            add_mono(sl, sr, t0 + 0.16, synth_ding(1174.7, 0.8), 0.55, 0.55)
        elif sfx == "rising_chime":
            add_mono(sl, sr, max(0.0, t0 - 0.15), synth_riser(0.95), 0.65, 0.65)
            add_mono(sl, sr, t0 + 0.82, synth_ding(1318.5, 0.85), 0.52, 0.52)
        elif sfx == "buzzer_pop":
            add_mono(sl, sr, t0 + 0.05, synth_buzzer(0.46), 0.62, 0.62)
            add_mono(sl, sr, t0 + 0.48, synth_click(980, 0.09), 0.8, 0.8)
            add_mono(sl, sr, t0 + 0.50, synth_ding(1568.0, 0.85), 0.45, 0.45)
        elif sfx == "shimmer":
            for k, f in enumerate((784.0, 987.8, 1174.7, 1568.0)):
                add_mono(sl, sr, t0 + 0.05 + k * 0.08, synth_ding(f, 0.65), 0.28, 0.34)
        elif sfx == "shutter":
            add_mono(sl, sr, t0 + 0.10, synth_shutter(rng), 0.72, 0.72)
        elif sfx == "whoosh":
            add_mono(sl, sr, max(0.0, t0 - 0.12), synth_whoosh(rng, 0.38, False), 0.68, 0.58)
        elif sfx == "fast_clicks":
            for k in range(10):
                add_mono(sl, sr, t0 + 0.06 + k * 0.065, synth_click(1350 + k * 90, 0.025), 0.48, 0.48)
        elif sfx == "outro_hit":
            bl, br = synth_brass_stab([110.0, 220.0, 329.63, 440.0], dur=1.2)
            add_mono(sl, sr, t0, bl, 0.65, 0.0)
            add_mono(sl, sr, t0, br, 0.0, 0.65)
            add_mono(sl, sr, t0, synth_808(55.0, 1.15), 0.85, 0.85)
    return sl, sr


def main() -> None:
    rng = random.Random(20261225)
    timeline = json.loads(TIMELINE_PATH.read_text(encoding="utf-8"))
    vo_l, vo_r = read_stereo_wav(VO_WAV)
    n = len(vo_l)
    total_sec = n / SR
    print(f"[Audio] Loaded VO ({total_sec:.3f}s, {n} samples @ {SR}Hz)")

    print("[Audio] Synthesizing 124 BPM CC0 sports-trap BGM...")
    bgm_l, bgm_r = build_bgm(total_sec, rng)

    print("[Audio] Synthesizing storyboard SFX cues...")
    sfx_l, sfx_r = build_sfx(timeline, rng)

    # Exact -18 dB under voiceover, -10 dB on beat pauses and outro (smoothed!)
    gain_duck = 10.0 ** (-18.0 / 20.0)   # 0.1259
    gain_lift = 10.0 ** (-10.0 / 20.0)   # 0.3162

    speech_mask = [False] * n
    for b in timeline["beats"]:
        i0 = max(0, int(b["speechStartSec"] * SR))
        i1 = min(n, int(b["speechEndSec"] * SR))
        for i in range(i0, i1):
            speech_mask[i] = True

    atk_coef = 1.0 - math.exp(-1.0 / (0.04 * SR))   # 40ms duck down
    rel_coef = 1.0 - math.exp(-1.0 / (0.14 * SR))   # 140ms swell up on pauses/outro

    env = gain_lift
    duck_l = [0.0] * n
    duck_r = [0.0] * n
    mix_l = [0.0] * n
    mix_r = [0.0] * n

    for i in range(n):
        target = gain_duck if speech_mask[i] else gain_lift
        coef = atk_coef if target < env else rel_coef
        env += coef * (target - env)
        dl = bgm_l[i] * env
        dr = bgm_r[i] * env
        duck_l[i] = dl
        duck_r[i] = dr
        # Keep VO clear at 0.92, ducked BGM at exact dB target, subtle SFX at 0.38
        mix_l[i] = vo_l[i] * 0.92 + dl + sfx_l[i] * 0.38
        mix_r[i] = vo_r[i] * 0.92 + dr + sfx_r[i] * 0.38

    write_stereo_wav(BGM_ONLY_WAV, duck_l, duck_r)
    write_stereo_wav(RAW_MIX_WAV, mix_l, mix_r)

    # Two-pass FFmpeg loudnorm -> exact -14.0 LUFS, TP=-1.5, LRA=11, 48kHz stereo
    print("[Audio] Running two-pass loudnorm to -14 LUFS...")
    p1 = subprocess.run(
        [
            "ffmpeg", "-y", "-hide_banner", "-i", str(RAW_MIX_WAV),
            "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
            "-f", "null", "-",
        ],
        capture_output=True, text=True, check=True,
    )
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S)
    assert m, f"Could not parse loudnorm JSON from:\n{p1.stderr[-800:]}"
    stats = json.loads(m.group(0))
    ln = (
        f"loudnorm=I=-14:TP=-1.5:LRA=11:"
        f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true:print_format=summary"
    )
    p2 = subprocess.run(
        [
            "ffmpeg", "-y", "-hide_banner", "-i", str(RAW_MIX_WAV),
            "-af", ln, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
            str(MASTER_WAV),
        ],
        capture_output=True, text=True, check=True,
    )
    # Verify final integrated loudness via ebur128
    chk = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(MASTER_WAV), "-af", "ebur128=framelog=quiet", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    summary = chk.stderr.split("Summary:")[-1].strip() if "Summary:" in chk.stderr else chk.stderr[-400:]
    print(f"[Audio] Master saved -> {MASTER_WAV}")
    print(f"[Audio] ebur128 summary:\n{summary}")


if __name__ == "__main__":
    main()
