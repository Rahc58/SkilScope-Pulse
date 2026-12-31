import { useEffect, useState } from "react";
import { List, Moon, Sun, X, Lock } from "@phosphor-icons/react";
import BrandLogo from "./BrandLogo";

// items: [{ id, label, shortLabel, icon, active, badge, locked, onClick }]
export default function AppShell({
  items = [],
  footer,
  theme = "light",
  onToggleTheme,
  onBrandClick,
  children,
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="shell">
      {/* Phone Top Bar (<= 640px) */}
      <header className="topbar style-glass">
        <div className="topbar-left">
          <button
            type="button"
            className="menu-btn"
            aria-label="Open navigation menu"
            aria-expanded={open}
            aria-controls="workspace-sidebar"
            onClick={() => setOpen(true)}
          >
            <List size={20} weight="bold" />
          </button>

          <button
            type="button"
            onClick={onBrandClick}
            className="touch-target flex items-center gap-2 min-w-0 bg-transparent border-0 px-1 cursor-pointer text-left rounded-lg"
          >
            <BrandLogo size={28} />
            <strong className="truncate text-sm text-[var(--sp-text)]">
              SkilScop PulseAI
            </strong>
          </button>
        </div>

        {onToggleTheme && (
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="touch-target w-11 h-11 rounded-xl flex items-center justify-center border border-[var(--sp-border)] bg-[var(--sp-surface)] text-[var(--sp-text)] hover:bg-[var(--sp-surface-muted)] transition-colors shrink-0 cursor-pointer"
          >
            {theme === "dark" ? (
              <Moon size={18} weight="fill" className="text-blue-400" />
            ) : (
              <Sun size={18} weight="fill" className="text-amber-500" />
            )}
          </button>
        )}
      </header>

      {/* Slide-in Drawer Backdrop */}
      {open && <div className="backdrop" onClick={() => setOpen(false)} aria-hidden="true" />}

      {/* 3-Tier Sidebar: 260px Desktop | 88px Tablet Rail | Slide-in Phone Drawer */}
      <aside
        id="workspace-sidebar"
        aria-label="Workspace sidebar"
        className={`sidebar style-glass ${open ? "is-open" : ""}`}
      >
        <div className="space-y-5 w-full">
          <div className="flex items-center justify-between gap-2 px-1">
            <button
              type="button"
              onClick={() => {
                onBrandClick?.();
                setOpen(false);
              }}
              aria-label="SkilScop PulseAI Home"
              className="brand bg-transparent border-0 p-1 cursor-pointer text-left min-w-0 w-full rounded-xl hover:bg-[var(--sp-surface-muted)] transition-colors"
            >
              <BrandLogo size={38} />
              <div className="brand-text-group min-w-0">
                <span className="brand-title truncate">SkilScop</span>
                <span className="brand-sub">PulseAI</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close navigation menu"
              className="min-[641px]:hidden touch-target w-11 h-11 rounded-xl flex items-center justify-center text-[var(--sp-text)] hover:bg-[var(--sp-surface-muted)] border border-[var(--sp-border)] bg-transparent cursor-pointer shrink-0"
            >
              <X size={18} />
            </button>
          </div>

          <nav aria-label="Main workspace navigation">
            {items.map((item) => {
              const Icon = item.icon;
              const accessibleLabel = item.locked
                ? `${item.label} (login required)`
                : item.label;
              return (
                <button
                  type="button"
                  key={item.id || item.label}
                  aria-label={accessibleLabel}
                  aria-current={item.active ? "page" : undefined}
                  title={item.locked ? `${item.label} — Login required` : item.label}
                  onClick={() => {
                    item.onClick?.();
                    setOpen(false);
                  }}
                  className={
                    item.active
                      ? "nav-item active style-skeuo-btn"
                      : "nav-item"
                  }
                >
                  {Icon && (
                    <Icon
                      size={20}
                      weight={item.active ? "fill" : "regular"}
                      className="shrink-0"
                    />
                  )}
                  <span className="nav-label truncate max-[1024px]:min-[641px]:hidden">
                    {item.label}
                  </span>
                  <span className="nav-label hidden min-[641px]:max-[1024px]:block">
                    {item.shortLabel || item.label}
                  </span>

                  <span className="nav-badge-pill ml-auto flex items-center gap-1.5 shrink-0">
                    {item.badge && (
                      <span
                        className={`caption-3 px-2 py-0.5 rounded-full ${
                          item.active
                            ? "bg-white/20 text-white"
                            : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {item.locked && (
                      <span className="nav-lock" aria-hidden="true">
                        <span className="nav-lock-label">Login</span>
                        <Lock size={14} />
                      </span>
                    )}
                  </span>

                  {/* Lock indicator for compact tablet rail */}
                  {item.locked && (
                    <span className="tablet-lock-badge nav-lock" aria-hidden="true">
                      <Lock size={12} />
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">{footer}</div>
      </aside>

      <main className="main">{children}</main>
    </div>
  );
}
