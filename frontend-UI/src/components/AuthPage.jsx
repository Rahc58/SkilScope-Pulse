import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, EnvelopeSimple, Lock, Moon, Sun, User } from "@phosphor-icons/react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import BrandLogo from "./BrandLogo";
import AuthGlassCanvas from "./AuthGlassCanvas";

const BASE_EASE = [0.22, 1, 0.36, 1];

export default function AuthPage({
  onBack,
  onAuthSuccess,
  initialError = "",
  theme = "light",
  onToggleTheme,
}) {
  const prefersReduced = useReducedMotion();
  const [authMode, setAuthMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [saveConsent, setSaveConsent] = useState(true);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState("");
  const [error, setError] = useState(initialError);
  const [infoMsg, setInfoMsg] = useState("");

  useEffect(() => {
    if (initialError) setError(initialError);
  }, [initialError]);

  const missingEnvMessage =
    "Supabase is not configured for this deployment. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your hosting environment variables (do not use the placeholder your-project-id URL).";

  const handleOAuthLogin = async (provider, label) => {
    setError("");
    setInfoMsg("");

    if (!isSupabaseConfigured) {
      setError(missingEnvMessage);
      return;
    }

    setOauthLoading(provider);

    try {
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (oauthErr) throw oauthErr;
    } catch (err) {
      setError(
        `${label} sign in is not enabled in Supabase yet. Enable ${label} under Authentication → Providers in your Supabase dashboard, or sign in with email below.`
      );
      setOauthLoading("");
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfoMsg("");

    if (!isSupabaseConfigured) {
      setError(missingEnvMessage);
      return;
    }

    setLoading(true);

    try {
      if (authMode === "signup") {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() || email.split("@")[0] },
          },
        });
        if (signUpErr) throw signUpErr;

        if (data.user) {
          await supabase.from("consent_records").upsert({
            user_id: data.user.id,
            save_history_consent: saveConsent,
          });
        }

        if (!data.session) {
          setInfoMsg("Account created. Check your email inbox to confirm your address, then log in.");
          setLoading(false);
          return;
        }
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) throw signInErr;
      }

      setPassword("");
      onAuthSuccess?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
      transition={{ duration: 0.35, ease: BASE_EASE }}
      className="relative min-h-[calc(100dvh-4rem)] rounded-2xl overflow-x-hidden flex flex-col justify-center p-4 sm:p-8 border border-[var(--sp-border)]"
    >
      {/* 3D Iridescent Voronoi Glass Shards Backdrop */}
      <AuthGlassCanvas theme={theme} />

      {/* Top row: Back button + Theme toggle */}
      <div className="relative z-10 mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="touch-target inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--sp-surface)] border border-[var(--sp-border)] button-sm text-[var(--sp-text)] hover:bg-[var(--sp-surface-muted)] transition-colors duration-200"
        >
          <ArrowLeft size={16} />
          <span>Back to app</span>
        </button>

        {onToggleTheme && (
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="touch-target w-11 h-11 rounded-xl flex items-center justify-center bg-[var(--sp-surface)] border border-[var(--sp-border)] text-[var(--sp-text)] hover:bg-[var(--sp-surface-muted)] transition-colors"
          >
            {theme === "dark" ? (
              <Moon size={18} weight="fill" className="text-blue-400" />
            ) : (
              <Sun size={18} weight="fill" className="text-amber-500" />
            )}
          </button>
        )}
      </div>

      {/* Main Centered Frosted Glass Auth Card */}
      <motion.div
        whileHover={prefersReduced ? undefined : { y: -2 }}
        transition={{ duration: 0.35, ease: BASE_EASE }}
        className="style-spatial relative z-10 w-full max-w-2xl mx-auto rounded-2xl p-5 sm:p-10 space-y-6 sm:space-y-8"
      >
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <BrandLogo size={46} />
          </div>
          <h2 className="heading-3 text-[var(--sp-text)]">
            {authMode === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="body-6 text-[var(--sp-text-muted)]">
            {authMode === "login"
              ? "Log in to unlock your resume review dashboard and private history"
              : "Sign up to save your resume reports privately under your email"}
          </p>
        </div>

        {/* Inner Auth Container */}
        <div className="style-glass max-w-md mx-auto rounded-2xl p-5 sm:p-6 space-y-5">
          {/* Direct Social Authentication Options: LinkedIn, Facebook */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={!!oauthLoading}
                onClick={() => handleOAuthLogin("linkedin_oidc", "LinkedIn")}
                className="touch-target flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[var(--sp-surface)] border border-[var(--sp-border)] hover:bg-[var(--sp-surface-muted)] button-sm text-[var(--sp-text)] transition-colors duration-200 disabled:opacity-55 disabled:cursor-not-allowed"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#0A66C2" aria-hidden="true">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
                <span>{oauthLoading === "linkedin_oidc" ? "Connecting..." : "LinkedIn"}</span>
              </button>

              <button
                type="button"
                disabled={!!oauthLoading}
                onClick={() => handleOAuthLogin("facebook", "Facebook")}
                className="touch-target flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[var(--sp-surface)] border border-[var(--sp-border)] hover:bg-[var(--sp-surface-muted)] button-sm text-[var(--sp-text)] transition-colors duration-200 disabled:opacity-55 disabled:cursor-not-allowed"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                <span>{oauthLoading === "facebook" ? "Connecting..." : "Facebook"}</span>
              </button>
            </div>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-[var(--sp-border)]" />
            <span className="caption-5 text-[var(--sp-text-muted)]">or continue with email</span>
            <div className="flex-1 h-px bg-[var(--sp-border)]" />
          </div>

          {/* Email & Password Form */}
          <form onSubmit={handleEmailSubmit} className="space-y-3">
            {authMode === "signup" && (
              <div>
                <label htmlFor="auth-fullname" className="block caption-4 text-[var(--sp-text)] font-semibold mb-1">
                  Full name
                </label>
                <div className="relative">
                  <User size={16} className="text-[var(--sp-text-muted)] absolute left-3 top-3.5" />
                  <input
                    id="auth-fullname"
                    type="text"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="style-neu-input w-full pl-9 pr-3 py-2.5 rounded-xl body-6"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block caption-4 text-[var(--sp-text)] font-semibold mb-1">
                Email address
              </label>
              <div className="relative">
                <EnvelopeSimple size={16} className="text-[var(--sp-text-muted)] absolute left-3 top-3.5" />
                <input
                  id="auth-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="style-neu-input w-full pl-9 pr-3 py-2.5 rounded-xl body-6"
                />
              </div>
            </div>

            <div>
              <label htmlFor="auth-password" className="block caption-4 text-[var(--sp-text)] font-semibold mb-1">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="text-[var(--sp-text-muted)] absolute left-3 top-3.5" />
                <input
                  id="auth-password"
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="style-neu-input w-full pl-9 pr-3 py-2.5 rounded-xl body-6"
                />
              </div>
            </div>

            {authMode === "signup" && (
              <label className="flex items-center gap-2.5 min-h-[44px] caption-5 text-[var(--sp-text-muted)] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={saveConsent}
                  onChange={(e) => setSaveConsent(e.target.checked)}
                  className="w-4 h-4 rounded border-[var(--sp-border)]"
                />
                <span>Save my analysis reports privately under my account</span>
              </label>
            )}

            {error && (
              <p
                role="alert"
                className="caption-4 text-red-800 dark:text-rose-200 bg-red-50 dark:bg-rose-950/50 border border-red-300 dark:border-rose-800 rounded-xl p-3"
              >
                {error}
              </p>
            )}

            {infoMsg && (
              <p
                role="status"
                className="caption-4 text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 rounded-xl p-3"
              >
                {infoMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="style-skeuo-btn w-full bg-[var(--sp-accent)] hover:bg-[var(--sp-accent-hover)] text-white py-2.5 px-4 rounded-xl button-md transition-colors duration-200"
            >
              {loading
                ? "Please wait..."
                : authMode === "login"
                ? "Log in"
                : "Create account"}
            </button>
          </form>

          {/* Toggle Login / Sign Up */}
          <p className="text-center caption-4 text-[var(--sp-text-muted)]">
            {authMode === "login" ? "Do not have an account? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === "login" ? "signup" : "login");
                setError("");
                setInfoMsg("");
              }}
              className="min-h-[44px] px-1 inline-flex items-center text-[var(--sp-accent-text)] font-semibold hover:underline"
            >
              {authMode === "login" ? "Sign up" : "Log in"}
            </button>
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
