import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

type HudOverlayProps = {
  readonly seriesTag: string;
  readonly title: string;
  readonly handle: string;
  readonly accentColor: string;
  readonly fontFamily: string;
  readonly metricLabel?: string;
  readonly metricValue?: string;
  readonly progress: number;
};

export const HudOverlay: React.FC<HudOverlayProps> = ({
  seriesTag,
  title,
  handle,
  accentColor,
  fontFamily,
  metricLabel,
  metricValue,
  progress,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerOpacity = interpolate(frame, [0, 0.35 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        fontFamily,
      }}
    >
      {/* Progress bar at top safe margin */}
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 80,
          right: 80,
          height: 8,
          borderRadius: 999,
          backgroundColor: "rgba(255, 255, 255, 0.22)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${Math.min(100, Math.max(0, progress * 100))}%`,
            backgroundColor: accentColor,
            borderRadius: 999,
          }}
        />
      </div>

      {/* Top HUD bar */}
      <div
        style={{
          position: "absolute",
          top: 124,
          left: 80,
          right: 80,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 16,
          opacity: headerOpacity,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div
            style={{
              display: "inline-flex",
              alignSelf: "flex-start",
              backgroundColor: accentColor,
              color: "#111827",
              padding: "10px 22px",
              borderRadius: 999,
              fontSize: 30,
              fontWeight: 800,
              letterSpacing: 1.5,
              textTransform: "uppercase",
              boxShadow: "0 8px 24px rgba(0,0,0,0.28)",
            }}
          >
            {seriesTag}
          </div>
          <div
            style={{
              color: "#FFFFFF",
              fontSize: 44,
              fontWeight: 800,
              lineHeight: 1.15,
              textShadow: "0 4px 16px rgba(0,0,0,0.65)",
              maxWidth: 640,
            }}
          >
            {title}
          </div>
        </div>

        {metricValue ? (
          <div
            style={{
              backgroundColor: "rgba(15, 23, 42, 0.86)",
              border: `3px solid ${accentColor}`,
              borderRadius: 24,
              padding: "16px 26px",
              textAlign: "right",
              boxShadow: "0 12px 32px rgba(0,0,0,0.35)",
              minWidth: 210,
            }}
          >
            {metricLabel ? (
              <div
                style={{
                  color: "rgba(255,255,255,0.75)",
                  fontSize: 24,
                  fontWeight: 700,
                  marginBottom: 4,
                  letterSpacing: 0.8,
                }}
              >
                {metricLabel}
              </div>
            ) : null}
            <div
              style={{
                color: accentColor,
                fontSize: 52,
                fontWeight: 800,
                lineHeight: 1,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {metricValue}
            </div>
          </div>
        ) : null}
      </div>

      {/* Subtle watermark handle */}
      <div
        style={{
          position: "absolute",
          bottom: 120,
          left: 0,
          right: 0,
          textAlign: "center",
          color: "rgba(255,255,255,0.58)",
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: 1,
          textShadow: "0 2px 8px rgba(0,0,0,0.55)",
        }}
      >
        {handle}
      </div>
    </div>
  );
};
