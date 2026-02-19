import en from "./en";
import es from "./es";

export type Locale = "en" | "es";

// Deep-convert all leaf values to `string` so both dictionaries satisfy the same type
type DeepString<T> = { [K in keyof T]: T[K] extends object ? DeepString<T[K]> : string };
export type TranslationDict = DeepString<typeof en>;

export const translations: Record<Locale, TranslationDict> = { en, es };
