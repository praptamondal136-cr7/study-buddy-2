import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Language = "en" | "bn";

const translations = {
  en: {
    dashboard: "Dashboard",
    profile: "My Profile",
    subjects: "My Subjects",
    planner: "Study Planner",
    focus: "Focus Room",
    exams: "Exam Center",
    progress: "Progress",
    notes: "My Notes",
    settings: "Settings",
    signOut: "Sign out",
    menu: "MENU",
    workspace: "STUDENT WORKSPACE",
    lightMode: "Light mode",
    darkMode: "Dark mode",
    footer: "Made for better learning.",
    language: "Language",
  },
  bn: {
    dashboard: "ড্যাশবোর্ড",
    profile: "আমার প্রোফাইল",
    subjects: "আমার বিষয়সমূহ",
    planner: "স্টাডি প্ল্যানার",
    focus: "ফোকাস রুম",
    exams: "পরীক্ষা কেন্দ্র",
    progress: "অগ্রগতি",
    notes: "আমার নোট",
    settings: "সেটিংস",
    signOut: "সাইন আউট",
    menu: "মেনু",
    workspace: "শিক্ষার্থীর ওয়ার্কস্পেস",
    lightMode: "লাইট মোড",
    darkMode: "ডার্ক মোড",
    footer: "আরও ভালোভাবে শেখার জন্য তৈরি।",
    language: "ভাষা",
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

type LanguageContextType = {
  language: Language;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  t: (key: TranslationKey) => string;
};

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("study-buddy-language");
    return saved === "bn" ? "bn" : "en";
  });

  useEffect(() => {
    localStorage.setItem("study-buddy-language", language);
    document.documentElement.lang = language;
  }, [language]);

  function setLanguage(nextLanguage: Language) {
    setLanguageState(nextLanguage);
  }

  function toggleLanguage() {
    setLanguageState((current) => current === "en" ? "bn" : "en");
  }

  function t(key: TranslationKey) {
    return translations[language][key];
  }

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, toggleLanguage, t }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }

  return context;
}
