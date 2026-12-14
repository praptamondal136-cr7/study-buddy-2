
import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  LockKeyhole,
  Mail,
  UserRound,
  ShieldCheck,
} from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../app/auth/AuthContext";

type AuthMode = "login" | "register";
type AuthStep = "form" | "otp";

function GoogleLogo() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 48 48"
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
        transform="translate(0 4)"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.91c-.58 2.96-2.25 5.47-4.73 7.16l7.64 5.93c4.46-4.13 7.16-10.21 7.16-17.56z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19z"
        transform="translate(0 0)"
      />
      <path
        fill="#34A853"
        d="M24 48c6.47 0 11.91-2.13 15.88-5.79l-7.64-5.93c-2.12 1.43-4.84 2.27-8.24 2.27-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

export default function AuthPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>("login");
  const [step, setStep] = useState<AuthStep>("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (user) return <Navigate to="/dashboard" replace />;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (mode === "register" && name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }

    if (mode === "register" && password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setBusy(true);

    try {
      if (mode === "register") {
        const { error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: name.trim() },
            emailRedirectTo: `${window.location.origin}/auth`,
          },
        });

        if (signUpError) throw signUpError;
      } else {
        const { error: otpError } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: { shouldCreateUser: false },
        });

        if (otpError) throw otpError;
      }

      setStep("otp");
      setSuccess(
        "A verification code has been sent to your email. Enter it below."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: otp.trim(),
        type: mode === "register" ? "signup" : "email",
      });

      if (verifyError) throw verifyError;

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Verification failed. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  async function googleLogin() {
    setError("");
    setBusy(true);

    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });

    if (oauthError) {
      setError(oauthError.message);
      setBusy(false);
    }
  }

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setStep("form");
    setError("");
    setSuccess("");
    setOtp("");
  }

  return (
    <main className="auth-page">
      <section className="auth-showcase">
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <GraduationCap size={24} />
          </div>
          <span>Study Buddy</span>
        </div>

        <div className="showcase-content">
          <div className="showcase-symbol">
            <BookOpen size={35} />
          </div>
          <p className="eyebrow">YOUR PERSONAL LEARNING SPACE</p>
          <h1>
            Make every
            <br />
            study session count.
          </h1>
          <p className="showcase-description">
            Organize your subjects, plan your time and keep track of your
            learning journey.
          </p>
        </div>

        <p className="showcase-footer">STUDY SMARTER. MOVE FORWARD.</p>
      </section>

      <section className="auth-form-section">
        <div className="auth-form-container">
          <div className="auth-mobile-brand">
            <GraduationCap size={24} />
            <strong>Study Buddy</strong>
          </div>

          <p className="eyebrow">
            {step === "otp"
              ? "EMAIL VERIFICATION"
              : mode === "login"
                ? "WELCOME BACK"
                : "GET STARTED"}
          </p>

          <h2>
            {step === "otp"
              ? "Verify your email"
              : mode === "login"
                ? "Sign in to your account"
                : "Create your account"}
          </h2>

          <p className="auth-subtitle">
            {step === "otp"
              ? `Enter the verification code sent to ${email}.`
              : mode === "login"
                ? "We'll send a one-time code to your email."
                : "Create your account and verify your email to get started."}
          </p>

          {step === "form" ? (
            <form className="auth-form" onSubmit={handleSubmit}>
              {mode === "register" && (
                <label className="auth-field">
                  <span>Full name</span>
                  <div className="auth-input-wrap">
                    <UserRound size={18} />
                    <input
                      type="text"
                      placeholder="Enter your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                      required
                      maxLength={80}
                    />
                  </div>
                </label>
              )}

              <label className="auth-field">
                <span>Email address</span>
                <div className="auth-input-wrap">
                  <Mail size={18} />
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </label>

              {mode === "register" && (
                <label className="auth-field">
                  <span>Create password</span>
                  <div className="auth-input-wrap">
                    <LockKeyhole size={18} />
                    <input
                      type="password"
                      placeholder="At least 8 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="new-password"
                      minLength={8}
                      required
                    />
                  </div>
                </label>
              )}

              {error && <div className="auth-message auth-error">{error}</div>}
              {success && (
                <div className="auth-message auth-success">{success}</div>
              )}

              <button
                className="auth-submit"
                type="submit"
                disabled={busy}
              >
                {busy
                  ? "Please wait..."
                  : mode === "login"
                    ? "Send login code"
                    : "Create account"}
                {!busy && <ArrowRight size={18} />}
              </button>

              <div className="auth-divider">
                <span>OR</span>
              </div>

              <button
                className="auth-google"
                type="button"
                onClick={googleLogin}
                disabled={busy}
                style={{
                  width: "100%",
                  minHeight: "50px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "12px",
                  position: "relative",
                  padding: "0 18px",
                  background: "#FFFFFF",
                  color: "#111111",
                  border: "1px solid #DADCE0",
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontWeight: 600,
                  fontFamily: "inherit",
                  cursor: busy ? "not-allowed" : "pointer",
                  opacity: busy ? 0.65 : 1,
                  transition:
                    "background 160ms ease, border-color 160ms ease, box-shadow 160ms ease",
                }}
              >
                <GoogleLogo />
                <span>
                  {busy ? "Please wait..." : "Continue with Google"}
                </span>
              </button>
            </form>
          ) : (
            <form className="auth-form" onSubmit={verifyCode}>
              <label className="auth-field">
                <span>6-digit verification code</span>
                <div className="auth-input-wrap">
                  <ShieldCheck size={18} />
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="Enter your code"
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    minLength={6}
                    maxLength={6}
                    required
                  />
                </div>
              </label>

              {error && <div className="auth-message auth-error">{error}</div>}
              {success && (
                <div className="auth-message auth-success">{success}</div>
              )}

              <button
                className="auth-submit"
                type="submit"
                disabled={busy || otp.length !== 6}
              >
                {busy ? "Verifying..." : "Verify and continue"}
                {!busy && <ArrowRight size={18} />}
              </button>

              <button
                className="auth-back"
                type="button"
                onClick={() => {
                  setStep("form");
                  setOtp("");
                  setError("");
                  setSuccess("");
                }}
              >
                Use a different email
              </button>
            </form>
          )}

          {step === "form" && (
            <div className="auth-switch">
              {mode === "login" ? (
                <>
                  Don't have an account?{" "}
                  <button type="button" onClick={() => changeMode("register")}>
                    Create account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button type="button" onClick={() => changeMode("login")}>
                    Sign in
                  </button>
                </>
              )}
            </div>
          )}

          <p className="auth-privacy">
            Your personal study data is private to your account.
          </p>
        </div>
      </section>
    </main>
  );
}
