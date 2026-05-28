import { PrincipalDisplay } from "@/components/shared/PrincipalDisplay";
import { useRoleContext } from "@/components/shared/RoleProvider";
import { ThemeSwitcher } from "@/components/shared/ThemeSwitcher";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "@tanstack/react-router";
import {
  BookOpen,
  Bug,
  Check,
  Copy,
  Images,
  LogIn,
  LogOut,
  MonitorPlay,
  Settings,
  Users,
  Zap,
} from "lucide-react";
import { useState } from "react";

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  ocid: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    to: "/admin/questionnaires",
    label: "Questionnaires",
    icon: <BookOpen size={18} />,
    ocid: "admin.nav.questionnaires_link",
  },
  {
    to: "/admin/sessions",
    label: "Sessions",
    icon: <MonitorPlay size={18} />,
    ocid: "admin.nav.sessions_link",
  },
  {
    to: "/admin/users",
    label: "Users",
    icon: <Users size={18} />,
    ocid: "admin.nav.users_link",
  },
  {
    to: "/admin/settings",
    label: "Settings",
    icon: <Settings size={18} />,
    ocid: "admin.nav.settings_link",
  },
  {
    to: "/admin/images",
    label: "Images",
    icon: <Images size={18} />,
    ocid: "admin.nav.images_link",
  },
  {
    to: "/admin/debug",
    label: "Debug",
    icon: <Bug size={18} />,
    ocid: "admin.nav.debug_link",
  },
];

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const { isAuthenticated, login, logout, principal } = useAuth();
  const { role, isLoading } = useRoleContext();

  const { pathname } = useLocation();
  const [copied, setCopied] = useState(false);

  const principalStr = principal?.toString() ?? "";
  const principalShort = principalStr
    ? `${principalStr.slice(0, 5)}…${principalStr.slice(-4)}`
    : "";

  const handleCopy = async () => {
    if (!principalStr) return;
    try {
      await navigator.clipboard.writeText(principalStr);
    } catch {
      // execCommand fallback for browsers without clipboard API
      const el = document.createElement("textarea");
      el.value = principalStr;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* ─── Top header ─── */}
      <header className="sticky top-0 z-40 bg-card border-b border-border h-14 flex items-center px-3 gap-2 relative">
        {/* Accent left stripe */}
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary via-accent to-[oklch(0.65_0.22_145)]" />
        {/* Brand */}
        <div className="pl-2">
          <Link
            to="/admin/questionnaires"
            className="flex items-center gap-2 font-display font-bold text-lg text-foreground shrink-0"
            data-ocid="admin.logo_link"
          >
            <Zap size={20} className="text-primary fill-primary" />
            <span className="hidden sm:inline">QuizBlast</span>
          </Link>
        </div>

        <div className="flex-1" />

        {/* Role badge — skeleton while resolving, never flash wrong role */}
        {isLoading ? (
          <span
            className="inline-flex items-center rounded-full border px-2 py-0.5 w-14 h-[18px] bg-muted/50 border-border animate-pulse shrink-0"
            data-ocid="admin.header.role_badge"
            aria-label="Resolving role…"
          />
        ) : (
          <span
            className={cn(
              "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide shrink-0",
              role === "admin"
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                : role === "user"
                  ? "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30"
                  : "bg-muted text-muted-foreground border-border",
            )}
            data-ocid="admin.header.role_badge"
          >
            {role === "admin" ? "Admin" : role === "user" ? "User" : "Guest"}
          </span>
        )}

        {/* Principal pill — visible on all screen sizes when logged in */}
        {isAuthenticated && principalShort && (
          <button
            type="button"
            onClick={handleCopy}
            title={`Your principal: ${principalStr}\nClick to copy`}
            aria-label={copied ? "Copied!" : "Copy principal ID"}
            data-ocid="admin.header.principal_pill"
            className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground bg-muted/70 hover:bg-muted border border-border/60 rounded-full px-2.5 py-1 transition-colors max-w-[140px]"
          >
            {copied ? (
              <>
                <Check size={11} className="text-emerald-500 shrink-0" />
                <span className="text-emerald-500 font-sans font-medium text-[10px]">
                  Copied!
                </span>
              </>
            ) : (
              <>
                <span className="truncate">{principalShort}</span>
                <Copy size={10} className="shrink-0 opacity-50" />
              </>
            )}
          </button>
        )}

        {/* Theme switcher */}
        <ThemeSwitcher />

        {/* Auth button — always visible on ALL screen sizes */}
        {isAuthenticated ? (
          <button
            type="button"
            onClick={() => logout()}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors px-2.5 py-1.5 rounded-md hover:bg-muted"
            data-ocid="admin.logout_button"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => login()}
            className="flex items-center gap-1.5 text-sm bg-primary text-primary-foreground px-2.5 py-1.5 rounded-md hover:opacity-90 transition-opacity"
            data-ocid="admin.login_button"
          >
            <LogIn size={16} />
            <span className="hidden sm:inline">Sign in</span>
          </button>
        )}
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* ─── Desktop sidebar ─── */}
        <aside className="hidden md:flex flex-col w-56 bg-sidebar border-r border-sidebar-border shrink-0">
          <nav className="flex-1 py-4 px-2 space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-smooth",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
                  )}
                  data-ocid={item.ocid}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Sidebar footer */}
          <div className="p-3 border-t border-sidebar-border">
            {!isLoading && role === "admin" && (
              <div className="inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide mb-2 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30">
                Admin
              </div>
            )}
            <PrincipalDisplay className="mb-2" />
          </div>
        </aside>

        {/* ─── Main content ─── */}
        <main className="flex-1 overflow-y-auto pb-16 md:pb-0">{children}</main>
      </div>

      {/* ─── Mobile bottom nav ─── */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-card border-t border-border flex justify-around py-2 px-4">
        {NAV_ITEMS.map((item) => {
          const active = pathname.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg text-xs transition-smooth",
                active ? "text-primary" : "text-muted-foreground",
              )}
              data-ocid={item.ocid}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
