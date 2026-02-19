"use client";

import { useContext, useCallback } from "react";
import { LanguageContext } from "./LanguageContext";
import { translations } from "./translations";
import type { TranslationDict } from "./translations";

type NestedKeyOf<T, Prefix extends string = ""> = T extends object
  ? {
      [K in keyof T & string]: T[K] extends object
        ? NestedKeyOf<T[K], `${Prefix}${K}.`>
        : `${Prefix}${K}`;
    }[keyof T & string]
  : never;

export type TranslationKey = NestedKeyOf<TranslationDict>;

function getNestedValue(obj: Record<string, unknown>, path: string): string {
  const parts = path.split(".");
  let current: unknown = obj;
  for (const part of parts) {
    if (current == null || typeof current !== "object") return path;
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === "string" ? current : path;
}

export function useTranslation() {
  const { locale, setLocale } = useContext(LanguageContext);
  const dict = translations[locale];

  const t = useCallback(
    (key: string): string => {
      return getNestedValue(dict as unknown as Record<string, unknown>, key);
    },
    [dict]
  );

  return { t, locale, setLocale };
}
