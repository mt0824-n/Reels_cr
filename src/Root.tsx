import React from "react";
import { type CalculateMetadataFunction, Composition, Folder } from "remotion";
import { VinylToyReel } from "./compositions/VinylToyReel";
import { StickHudReel } from "./compositions/StickHudReel";
import {
  LEBRON_DURATION_FRAMES,
  LebronStickHudReel,
} from "./compositions/LebronStickHudReel";
import { getTotalDurationFrames, type ReelProps } from "./types";

const FPS = 30;
const WIDTH = 1080;
const HEIGHT = 1920;

const calculateReelMetadata: CalculateMetadataFunction<ReelProps> = async ({
  props,
}) => {
  return {
    durationInFrames: getTotalDurationFrames(props.beats, FPS),
    defaultOutName: `${props.episodeId}.mp4`,
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Vinyl-3D-Reels">
        <Composition
          id="VinylToyReel-YUE"
          component={VinylToyReel}
          durationInFrames={450}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
          calculateMetadata={calculateReelMetadata}
          defaultProps={{
            episodeId: "yue-height-whatif",
            archetype: "vinyl-3d",
            language: "yue",
            handle: "@your.hkvibe",
            seriesTag: "如果系列",
            title: "每搭一次小巴長高 1cm？",
            audioFile: "",
            accentColor: "#FFD60A",
            characterColor: "#3B82F6",
            secondaryColor: "#F97316",
            showHeightRuler: true,
            showCoworker: true,
            beats: [
              {
                id: "hook",
                durationSec: 3.5,
                speaker: "阿明",
                displayText: "如果每搭一次紅色小巴，就會長高 1cm？",
                highlightWord: "長高 1cm",
                ttsText: "如果每搭一次紅色小巴，就會長高一厘米？",
                camera: "establishing",
                pose: "talk",
                heightMeters: 1.65,
                metricLabel: "原本身高",
                metricValue: "165 cm",
              },
              {
                id: "day10",
                durationSec: 3.5,
                speaker: "阿明",
                displayText: "返工放工坐十次，成個人即刻高咗一截！",
                highlightWord: "高咗一截",
                ttsText: "返工放工坐十次，成個人即刻高咗一截！",
                camera: "ruler",
                pose: "wave",
                heightMeters: 1.75,
                metricLabel: "第 10 程",
                metricValue: "175 cm",
              },
              {
                id: "shock",
                durationSec: 4,
                speaker: "同事",
                displayText: "喂！你今日係咪頂到小巴車頂呀？全場靜哂！",
                highlightWord: "全場靜哂",
                ttsText: "喂！你今日係咪頂到小巴車頂呀？全場靜哂！",
                camera: "closeup",
                pose: "shock",
                heightMeters: 1.88,
                metricLabel: "今日高度",
                metricValue: "188 cm",
              },
              {
                id: "cta",
                durationSec: 4,
                speaker: "阿明",
                displayText: "你搭開邊條線？留言話我知你會變成幾高！",
                highlightWord: "留言話我知",
                ttsText: "你搭開邊條線？留言話我知你會變成幾高！",
                camera: "dramatic",
                pose: "celebrate",
                heightMeters: 1.98,
                metricLabel: "最終",
                metricValue: "+33 cm",
              },
            ],
          }}
        />
        <Composition
          id="VinylToyReel-ZH"
          component={VinylToyReel}
          durationInFrames={450}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
          calculateMetadata={calculateReelMetadata}
          defaultProps={{
            episodeId: "zh-coffee-tax",
            archetype: "vinyl-3d",
            language: "zh",
            handle: "@your.studio.zh",
            seriesTag: "冷知识",
            title: "每天一杯咖啡一年多少钱？",
            audioFile: "",
            accentColor: "#FFD60A",
            characterColor: "#0EA5E9",
            secondaryColor: "#10B981",
            showHeightRuler: true,
            showCoworker: true,
            beats: [
              {
                id: "hook",
                durationSec: 3.5,
                speaker: "小陈",
                displayText: "如果每省下一杯咖啡，你就长高 1cm？",
                highlightWord: "长高 1cm",
                ttsText: "如果每省下一杯咖啡，你就长高一厘米？",
                camera: "establishing",
                pose: "talk",
                heightMeters: 1.65,
                metricLabel: "第 1 天",
                metricValue: "¥35",
              },
              {
                id: "month",
                durationSec: 3.5,
                speaker: "小陈",
                displayText: "一个月不喝，钱包瞬间多了 ¥1,050！",
                highlightWord: "¥1,050",
                ttsText: "一个月不喝，钱包瞬间多了一千零五十块！",
                camera: "ruler",
                pose: "wave",
                heightMeters: 1.76,
                metricLabel: "30 天",
                metricValue: "¥1,050",
              },
              {
                id: "year",
                durationSec: 4,
                speaker: "同事",
                displayText: "坚持一年就是 ¥12,775，直接够买一台高配主机！",
                highlightWord: "¥12,775",
                ttsText: "坚持一年就是一万两千七百七十五，直接够买一台高配主机！",
                camera: "side",
                pose: "shock",
                heightMeters: 1.92,
                metricLabel: "365 天",
                metricValue: "¥12,775",
              },
              {
                id: "cta",
                durationSec: 4,
                speaker: "小陈",
                displayText: "但问题是……早上没咖啡我真的醒不过来。",
                highlightWord: "醒不过来",
                ttsText: "但问题是，早上没咖啡我真的醒不过来。",
                camera: "dramatic",
                pose: "celebrate",
                heightMeters: 1.65,
                metricLabel: "现实",
                metricValue: "还是喝吧",
              },
            ],
          }}
        />
      </Folder>

      <Folder name="Stick-HUD-Reels">
        <Composition
          id="StickHudReel-EN"
          component={StickHudReel}
          durationInFrames={450}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
          calculateMetadata={calculateReelMetadata}
          defaultProps={{
            episodeId: "en-quant-day",
            archetype: "stick-hud",
            language: "en",
            handle: "@your.stories",
            seriesTag: "DAY IN THE LIFE",
            title: "A Day at a Quant Firm",
            audioFile: "",
            accentColor: "#38BDF8",
            characterColor: "#64748B",
            secondaryColor: "#22C55E",
            showHeightRuler: false,
            showCoworker: false,
            beats: [
              {
                id: "hook",
                durationSec: 3.5,
                speaker: "YOU",
                displayText: "7:25 AM. You walk into a trading firm in a hoodie.",
                highlightWord: "hoodie",
                ttsText: "Seven twenty-five A M. You walk into a trading firm in a hoodie.",
                camera: "establishing",
                pose: "wave",
                heightMeters: 1.75,
                metricLabel: "TIME",
                metricValue: "7:25 AM",
                backdropTitle: "QUANT DESK",
                mood: "sunset-lobby",
              },
              {
                id: "monitors",
                durationSec: 4,
                speaker: "BOSS",
                displayText: "No suit required. Just check overnight markets and ship code.",
                highlightWord: "overnight markets",
                ttsText: "No suit required. Just check overnight markets and ship code.",
                camera: "closeup",
                pose: "talk",
                heightMeters: 1.75,
                metricLabel: "DRESS CODE",
                metricValue: "HOODIE",
                backdropTitle: "MARKETS LIVE",
                mood: "office-day",
              },
              {
                id: "shock",
                durationSec: 4,
                speaker: "YOU",
                displayText: "One bug costs more than your entire college tuition.",
                highlightWord: "college tuition",
                ttsText: "One bug costs more than your entire college tuition.",
                camera: "dramatic",
                pose: "shock",
                heightMeters: 1.75,
                metricLabel: "RISK",
                metricValue: "HIGH",
                backdropTitle: "PROD ALERT",
                mood: "night-street",
              },
              {
                id: "cta",
                durationSec: 3.5,
                speaker: "YOU",
                displayText: "Would you take the job? Comment the next role.",
                highlightWord: "Comment",
                ttsText: "Would you take the job? Comment the next role.",
                camera: "establishing",
                pose: "celebrate",
                heightMeters: 1.75,
                metricLabel: "NEXT?",
                metricValue: "VOTE",
                backdropTitle: "SERIES EP 01",
                mood: "studio-warm",
              },
            ],
          }}
        />
      </Folder>
      <Folder name="Sports-Timeline-Reels">
        <Composition
          id="LebronStickHudReel"
          component={LebronStickHudReel}
          durationInFrames={LEBRON_DURATION_FRAMES}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
        />
      </Folder>
    </>
  );
};
