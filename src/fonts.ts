import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import type { ReelLanguage } from "./types";

const inter = loadInter("normal", {
  weights: ["600", "700", "800"],
  subsets: ["latin"],
});

/**
 * Uses fast Latin webfont Inter + OS/VM-installed Noto CJK fallback fonts.
 * setup-vm.sh installs `fonts-noto-cjk` so Traditional Cantonese (TC) and
 * Simplified Mandarin (SC) render cleanly offline without multi-MB webfont downloads.
 */
export function getFontFamily(language: ReelLanguage): string {
  if (language === "yue") {
    return `${inter.fontFamily}, "Noto Sans CJK TC", "Noto Sans TC", "PingFang HK", "Microsoft JhengHei", sans-serif`;
  }
  if (language === "zh") {
    return `${inter.fontFamily}, "Noto Sans CJK SC", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`;
  }
  return `${inter.fontFamily}, "Noto Sans CJK TC", "Segoe UI", sans-serif`;
}
