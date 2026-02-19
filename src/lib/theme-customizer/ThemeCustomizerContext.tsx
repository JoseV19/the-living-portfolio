"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTheme } from "next-themes";
import type {
  ThemeCustomizerConfig,
  ThemeCustomizerContextValue,
  ThemePresetId,
  AccentPair,
  CardStyle,
  BorderRadius,
  LayoutDensity,
} from "./types";
import { DEFAULT_CONFIG, STORAGE_KEY } from "./defaults";
import { applyThemeConfig, clearThemeConfig } from "./apply-theme";

export const ThemeCustomizerContext =
  createContext<ThemeCustomizerContextValue | null>(null);

function loadConfig(): ThemeCustomizerConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CONFIG;
  }
}

function saveConfig(config: ThemeCustomizerConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // silently ignore
  }
}

export function ThemeCustomizerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { resolvedTheme } = useTheme();
  const [config, setConfig] =
    useState<ThemeCustomizerConfig>(DEFAULT_CONFIG);
  const [version, setVersion] = useState(0);
  const initialized = useRef(false);

  useEffect(() => {
    const saved = loadConfig();
    setConfig(saved);
    initialized.current = true;
  }, []);

  useEffect(() => {
    if (!initialized.current) return;
    const theme = (resolvedTheme === "light" ? "light" : "dark") as
      | "dark"
      | "light";
    applyThemeConfig(config, theme);
    saveConfig(config);
    setVersion((v) => v + 1);
  }, [config, resolvedTheme]);

  const update = useCallback(
    (partial: Partial<ThemeCustomizerConfig>) =>
      setConfig((prev) => ({ ...prev, ...partial })),
    []
  );

  const value = useMemo<ThemeCustomizerContextValue>(
    () => ({
      config,
      setPreset: (preset: ThemePresetId) =>
        update({ preset, customPrimary: null, customSecondary: null }),
      setCustomPrimary: (pair: AccentPair | null) =>
        update({ customPrimary: pair }),
      setCustomSecondary: (pair: AccentPair | null) =>
        update({ customSecondary: pair }),
      setCardStyle: (cardStyle: CardStyle) => update({ cardStyle }),
      setBorderRadius: (borderRadius: BorderRadius) =>
        update({ borderRadius }),
      setGlowEnabled: (glowEnabled: boolean) => update({ glowEnabled }),
      setDensity: (density: LayoutDensity) => update({ density }),
      resetToDefaults: () => {
        setConfig(DEFAULT_CONFIG);
        clearThemeConfig();
      },
      version,
    }),
    [config, version, update]
  );

  return (
    <ThemeCustomizerContext.Provider value={value}>
      {children}
    </ThemeCustomizerContext.Provider>
  );
}
