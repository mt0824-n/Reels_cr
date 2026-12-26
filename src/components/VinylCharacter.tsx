import React from "react";
import type { CharacterPose } from "../types";

type VinylCharacterProps = {
  readonly position: [number, number, number];
  readonly rotationY?: number;
  readonly shirtColor: string;
  readonly skinColor?: string;
  readonly hairColor?: string;
  readonly pantsColor?: string;
  readonly heightScale?: number;
  readonly pose: CharacterPose;
  readonly hasGlasses?: boolean;
  readonly hasBadge?: boolean;
  readonly frame: number;
  readonly fps: number;
  readonly phaseOffset?: number;
};

/**
 * Reusable glossy vinyl-toy / capsule-body 3D character.
 * 100% deterministic — driven exclusively by Remotion's `frame` and `fps`
 * (zero useFrame() calls, zero generative morphing artifacts).
 */
export const VinylCharacter: React.FC<VinylCharacterProps> = ({
  position,
  rotationY = 0,
  shirtColor,
  skinColor = "#F5D0B5",
  hairColor = "#1F2937",
  pantsColor = "#1E293B",
  heightScale = 1,
  pose,
  hasGlasses = false,
  hasBadge = true,
  frame,
  fps,
  phaseOffset = 0,
}) => {
  const t = frame / fps + phaseOffset;

  // Deterministic breathing & idle bob
  const idleBob = Math.sin(t * 3.4) * 0.035;
  const celebrateJump =
    pose === "celebrate" ? Math.abs(Math.sin(t * 6.5)) * 0.28 : 0;
  const shockShake =
    pose === "shock" ? Math.sin(t * 28) * 0.035 : 0;

  // Deterministic eye blink every ~3.2s
  const blinkPhase = (t % 3.2) / 3.2;
  const eyeScaleY = pose === "shock" ? 1.25 : blinkPhase > 0.94 ? 0.14 : 1;

  // Arm angles per pose
  let leftArmZ = 0.22 + Math.sin(t * 2.8) * 0.05;
  let rightArmZ = -0.22 - Math.sin(t * 2.8) * 0.05;
  let rightArmX = 0;

  if (pose === "wave") {
    rightArmZ = -2.3 + Math.sin(t * 10) * 0.32;
    rightArmX = -0.2;
  } else if (pose === "shock") {
    leftArmZ = 2.15 + Math.sin(t * 14) * 0.08;
    rightArmZ = -2.15 - Math.sin(t * 14) * 0.08;
  } else if (pose === "celebrate") {
    leftArmZ = 2.65 + Math.sin(t * 9) * 0.12;
    rightArmZ = -2.65 - Math.sin(t * 9) * 0.12;
  } else if (pose === "talk") {
    rightArmZ = -0.55 + Math.sin(t * 6.2) * 0.22;
    rightArmX = -0.35;
    leftArmZ = 0.35 + Math.cos(t * 4.1) * 0.12;
  }

  // Head nod / tilt
  const headTiltZ =
    pose === "talk"
      ? Math.sin(t * 3.8) * 0.06
      : pose === "shock"
        ? Math.sin(t * 18) * 0.04
        : Math.sin(t * 1.9) * 0.03;

  const mouthHeight =
    pose === "shock"
      ? 0.14
      : pose === "talk"
        ? 0.04 + Math.abs(Math.sin(t * 12)) * 0.065
        : pose === "celebrate"
          ? 0.11
          : 0.03;

  return (
    <group
      position={[position[0] + shockShake, position[1] + celebrateJump, position[2]]}
      rotation={[0, rotationY, 0]}
      scale={[1, heightScale, 1]}
    >
      {/* Shoes */}
      <mesh position={[-0.16, 0.08, 0.05]} castShadow>
        <boxGeometry args={[0.2, 0.16, 0.32]} />
        <meshStandardMaterial color="#0F172A" roughness={0.35} />
      </mesh>
      <mesh position={[0.16, 0.08, 0.05]} castShadow>
        <boxGeometry args={[0.2, 0.16, 0.32]} />
        <meshStandardMaterial color="#0F172A" roughness={0.35} />
      </mesh>

      {/* Legs */}
      <mesh position={[-0.16, 0.42, 0]} castShadow>
        <capsuleGeometry args={[0.11, 0.38, 12, 16]} />
        <meshStandardMaterial color={pantsColor} roughness={0.45} />
      </mesh>
      <mesh position={[0.16, 0.42, 0]} castShadow>
        <capsuleGeometry args={[0.11, 0.38, 12, 16]} />
        <meshStandardMaterial color={pantsColor} roughness={0.45} />
      </mesh>

      {/* Torso + head move gently with idle breathing */}
      <group position={[0, idleBob, 0]}>
        {/* Capsule torso */}
        <mesh position={[0, 1.02, 0]} castShadow>
          <capsuleGeometry args={[0.31, 0.44, 16, 24]} />
          <meshStandardMaterial color={shirtColor} roughness={0.3} metalness={0.05} />
        </mesh>

        {/* Subtle collar */}
        <mesh position={[0, 1.38, 0.04]} rotation={[0.25, 0, 0]}>
          <torusGeometry args={[0.18, 0.045, 10, 24]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
        </mesh>

        {/* Optional office ID badge */}
        {hasBadge ? (
          <group position={[0.12, 1.04, 0.31]}>
            <mesh>
              <boxGeometry args={[0.15, 0.2, 0.03]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.05, 0.018]}>
              <boxGeometry args={[0.11, 0.05, 0.01]} />
              <meshStandardMaterial color="#EF4444" roughness={0.3} />
            </mesh>
          </group>
        ) : null}

        {/* Left arm */}
        <group position={[-0.38, 1.24, 0]} rotation={[0, 0, leftArmZ]}>
          <mesh position={[0, -0.24, 0]} castShadow>
            <capsuleGeometry args={[0.095, 0.3, 10, 14]} />
            <meshStandardMaterial color={shirtColor} roughness={0.32} />
          </mesh>
          <mesh position={[0, -0.46, 0]} castShadow>
            <sphereGeometry args={[0.095, 14, 14]} />
            <meshStandardMaterial color={skinColor} roughness={0.28} />
          </mesh>
        </group>

        {/* Right arm */}
        <group position={[0.38, 1.24, 0]} rotation={[rightArmX, 0, rightArmZ]}>
          <mesh position={[0, -0.24, 0]} castShadow>
            <capsuleGeometry args={[0.095, 0.3, 10, 14]} />
            <meshStandardMaterial color={shirtColor} roughness={0.32} />
          </mesh>
          <mesh position={[0, -0.46, 0]} castShadow>
            <sphereGeometry args={[0.095, 14, 14]} />
            <meshStandardMaterial color={skinColor} roughness={0.28} />
          </mesh>
        </group>

        {/* Oversized vinyl-toy head (counter-scaled on Y so head stays round when character stretches) */}
        <group
          position={[0, 1.88, 0]}
          rotation={[0, 0, headTiltZ]}
          scale={[1, 1 / Math.max(0.75, Math.pow(heightScale, 0.6)), 1]}
        >
          {/* Head sphere */}
          <mesh castShadow>
            <sphereGeometry args={[0.48, 28, 28]} />
            <meshStandardMaterial color={skinColor} roughness={0.26} metalness={0.02} />
          </mesh>

          {/* Hair cap */}
          <mesh position={[0, 0.14, -0.04]} castShadow>
            <sphereGeometry args={[0.47, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.54]} />
            <meshStandardMaterial color={hairColor} roughness={0.42} />
          </mesh>

          {/* Blush cheeks */}
          <mesh position={[-0.26, -0.07, 0.38]} scale={[1.2, 0.65, 0.35]}>
            <sphereGeometry args={[0.075, 12, 12]} />
            <meshStandardMaterial color="#FCA5A5" roughness={0.5} />
          </mesh>
          <mesh position={[0.26, -0.07, 0.38]} scale={[1.2, 0.65, 0.35]}>
            <sphereGeometry args={[0.075, 12, 12]} />
            <meshStandardMaterial color="#FCA5A5" roughness={0.5} />
          </mesh>

          {/* Eyes */}
          <mesh position={[-0.16, 0.04, 0.43]} scale={[1, eyeScaleY, 0.55]}>
            <sphereGeometry args={[0.058, 14, 14]} />
            <meshStandardMaterial color="#0F172A" roughness={0.1} />
          </mesh>
          <mesh position={[0.16, 0.04, 0.43]} scale={[1, eyeScaleY, 0.55]}>
            <sphereGeometry args={[0.058, 14, 14]} />
            <meshStandardMaterial color="#0F172A" roughness={0.1} />
          </mesh>

          {/* Eye catchlights */}
          <mesh position={[-0.14, 0.06, 0.465]}>
            <sphereGeometry args={[0.017, 8, 8]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[0.18, 0.06, 0.465]}>
            <sphereGeometry args={[0.017, 8, 8]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>

          {/* Optional glasses */}
          {hasGlasses ? (
            <group position={[0, 0.04, 0.465]}>
              <mesh position={[-0.16, 0, 0]}>
                <torusGeometry args={[0.1, 0.018, 10, 24]} />
                <meshStandardMaterial color="#111827" roughness={0.25} metalness={0.4} />
              </mesh>
              <mesh position={[0.16, 0, 0]}>
                <torusGeometry args={[0.1, 0.018, 10, 24]} />
                <meshStandardMaterial color="#111827" roughness={0.25} metalness={0.4} />
              </mesh>
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[0.12, 0.022, 0.022]} />
                <meshStandardMaterial color="#111827" roughness={0.25} metalness={0.4} />
              </mesh>
            </group>
          ) : null}

          {/* Mouth */}
          <mesh position={[0, -0.15, 0.43]} scale={[1, 1, 0.4]}>
            <boxGeometry args={[0.16, mouthHeight, 0.08]} />
            <meshStandardMaterial color="#7C2D12" roughness={0.4} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
