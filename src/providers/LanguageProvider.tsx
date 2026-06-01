import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { Language } from "@/lib/i18n";
import { translations } from "@/lib/i18n";

const STORAGE_KEY = "ferreteria-language";

type LanguageContextType = {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Record<string, any>;
};

const LanguageContext = createContext<LanguageContextType>({
  language: "es",
  setLanguage: () => {},
  t: translations.es as Record<string, any>,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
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

  const t = translations[language];

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  return useContext(LanguageContext);
}
