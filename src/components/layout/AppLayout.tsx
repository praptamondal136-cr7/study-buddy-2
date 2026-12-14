
import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  BookOpen, CalendarDays, ChartNoAxesCombined, ClipboardList,
  GraduationCap, LayoutDashboard, Menu, Moon, NotebookPen,
  Settings, Sun, Timer, X, LogOut, UserRound, Languages, Bot
} from "lucide-react";
import { useAuth } from "../../app/auth/AuthContext";
import { useLanguage } from "../../app/language/LanguageContext";
import SiteFooter from "../shared/SiteFooter";
import FloatingAIButton from "../../features/ai/FloatingAIButton";

type Props = {
  theme: "dark" | "light";
  onToggleTheme: () => void;
};

export default function AppLayout({ theme, onToggleTheme }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { signOut } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const bn = language === "bn";

  const navigation = [
    { label: t("dashboard"), path: "/dashboard", icon: LayoutDashboard },
    { label: t("profile"), path: "/profile", icon: UserRound },
    { label: t("subjects"), path: "/subjects", icon: BookOpen },
    { label: t("planner"), path: "/planner", icon: CalendarDays },
    { label: t("focus"), path: "/focus", icon: Timer },
    { label: t("exams"), path: "/exams", icon: ClipboardList },
    { label: t("progress"), path: "/progress", icon: ChartNoAxesCombined },
    { label: t("notes"), path: "/notes", icon: NotebookPen },
  ];

  async function handleSignOut() {
    await signOut();
    window.location.assign("/");
  }

  return (
    <div className="app-shell">
      {mobileOpen && (
        <button
          className="mobile-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><GraduationCap size={23} /></div>
          <div>
            <strong>Study Buddy</strong>
            <span>YOUR LEARNING SPACE</span>
          </div>
          <button
            className="mobile-close icon-button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="nav-label">{t("menu")}</div>

        <nav className="navigation">
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
              onClick={() => setMobileOpen(false)}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="ai-nav-divider" />

        <div className="nav-label">{bn ? "স্মার্ট লার্নিং" : "SMART LEARNING"}</div>

        <nav className="navigation">
          <NavLink
            to="/ai"
            className={({ isActive }) => `nav-link ai-nav-link ${isActive ? "active" : ""}`}
            onClick={() => setMobileOpen(false)}
          >
            <Bot size={19} strokeWidth={1.8} />
            <span>AI Study Room</span>
            <span className="ai-nav-tag">AI</span>
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <NavLink
            to="/settings"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            onClick={() => setMobileOpen(false)}
          >
            <Settings size={19} strokeWidth={1.8} />
            <span>{t("settings")}</span>
          </NavLink>

          <button className="nav-link" type="button" onClick={handleSignOut}>
            <LogOut size={19} strokeWidth={1.8} />
            <span>{t("signOut")}</span>
          </button>

          <div className="sidebar-footer">{t("footer")}</div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="icon-button mobile-menu"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>

          <div className="topbar-label">{t("workspace")}</div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              className="theme-button"
              onClick={toggleLanguage}
              type="button"
              title={t("language")}
              aria-label={t("language")}
            >
              <Languages size={17} />
              <span>{language === "en" ? "বাংলা" : "English"}</span>
            </button>

            <button className="theme-button" onClick={onToggleTheme} type="button">
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
              <span>{theme === "dark" ? t("lightMode") : t("darkMode")}</span>
            </button>
          </div>
        </header>

        <div className="main-content"><Outlet /></div>
        <SiteFooter />
      </main>

      <FloatingAIButton />
    </div>
  );
}
