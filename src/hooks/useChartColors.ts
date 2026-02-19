"use client";

import { useContext } from "react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { ThemeCustomizerContext } from "@/lib/theme-customizer/ThemeCustomizerContext";

interface ChartColors {
  neonBlue: string;
  neonOrange: string;
  background: string;
  card: string;
  border: string;
  muted: string;
  foreground: string;
}

const DARK: ChartColors = {
  neonBlue: "rgb(0, 255, 255)",
  neonOrange: "rgb(255, 140, 0)",
  background: "rgb(13, 13, 13)",
  card: "rgb(26, 26, 26)",
  border: "rgb(42, 42, 42)",
  muted: "rgb(136, 136, 136)",
  foreground: "rgb(224, 224, 224)",
};

const LIGHT: ChartColors = {
  neonBlue: "rgb(0, 160, 180)",
  neonOrange: "rgb(210, 110, 0)",
  background: "rgb(255, 255, 255)",
  card: "rgb(247, 247, 248)",
  border: "rgb(229, 229, 229)",
  muted: "rgb(115, 115, 115)",
  foreground: "rgb(23, 23, 23)",
};

function readVar(name: string): string | null {
  if (typeof window === "undefined") return null;
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  if (!raw) return null;
  return `rgb(${raw.replace(/ /g, ", ")})`;
}

export function useChartColors(): ChartColors {
  const { resolvedTheme } = useTheme();
  const customizer = useContext(ThemeCustomizerContext);
  const customizerVersion = customizer?.version ?? 0;
  const [colors, setColors] = useState<ChartColors>(
    resolvedTheme === "light" ? LIGHT : DARK
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      setColors({
        neonBlue: readVar("--neon-blue") ?? (resolvedTheme === "light" ? LIGHT : DARK).neonBlue,
        neonOrange: readVar("--neon-orange") ?? (resolvedTheme === "light" ? LIGHT : DARK).neonOrange,
        background: readVar("--background") ?? (resolvedTheme === "light" ? LIGHT : DARK).background,
        card: readVar("--card") ?? (resolvedTheme === "light" ? LIGHT : DARK).card,
        border: readVar("--border") ?? (resolvedTheme === "light" ? LIGHT : DARK).border,
        muted: readVar("--muted") ?? (resolvedTheme === "light" ? LIGHT : DARK).muted,
        foreground: readVar("--foreground") ?? (resolvedTheme === "light" ? LIGHT : DARK).foreground,
      });
    }, 50);
    return () => clearTimeout(timeout);
  }, [resolvedTheme, customizerVersion]);

  return colors;
}
