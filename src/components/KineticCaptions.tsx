import React from "react";
import { Easing, interpolate } from "remotion";

type KineticCaptionsProps = {
  readonly text: string;
  readonly highlightWord?: string;
  readonly speaker?: string;
  readonly localFrame: number;
  readonly fps: number;
  readonly accentColor: string;
  readonly fontFamily: string;
};

export const KineticCaptions: React.FC<KineticCaptionsProps> = ({
  text,
  highlightWord,
  speaker,
  localFrame,
  fps,
  accentColor,
  fontFamily,
}) => {
  const popScale = interpolate(localFrame, [0, 0.2 * fps], [0.88, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 14, stiffness: 220 }),
  });

  const popOpacity = interpolate(localFrame, [0, 0.12 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const renderHighlighted = () => {
    if (!highlightWord || !text.includes(highlightWord)) {
      return text;
    }
    const parts = text.split(highlightWord);
    return (
      <>
        {parts.map((part, i) => (
          <React.Fragment key={i}>
            {part}
            {i < parts.length - 1 ? (
              <span style={{ color: accentColor }}>{highlightWord}</span>
            ) : null}
          </React.Fragment>
        ))}
      </>
    );
  };

  return (
    <div
      style={{
        position: "absolute",
        left: 84,
        right: 84,
        bottom: 240,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
        fontFamily,
        pointerEvents: "none",
        opacity: popOpacity,
        scale: popScale,
      }}
    >
      {speaker ? (
        <div
          style={{
            backgroundColor: "rgba(17, 24, 39, 0.92)",
            color: accentColor,
            padding: "8px 22px",
            borderRadius: 999,
            border: `2px solid ${accentColor}`,
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: 1.4,
            textTransform: "uppercase",
          }}
        >
          {speaker}
        </div>
      ) : null}

      <div
        style={{
          color: "#FFFFFF",
          fontSize: 64,
          fontWeight: 800,
          lineHeight: 1.24,
          textAlign: "center",
          WebkitTextStroke: "4px #0F172A",
          paintOrder: "stroke fill",
          textShadow:
            "0 8px 0 #0F172A, 0 14px 28px rgba(0, 0, 0, 0.65)",
          maxWidth: 910,
          overflowWrap: "break-word",
        }}
      >
        {renderHighlighted()}
      </div>
    </div>
  );
};
