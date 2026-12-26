import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { getFontFamily } from "../fonts";
import lebronTimeline from "../../episodes/lebron-v1-test.synced.json";

type TimedChunk = {
  text: string;
  startSec: number;
  endSec: number;
};

type LebronBeat = {
  id: string;
  yearHud: string;
  era: string;
  subtitleText: string;
  chunks: string[];
  highlight: string;
  sfx: string;
  image: string;
  prevImage?: string;
  image2?: string;
  cardType: string;
  beatIndex: number;
  startSec: number;
  speechStartSec: number;
  speechEndSec: number;
  endSec: number;
  durationSec: number;
  speechDurSec: number;
  gapAfterSec: number;
  timedChunks: TimedChunk[];
};

const ERA_THEMES: Record<
  string,
  { bg: string; primary: string; accent: string; badgeBg: string; label: string }
> = {
  cle_early: {
    bg: "linear-gradient(180deg, #2A0B14 0%, #581C2E 52%, #14080C 100%)",
    primary: "#6F263D",
    accent: "#FFB81C",
    badgeBg: "rgba(42, 11, 20, 0.90)",
    label: "CLEVELAND",
  },
  mia: {
    bg: "linear-gradient(180deg, #09090D 0%, #3F0618 52%, #0B0B10 100%)",
    primary: "#98002E",
    accent: "#F9A01B",
    badgeBg: "rgba(15, 15, 20, 0.92)",
    label: "MIAMI HEAT",
  },
  cle_2016: {
    bg: "linear-gradient(180deg, #280912 0%, #6F263D 48%, #0E0B10 100%)",
    primary: "#6F263D",
    accent: "#FDBB30",
    badgeBg: "rgba(38, 10, 18, 0.92)",
    label: "CLE · 2016",
  },
  lal: {
    bg: "linear-gradient(180deg, #1E0C33 0%, #431B6B 48%, #0D0916 100%)",
    primary: "#552583",
    accent: "#FDB927",
    badgeBg: "rgba(30, 12, 51, 0.92)",
    label: "LA LAKERS",
  },
  usa: {
    bg: "linear-gradient(180deg, #071330 0%, #0E2B6B 52%, #3B0B18 100%)",
    primary: "#0A3161",
    accent: "#FFD700",
    badgeBg: "rgba(7, 19, 48, 0.92)",
    label: "TEAM USA",
  },
  phi: {
    bg: "linear-gradient(180deg, #041A33 0%, #004A87 50%, #4A0B1D 100%)",
    primary: "#006BB6",
    accent: "#ED174C",
    badgeBg: "rgba(4, 26, 51, 0.92)",
    label: "PHILADELPHIA",
  },
  outro: {
    bg: "linear-gradient(180deg, #090D16 0%, #111827 55%, #090D16 100%)",
    primary: "#111827",
    accent: "#FFD60A",
    badgeBg: "rgba(9, 13, 22, 0.94)",
    label: "LEGACY",
  },
};

const BEATS = lebronTimeline.beats as LebronBeat[];
export const LEBRON_DURATION_FRAMES = Math.round(lebronTimeline.totalDurationSec * 30);

const CourtGridBackdrop: React.FC<{ accent: string; opacity?: number }> = ({
  accent,
  opacity = 0.16,
}) => (
  <svg
    width="1080"
    height="1920"
    viewBox="0 0 1080 1920"
    style={{ position: "absolute", inset: 0, opacity }}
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
    {Array.from({ length: 20 }, (_, i) => (
      <line
        key={`h-${i}`}
        x1="0"
        y1={i * 100}
        x2="1080"
        y2={i * 100}
        stroke="#FFFFFF"
        strokeWidth="2"
      />
    ))}
    {/* Stylized half-court key and 3-pt arc */}
    <circle cx="540" cy="880" r="240" fill="none" stroke={accent} strokeWidth="6" />
    <circle cx="540" cy="880" r="22" fill={accent} opacity={0.5} />
    <line x1="0" y1="880" x2="1080" y2="880" stroke={accent} strokeWidth="5" />
    <path
      d="M 140 1600 A 420 420 0 0 1 940 1600"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="5"
    />
  </svg>
);

const KenBurnsPhoto: React.FC<{
  src: string;
  progress: number;
  zoomFrom?: number;
  zoomTo?: number;
  panX?: number;
  panY?: number;
  objectPosition?: string;
  brightness?: number;
}> = ({
  src,
  progress,
  zoomFrom = 1.0,
  zoomTo = 1.08,
  panX = 0,
  panY = 0,
  objectPosition = "50% 20%",
  brightness = 0.88,
}) => {
  const scale = interpolate(progress, [0, 1], [zoomFrom, zoomTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tx = interpolate(progress, [0, 1], [-panX, panX]);
  const ty = interpolate(progress, [0, 1], [-panY, panY]);
  return (
    <Img
      src={staticFile(src)}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition,
        transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
        filter: `brightness(${brightness}) contrast(1.06) saturate(1.08)`,
      }}
    />
  );
};

const LandscapeScoreboardPhoto: React.FC<{
  src: string;
  progress: number;
  accent: string;
  label: string;
  localFrame: number;
  fps: number;
  flash?: boolean;
}> = ({ src, progress, accent, label, localFrame, fps, flash = false }) => {
  const enter = interpolate(localFrame, [0, 0.25 * fps], [0.92, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 14, stiffness: 180 }),
  });
  const flashOp = flash
    ? interpolate(localFrame, [0, 0.14 * fps, 0.35 * fps], [0.75, 0.18, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  return (
    <AbsoluteFill>
      {/* Blurred full-bleed ambient fill so zero black bars */}
      <Img
        src={staticFile(src)}
        style={{
          position: "absolute",
          inset: -40,
          width: "calc(100% + 80px)",
          height: "calc(100% + 80px)",
          objectFit: "cover",
          filter: "blur(26px) brightness(0.32) saturate(1.15)",
          transform: `scale(${interpolate(progress, [0, 1], [1.02, 1.08])})`,
        }}
      />
      {/* Crisp centered action frame strictly within safe zone (left 64, right 128) */}
      <div
        style={{
          position: "absolute",
          top: 520,
          left: 60,
          width: 896,
          height: 598,
          borderRadius: 28,
          overflow: "hidden",
          border: `6px solid ${accent}`,
          boxShadow: `0 24px 60px rgba(0,0,0,0.68), 0 0 38px ${accent}55`,
          transform: `scale(${enter})`,
        }}
      >
        <KenBurnsPhoto
          src={src}
          progress={progress}
          zoomFrom={1.0}
          zoomTo={1.08}
          panX={12}
          objectPosition="50% 42%"
          brightness={0.96}
        />
        <div
          style={{
            position: "absolute",
            bottom: 18,
            left: 20,
            backgroundColor: "rgba(9,13,22,0.88)",
            color: accent,
            border: `2px solid ${accent}`,
            borderRadius: 999,
            padding: "8px 20px",
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: 1.5,
          }}
        >
          {label}
        </div>
        {flashOp > 0 ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "#FFFFFF",
              opacity: flashOp,
            }}
          />
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

const RingIcon: React.FC<{ lit: boolean; color: string; size?: number }> = ({
  lit,
  color,
  size = 56,
}) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <circle
      cx="32"
      cy="34"
      r="19"
      fill="none"
      stroke={lit ? color : "rgba(255,255,255,0.28)"}
      strokeWidth="9"
    />
    <polygon
      points="22,12 42,12 37,20 27,20"
      fill={lit ? "#FFFFFF" : "rgba(255,255,255,0.18)"}
    />
    {lit ? <circle cx="32" cy="14" r="4" fill={color} /> : null}
  </svg>
);

const LuggageDoodle: React.FC<{ color: string; bob: number }> = ({ color, bob }) => (
  <svg
    width="460"
    height="380"
    viewBox="0 0 460 380"
    style={{ transform: `translateY(${bob}px)` }}
  >
    {/* Stick-head rookie silhouette */}
    <circle cx="150" cy="98" r="54" fill="#FFFFFF" stroke="#0F172A" strokeWidth="10" />
    <circle cx="132" cy="92" r="7" fill="#0F172A" />
    <circle cx="168" cy="92" r="7" fill="#0F172A" />
    <path d="M 134 118 Q 150 130 168 118" fill="none" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
    {/* Headband */}
    <rect x="97" y="66" width="106" height="16" rx="8" fill={color} />
    {/* Hoodie/jersey torso */}
    <rect x="98" y="158" width="104" height="128" rx="28" fill="#6F263D" stroke="#0F172A" strokeWidth="9" />
    <text x="150" y="242" textAnchor="middle" fill="#FFB81C" fontSize="56" fontWeight="900">
      23
    </text>
    {/* Legs */}
    <rect x="112" y="286" width="26" height="72" rx="12" fill="#1E293B" />
    <rect x="162" y="286" width="26" height="72" rx="12" fill="#1E293B" />
    {/* Arm holding suitcase */}
    <line x1="202" y1="200" x2="275" y2="235" stroke="#6F263D" strokeWidth="22" strokeLinecap="round" />
    {/* Oversized rookie suitcase + duffel */}
    <rect x="255" y="175" width="155" height="132" rx="16" fill="#FFB81C" stroke="#0F172A" strokeWidth="9" />
    <rect x="302" y="152" width="60" height="28" rx="8" fill="none" stroke="#FFFFFF" strokeWidth="8" />
    <line x1="255" y1="238" x2="410" y2="238" stroke="#6F263D" strokeWidth="10" />
    <rect x="292" y="206" width="80" height="62" rx="8" fill="#6F263D" />
    <text x="332" y="245" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="800">
      ROOK
    </text>
    {/* Pink donut / bag tag */}
    <circle cx="388" cy="198" r="14" fill="#F472B6" stroke="#0F172A" strokeWidth="4" />
  </svg>
);

const SixersJerseyCard: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const pulse = 1 + Math.sin((localFrame / fps) * 4.5) * 0.025;
  return (
    <svg
      width="460"
      height="560"
      viewBox="0 0 460 560"
      style={{
        transform: `scale(${pulse})`,
        filter: "drop-shadow(0 28px 46px rgba(0,0,0,0.65))",
      }}
    >
      {/* Jersey silhouette */}
      <path
        d="M 120 40 L 175 40 Q 230 120 285 40 L 340 40 L 370 155 Q 332 195 340 245 L 360 520 L 100 520 L 120 245 Q 128 195 90 155 Z"
        fill="#006BB6"
        stroke="#FFFFFF"
        strokeWidth="12"
        strokeLinejoin="round"
      />
      {/* Red side trim */}
      <path d="M 106 495 L 126 245 Q 134 198 102 162" fill="none" stroke="#ED174C" strokeWidth="14" />
      <path d="M 354 495 L 334 245 Q 326 198 358 162" fill="none" stroke="#ED174C" strokeWidth="14" />
      {/* Collar trim */}
      <path d="M 175 42 Q 230 124 285 42" fill="none" stroke="#ED174C" strokeWidth="14" />
      {/* Chest stars */}
      {[155, 230, 305].map((cx, i) => (
        <circle key={i} cx={cx} cy="160" r="8" fill="#FFFFFF" />
      ))}
      <text
        x="230"
        y="224"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="54"
        fontWeight="900"
        letterSpacing="8"
      >
        PHILA
      </text>
      <text
        x="230"
        y="406"
        textAnchor="middle"
        fill="#FFFFFF"
        stroke="#ED174C"
        strokeWidth="8"
        paintOrder="stroke fill"
        fontSize="196"
        fontWeight="900"
      >
        23
      </text>
    </svg>
  );
};

export const LebronStickHudReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fontFamily = getFontFamily("en");
  const t = frame / fps;

  // Locate active beat
  let beat = BEATS[BEATS.length - 1];
  for (let i = 0; i < BEATS.length; i++) {
    if (t >= BEATS[i].startSec && t < BEATS[i].endSec) {
      beat = BEATS[i];
      break;
    }
  }
  const localSec = Math.max(0, t - beat.startSec);
  const localFrame = Math.round(localSec * fps);
  const beatFrames = Math.max(1, Math.round(beat.durationSec * fps));
  const beatProgress = Math.min(1, Math.max(0, localSec / Math.max(0.01, beat.durationSec)));
  const totalProgress = Math.min(1, Math.max(0, t / lebronTimeline.totalDurationSec));
  const theme = ERA_THEMES[beat.era] ?? ERA_THEMES.outro;

  // Active 3-5 word subtitle chunk synced to exact speech window
  let activeChunk: TimedChunk | null = null;
  for (const ch of beat.timedChunks) {
    if (t >= ch.startSec - 0.04 && t <= ch.endSec + 0.14) {
      activeChunk = ch;
    }
  }
  if (!activeChunk && t >= beat.startSec && t < beat.speechStartSec + 0.05) {
    activeChunk = beat.timedChunks[0];
  }
  const chunkLocalSec = activeChunk ? Math.max(0, t - activeChunk.startSec) : 0;
  const chunkScale = interpolate(chunkLocalSec, [0, 0.14], [0.9, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 14, stiffness: 240 }),
  });

  // Card pop spring
  const cardPop = interpolate(localFrame, [0, 0.22 * fps], [0.88, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 14, stiffness: 210 }),
  });

  // Render subtle white highlight or era accent inside subtitle text
  const renderChunk = (text: string) => {
    const hl = beat.highlight;
    // Match exact highlight phrase or first matching word overlap
    if (hl && text.toLowerCase().includes(hl.toLowerCase())) {
      const idx = text.toLowerCase().indexOf(hl.toLowerCase());
      return (
        <>
          {text.slice(0, idx)}
          <span style={{ color: theme.accent }}>
            {text.slice(idx, idx + hl.length)}
          </span>
          {text.slice(idx + hl.length)}
        </>
      );
    }
    return text;
  };

  // Safe visual column center (keeps x well inside [60, 960], leaving >=120px right UI buffer)
  const SAFE_LEFT = 56;
  const SAFE_WIDTH = 900; // right edge = 956px (124px margin on right!)

  const renderVisual = () => {
    switch (beat.cardType) {
      case "hook":
        return (
          <AbsoluteFill>
            <KenBurnsPhoto src={beat.image} progress={beatProgress} zoomFrom={1.0} zoomTo={1.08} panY={10} objectPosition="50% 18%" brightness={0.78} />
            <div style={{ position: "absolute", top: 380, left: SAFE_LEFT, width: SAFE_WIDTH, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, transform: `scale(${cardPop})` }}>
              <div style={{ backgroundColor: theme.accent, color: "#0F172A", padding: "12px 30px", borderRadius: 999, fontSize: 32, fontWeight: 900, letterSpacing: 2 }}>
                OCT 29, 2003
              </div>
              <div style={{ color: "#FFFFFF", fontSize: 82, fontWeight: 900, textAlign: "center", lineHeight: 1.04, WebkitTextStroke: "4px #0F172A", paintOrder: "stroke fill", textShadow: "0 10px 28px rgba(0,0,0,0.8)" }}>
                DAY 1 → YEAR 24
              </div>
            </div>
          </AbsoluteFill>
        );

      case "debut_stats": {
        const stats = [
          { lbl: "PTS", val: Math.round(interpolate(localFrame, [0, 0.7 * fps], [0, 25], { extrapolateRight: "clamp" })) },
          { lbl: "REB", val: Math.round(interpolate(localFrame, [0.1 * fps, 0.8 * fps], [0, 6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })) },
          { lbl: "AST", val: Math.round(interpolate(localFrame, [0.2 * fps, 0.9 * fps], [0, 9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })) },
          { lbl: "STL", val: Math.round(interpolate(localFrame, [0.3 * fps, 1.0 * fps], [0, 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })) },
        ];
        return (
          <AbsoluteFill>
            <KenBurnsPhoto src={beat.image} progress={beatProgress} zoomFrom={1.0} zoomTo={1.08} panX={-8} objectPosition="50% 18%" brightness={0.70} />
            <div style={{ position: "absolute", top: 760, left: SAFE_LEFT, width: SAFE_WIDTH, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
              <div style={{ backgroundColor: "rgba(9,13,22,0.86)", border: `3px solid ${theme.accent}`, borderRadius: 999, padding: "10px 28px", fontSize: 28, fontWeight: 800, color: theme.accent, letterSpacing: 2 }}>
                DEBUT LINE · AGE 18
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, width: 760 }}>
                {stats.map((s) => (
                  <div key={s.lbl} style={{ backgroundColor: "rgba(15, 10, 14, 0.88)", border: `4px solid ${theme.accent}`, borderRadius: 24, padding: "22px 28px", display: "flex", alignItems: "baseline", justifyContent: "space-between", boxShadow: "0 16px 32px rgba(0,0,0,0.55)" }}>
                    <span style={{ color: "#E2E8F0", fontSize: 34, fontWeight: 800 }}>{s.lbl}</span>
                    <span style={{ color: theme.accent, fontSize: 78, fontWeight: 900, lineHeight: 1 }}>{s.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </AbsoluteFill>
        );
      }

      case "roy":
        return (
          <AbsoluteFill style={{ background: theme.bg }}>
            <CourtGridBackdrop accent={theme.accent} opacity={0.18} />
            <div style={{ position: "absolute", top: 340, left: SAFE_LEFT, width: SAFE_WIDTH, display: "flex", flexDirection: "column", alignItems: "center", gap: 28, transform: `scale(${cardPop})` }}>
              <div style={{ backgroundColor: theme.accent, color: "#0F172A", padding: "12px 34px", borderRadius: 999, fontSize: 34, fontWeight: 900, letterSpacing: 2 }}>
                2003–04 ROY
              </div>
              <div style={{ color: "#FFFFFF", fontSize: 64, fontWeight: 900, textAlign: "center", textShadow: "0 8px 24px rgba(0,0,0,0.6)" }}>
                ROOKIE OF THE YEAR
              </div>
              <LuggageDoodle color={theme.accent} bob={Math.sin(t * 5) * 10} />
              <div style={{ backgroundColor: "rgba(15,23,42,0.88)", border: `3px solid ${theme.accent}`, borderRadius: 20, padding: "14px 32px", color: "#F8FAFC", fontSize: 30, fontWeight: 700 }}>
                20.9 PPG · 5.5 RPG · 5.9 APG
              </div>
            </div>
          </AbsoluteFill>
        );

      case "wipe_cle_mia": {
        const wipePct = interpolate(localSec, [0.4, 1.05], [100, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        });
        return (
          <AbsoluteFill>
            {/* Miami revealed underneath */}
            <KenBurnsPhoto src={beat.image} progress={beatProgress} zoomFrom={1.0} zoomTo={1.08} objectPosition="50% 10%" brightness={0.86} />
            {/* Cleveland wiped off to the left */}
            <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - wipePct}% 0 0)` }}>
              <KenBurnsPhoto src={beat.prevImage ?? beat.image} progress={beatProgress} zoomFrom={1.0} zoomTo={1.06} objectPosition="50% 12%" brightness={0.82} />
            </div>
            {/* Glowing wipe seam line */}
            {wipePct > 2 && wipePct < 98 ? (
              <div style={{ position: "absolute", top: 0, bottom: 0, left: `${wipePct}%`, width: 14, backgroundColor: "#F9A01B", boxShadow: "0 0 36px #F9A01B", transform: "translateX(-50%)" }} />
            ) : null}
            <div style={{ position: "absolute", top: 1120, left: SAFE_LEFT, width: SAFE_WIDTH, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
              <div style={{ backgroundColor: "rgba(9,13,22,0.92)", border: `4px solid ${theme.accent}`, borderRadius: 24, padding: "16px 40px", color: "#FFFFFF", fontSize: 64, fontWeight: 900, letterSpacing: 4, boxShadow: "0 20px 44px rgba(0,0,0,0.65)" }}>
                CLE → MIA
              </div>
              <div style={{ backgroundColor: theme.primary, border: "2px solid #FFFFFF", borderRadius: 999, padding: "8px 26px", color: "#FFFFFF", fontSize: 28, fontWeight: 800, letterSpacing: 1.5 }}>
                2× MVP IN CLEVELAND
              </div>
            </div>
          </AbsoluteFill>
        );
      }

      case "rings_mia": {
        const ringCount = localSec < 0.75 ? 0 : localSec < 1.35 ? 1 : 2;
        return (
          <AbsoluteFill>
            <KenBurnsPhoto src={beat.image} progress={beatProgress} zoomFrom={1.0} zoomTo={1.06} panY={4} objectPosition="50% 4%" brightness={0.84} />
            <div style={{ position: "absolute", top: 1090, left: SAFE_LEFT, width: SAFE_WIDTH, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, transform: `scale(${cardPop})` }}>
              <div style={{ backgroundColor: "rgba(12,12,16,0.90)", border: `4px solid ${theme.accent}`, borderRadius: 28, padding: "20px 36px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, boxShadow: "0 20px 48px rgba(0,0,0,0.7)" }}>
                <div style={{ color: theme.accent, fontSize: 26, fontWeight: 800, letterSpacing: 2 }}>
                  BACK-TO-BACK · 2012 & 2013
                </div>
                <div style={{ display: "flex", gap: 18 }}>
                  {[0, 1, 2, 3].map((i) => (
                    <RingIcon key={i} lit={i < ringCount} color={theme.accent} size={66} />
                  ))}
                </div>
                <div style={{ color: "#FFFFFF", fontSize: 52, fontWeight: 900 }}>
                  RINGS: 0 → {ringCount}
                </div>
              </div>
            </div>
          </AbsoluteFill>
        );
      }

      case "rings_cle": {
        const ringCount = localSec < 0.65 ? 2 : 3;
        return (
          <AbsoluteFill>
            <LandscapeScoreboardPhoto
              src={beat.image}
              progress={beatProgress}
              accent={theme.accent}
              label="2016 NBA FINALS · CLEVELAND"
              localFrame={localFrame}
              fps={fps}
              flash
            />
            <div style={{ position: "absolute", top: 280, left: SAFE_LEFT, width: SAFE_WIDTH, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
              <div style={{ backgroundColor: theme.accent, color: "#280912", padding: "10px 30px", borderRadius: 999, fontSize: 32, fontWeight: 900, letterSpacing: 2 }}>
                2016 · CLE #1
              </div>
              <div style={{ display: "flex", gap: 16, backgroundColor: "rgba(38,10,18,0.92)", border: `3px solid ${theme.accent}`, borderRadius: 24, padding: "14px 30px" }}>
                {[0, 1, 2, 3].map((i) => (
                  <RingIcon key={i} lit={i < ringCount} color={theme.accent} size={62} />
                ))}
              </div>
            </div>
          </AbsoluteFill>
        );
      }

      case "wipe_cle_lal": {
        const wipePct = interpolate(localSec, [0, 0.55], [100, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        });
        return (
          <AbsoluteFill>
            <KenBurnsPhoto src={beat.image} progress={beatProgress} zoomFrom={1.0} zoomTo={1.08} panX={10} objectPosition="50% 10%" brightness={0.86} />
            {wipePct > 1 ? (
              <div style={{ position: "absolute", inset: 0, background: ERA_THEMES.cle_2016.bg, clipPath: `inset(0 ${100 - wipePct}% 0 0)` }} />
            ) : null}
            <div style={{ position: "absolute", top: 1090, left: SAFE_LEFT, width: SAFE_WIDTH, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, transform: `scale(${cardPop})` }}>
              <div style={{ backgroundColor: "rgba(30,12,51,0.92)", border: `4px solid ${theme.accent}`, borderRadius: 28, padding: "18px 36px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                <div style={{ color: "#FFFFFF", fontSize: 50, fontWeight: 900, letterSpacing: 3 }}>
                  CLE → LA LAKERS
                </div>
                <div style={{ display: "flex", gap: 16 }}>
                  {[0, 1, 2, 3].map((i) => (
                    <RingIcon key={i} lit color={theme.accent} size={60} />
                  ))}
                </div>
                <div style={{ color: theme.accent, fontSize: 40, fontWeight: 900, letterSpacing: 2 }}>
                  RINGS: 4 · 2020
                </div>
              </div>
            </div>
          </AbsoluteFill>
        );
      }

      case "kareem": {
        const score = Math.round(
          interpolate(localSec, [0.15, 1.45], [38350, 38388], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        );
        const passed = score >= 38388;
        return (
          <AbsoluteFill>
            <KenBurnsPhoto src={beat.image} progress={beatProgress} zoomFrom={1.06} zoomTo={1.14} panY={-12} objectPosition="50% 20%" brightness={0.70} />
            <div style={{ position: "absolute", top: 640, left: SAFE_LEFT, width: SAFE_WIDTH, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
              <div style={{ backgroundColor: passed ? theme.accent : "rgba(15,23,42,0.9)", color: passed ? "#1E0C33" : "#FFFFFF", border: `3px solid ${theme.accent}`, borderRadius: 999, padding: "12px 30px", fontSize: 30, fontWeight: 900, letterSpacing: 2 }}>
                {passed ? "#1 ALL-TIME SCORER" : "PASSING KAREEM (38,387)"}
              </div>
              <div style={{ backgroundColor: "rgba(15,10,28,0.92)", border: `6px solid ${theme.accent}`, borderRadius: 32, padding: "26px 46px", boxShadow: `0 0 46px ${theme.accent}66` }}>
                <div style={{ color: theme.accent, fontSize: 120, fontWeight: 900, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
                  {score.toLocaleString("en-US")}
                </div>
              </div>
              <div style={{ width: 680, height: 18, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 999, overflow: "hidden" }}>
                <div style={{ width: `${interpolate(score, [38350, 38388], [20, 100], { extrapolateRight: "clamp" })}%`, height: "100%", backgroundColor: theme.accent }} />
              </div>
            </div>
          </AbsoluteFill>
        );
      }

      case "points_40k": {
        const val = Math.round(
          interpolate(localSec, [0, 0.75], [39200, 40000], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          }),
        );
        const burst = interpolate(localSec, [0.45, 0.9, 1.4], [0, 0.55, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <AbsoluteFill>
            <KenBurnsPhoto src={beat.image} progress={beatProgress} zoomFrom={1.0} zoomTo={1.08} panY={-10} objectPosition="50% 25%" brightness={0.72} />
            {burst > 0 ? (
              <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 45%, rgba(253,185,39,0.85) 0%, transparent 65%)", opacity: burst }} />
            ) : null}
            <div style={{ position: "absolute", top: 610, left: SAFE_LEFT, width: SAFE_WIDTH, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, transform: `scale(${cardPop})` }}>
              <div style={{ backgroundColor: "#552583", border: `4px solid ${theme.accent}`, borderRadius: 999, padding: "10px 28px", color: "#FFFFFF", fontSize: 30, fontWeight: 900, letterSpacing: 2 }}>
                MARCH 2, 2024
              </div>
              <div style={{ backgroundColor: "rgba(18,8,34,0.92)", border: `6px solid ${theme.accent}`, borderRadius: 34, padding: "28px 46px", boxShadow: "0 0 64px rgba(253,185,39,0.72)" }}>
                <div style={{ color: theme.accent, fontSize: 122, fontWeight: 900, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
                  {val.toLocaleString("en-US")}
                </div>
                <div style={{ color: "#FFFFFF", fontSize: 44, fontWeight: 900, textAlign: "center", letterSpacing: 6, marginTop: 8 }}>
                  POINTS · FIRST EVER
                </div>
              </div>
            </div>
          </AbsoluteFill>
        );
      }

      case "paris_gold": {
        const shimmerX = interpolate(localSec, [0.1, 1.3], [-300, 950], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <AbsoluteFill>
            <KenBurnsPhoto src={beat.image} progress={beatProgress} zoomFrom={1.0} zoomTo={1.08} panX={-8} objectPosition="50% 8%" brightness={0.86} />
            <div style={{ position: "absolute", top: 1140, left: SAFE_LEFT, width: SAFE_WIDTH, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, transform: `scale(${cardPop})` }}>
              <div style={{ position: "relative", overflow: "hidden", backgroundColor: "#FFD700", color: "#0A1D4D", borderRadius: 24, padding: "16px 40px", fontSize: 52, fontWeight: 900, letterSpacing: 3, boxShadow: "0 18px 40px rgba(0,0,0,0.6)" }}>
                2024 GOLD · PARIS
                <div style={{ position: "absolute", top: 0, bottom: 0, left: shimmerX, width: 120, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)", transform: "skewX(-20deg)" }} />
              </div>
              <div style={{ backgroundColor: "rgba(10,29,77,0.92)", border: "3px solid #FFFFFF", borderRadius: 999, padding: "8px 26px", color: "#FFFFFF", fontSize: 28, fontWeight: 800, letterSpacing: 2 }}>
                3RD OLYMPIC GOLD MEDAL
              </div>
            </div>
          </AbsoluteFill>
        );
      }

      case "hof":
        return (
          <AbsoluteFill>
            <LandscapeScoreboardPhoto
              src={beat.image}
              progress={beatProgress}
              accent={theme.accent}
              label="2008 BEIJING · 'REDEEM TEAM'"
              localFrame={localFrame}
              fps={fps}
              flash
            />
            <div style={{ position: "absolute", top: 285, left: SAFE_LEFT, width: SAFE_WIDTH, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
              <div style={{ backgroundColor: theme.accent, color: "#071330", padding: "12px 34px", borderRadius: 999, fontSize: 34, fontWeight: 900, letterSpacing: 2 }}>
                SEPT 2025 · HALL OF FAME
              </div>
              <div style={{ backgroundColor: "rgba(7,19,48,0.92)", border: `3px solid ${theme.accent}`, borderRadius: 18, padding: "10px 28px", color: "#FFFFFF", fontSize: 30, fontWeight: 800, letterSpacing: 1.5 }}>
                HOF · &apos;08 REDEEM TEAM
              </div>
            </div>
          </AbsoluteFill>
        );

      case "phi_jersey": {
        const wipePct = interpolate(localSec, [0, 0.5], [100, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        });
        return (
          <AbsoluteFill style={{ background: theme.bg }}>
            <CourtGridBackdrop accent="#FFFFFF" opacity={0.14} />
            {wipePct > 1 ? (
              <div style={{ position: "absolute", inset: 0, background: ERA_THEMES.lal.bg, clipPath: `inset(0 ${100 - wipePct}% 0 0)` }} />
            ) : null}
            <div style={{ position: "absolute", top: 300, left: SAFE_LEFT, width: SAFE_WIDTH, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, transform: `scale(${cardPop})` }}>
              <div style={{ backgroundColor: "#ED174C", color: "#FFFFFF", border: "3px solid #FFFFFF", borderRadius: 999, padding: "10px 30px", fontSize: 30, fontWeight: 900, letterSpacing: 2 }}>
                YEAR 24 · AGE 42 ON DEC 30
              </div>
              <SixersJerseyCard localFrame={localFrame} fps={fps} />
              <div style={{ backgroundColor: "rgba(4,26,51,0.92)", border: "3px solid #006BB6", borderRadius: 18, padding: "10px 28px", color: "#F8FAFC", fontSize: 28, fontWeight: 800, letterSpacing: 2 }}>
                LAL → PHILADELPHIA 76ERS
              </div>
            </div>
          </AbsoluteFill>
        );
      }

      case "stats_2026": {
        const games = Math.round(
          interpolate(localSec, [0, 1.15], [1200, 1622], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          }),
        );
        const pts = Math.round(
          interpolate(localSec, [0.15, 1.5], [38387, 43440], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          }),
        );
        return (
          <AbsoluteFill>
            <KenBurnsPhoto src={beat.image} progress={beatProgress} zoomFrom={1.04} zoomTo={1.10} objectPosition="50% 25%" brightness={0.28} />
            <CourtGridBackdrop accent="#006BB6" opacity={0.22} />
            <div style={{ position: "absolute", top: 440, left: SAFE_LEFT, width: SAFE_WIDTH, display: "flex", flexDirection: "column", alignItems: "center", gap: 30, transform: `scale(${cardPop})` }}>
              <div style={{ color: "#FFFFFF", fontSize: 34, fontWeight: 900, letterSpacing: 3 }}>
                CAREER TOTALS · LATE DEC 2026
              </div>
              {/* Games bar card */}
              <div style={{ width: 800, backgroundColor: "rgba(4,26,51,0.92)", border: "4px solid #006BB6", borderRadius: 28, padding: "26px 36px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <span style={{ color: "#CBD5E1", fontSize: 34, fontWeight: 800 }}>GAMES</span>
                  <span style={{ color: "#38BDF8", fontSize: 96, fontWeight: 900, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
                    {games.toLocaleString("en-US")}
                  </span>
                </div>
                <div style={{ marginTop: 14, width: "100%", height: 16, backgroundColor: "rgba(255,255,255,0.16)", borderRadius: 999, overflow: "hidden" }}>
                  <div style={{ width: `${(games / 1650) * 100}%`, height: "100%", backgroundColor: "#38BDF8" }} />
                </div>
              </div>
              {/* Points bar card */}
              <div style={{ width: 800, backgroundColor: "rgba(4,26,51,0.92)", border: "4px solid #ED174C", borderRadius: 28, padding: "26px 36px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <span style={{ color: "#CBD5E1", fontSize: 34, fontWeight: 800 }}>POINTS</span>
                  <span style={{ color: "#FFD60A", fontSize: 88, fontWeight: 900, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
                    {pts.toLocaleString("en-US")}+
                  </span>
                </div>
                <div style={{ marginTop: 14, width: "100%", height: 16, backgroundColor: "rgba(255,255,255,0.16)", borderRadius: 999, overflow: "hidden" }}>
                  <div style={{ width: `${(pts / 44000) * 100}%`, height: "100%", backgroundColor: "#FFD60A" }} />
                </div>
              </div>
            </div>
          </AbsoluteFill>
        );
      }

      case "cta":
      default:
        return (
          <AbsoluteFill>
            {/* Split screen Year 01 vs Year 24 */}
            <div style={{ position: "absolute", top: 0, left: 0, width: "50%", height: "100%", overflow: "hidden" }}>
              <KenBurnsPhoto src={beat.image} progress={beatProgress} zoomFrom={1.0} zoomTo={1.06} objectPosition="48% 18%" brightness={0.58} />
              <div style={{ position: "absolute", top: 1090, left: 60, backgroundColor: "rgba(42,11,20,0.92)", border: "3px solid #FFB81C", borderRadius: 14, padding: "8px 20px", color: "#FFB81C", fontSize: 28, fontWeight: 900 }}>
                YR 01 · 2003
              </div>
            </div>
            <div style={{ position: "absolute", top: 0, right: 0, width: "50%", height: "100%", overflow: "hidden" }}>
              <KenBurnsPhoto src={beat.image2 ?? beat.image} progress={beatProgress} zoomFrom={1.06} zoomTo={1.0} objectPosition="46% 6%" brightness={0.58} />
              <div style={{ position: "absolute", top: 1090, right: 128, backgroundColor: "rgba(7,19,48,0.92)", border: "3px solid #FFD60A", borderRadius: 14, padding: "8px 20px", color: "#FFD60A", fontSize: 28, fontWeight: 900 }}>
                YR 24 · 2026
              </div>
            </div>
            <div style={{ position: "absolute", top: 0, bottom: 0, left: "50%", width: 8, backgroundColor: "#FFD60A", transform: "translateX(-50%)", boxShadow: "0 0 28px #FFD60A" }} />
            <div style={{ position: "absolute", top: 820, left: SAFE_LEFT, width: SAFE_WIDTH, display: "flex", flexDirection: "column", alignItems: "center", gap: 22, transform: `scale(${cardPop})` }}>
              <div style={{ backgroundColor: "#FFD60A", color: "#090D16", padding: "18px 42px", borderRadius: 24, fontSize: 58, fontWeight: 900, textAlign: "center", boxShadow: "0 20px 50px rgba(0,0,0,0.72)" }}>
                WHICH MILESTONE? ↓
              </div>
              <div style={{ backgroundColor: "rgba(9,13,22,0.92)", border: "3px solid #FFD60A", borderRadius: 999, padding: "12px 34px", color: "#FFFFFF", fontSize: 38, fontWeight: 800, letterSpacing: 1.5 }}>
                @maratha
              </div>
            </div>
          </AbsoluteFill>
        );
    }
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#090D16", fontFamily, overflow: "hidden" }}>
      {renderVisual()}

      {/* Top & bottom gradient scrims for guaranteed HUD + subtitle readability */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(2,6,23,0.68) 0%, rgba(2,6,23,0) 24%, rgba(2,6,23,0) 64%, rgba(2,6,23,0.86) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Safe-zone progress bar (top 144px, clears top 140px & right 120px) */}
      <div
        style={{
          position: "absolute",
          top: 144,
          left: SAFE_LEFT,
          width: SAFE_WIDTH,
          height: 8,
          backgroundColor: "rgba(255,255,255,0.22)",
          borderRadius: 999,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${totalProgress * 100}%`,
            height: "100%",
            backgroundColor: theme.accent,
          }}
        />
      </div>

      {/* Persistent Top-Left Year HUD Badge (top: 170px, left: 56px) */}
      <div
        style={{
          position: "absolute",
          top: 170,
          left: SAFE_LEFT,
          display: "flex",
          alignItems: "center",
          gap: 12,
          backgroundColor: theme.badgeBg,
          border: `3px solid ${theme.accent}`,
          borderRadius: 16,
          padding: "10px 22px",
          boxShadow: "0 10px 26px rgba(0,0,0,0.55)",
        }}
      >
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: 999,
            backgroundColor: theme.accent,
          }}
        />
        <span
          style={{
            color: "#FFFFFF",
            fontSize: 30,
            fontWeight: 900,
            letterSpacing: 1.5,
          }}
        >
          {beat.yearHud}
        </span>
      </div>

      {/* Subtle Era Tag (right edge strictly <= 956px, clearing right 120px UI) */}
      <div
        style={{
          position: "absolute",
          top: 172,
          right: 124,
          backgroundColor: "rgba(9,13,22,0.82)",
          border: "2px solid rgba(255,255,255,0.3)",
          borderRadius: 14,
          padding: "10px 18px",
          color: theme.accent,
          fontSize: 24,
          fontWeight: 800,
          letterSpacing: 1.5,
        }}
      >
        {theme.label}
      </div>

      {/* Burned-in 3–5 word max subtitles in strict safe zone (bottom 268px > 220px) */}
      {activeChunk ? (
        <div
          style={{
            position: "absolute",
            left: SAFE_LEFT,
            width: SAFE_WIDTH,
            bottom: 268,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              maxWidth: 820,
              color: "#FFFFFF",
              fontSize: 64,
              fontWeight: 900,
              lineHeight: 1.18,
              textAlign: "center",
              WebkitTextStroke: "5px #020617",
              paintOrder: "stroke fill",
              textShadow: "0 8px 0 #020617, 0 14px 28px rgba(0,0,0,0.8)",
              transform: `scale(${chunkScale})`,
            }}
          >
            {renderChunk(activeChunk.text)}
          </div>
        </div>
      ) : null}

      {/* Watermark handle cleanly above 220px bottom edge on non-CTA beats */}
      {beat.cardType !== "cta" ? (
        <div
          style={{
            position: "absolute",
            left: SAFE_LEFT,
            width: SAFE_WIDTH,
            bottom: 226,
            textAlign: "center",
            color: "rgba(255,255,255,0.72)",
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 1,
          }}
        >
          @maratha
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
