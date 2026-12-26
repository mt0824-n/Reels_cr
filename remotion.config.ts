import { Config } from "@remotion/cli/config";

// Default to safe software WebGL (swangle) on headless Linux CPU VMs.
// Set REMOTION_GL=angle on GPU-enabled VMs or local desktops for faster 3D renders.
const glRenderer = (process.env.REMOTION_GL ?? "swangle") as
  | "angle"
  | "egl"
  | "swiftshader"
  | "swangle"
  | "vulkan"
  | "angle-egl";

Config.setVideoImageFormat("png");
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer(glRenderer);
