import { useState, useCallback } from "react";
import type { Language } from "@/lib/i18n";
import { translations } from "@/lib/i18n";

const STORAGE_KEY = "ferreteria-language";

export function useLanguage() {
  const [language, setLang] = useState<Language>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem(STORAGE_KEY) as Language) || "es";
    }
    return "es";
  });

  const setLanguage = useCallback((lang: Language) => {
    setLang(lang);
    localStorage.setItem(STORAGE_KEY, lang);
  }, []);

  const t = useCallback(() => translations[language], [language]);

  return { language, setLanguage, t, translations: translations[language] };
}
