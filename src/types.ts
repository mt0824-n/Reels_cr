import { z } from "zod";

export const LanguageSchema = z.enum(["en", "yue", "zh"]);
export type ReelLanguage = z.infer<typeof LanguageSchema>;

export const CameraPresetSchema = z.enum([
  "establishing",
  "closeup",
  "ruler",
  "side",
  "dramatic",
]);
export type CameraPreset = z.infer<typeof CameraPresetSchema>;

export const CharacterPoseSchema = z.enum([
  "idle",
  "wave",
  "shock",
  "talk",
  "celebrate",
]);
export type CharacterPose = z.infer<typeof CharacterPoseSchema>;

export const SceneMoodSchema = z.enum([
  "office-day",
  "sunset-lobby",
  "night-street",
  "studio-warm",
]);
export type SceneMood = z.infer<typeof SceneMoodSchema>;

export const HudPillSchema = z.object({
  label: z.string(),
  value: z.string().optional(),
  color: z.string().optional(),
});

export const BeatSchema = z.object({
  id: z.string(),
  durationSec: z.number().positive(),
  speaker: z.string().optional(),
  displayText: z.string(),
  highlightWord: z.string().optional(),
  ttsText: z.string(),
  camera: CameraPresetSchema.default("establishing"),
  pose: CharacterPoseSchema.default("talk"),
  heightMeters: z.number().positive().default(1.65),
  metricLabel: z.string().optional(),
  metricValue: z.string().optional(),
  backdropTitle: z.string().optional(),
  mood: SceneMoodSchema.optional(),
});

export type Beat = z.infer<typeof BeatSchema>;

export const ReelPropsSchema = z.object({
  episodeId: z.string(),
  archetype: z.enum(["vinyl-3d", "stick-hud"]).default("vinyl-3d"),
  language: LanguageSchema.default("en"),
  handle: z.string().default("@your.studio"),
  seriesTag: z.string().default("WHAT IF"),
  title: z.string(),
  ctaText: z.string().optional(),
  audioFile: z.string().default(""),
  accentColor: z.string().default("#FFD60A"),
  characterColor: z.string().default("#3B82F6"),
  secondaryColor: z.string().default("#F97316"),
  showHeightRuler: z.boolean().default(true),
  showCoworker: z.boolean().default(true),
  beats: z.array(BeatSchema).min(1),
});

export type ReelProps = z.infer<typeof ReelPropsSchema>;

export function getTotalDurationFrames(beats: readonly Beat[], fps: number): number {
  const totalSec = beats.reduce((sum, beat) => sum + beat.durationSec, 0);
  return Math.max(fps, Math.ceil(totalSec * fps));
}

export function getActiveBeat(
  beats: readonly Beat[],
  frame: number,
  fps: number,
): { beat: Beat; index: number; localFrame: number; beatFrames: number } {
  let cursor = 0;
  for (let i = 0; i < beats.length; i++) {
    const beat = beats[i];
    const beatFrames = Math.max(1, Math.round(beat.durationSec * fps));
    if (frame < cursor + beatFrames || i === beats.length - 1) {
      return {
        beat,
        index: i,
        localFrame: Math.max(0, Math.min(frame - cursor, beatFrames)),
        beatFrames,
      };
    }
    cursor += beatFrames;
  }
  const fallback = beats[0];
  return { beat: fallback, index: 0, localFrame: 0, beatFrames: Math.max(1, Math.round(fallback.durationSec * fps)) };
}
