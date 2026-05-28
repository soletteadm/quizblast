import { createActor } from "@/backend";
import type { ScoreEntry } from "@/backend";
import { useRoleContext } from "@/components/shared/RoleProvider";
import { cn } from "@/lib/utils";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { CalendarDays, LogIn, Medal, Trophy, Zap } from "lucide-react";

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(completedAt: bigint): string {
  // completedAt is in nanoseconds (IC Timestamp)
  const ms = Number(completedAt) / 1_000_000;
  if (!ms || Number.isNaN(ms)) return "Unknown date";
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(ms));
}

function rankLabel(rank: bigint): string {
  const n = Number(rank);
  if (n === 1) return "🥇 1st";
  if (n === 2) return "🥈 2nd";
  if (n === 3) return "🥉 3rd";
  return `#${n}`;
}

// ── Sub-components ────────────────────────────────────────────────────────────

function ResultCard({ entry, index }: { entry: ScoreEntry; index: number }) {
  const rank = Number(entry.rank);
  const isTop2 = rank <= 2;

  return (
    <div
      className={cn(
        "rounded-2xl p-4 md:p-5 flex flex-col gap-3 transition-smooth",
        isTop2
          ? "bg-[oklch(0.65_0.20_145)] border-2 border-[oklch(0.55_0.18_145)]"
          : "bg-card border border-border",
      )}
      data-ocid={`my_results.result.item.${index + 1}`}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5 min-w-0">
          <p
            className={cn(
              "font-display font-bold text-base md:text-lg truncate",
              isTop2 ? "text-[oklch(0.10_0.04_145)]" : "text-foreground",
            )}
          >
            Quiz #{entry.questionnaireId.toString()}
          </p>
          <p
            className={cn(
              "text-xs truncate",
              isTop2 ? "text-[oklch(0.20_0.05_145)]" : "text-muted-foreground",
            )}
          >
            Played as <span className="font-medium">{entry.nickname}</span>
          </p>
        </div>

        {/* Rank badge */}
        <span
          className={cn(
            "shrink-0 text-sm font-display font-bold px-3 py-1 rounded-full border",
            rank === 1
              ? "bg-[oklch(0.20_0.05_145)] border-[oklch(0.30_0.08_145)] text-[oklch(0.90_0.08_145)]"
              : rank === 2
                ? "bg-[oklch(0.25_0.06_145)] border-[oklch(0.35_0.08_145)] text-[oklch(0.90_0.08_145)]"
                : rank === 3
                  ? "bg-[oklch(0.55_0.18_40)] border-[oklch(0.50_0.18_40)] text-white"
                  : "bg-muted border-border text-muted-foreground",
          )}
        >
          {rankLabel(entry.rank)}
        </span>
      </div>

      {/* Stats row */}
      <div
        className={cn(
          "flex items-center gap-4 pt-1 border-t",
          isTop2 ? "border-[oklch(0.55_0.18_145)/40]" : "border-border/60",
        )}
      >
        <div className="flex items-center gap-1.5">
          <Trophy
            size={13}
            className={isTop2 ? "text-[oklch(0.20_0.05_145)]" : "text-accent"}
          />
          <span
            className={cn(
              "font-display font-bold text-sm",
              isTop2 ? "text-[oklch(0.10_0.04_145)]" : "text-foreground",
            )}
          >
            {Number(entry.score).toLocaleString()} pts
          </span>
        </div>
        <div className="flex items-center gap-1.5 min-w-0">
          <CalendarDays
            size={13}
            className={
              isTop2 ? "text-[oklch(0.25_0.06_145)]" : "text-muted-foreground"
            }
          />
          <span
            className={cn(
              "text-xs truncate",
              isTop2 ? "text-[oklch(0.20_0.05_145)]" : "text-muted-foreground",
            )}
          >
            {formatDate(entry.completedAt)}
          </span>
        </div>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-card border border-border rounded-2xl p-4 flex flex-col gap-3 animate-pulse">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <div className="h-4 w-32 bg-muted rounded-md" />
          <div className="h-3 w-24 bg-muted/70 rounded-md" />
        </div>
        <div className="h-7 w-14 bg-muted rounded-full" />
      </div>
      <div className="flex gap-4 pt-1 border-t border-border/60">
        <div className="h-3 w-20 bg-muted rounded-md" />
        <div className="h-3 w-28 bg-muted rounded-md" />
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export function MyResultsPage() {
  const navigate = useNavigate();
  const { actor, isFetching } = useActor(createActor);
  const { role, isLoading: roleLoading } = useRoleContext();

  const isLoggedIn = role === "user" || role === "guest";

  const { data: scores, isLoading: scoresLoading } = useQuery<ScoreEntry[]>({
    queryKey: ["myScores"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyScores();
    },
    enabled: !!actor && !isFetching && isLoggedIn,
    staleTime: 30_000,
  });

  const isLoading = roleLoading || scoresLoading;

  // ── Not logged in ──────────────────────────────────────────────────────────

  if (!roleLoading && !isLoggedIn) {
    return (
      <div
        className="flex-1 flex flex-col items-center justify-center p-8 gap-6"
        data-ocid="my_results.not_logged_in_state"
      >
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
          <LogIn size={28} className="text-muted-foreground" />
        </div>
        <div className="text-center">
          <h2 className="font-display font-bold text-xl text-foreground">
            Sign in to view your results
          </h2>
          <p className="text-muted-foreground text-sm mt-1 max-w-xs">
            Your quiz history is saved to your Internet Identity. Sign in to see
            all your past sessions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate({ to: "/play" })}
          className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-display font-bold text-sm hover:opacity-90 transition-smooth"
          data-ocid="my_results.go_back_button"
        >
          ← Back to Join
        </button>
      </div>
    );
  }

  // ── Loading ────────────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div
        className="flex-1 overflow-y-auto p-4 flex flex-col gap-4"
        data-ocid="my_results.loading_state"
      >
        <div className="h-6 w-36 bg-muted animate-pulse rounded-md" />
        {[1, 2, 3].map((i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  // ── Empty state ────────────────────────────────────────────────────────────

  if (!scores || scores.length === 0) {
    return (
      <div
        className="flex-1 flex flex-col items-center justify-center p-8 gap-6"
        data-ocid="my_results.empty_state"
      >
        <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center">
          <Medal size={36} className="text-primary" />
        </div>
        <div className="text-center">
          <h2 className="font-display font-bold text-xl text-foreground">
            No quiz results yet
          </h2>
          <p className="text-muted-foreground text-sm mt-1 max-w-xs">
            Join a session and save your score after finishing to see your
            results here.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate({ to: "/play" })}
          className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-display font-bold text-sm hover:opacity-90 transition-smooth shadow-elevated"
          data-ocid="my_results.join_session_button"
        >
          <span className="flex items-center gap-2">
            <Zap size={16} className="fill-primary-foreground" />
            Join a Session
          </span>
        </button>
      </div>
    );
  }

  // ── Results list ───────────────────────────────────────────────────────────

  // Sort by most recent first
  const sorted = [...scores].sort(
    (a, b) => Number(b.completedAt) - Number(a.completedAt),
  );

  return (
    <div
      className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 flex flex-col gap-4 max-w-5xl w-full mx-auto"
      data-ocid="my_results.list"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display font-bold text-lg md:text-2xl text-foreground">
          My Results
        </h2>
        <span className="text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
          {sorted.length} session{sorted.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sorted.map((entry, i) => (
          <ResultCard
            key={`${entry.sessionId}-${entry.completedAt}`}
            entry={entry}
            index={i}
          />
        ))}
      </div>
    </div>
  );
}
