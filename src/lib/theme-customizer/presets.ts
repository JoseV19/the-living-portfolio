import type { ThemePreset } from "./types";

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "cyberpunk",
    label: "Cyberpunk",
    primary: { dark: "0 255 255", light: "0 160 180" },
    secondary: { dark: "255 140 0", light: "210 110 0" },
    swatchHex: "#00FFFF",
  },
  {
    id: "ocean",
    label: "Ocean",
    primary: { dark: "56 152 255", light: "30 110 210" },
    secondary: { dark: "0 210 190", light: "0 160 145" },
    swatchHex: "#3898FF",
  },
  {
    id: "emerald",
    label: "Emerald",
    primary: { dark: "52 211 153", light: "16 160 100" },
    secondary: { dark: "251 191 36", light: "190 140 10" },
    swatchHex: "#34D399",
  },
  {
    id: "violet",
    label: "Violet",
    primary: { dark: "167 139 250", light: "120 80 220" },
    secondary: { dark: "244 114 182", light: "200 70 140" },
    swatchHex: "#A78BFA",
  },
  {
    id: "sunset",
    label: "Sunset",
    primary: { dark: "251 146 60", light: "210 110 20" },
    secondary: { dark: "248 113 113", light: "200 70 70" },
    swatchHex: "#FB923C",
  },
  {
    id: "monochrome",
    label: "Mono",
    primary: { dark: "200 200 200", light: "80 80 80" },
    secondary: { dark: "255 255 255", light: "50 50 50" },
    swatchHex: "#C8C8C8",
  },
];

export function getPresetById(id: string): ThemePreset | undefined {
  return THEME_PRESETS.find((p) => p.id === id);
}
