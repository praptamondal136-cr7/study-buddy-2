import { Link } from "react-router-dom";
import { GraduationCap, AtSign } from "lucide-react";
import "./SiteFooter.css";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-main">
        <Link to="/" className="site-footer-brand">
          <span className="site-footer-logo">
            <GraduationCap size={21} />
          </span>
          <span>Study Buddy</span>
        </Link>

        <div className="site-footer-credit">
          <span>Created by <strong>Prapto Mondol</strong></span>
          <span className="site-footer-assisted">
            Built with assistance from ChatGPT.
          </span>
        </div>

        <div className="site-footer-socials">
          <a href="https://www.facebook.com/profile.php?id=61560476637299" target="_blank" rel="noreferrer" aria-label="Facebook" title="Facebook">
            <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">
              <path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4z" />
            </svg>
          </a>

          <a href="https://www.instagram.com/praptoverse/" target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram">
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
          </a>

          <a href="https://www.threads.com/@praptoverse" target="_blank" rel="noreferrer" aria-label="Threads" title="Threads">
            <AtSign size={19} />
          </a>
        </div>
      </div>

      <div className="site-footer-bottom">
        <span>STUDY SMARTER. MOVE FORWARD.</span>
        <span>© {new Date().getFullYear()} Study Buddy. All rights reserved.</span>
      </div>
    </footer>
  );
}
