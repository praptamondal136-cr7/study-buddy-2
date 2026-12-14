
import { useState, type FormEvent } from "react";
import {
  Settings2,
  Globe2,
  Sun,
  Moon,
  Mail,
  LockKeyhole,
  ShieldCheck,
  Eye,
  EyeOff,
  CheckCircle2,
  LoaderCircle,
  Monitor,
  Languages,
} from "lucide-react";
import { useLanguage } from "../../app/language/LanguageContext";
import { useAuth } from "../../app/auth/AuthContext";
import { supabase } from "../../lib/supabaseClient";
import "./SettingsPage.css";

type Props = {
  theme: "dark" | "light";
  onToggleTheme: () => void;
};

export default function SettingsPage({ theme, onToggleTheme }: Props) {
  const { language, setLanguage } = useLanguage();
  const { user } = useAuth();
  const bn = language === "bn";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  async function handlePasswordUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (password.length < 8) {
      setMessage(
        bn
          ? "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।"
          : "Password must be at least 8 characters."
      );
      setMessageType("error");
      return;
    }

    if (password !== confirmPassword) {
      setMessage(
        bn ? "দুটি পাসওয়ার্ড মিলছে না।" : "Passwords do not match."
      );
      setMessageType("error");
      return;
    }

    setUpdating(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) throw error;

      setMessage(
        bn
          ? "তোমার পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে।"
          : "Your password has been updated successfully."
      );
      setMessageType("success");
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : bn
            ? "পাসওয়ার্ড পরিবর্তন করা যায়নি। আবার চেষ্টা করো।"
            : "Could not update password. Please try again."
      );
      setMessageType("error");
    } finally {
      setUpdating(false);
    }
  }

  return (
    <section className="page-content settings-page">
      <div className="page-heading settings-heading">
        <div>
          <p className="eyebrow">STUDY BUDDY / PREFERENCES</p>
          <h1>{bn ? "সেটিংস" : "Settings"}</h1>
          <p className="muted">
            {bn
              ? "তোমার অ্যাপের অভিজ্ঞতা ও অ্যাকাউন্ট নিয়ন্ত্রণ করো।"
              : "Manage your app experience and account preferences."}
          </p>
        </div>

        <div className="settings-heading-icon">
          <Settings2 size={25} />
        </div>
      </div>

      <div className="settings-layout">
        <div className="settings-main">
          {/* LANGUAGE */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon">
                <Globe2 size={19} />
              </div>
              <div>
                <h2>{bn ? "ভাষা" : "Language"}</h2>
                <p>
                  {bn
                    ? "অ্যাপের পছন্দের ভাষা নির্বাচন করো।"
                    : "Choose your preferred app language."}
                </p>
              </div>
            </div>

            <div className="settings-choice-grid">
              <button
                type="button"
                className={`settings-choice ${language === "en" ? "selected" : ""}`}
                onClick={() => setLanguage("en")}
              >
                <span className="settings-choice-symbol">EN</span>
                <span>
                  <strong>English</strong>
                  <small>English language</small>
                </span>
                <span className="settings-radio">
                  {language === "en" && <span />}
                </span>
              </button>

              <button
                type="button"
                className={`settings-choice ${language === "bn" ? "selected" : ""}`}
                onClick={() => setLanguage("bn")}
              >
                <span className="settings-choice-symbol">বাং</span>
                <span>
                  <strong>বাংলা</strong>
                  <small>বাংলা ভাষা</small>
                </span>
                <span className="settings-radio">
                  {language === "bn" && <span />}
                </span>
              </button>
            </div>
          </section>

          {/* APPEARANCE */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon">
                <Monitor size={19} />
              </div>
              <div>
                <h2>{bn ? "অ্যাপের চেহারা" : "Appearance"}</h2>
                <p>
                  {bn
                    ? "তোমার পছন্দ অনুযায়ী থিম নির্বাচন করো।"
                    : "Choose the theme that feels comfortable."}
                </p>
              </div>
            </div>

            <div className="settings-choice-grid">
              <button
                type="button"
                className={`settings-choice ${theme === "dark" ? "selected" : ""}`}
                onClick={() => {
                  if (theme !== "dark") onToggleTheme();
                }}
              >
                <span className="settings-choice-symbol">
                  <Moon size={19} />
                </span>
                <span>
                  <strong>{bn ? "ডার্ক মোড" : "Dark mode"}</strong>
                  <small>{bn ? "গাঢ় থিম" : "Dark appearance"}</small>
                </span>
                <span className="settings-radio">
                  {theme === "dark" && <span />}
                </span>
              </button>

              <button
                type="button"
                className={`settings-choice ${theme === "light" ? "selected" : ""}`}
                onClick={() => {
                  if (theme !== "light") onToggleTheme();
                }}
              >
                <span className="settings-choice-symbol">
                  <Sun size={19} />
                </span>
                <span>
                  <strong>{bn ? "লাইট মোড" : "Light mode"}</strong>
                  <small>{bn ? "উজ্জ্বল থিম" : "Light appearance"}</small>
                </span>
                <span className="settings-radio">
                  {theme === "light" && <span />}
                </span>
              </button>
            </div>
          </section>

          {/* ACCOUNT */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon">
                <Mail size={19} />
              </div>
              <div>
                <h2>{bn ? "অ্যাকাউন্ট তথ্য" : "Account information"}</h2>
                <p>
                  {bn
                    ? "তোমার অ্যাকাউন্টের প্রাথমিক তথ্য।"
                    : "Basic information associated with your account."}
                </p>
              </div>
            </div>

            <div className="settings-info-row">
              <div>
                <span>{bn ? "ইমেইল ঠিকানা" : "Email address"}</span>
                <strong>{user?.email || "—"}</strong>
              </div>
              <span className="settings-status">
                <CheckCircle2 size={13} />
                {bn ? "সংযুক্ত" : "Connected"}
              </span>
            </div>

            <div className="settings-info-row">
              <div>
                <span>{bn ? "অ্যাকাউন্ট তৈরি" : "Account created"}</span>
                <strong>
                  {user?.created_at
                    ? new Date(user.created_at).toLocaleDateString(
                        bn ? "bn-BD" : "en-US",
                        { day: "numeric", month: "long", year: "numeric" }
                      )
                    : "—"}
                </strong>
              </div>
            </div>

            <p className="settings-hint">
              {bn
                ? "নাম, ছবি ও অন্যান্য প্রোফাইল তথ্য পরিবর্তন করতে My Profile-এ যাও।"
                : "To edit your name, photo and profile details, visit My Profile."}
            </p>
          </section>

          {/* PASSWORD */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon">
                <LockKeyhole size={19} />
              </div>
              <div>
                <h2>{bn ? "পাসওয়ার্ড পরিবর্তন" : "Change password"}</h2>
                <p>
                  {bn
                    ? "তোমার অ্যাকাউন্টের জন্য নতুন পাসওয়ার্ড সেট করো।"
                    : "Set a new password for your account."}
                </p>
              </div>
            </div>

            <form className="settings-password-form" onSubmit={handlePasswordUpdate}>
              <label className="settings-field">
                <span>{bn ? "নতুন পাসওয়ার্ড" : "New password"}</span>
                <div className="settings-input-wrap">
                  <LockKeyhole size={16} />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={bn ? "নতুন পাসওয়ার্ড লিখো" : "Enter new password"}
                    minLength={8}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="settings-eye-button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </label>

              <label className="settings-field">
                <span>{bn ? "পাসওয়ার্ড নিশ্চিত করো" : "Confirm new password"}</span>
                <div className="settings-input-wrap">
                  <LockKeyhole size={16} />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder={bn ? "আবার পাসওয়ার্ড লিখো" : "Re-enter password"}
                    minLength={8}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="settings-eye-button"
                    onClick={() =>
                      setShowConfirmPassword((current) => !current)
                    }
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </label>

              {message && (
                <div
                  className={`settings-message ${messageType}`}
                  role="status"
                >
                  {messageType === "success" && <CheckCircle2 size={16} />}
                  {message}
                </div>
              )}

              <button
                type="submit"
                className="settings-submit"
                disabled={updating || !password || !confirmPassword}
              >
                {updating ? (
                  <>
                    <LoaderCircle size={16} className="settings-spinner" />
                    {bn ? "আপডেট হচ্ছে..." : "Updating..."}
                  </>
                ) : (
                  <>
                    <LockKeyhole size={16} />
                    {bn ? "পাসওয়ার্ড আপডেট করো" : "Update password"}
                  </>
                )}
              </button>
            </form>
          </section>

          {/* PRIVACY */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon">
                <ShieldCheck size={19} />
              </div>
              <div>
                <h2>{bn ? "গোপনীয়তা ও নিরাপত্তা" : "Privacy & security"}</h2>
                <p>
                  {bn
                    ? "তোমার অ্যাকাউন্ট সুরক্ষিত রাখার কিছু তথ্য।"
                    : "A few things to help keep your account secure."}
                </p>
              </div>
            </div>

            <div className="settings-security-item">
              <ShieldCheck size={17} />
              <div>
                <strong>
                  {bn ? "সুরক্ষিত অ্যাকাউন্ট" : "Protected account"}
                </strong>
                <p>
                  {bn
                    ? "তোমার লগইন ও অ্যাকাউন্ট ব্যবস্থাপনা Supabase Authentication দ্বারা পরিচালিত হয়।"
                    : "Your login and account management are handled through Supabase Authentication."}
                </p>
              </div>
            </div>

            <div className="settings-security-item">
              <LockKeyhole size={17} />
              <div>
                <strong>
                  {bn ? "পাসওয়ার্ড নিরাপত্তা" : "Password safety"}
                </strong>
                <p>
                  {bn
                    ? "অন্য কারও সঙ্গে পাসওয়ার্ড শেয়ার করবে না এবং শক্তিশালী পাসওয়ার্ড ব্যবহার করবে।"
                    : "Never share your password and use a strong, unique password."}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* SIDE SUMMARY */}
        <aside className="settings-side">
          <div className="settings-summary-card">
            <div className="settings-summary-icon">
              <Settings2 size={23} />
            </div>
            <p className="eyebrow">
              {bn ? "তোমার পছন্দ" : "YOUR PREFERENCES"}
            </p>
            <h3>{bn ? "তোমার নিয়ন্ত্রণে" : "Your workspace, your way."}</h3>
            <p className="settings-summary-description">
              {bn
                ? "ভাষা, থিম ও নিরাপত্তার সেটিংস এখান থেকেই নিয়ন্ত্রণ করতে পারবে।"
                : "Manage your language, appearance and account security from one place."}
            </p>

            <div className="settings-summary-divider" />

            <div className="settings-summary-detail">
              <Languages size={16} />
              <span>{bn ? "বর্তমান ভাষা" : "Current language"}</span>
              <strong>{language === "bn" ? "বাংলা" : "English"}</strong>
            </div>

            <div className="settings-summary-detail">
              {theme === "dark" ? <Moon size={16} /> : <Sun size={16} />}
              <span>{bn ? "বর্তমান থিম" : "Current theme"}</span>
              <strong>
                {theme === "dark"
                  ? bn ? "ডার্ক" : "Dark"
                  : bn ? "লাইট" : "Light"}
              </strong>
            </div>

            <div className="settings-summary-divider" />

            <div className="settings-summary-footer">
              <ShieldCheck size={17} />
              <span>
                {bn ? "তোমার অ্যাকাউন্টের নিরাপত্তা গুরুত্বপূর্ণ।" : "Your account security matters."}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
