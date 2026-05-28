import { PrincipalDisplay } from "@/components/shared/PrincipalDisplay";
import { useRoleContext } from "@/components/shared/RoleProvider";
import { ThemeSwitcher } from "@/components/shared/ThemeSwitcher";
import { useAuth } from "@/hooks/useAuth";
import type { Role } from "@/hooks/useRole";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import {
  Check,
  Copy,
  LayoutDashboard,
  LogIn,
  LogOut,
  Trophy,
  Zap,
} from "lucide-react";
import { useState } from "react";

interface PlayerLayoutProps {
  children: React.ReactNode;
  className?: string;
  /** Hide the header (e.g. during active game) */
  hideHeader?: boolean;
}

/** Role badge — colored pill showing Admin / User / Guest, or a subtle skeleton while resolving */
function RoleBadge({ role, loading }: { role: Role; loading: boolean }) {
  if (loading) {
    // Subtle pulsing placeholder while auth + role query settle
    return (
      <span
        className="inline-flex items-center rounded-full border px-2 py-0.5 w-14 h-[18px] bg-muted/50 border-border animate-pulse shrink-0"
        data-ocid="player.header.role_badge"
        aria-label="Resolving role…"
      />
    );
  }

  const styles: Record<Role, string> = {
    admin:
      "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    user: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30",
    guest: "bg-muted text-muted-foreground border-border",
  };

  const labels: Record<Role, string> = {
    admin: "Admin",
    user: "User",
    guest: "Guest",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide shrink-0",
        styles[role],
      )}
      data-ocid="player.header.role_badge"
    >
      {labels[role]}
    </span>
  );
}

export function PlayerLayout({
  children,
  className,
  hideHeader = false,
}: PlayerLayoutProps) {
  const { isAuthenticated, login, logout, principal } = useAuth();
  const { role, isLoading } = useRoleContext();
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
    <div
      className={cn(
        "min-h-screen min-h-dvh flex flex-col bg-background text-foreground",
        className,
      )}
    >
      {/* ─── Top header ─── */}
      {!hideHeader && (
        <header className="sticky top-0 z-40 bg-card border-b border-border h-14 md:h-16 flex items-center px-3 md:px-6 lg:px-8 gap-2 md:gap-3">
          {/* Accent left stripe */}
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary via-accent to-[oklch(0.65_0.22_145)]" />
          <div className="pl-2">
            {/* Brand */}
            <Link
              to="/play"
              className="flex items-center gap-2 font-display font-bold text-lg md:text-xl text-foreground shrink-0"
              data-ocid="player.logo_link"
            >
              <Zap size={20} className="text-primary fill-primary" />
              <span className="hidden sm:inline">QuizBlast</span>
            </Link>
          </div>

          <div className="flex-1" />

          {/* Role badge — always visible; skeleton while resolving */}
          <RoleBadge role={role} loading={isLoading} />

          {/* Admin dashboard shortcut — only when definitively admin */}
          {!isLoading && role === "admin" && (
            <Link
              to="/admin/questionnaires"
              className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-md px-2.5 py-1.5 transition-colors shrink-0"
              data-ocid="player.header.admin_dashboard_link"
            >
              <LayoutDashboard size={13} />
              Admin Dashboard
            </Link>
          )}

          {/* My Results link — only for logged-in non-admin users */}
          {!isLoading && (role === "user" || role === "guest") && (
            <Link
              to="/play/results"
              className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground bg-muted/60 hover:bg-muted border border-border/60 rounded-md px-2.5 py-1.5 transition-colors shrink-0"
              data-ocid="player.header.my_results_link"
            >
              <Trophy size={13} />
              <span className="hidden sm:inline">My Results</span>
            </Link>
          )}

          {/* Principal pill — visible when logged in */}
          {isAuthenticated && principalShort && (
            <button
              type="button"
              onClick={handleCopy}
              title={`Your principal: ${principalStr}\nClick to copy`}
              aria-label={copied ? "Copied!" : "Copy principal ID"}
              data-ocid="player.header.principal_pill"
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

          {/* Auth — always visible */}
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => logout()}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors px-2.5 py-1.5 rounded-md hover:bg-muted"
              data-ocid="player.logout_button"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => login()}
              className="flex items-center gap-1.5 text-sm bg-primary text-primary-foreground px-2.5 py-1.5 rounded-md hover:opacity-90 transition-opacity"
              data-ocid="player.login_button"
            >
              <LogIn size={16} />
              <span className="hidden sm:inline">Sign in</span>
            </button>
          )}
        </header>
      )}

      {/* ─── Page content ─── */}
      <div className="flex-1 flex flex-col overflow-hidden">{children}</div>

      {/* ─── Floating principal card (mobile fallback) ─── */}
      {isAuthenticated && (
        <div className="sm:hidden fixed bottom-3 right-3 z-50 max-w-[240px]">
          <div className="bg-card/90 backdrop-blur-sm border border-border rounded-lg p-2.5 shadow-elevated">
            <PrincipalDisplay />
          </div>
        </div>
      )}
    </div>
  );
}
