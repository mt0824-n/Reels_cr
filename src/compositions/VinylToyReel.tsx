import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { Audio } from "@remotion/media";
import { useThree } from "@react-three/fiber";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { VinylCharacter } from "../components/VinylCharacter";
import { HudOverlay } from "../components/HudOverlay";
import { KineticCaptions } from "../components/KineticCaptions";
import { getFontFamily } from "../fonts";
import { getActiveBeat, type CameraPreset, type ReelProps } from "../types";

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  establishing: { pos: [0.05, 2.35, 8.4], target: [-0.05, 1.35, 0] },
  closeup: { pos: [-0.25, 2.1, 4.6], target: [-0.4, 1.75, 0] },
  ruler: { pos: [0.35, 2.05, 7.2], target: [-0.35, 1.45, 0] },
  side: { pos: [4.2, 2.2, 6.1], target: [-0.05, 1.4, 0] },
  dramatic: { pos: [-1.75, 1.45, 6.4], target: [-0.1, 1.65, 0] },
};

const CameraRig: React.FC<{
  readonly preset: CameraPreset;
  readonly localFrame: number;
  readonly beatFrames: number;
}> = ({ preset, localFrame, beatFrames }) => {
  const { camera } = useThree();
  const base = CAMERA_PRESETS[preset];
  const drift = interpolate(localFrame, [0, Math.max(1, beatFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });

  // Gentle push-in inside every shot so the frame always feels alive
  camera.position.set(
    base.pos[0] + drift * 0.18,
    base.pos[1] + Math.sin(drift * Math.PI) * 0.06,
    base.pos[2] - drift * 0.42,
  );
  camera.lookAt(base.target[0], base.target[1], base.target[2]);
  return null;
};

const HeightRuler: React.FC = () => {
  const ticks = Array.from({ length: 14 }, (_, i) => i);
  return (
    <group position={[-1.32, 0, -0.55]}>
      {/* Wooden backing board */}
      <mesh position={[0, 1.65, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.52, 3.3, 0.08]} />
        <meshStandardMaterial color="#D6A46E" roughness={0.62} />
      </mesh>
      {/* Trim frame */}
      <mesh position={[0, 3.32, 0.01]}>
        <boxGeometry args={[0.58, 0.08, 0.1]} />
        <meshStandardMaterial color="#92400E" roughness={0.5} />
      </mesh>
      {/* Ruler tick marks */}
      {ticks.map((idx) => (
        <mesh
          key={idx}
          position={[idx % 2 === 0 ? 0.12 : 0.16, 0.4 + idx * 0.22, 0.045]}
        >
          <boxGeometry args={[idx % 2 === 0 ? 0.22 : 0.13, 0.025, 0.01]} />
          <meshBasicMaterial color="#1E293B" />
        </mesh>
      ))}
    </group>
  );
};

export const VinylToyReel: React.FC<ReelProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const fontFamily = getFontFamily(props.language);
  const { beat, index, localFrame, beatFrames } = getActiveBeat(
    props.beats,
    frame,
    fps,
  );

  // Smooth height interpolation between previous beat and current beat
  const prevHeight =
    index > 0 ? props.beats[index - 1].heightMeters : beat.heightMeters;
  const currentHeightMeters = interpolate(
    localFrame,
    [0, Math.min(beatFrames, 0.55 * fps)],
    [prevHeight, beat.heightMeters],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.spring({ damping: 12, stiffness: 160 }),
    },
  );
  const mainScale = currentHeightMeters / 1.65;

  const progress = frame / Math.max(1, durationInFrames - 1);

  return (
    <AbsoluteFill style={{ backgroundColor: "#E2E8F0" }}>
      {props.audioFile ? <Audio src={staticFile(props.audioFile)} /> : null}

      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ fov: 48, near: 0.1, far: 100, position: [0.05, 2.35, 8.4] }}
      >
        <color attach="background" args={["#DBEAFE"]} />
        <fog attach="fog" args={["#DBEAFE", 9, 22]} />

        <CameraRig
          preset={beat.camera}
          localFrame={localFrame}
          beatFrames={beatFrames}
        />

        {/* Soft studio 3-point lighting */}
        <ambientLight intensity={0.62} />
        <hemisphereLight args={["#F8FAFC", "#CBD5E1", 0.7]} />
        <directionalLight
          position={[4.5, 7, 5]}
          intensity={1.55}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight position={[-4, 3, -3]} intensity={0.5} color="#FEF3C7" />

        {/* Studio floor & curved-feel backdrop wall */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[28, 28]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.78} />
        </mesh>
        <mesh position={[0, 4.5, -2.8]} receiveShadow>
          <boxGeometry args={[20, 9, 0.3]} />
          <meshStandardMaterial color="#EFF6FF" roughness={0.9} />
        </mesh>
        {/* Subtle accent baseboard */}
        <mesh position={[0, 0.14, -2.62]}>
          <boxGeometry args={[20, 0.28, 0.1]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.6} />
        </mesh>

        {/* Optional height ruler prop (great for 'what if' growth reels) */}
        {props.showHeightRuler ? <HeightRuler /> : null}

        {/* Main protagonist */}
        <VinylCharacter
          position={[props.showCoworker ? -0.45 : 0, 0, 0]}
          rotationY={props.showCoworker ? 0.2 : 0}
          shirtColor={props.characterColor}
          heightScale={mainScale}
          pose={beat.pose}
          hasBadge
          frame={frame}
          fps={fps}
        />

        {/* Secondary coworker / sidekick */}
        {props.showCoworker ? (
          <VinylCharacter
            position={[0.78, 0, -0.25]}
            rotationY={-0.36}
            shirtColor={props.secondaryColor}
            hairColor="#334155"
            heightScale={1.0}
            pose={beat.pose === "shock" ? "shock" : "idle"}
            hasGlasses
            hasBadge={false}
            frame={frame}
            fps={fps}
            phaseOffset={1.1}
          />
        ) : null}
      </ThreeCanvas>

      {/* Soft bottom vignette so bold white/yellow captions pop clearly */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(15,23,42,0.52) 0%, rgba(15,23,42,0) 28%, rgba(15,23,42,0) 58%, rgba(15,23,42,0.72) 100%)",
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
