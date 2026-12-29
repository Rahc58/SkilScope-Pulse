import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  House,
  FileText,
  ChartDonut,
  ClockCounterClockwise,
  Briefcase,
  SignOut,
  SignIn,
  Lock,
  Sun,
  Moon,
  User,
  EnvelopeSimple,
  ArrowSquareOut,
  ShieldCheck,
  X,
} from "@phosphor-icons/react";
import BrandLogo from "./BrandLogo";

const BASE_EASE = [0.22, 1, 0.36, 1];

export default function Sidebar({
  activeTab,
  setActiveTab,
  isLoggedIn,
  userName,
  userEmail,
  onOpenAuth,
  onLogout,
  hasReport,
  history = [],
  historyCount,
  onOpenHistoryReport,
  theme,
  onToggleTheme,
  onCloseMobile,
}) {
  const prefersReduced = useReducedMotion();
  const [profileOpen, setProfileOpen] = useState(false);

  const navItems = [
    { id: "home", label: "Home", icon: House },
    { id: "analyze", label: "Analyze resume", icon: FileText },
    { id: "jobs", label: "Live job match", icon: Briefcase },
    {
      id: "dashboard",
      label: "Dashboard",
      icon: ChartDonut,
      badge: hasReport ? "Ready" : null,
      locked: !isLoggedIn,
    },
    {
      id: "history",
      label: "My history",
      icon: ClockCounterClockwise,
      badge: isLoggedIn && historyCount > 0 ? String(historyCount) : null,
      locked: !isLoggedIn,
    },
  ];

  const initials = (userName || "G").slice(0, 2).toUpperCase();

  return (
    <aside className="style-glass w-64 h-screen sticky top-0 text-zinc-800 dark:text-zinc-200 border-r border-zinc-200 dark:border-[#272727] flex flex-col justify-between p-4 shrink-0 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
      {/* Top Brand + Scrollable Nav */}
      <div className="space-y-6 overflow-y-auto pr-1">
        {/* Unique Custom Brand Logo */}
        <div className="flex items-center justify-between gap-2 px-2 pt-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab("home");
              onCloseMobile?.();
            }}
            className="flex items-center gap-3 text-left rounded-xl focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <BrandLogo size={38} />
            <div className="min-w-0">
              <h1 className="title-3 text-zinc-950 dark:text-white leading-tight truncate">
                SkilScop
              </h1>
              <p className="caption-3 text-blue-600 dark:text-blue-400">
                PulseAI
              </p>
            </div>
          </button>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="lg:hidden p-1.5 rounded-lg text-zinc-500 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#1F1F1F]"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav aria-label="Main workspace navigation" className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  onCloseMobile?.();
                }}
                className={`relative w-full flex items-center justify-between px-3 py-2 rounded-xl title-4 transition-colors duration-300 text-left focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? "text-white"
                    : "text-zinc-600 dark:text-zinc-300 hover:bg-white/60 dark:hover:bg-white/10"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeSidebarPill"
                    transition={
                      prefersReduced
                        ? { duration: 0.2 }
                        : { duration: 0.4, ease: BASE_EASE }
                    }
                    className="style-skeuo-btn absolute inset-0 bg-blue-600 rounded-xl"
                  />
                )}
                <span className="relative z-10 flex items-center gap-3 min-w-0">
                  <Icon
                    size={18}
                    weight={isActive ? "fill" : "regular"}
                    className="shrink-0"
                  />
                  <span className="truncate">{item.label}</span>
                </span>

                <span className="relative z-10 flex items-center gap-1.5 shrink-0">
                  {item.badge && (
                    <span
                      className={`caption-3 px-2 py-0.5 rounded-full ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-emerald-100 text-emerald-800 dark:bg-[#272727] dark:text-emerald-400"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {item.locked && <Lock size={14} className="opacity-60" />}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Combined Bottom-Left Profile + Theme Container with Hover Popover */}
      <div
        className="relative pt-4"
        onMouseEnter={() => {
          if (isLoggedIn) setProfileOpen(true);
        }}
        onMouseLeave={() => setProfileOpen(false)}
      >
        <AnimatePresence>
          {isLoggedIn && profileOpen && (
            <motion.div
              initial={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: 10, scale: 0.97 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: 8, scale: 0.97 }
              }
              transition={{ duration: 0.3, ease: BASE_EASE }}
              className="style-spatial absolute bottom-full left-0 mb-2 w-72 z-50 rounded-2xl shadow-xl p-4 space-y-3"
            >
              <div className="flex items-center gap-3 pb-3 border-b border-zinc-200 dark:border-[#272727]">
                <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center caption-3 shrink-0">
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="title-4 text-zinc-950 dark:text-white truncate">
                    {userName || "User"}
                  </p>
                  <p className="caption-5 text-zinc-500 dark:text-zinc-400 truncate flex items-center gap-1">
                    <EnvelopeSimple size={12} className="shrink-0" />
                    <span className="truncate">{userEmail || "Account linked"}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-zinc-50/80 dark:bg-[#1F1F1F] border border-zinc-200 dark:border-[#272727] caption-5 text-zinc-600 dark:text-zinc-300">
                <ShieldCheck size={14} weight="fill" className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>History synced privately to your email account</span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="caption-3 text-zinc-700 dark:text-zinc-300">
                    Saved history ({history.length})
                  </span>
                  {history.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        setActiveTab("history");
                      }}
                      className="caption-4 text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      View all
                    </button>
                  )}
                </div>

                {history.length === 0 ? (
                  <p className="caption-5 text-zinc-500 dark:text-zinc-400 py-1">
                    No saved analyses yet. Run a scan to save it to your account.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                    {history.slice(0, 3).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          onOpenHistoryReport?.(item);
                        }}
                        className="w-full flex items-center justify-between gap-2 p-2 rounded-lg bg-zinc-50/90 dark:bg-[#1F1F1F] hover:bg-zinc-100 dark:hover:bg-[#272727] border border-zinc-200 dark:border-[#272727] text-left transition-colors duration-200"
                      >
                        <div className="min-w-0">
                          <p className="caption-4 text-zinc-900 dark:text-white truncate">
                            {item.fileName}
                          </p>
                          <p className="caption-5 text-zinc-500 dark:text-zinc-400 truncate">
                            {item.score !== null ? `${item.score}/100` : "N/A"} · {item.targetRole}
                          </p>
                        </div>
                        <ArrowSquareOut size={14} className="text-zinc-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onLogout();
                }}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg button-sm bg-zinc-100 dark:bg-[#1F1F1F] hover:bg-red-100 hover:text-red-700 dark:hover:bg-[#272727] dark:hover:text-red-400 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-[#272727] transition-colors duration-300"
              >
                <SignOut size={16} />
                <span>Logout</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Single Bottom-Left Bar: Profile Icon/Trigger First + Theme Toggle Icon */}
        <div className="style-clay flex items-center justify-between gap-2 p-2 rounded-2xl">
          <button
            type="button"
            onClick={() => {
              if (!isLoggedIn) {
                onOpenAuth();
              } else {
                setProfileOpen((prev) => !prev);
              }
            }}
            className="flex-1 min-w-0 flex items-center gap-2.5 p-1 rounded-lg hover:bg-zinc-100/80 dark:hover:bg-[#272727] transition-colors duration-300 text-left focus-visible:ring-2 focus-visible:ring-blue-600"
            title={
              isLoggedIn
                ? "Hover or click to view profile, saved history & logout"
                : "Click to login or sign up"
            }
          >
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center caption-3 shrink-0 ${
                isLoggedIn
                  ? "bg-blue-600 text-white"
                  : "bg-zinc-200 dark:bg-[#272727] text-zinc-700 dark:text-zinc-200"
              }`}
            >
              {isLoggedIn ? initials : <User size={18} weight="bold" />}
            </div>

            <div className="min-w-0 flex-1">
              <p className="title-4 text-zinc-950 dark:text-white truncate">
                {isLoggedIn ? userName || "User" : "Guest"}
              </p>
              <p className="caption-5 text-zinc-500 dark:text-zinc-400 truncate flex items-center gap-1">
                {isLoggedIn ? (
                  <span>Profile &amp; history</span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-medium">
                    <SignIn size={12} />
                    Login
                  </span>
                )}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="w-9 h-9 rounded-lg flex items-center justify-center bg-white dark:bg-[#181818] border border-zinc-200 dark:border-[#272727] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#272727] transition-colors duration-300 shrink-0 focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {theme === "dark" ? (
              <Moon size={18} weight="fill" className="text-blue-400" />
            ) : (
              <Sun size={18} weight="fill" className="text-amber-500" />
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}
