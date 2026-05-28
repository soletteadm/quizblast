import { cn } from "@/lib/utils";
import { Palette } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type ThemeId = "dark" | "light" | "blue" | "reddish" | "nature" | "purple";

interface ThemeOption {
  id: ThemeId;
  label: string;
  /** Two OKLCH swatch colors as CSS strings */
  bg: string;
  accent: string;
}

const THEMES: ThemeOption[] = [
  {
    id: "dark",
    label: "Dark",
    bg: "oklch(0.14 0.018 258)",
    accent: "oklch(0.65 0.26 305)",
  },
  {
    id: "light",
    label: "Light",
    bg: "oklch(0.98 0.005 258)",
    accent: "oklch(0.55 0.24 305)",
  },
  {
    id: "blue",
    label: "Blue",
    bg: "oklch(0.12 0.025 240)",
    accent: "oklch(0.62 0.22 240)",
  },
  {
    id: "reddish",
    label: "Red",
    bg: "oklch(0.13 0.022 20)",
    accent: "oklch(0.62 0.24 25)",
  },
  {
    id: "nature",
    label: "Nature",
    bg: "oklch(0.13 0.02 145)",
    accent: "oklch(0.62 0.2 145)",
  },
  {
    id: "purple",
    label: "Purple",
    bg: "oklch(0.13 0.025 285)",
    accent: "oklch(0.62 0.28 285)",
  },
];

const STORAGE_KEY = "quizblast-theme";

function applyTheme(themeId: ThemeId) {
  document.documentElement.setAttribute("data-theme", themeId);
  localStorage.setItem(STORAGE_KEY, themeId);
}

export function getStoredTheme(): ThemeId {
  try {
    const stored = localStorage.getItem(STORAGE_KEY) as ThemeId | null;
    if (stored && THEMES.some((t) => t.id === stored)) return stored;
  } catch {
    /* ignore */
  }
  return "dark";
}

export function ThemeSwitcher({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<ThemeId>(() => getStoredTheme());
  const ref = useRef<HTMLDivElement>(null);

  // Apply theme on mount
  useEffect(() => {
    applyTheme(current);
  }, [current]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open]);

  const handleSelect = (themeId: ThemeId) => {
    applyTheme(themeId);
    setCurrent(themeId);
    setOpen(false);
  };

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Switch theme"
        aria-expanded={open}
        data-ocid="theme_switcher.toggle"
        className="flex items-center justify-center w-8 h-8 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
      >
        <Palette size={16} />
      </button>

      {open && (
        <div
          role="menu"
          data-ocid="theme_switcher.popover"
          className="absolute right-0 top-full mt-2 z-50 bg-card border border-border rounded-xl shadow-elevated p-3 w-[200px]"
        >
          <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-2.5 px-0.5">
            Choose theme
          </p>
          <div className="grid grid-cols-3 gap-2">
            {THEMES.map((theme) => {
              const isActive = theme.id === current;
              return (
                <button
                  key={theme.id}
                  type="button"
                  role="menuitem"
                  onClick={() => handleSelect(theme.id)}
                  aria-pressed={isActive}
                  data-ocid={`theme_switcher.${theme.id}_button`}
                  className={cn(
                    "flex flex-col items-center gap-1.5 p-2 rounded-lg transition-colors",
                    isActive
                      ? "bg-primary/15 ring-1 ring-primary/50"
                      : "hover:bg-muted",
                  )}
                >
                  {/* Swatch */}
                  <div
                    className="w-9 h-6 rounded-md border border-border/50 overflow-hidden flex"
                    style={{ background: theme.bg }}
                  >
                    <div
                      className="w-1/2 h-full"
                      style={{ background: theme.accent }}
                    />
                  </div>
                  <span
                    className={cn(
                      "text-[10px] font-medium leading-none",
                      isActive ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {theme.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
