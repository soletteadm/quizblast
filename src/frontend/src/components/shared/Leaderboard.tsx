import { cn } from "@/lib/utils";
import type { LeaderboardEntry } from "@/types";

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  highlightNickname?: string;
  className?: string;
  compact?: boolean;
}

export function Leaderboard({
  entries,
  highlightNickname,
  className,
  compact = false,
}: LeaderboardProps) {
  return (
    <div className={cn("w-full", className)} data-ocid="leaderboard.list">
      {entries.length === 0 && (
        <div
          className="text-center py-6 text-muted-foreground text-sm"
          data-ocid="leaderboard.empty_state"
        >
          No scores yet
        </div>
      )}
      <div
        className={cn(
          "space-y-2",
          entries.length > 4
            ? "lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0"
            : "",
        )}
      >
        {entries.map((entry, idx) => {
          const rank = Number(entry.rank);
          const isHighlighted =
            highlightNickname && entry.nickname === highlightNickname;
          const isTop2 = rank <= 2;

          // Get initials for avatar
          const initials =
            entry.nickname
              .split(" ")
              .map((w) => w[0]?.toUpperCase() ?? "")
              .slice(0, 2)
              .join("") ||
            entry.nickname[0]?.toUpperCase() ||
            "?";

          return (
            <div
              key={`${entry.nickname}-${idx}`}
              className={cn(
                "leaderboard-pill",
                isHighlighted ? "ring-2 ring-white/60 shadow-lg" : "",
                isTop2 ? "leaderboard-rank-top-2" : "leaderboard-rank-other",
              )}
              data-ocid={`leaderboard.item.${idx + 1}`}
            >
              {/* Rank number */}
              <span
                className={cn(
                  "shrink-0 font-display font-black tabular-nums text-sm",
                  compact ? "w-5 text-center" : "w-6 text-center",
                  isTop2 ? "text-[oklch(0.20_0.05_145)]" : "text-white/80",
                )}
              >
                {rank}
              </span>

              {/* Avatar circle */}
              <div
                className={cn(
                  "rounded-full flex items-center justify-center font-bold text-sm shrink-0",
                  compact ? "w-9 h-9 text-xs" : "w-10 h-10",
                  isTop2
                    ? "bg-[oklch(0.20_0.06_145)] text-[oklch(0.90_0.08_145)]"
                    : "bg-[oklch(0.30_0.08_15)] text-white",
                )}
              >
                {initials}
              </div>

              {/* Nickname */}
              <span
                className={cn(
                  "flex-1 font-bold truncate min-w-0",
                  compact ? "text-sm" : "text-base",
                  isTop2 ? "text-[oklch(0.10_0.04_145)]" : "text-white",
                )}
              >
                {entry.nickname}
              </span>

              {/* Score */}
              <span
                className={cn(
                  "font-display font-black tabular-nums shrink-0",
                  compact ? "text-sm" : "text-base",
                  isTop2 ? "text-[oklch(0.15_0.05_145)]" : "text-white",
                )}
              >
                {Number(entry.score).toLocaleString()}
              </span>

              {isTop2 && (
                <span className="shrink-0 text-lg">
                  {rank === 1 ? "🏆" : "🥈"}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
