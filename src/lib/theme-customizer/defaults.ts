import type { ThemeCustomizerConfig } from "./types";

export const STORAGE_KEY = "kitsune-theme-config";

export const DEFAULT_CONFIG: ThemeCustomizerConfig = {
  preset: "cyberpunk",
  customPrimary: null,
  customSecondary: null,
  cardStyle: "default",
  borderRadius: "rounded",
  glowEnabled: true,
  density: "comfortable",
};
