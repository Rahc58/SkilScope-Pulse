import {
  Home,
  FileText,
  LayoutDashboard,
  History,
  Briefcase,
  LogOut,
  LogIn,
  CheckCircle2,
  Lock,
  Sun,
  Moon,
} from "lucide-react";

export default function Sidebar({
  activeTab,
  setActiveTab,
  isLoggedIn,
  userName,
  userEmail,
  onOpenAuth,
  onLogout,
  hasReport,
  historyCount,
  theme,
  onToggleTheme,
}) {
  const navItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "analyze", label: "Analyze Resume", icon: FileText },
    { id: "jobs", label: "Job Preferences & Live Jobs", icon: Briefcase },
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      badge: hasReport ? "Ready" : null,
      locked: !isLoggedIn,
    },
    {
      id: "history",
      label: "My History",
      icon: History,
      badge: isLoggedIn && historyCount > 0 ? String(historyCount) : null,
      locked: !isLoggedIn,
    },
  ];

  const initials = (userName || "G").slice(0, 2).toUpperCase();

  return (
    <aside className="w-64 h-screen overflow-y-auto bg-white dark:bg-[#0B2247] text-slate-800 dark:text-slate-200 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between p-4 shrink-0 transition-colors">
      <div className="space-y-6">
        {/* Brand Header */}
        <button
          onClick={() => setActiveTab("home")}
          className="w-full flex items-center gap-3 px-2 pt-1 text-left"
        >
          <div className="bg-blue-600 p-2 rounded-xl text-white shadow-md shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-slate-900 dark:text-white leading-tight truncate">
              SkilScop
            </h1>
            <p className="text-xs text-blue-600 dark:text-blue-300 font-semibold">
              PulseAI
            </p>
          </div>
        </button>

        {/* Navigation Links */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition text-left ${
                  isActive
                    ? "bg-blue-600 text-white shadow-md"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>

                <span className="flex items-center gap-1.5 shrink-0">
                  {item.badge && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {item.locked && <Lock className="w-3.5 h-3.5 opacity-60" />}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Theme Toggle + User Profile */}
      <div className="space-y-3 border-t border-slate-200 dark:border-white/10 pt-4">
        {/* Theme Switch (Light default / Dark) */}
        <button
          onClick={onToggleTheme}
          className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-sm font-medium bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/15 transition"
        >
          <span className="flex items-center gap-2.5">
            {theme === "dark" ? (
              <Moon className="w-4 h-4 text-blue-300" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
            <span>{theme === "dark" ? "Dark Mode" : "Light Mode"}</span>
          </span>
          <span className="text-[11px] px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            Switch
          </span>
        </button>

        {/* Bottom-Left User Profile Card */}
        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
              {isLoggedIn ? initials : "G"}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {isLoggedIn ? userName || "User" : "Guest User"}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {isLoggedIn
                  ? userEmail || "Signed in"
                  : "Log in to unlock Dashboard"}
              </p>
            </div>
          </div>

          {isLoggedIn ? (
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-red-100 hover:text-red-700 dark:hover:bg-red-500/20 dark:hover:text-red-200 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition shadow-sm"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Login / Sign Up</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}