export type ThemePresetId =
  | "cyberpunk"
  | "ocean"
  | "emerald"
  | "violet"
  | "sunset"
  | "monochrome";

export type CardStyle = "default" | "glass" | "bordered";
export type BorderRadius = "sharp" | "rounded" | "pill";
export type LayoutDensity = "comfortable" | "compact";

/** Space-separated RGB triplet, e.g. "0 255 255" */
export type RGBTriplet = string;

export interface AccentPair {
  dark: RGBTriplet;
  light: RGBTriplet;
}

export interface ThemePreset {
  id: ThemePresetId;
  label: string;
  primary: AccentPair;
  secondary: AccentPair;
  swatchHex: string;
}

export interface ThemeCustomizerConfig {
  preset: ThemePresetId;
  customPrimary: AccentPair | null;
  customSecondary: AccentPair | null;
  cardStyle: CardStyle;
  borderRadius: BorderRadius;
  glowEnabled: boolean;
  density: LayoutDensity;
}

export interface ThemeCustomizerContextValue {
  config: ThemeCustomizerConfig;
  setPreset: (id: ThemePresetId) => void;
  setCustomPrimary: (pair: AccentPair | null) => void;
  setCustomSecondary: (pair: AccentPair | null) => void;
  setCardStyle: (style: CardStyle) => void;
  setBorderRadius: (radius: BorderRadius) => void;
  setGlowEnabled: (enabled: boolean) => void;
  setDensity: (density: LayoutDensity) => void;
  resetToDefaults: () => void;
  version: number;
}
