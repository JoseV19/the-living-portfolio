import type { ThemeCustomizerConfig } from "./types";
import { getPresetById } from "./presets";

export function applyThemeConfig(
  config: ThemeCustomizerConfig,
  resolvedTheme: "dark" | "light"
): void {
  const el = document.documentElement;
  const isDark = resolvedTheme === "dark";

  const preset = getPresetById(config.preset);
  if (!preset) return;

  const primary = config.customPrimary ?? preset.primary;
  const secondary = config.customSecondary ?? preset.secondary;

  el.style.setProperty("--neon-blue", isDark ? primary.dark : primary.light);
  el.style.setProperty("--neon-orange", isDark ? secondary.dark : secondary.light);

  el.dataset.cardStyle = config.cardStyle;
  el.dataset.radius = config.borderRadius;
  el.dataset.glow = config.glowEnabled ? "on" : "off";
  el.dataset.density = config.density;
}

export function clearThemeConfig(): void {
  const el = document.documentElement;
  el.style.removeProperty("--neon-blue");
  el.style.removeProperty("--neon-orange");
  delete el.dataset.cardStyle;
  delete el.dataset.radius;
  delete el.dataset.glow;
  delete el.dataset.density;
}
