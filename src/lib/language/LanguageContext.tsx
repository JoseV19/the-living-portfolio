"use client";

import { createContext, useEffect, useRef, useState } from "react";
import type { Locale } from "./translations";

const STORAGE_KEY = "kitsune-lang";

export interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

export const LanguageContext = createContext<LanguageContextValue>({
  locale: "en",
  setLocale: () => {},
});

function loadLocale(): Locale {
  if (typeof window === "undefined") return "en";
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "es") return "es";
    return "en";
  } catch {
    return "en";
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const initialized = useRef(false);

  useEffect(() => {
    const saved = loadLocale();
    setLocaleState(saved);
    document.documentElement.lang = saved;
    initialized.current = true;
  }, []);

  function setLocale(newLocale: Locale) {
    setLocaleState(newLocale);
    document.documentElement.lang = newLocale;
    try {
      localStorage.setItem(STORAGE_KEY, newLocale);
    } catch {
      // silently ignore
    }
  }

  return (
    <LanguageContext.Provider value={{ locale, setLocale }}>
      {children}
    </LanguageContext.Provider>
  );
}
