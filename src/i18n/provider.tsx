"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { DICTIONARIES, LOCALES, type DictKey, type Locale } from "./dictionaries";

type Ctx = { locale: Locale; setLocale: (l: Locale) => void; t: (k: DictKey) => string };
const I18nContext = createContext<Ctx>({ locale: "en", setLocale: () => {}, t: (k) => DICTIONARIES.en[k] });
const STORAGE_KEY = "gcc_locale";

/**
 * Client-side locale for UI chrome. Pages stay statically rendered (no cookie
 * reads on the server); the chosen locale is persisted in localStorage and a
 * cookie so a future route-based i18n (/kn, /hi) can pick it up server-side.
 */
export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as Locale | null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate persisted preference once
    if (saved && LOCALES.includes(saved)) setLocaleState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale === "en" ? "en-IN" : `${locale}-IN`;
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    localStorage.setItem(STORAGE_KEY, l);
    document.cookie = `${STORAGE_KEY}=${l}; path=/; max-age=31536000; samesite=lax`;
  }, []);

  const t = useCallback((k: DictKey) => DICTIONARIES[locale][k] ?? DICTIONARIES.en[k], [locale]);
  return <I18nContext.Provider value={{ locale, setLocale, t }}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);

/** Translate a UI string from a server component. */
export function T({ k }: { k: DictKey }) {
  return <>{useI18n().t(k)}</>;
}
