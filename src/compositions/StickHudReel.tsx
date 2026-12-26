import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { HudOverlay } from "../components/HudOverlay";
import { KineticCaptions } from "../components/KineticCaptions";
import { getFontFamily } from "../fonts";
import { getActiveBeat, type ReelProps, type SceneMood } from "../types";

const MOOD_BACKGROUNDS: Record<SceneMood, string> = {
  "sunset-lobby":
    "linear-gradient(180deg, #1E1B4B 0%, #312E81 36%, #9D174D 72%, #F59E0B 100%)",
  "office-day":
    "linear-gradient(180deg, #0F172A 0%, #1E293B 50%, #334155 100%)",
  "night-street":
    "linear-gradient(180deg, #020617 0%, #0F172A 60%, #1E3A8A 100%)",
  "studio-warm":
    "linear-gradient(180deg, #18181B 0%, #27272A 55%, #78350F 100%)",
};

/**
 * Fast CPU-friendly 2D stick-head + illustrated backdrop + dark HUD template
 * inspired by @stick_storiess and @aadit.yaai.
 * Renders cleanly in seconds even on cheap CPU-only Linux VMs.
 */
export const StickHudReel: React.FC<ReelProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const fontFamily = getFontFamily(props.language);
  const { beat, localFrame, beatFrames } = getActiveBeat(
    props.beats,
    frame,
    fps,
  );

  const mood: SceneMood = beat.mood ?? "sunset-lobby";
  const t = frame / fps;
  const bobY = Math.sin(t * 3.5) * 10;
  const armWave =
    beat.pose === "wave" || beat.pose === "celebrate"
      ? Math.sin(t * 10) * 28
      : beat.pose === "talk"
        ? Math.sin(t * 7) * 12
        : 0;
  const zoom = interpolate(localFrame, [0, Math.max(1, beatFrames)], [1, 1.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });
  const progress = frame / Math.max(1, durationInFrames - 1);

  return (
    <AbsoluteFill
      style={{
        background: MOOD_BACKGROUNDS[mood],
        fontFamily,
        overflow: "hidden",
      }}
    >
      {props.audioFile ? <Audio src={staticFile(props.audioFile)} /> : null}

      {/* Animated geometric office/skyline backdrop */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          scale: zoom,
        }}
      >
        {/* Subtle glass grid overlay */}
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, opacity: 0.16 }}
        >
          {Array.from({ length: 12 }, (_, i) => (
            <line
              key={`v-${i}`}
              x1={i * 98}
              y1="0"
              x2={i * 98}
              y2="1920"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          ))}
          {Array.from({ length: 18 }, (_, i) => (
            <line
              key={`h-${i}`}
              x1="0"
              y1={i * 112}
              x2="1080"
              y2={i * 112}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          ))}
        </svg>

        {/* Skyline / desk silhouette */}
        <svg
          width="1080"
          height="680"
          viewBox="0 0 1080 680"
          style={{ position: "absolute", bottom: 0, left: 0 }}
        >
          <rect x="0" y="340" width="1080" height="340" fill="rgba(15,23,42,0.78)" />
          <rect x="90" y="160" width="380" height="220" rx="18" fill="#0F172A" stroke="#38BDF8" strokeWidth="6" />
          <rect x="610" y="160" width="380" height="220" rx="18" fill="#0F172A" stroke="#38BDF8" strokeWidth="6" />
          {/* Chart lines on dual monitors */}
          <polyline
            points="120,330 195,280 265,305 340,220 435,195"
            fill="none"
            stroke="#22C55E"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points="640,320 715,245 795,270 885,205 955,228"
            fill="none"
            stroke={props.accentColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* Optional architectural backdrop sign (e.g. "JANE STREET") */}
        {beat.backdropTitle ? (
          <div
            style={{
              position: "absolute",
              top: 430,
              left: 80,
              right: 80,
              textAlign: "center",
              fontSize: 82,
              fontWeight: 800,
              letterSpacing: 10,
              color: "rgba(255,255,255,0.2)",
              textTransform: "uppercase",
            }}
          >
            {beat.backdropTitle}
          </div>
        ) : null}

        {/* Reusable 2D stick-head hoodie character */}
        <svg
          width="520"
          height="780"
          viewBox="0 0 520 780"
          style={{
            position: "absolute",
            left: "50%",
            bottom: 360,
            translate: `-50% ${bobY}px`,
          }}
        >
          {/* Legs */}
          <rect x="195" y="540" width="44" height="190" rx="22" fill="#1E293B" />
          <rect x="281" y="540" width="44" height="190" rx="22" fill="#1E293B" />
          {/* Sneakers */}
          <rect x="180" y="706" width="76" height="34" rx="14" fill="#F8FAFC" />
          <rect x="268" y="706" width="76" height="34" rx="14" fill="#F8FAFC" />
          {/* Arms */}
          <g transform={`rotate(${-18 - armWave} 165 360)`}>
            <rect x="132" y="340" width="44" height="175" rx="22" fill={props.characterColor} />
            <circle cx="154" cy="522" r="24" fill="#FFFFFF" stroke="#0F172A" strokeWidth="6" />
          </g>
          <g transform={`rotate(${18 + armWave} 355 360)`}>
            <rect x="344" y="340" width="44" height="175" rx="22" fill={props.characterColor} />
            <circle cx="366" cy="522" r="24" fill="#FFFFFF" stroke="#0F172A" strokeWidth="6" />
          </g>
          {/* Hoodie torso */}
          <rect
            x="160"
            y="325"
            width="200"
            height="240"
            rx="64"
            fill={props.characterColor}
            stroke="#0F172A"
            strokeWidth="10"
          />
          {/* Hoodie drawstrings */}
          <line x1="238" y1="340" x2="238" y2="412" stroke="#E2E8F0" strokeWidth="7" strokeLinecap="round" />
          <line x1="282" y1="340" x2="282" y2="412" stroke="#E2E8F0" strokeWidth="7" strokeLinecap="round" />
          {/* Oversized white stick-head */}
          <circle
            cx="260"
            cy="205"
            r="128"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="12"
          />
          {/* Expressive dot eyes */}
          <circle cx="215" cy="195" r={beat.pose === "shock" ? 18 : 13} fill="#0F172A" />
          <circle cx="305" cy="195" r={beat.pose === "shock" ? 18 : 13} fill="#0F172A" />
          {/* Mouth */}
          {beat.pose === "shock" ? (
            <ellipse cx="260" cy="252" rx="24" ry="30" fill="#0F172A" />
          ) : (
            <path
              d="M 225 245 Q 260 278 295 245"
              fill="none"
              stroke="#0F172A"
              strokeWidth="10"
              strokeLinecap="round"
            />
          )}
        </svg>
      </div>

      {/* Bottom dark scrim for caption contrast */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(2,6,23,0.45) 0%, rgba(2,6,23,0) 35%, rgba(2,6,23,0.75) 100%)",
          pointerEvents: "none",
        }}
      />

      <HudOverlay
        seriesTag={props.seriesTag}
        title={props.title}
        handle={props.handle}
        accentColor={props.accentColor}
        fontFamily={fontFamily}
        metricLabel={beat.metricLabel}
        metricValue={beat.metricValue}
        progress={progress}
      />

      <KineticCaptions
        text={beat.displayText}
        highlightWord={beat.highlightWord}
        speaker={beat.speaker}
        localFrame={localFrame}
        fps={fps}
        accentColor={props.accentColor}
        fontFamily={fontFamily}
      />
    </AbsoluteFill>
  );
};
