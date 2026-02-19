"use client";

import { useContext } from "react";
import { ThemeCustomizerContext } from "@/lib/theme-customizer/ThemeCustomizerContext";
import type { ThemeCustomizerContextValue } from "@/lib/theme-customizer/types";

export function useThemeCustomizer(): ThemeCustomizerContextValue {
  const ctx = useContext(ThemeCustomizerContext);
  if (!ctx) {
    throw new Error(
      "useThemeCustomizer must be used within ThemeCustomizerProvider"
    );
  }
  return ctx;
}
