
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Bot, Sparkles } from "lucide-react";
import { useLanguage } from "../../app/language/LanguageContext";
import "./FloatingAIButton.css";

export default function FloatingAIButton() {
  const { language } = useLanguage();
  const { pathname } = useLocation();
  const bn = language === "bn";

  const [footerVisible, setFooterVisible] = useState(false);

  const isDashboard = pathname === "/dashboard";
  const isAIPage = pathname === "/ai";

  useEffect(() => {
    if (isAIPage) return;

    const footer = document.querySelector(".site-footer");

    if (!footer) {
      setFooterVisible(false);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setFooterVisible(entry.isIntersecting);
      },
      {
        threshold: 0.01,
      }
    );

    observer.observe(footer);

    return () => observer.disconnect();
  }, [isAIPage, pathname]);

  if (isAIPage || footerVisible) return null;

  return (
    <Link
      to="/ai"
      className={`floating-ai-button ${
        isDashboard ? "dashboard-mode" : "compact-mode"
      }`}
      aria-label={bn ? "AI Study Room খুলুন" : "Open AI Study Room"}
      title={bn ? "AI Study Room" : "AI Study Room"}
    >
      <span className="floating-ai-icon">
        <Bot size={22} />
      </span>

      <span className="floating-ai-label">
        <strong>Study Buddy AI</strong>
        <small>{bn ? "তোমার AI সহকারী" : "Your AI assistant"}</small>
      </span>

      <Sparkles size={16} className="floating-ai-sparkle" />
    </Link>
  );
}
