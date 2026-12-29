import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, EnvelopeSimple, Lock, User } from "@phosphor-icons/react";
import { supabase } from "../lib/supabase";
import BrandLogo from "./BrandLogo";
import AuthGlassCanvas from "./AuthGlassCanvas";

const BASE_EASE = [0.22, 1, 0.36, 1];

export default function AuthPage({ onBack, onAuthSuccess, initialError = "", theme = "light" }) {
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

  const handleOAuthLogin = async (provider, label) => {
    setError("");
    setInfoMsg("");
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
      className="relative min-h-[calc(100vh-4rem)] rounded-2xl overflow-hidden flex flex-col justify-center p-4 sm:p-8 border border-zinc-200 dark:border-[#272727]"
    >
      {/* 3D Iridescent Voronoi Glass Shards Backdrop */}
      <AuthGlassCanvas theme={theme} />

      {/* Back button */}
      <div className="relative z-10 mb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/80 dark:bg-white/10 backdrop-blur-md border border-zinc-200 dark:border-white/15 button-sm text-zinc-900 dark:text-white hover:bg-white dark:hover:bg-white/20 transition-colors duration-300"
        >
          <ArrowLeft size={16} />
          <span>Back to app</span>
        </button>
      </div>

      {/* Main Centered Frosted Glass Auth Card */}
      <motion.div
        whileHover={prefersReduced ? undefined : { y: -2 }}
        transition={{ duration: 0.35, ease: BASE_EASE }}
        className="style-spatial relative z-10 w-full max-w-2xl mx-auto rounded-2xl p-6 sm:p-10 space-y-8"
      >
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <BrandLogo size={46} />
          </div>
          <h2 className="heading-3 bg-gradient-to-r from-[#000000] to-[#666666] dark:from-[#FFFFFF] dark:to-[#9B9B9B] bg-clip-text text-transparent">
            {authMode === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="body-6 text-zinc-600 dark:text-zinc-400">
            {authMode === "login"
              ? "Log in to unlock your resume review dashboard and private history"
              : "Sign up to save your resume reports privately under your email"}
          </p>
        </div>

        {/* Inner Auth Container */}
        <div className="style-glass max-w-md mx-auto rounded-2xl p-6 space-y-5">
          {/* Direct Social Authentication Options: LinkedIn, Facebook */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={!!oauthLoading}
                onClick={() => handleOAuthLogin("linkedin_oidc", "LinkedIn")}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-white dark:bg-white/10 border border-zinc-200 dark:border-white/15 hover:bg-zinc-100 dark:hover:bg-white/15 button-sm text-zinc-900 dark:text-white transition-colors duration-300 disabled:opacity-50"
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
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-white dark:bg-white/10 border border-zinc-200 dark:border-white/15 hover:bg-zinc-100 dark:hover:bg-white/15 button-sm text-zinc-900 dark:text-white transition-colors duration-300 disabled:opacity-50"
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
            <div className="flex-1 h-px bg-zinc-200 dark:bg-white/10" />
            <span className="caption-5 text-zinc-500 dark:text-zinc-400">or continue with email</span>
            <div className="flex-1 h-px bg-zinc-200 dark:bg-white/10" />
          </div>

          {/* Email & Password Form */}
          <form onSubmit={handleEmailSubmit} className="space-y-3">
            {authMode === "signup" && (
              <div>
                <label className="block caption-4 text-zinc-700 dark:text-zinc-300 mb-1">
                  Full name
                </label>
                <div className="relative">
                  <User size={16} className="text-zinc-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/15 text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 body-6"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block caption-4 text-zinc-700 dark:text-zinc-300 mb-1">
                Email address
              </label>
              <div className="relative">
                <EnvelopeSimple size={16} className="text-zinc-400 absolute left-3 top-3" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/15 text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 body-6"
                />
              </div>
            </div>

            <div>
              <label className="block caption-4 text-zinc-700 dark:text-zinc-300 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="text-zinc-400 absolute left-3 top-3" />
                <input
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/15 text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 body-6"
                />
              </div>
            </div>

            {authMode === "signup" && (
              <label className="flex items-center gap-2 caption-5 text-zinc-600 dark:text-zinc-400 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={saveConsent}
                  onChange={(e) => setSaveConsent(e.target.checked)}
                  className="rounded border-zinc-300 dark:border-zinc-600"
                />
                <span>Save my analysis reports privately under my account</span>
              </label>
            )}

            {error && (
              <p className="caption-4 text-red-700 dark:text-rose-300 bg-red-50 dark:bg-rose-950/50 border border-red-200 dark:border-rose-800 rounded-lg p-2.5">
                {error}
              </p>
            )}

            {infoMsg && (
              <p className="caption-4 text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-lg p-2.5">
                {infoMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-zinc-950 dark:bg-white text-white dark:text-black hover:bg-blue-600 dark:hover:bg-emerald-400 dark:hover:text-[#04140a] py-2.5 px-3 rounded-lg button-md transition-colors duration-300 disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : authMode === "login"
                ? "Log in"
                : "Create account"}
            </button>
          </form>

          {/* Toggle Login / Sign Up */}
          <p className="text-center caption-4 text-zinc-600 dark:text-zinc-400">
            {authMode === "login" ? "Do not have an account? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === "login" ? "signup" : "login");
                setError("");
                setInfoMsg("");
              }}
              className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
            >
              {authMode === "login" ? "Sign up" : "Log in"}
            </button>
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
