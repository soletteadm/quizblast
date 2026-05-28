import { j as jsxRuntimeExports, g as cn, r as reactExports, a as createActor } from "./index-DLYx28nW.js";
import { u as useActor, a as useQuery } from "./useActor-3gIAwgxe.js";
function Leaderboard({
  entries,
  highlightNickname,
  className,
  compact = false
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: cn("w-full", className), "data-ocid": "leaderboard.list", children: [
    entries.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "text-center py-6 text-muted-foreground text-sm",
        "data-ocid": "leaderboard.empty_state",
        children: "No scores yet"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: cn(
          "space-y-2",
          entries.length > 4 ? "lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0" : ""
        ),
        children: entries.map((entry, idx) => {
          var _a;
          const rank = Number(entry.rank);
          const isHighlighted = highlightNickname && entry.nickname === highlightNickname;
          const isTop2 = rank <= 2;
          const initials = entry.nickname.split(" ").map((w) => {
            var _a2;
            return ((_a2 = w[0]) == null ? void 0 : _a2.toUpperCase()) ?? "";
          }).slice(0, 2).join("") || ((_a = entry.nickname[0]) == null ? void 0 : _a.toUpperCase()) || "?";
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: cn(
                "leaderboard-pill",
                isHighlighted ? "ring-2 ring-white/60 shadow-lg" : "",
                isTop2 ? "leaderboard-rank-top-2" : "leaderboard-rank-other"
              ),
              "data-ocid": `leaderboard.item.${idx + 1}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: cn(
                      "shrink-0 font-display font-black tabular-nums text-sm",
                      compact ? "w-5 text-center" : "w-6 text-center",
                      isTop2 ? "text-[oklch(0.20_0.05_145)]" : "text-white/80"
                    ),
                    children: rank
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "div",
                  {
                    className: cn(
                      "rounded-full flex items-center justify-center font-bold text-sm shrink-0",
                      compact ? "w-9 h-9 text-xs" : "w-10 h-10",
                      isTop2 ? "bg-[oklch(0.20_0.06_145)] text-[oklch(0.90_0.08_145)]" : "bg-[oklch(0.30_0.08_15)] text-white"
                    ),
                    children: initials
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: cn(
                      "flex-1 font-bold truncate min-w-0",
                      compact ? "text-sm" : "text-base",
                      isTop2 ? "text-[oklch(0.10_0.04_145)]" : "text-white"
                    ),
                    children: entry.nickname
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: cn(
                      "font-display font-black tabular-nums shrink-0",
                      compact ? "text-sm" : "text-base",
                      isTop2 ? "text-[oklch(0.15_0.05_145)]" : "text-white"
                    ),
                    children: Number(entry.score).toLocaleString()
                  }
                ),
                isTop2 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "shrink-0 text-lg", children: rank === 1 ? "🏆" : "🥈" })
              ]
            },
            `${entry.nickname}-${idx}`
          );
        })
      }
    )
  ] });
}
function TimerBar({
  totalSeconds,
  startedAtMs,
  onExpire,
  className
}) {
  const [timeLeft, setTimeLeft] = reactExports.useState(totalSeconds);
  const onExpireRef = reactExports.useRef(onExpire);
  onExpireRef.current = onExpire;
  reactExports.useEffect(() => {
    const tick = () => {
      var _a;
      const elapsed = (Date.now() - startedAtMs) / 1e3;
      const remaining = Math.max(0, totalSeconds - elapsed);
      setTimeLeft(remaining);
      if (remaining === 0) {
        (_a = onExpireRef.current) == null ? void 0 : _a.call(onExpireRef);
      }
    };
    tick();
    const id = setInterval(tick, 100);
    return () => clearInterval(id);
  }, [totalSeconds, startedAtMs]);
  const progress = timeLeft / totalSeconds;
  const isUrgent = timeLeft <= 5;
  const isCritical = timeLeft <= 3;
  const displaySeconds = Math.ceil(timeLeft);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: cn("flex items-center gap-3 w-full", className), children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: cn(
          "relative flex items-center justify-center w-12 h-12 rounded-full border-2 shrink-0 font-display font-bold text-xl transition-smooth",
          isCritical ? "border-destructive text-destructive animate-pulse shadow-timer" : isUrgent ? "border-accent text-accent animate-pulse" : "border-primary text-foreground"
        ),
        "data-ocid": "timer.countdown_display",
        style: {
          animation: displaySeconds > 0 ? void 0 : void 0
        },
        children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "animate-countdown-pop", children: displaySeconds })
      },
      displaySeconds
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 h-3 bg-muted rounded-full overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: cn(
          "h-full rounded-full transition-all duration-100",
          isCritical ? "bg-destructive" : isUrgent ? "bg-accent" : "bg-primary"
        ),
        style: { width: `${progress * 100}%` },
        "data-ocid": "timer.progress_bar"
      }
    ) })
  ] });
}
function useLeaderboard(sessionId, enabled = true) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["leaderboard", sessionId == null ? void 0 : sessionId.toString()],
    queryFn: async () => {
      if (!actor || sessionId === null) return [];
      return actor.getLeaderboard(sessionId);
    },
    enabled: !!actor && !isFetching && sessionId !== null && enabled,
    refetchInterval: 1e3,
    staleTime: 0
  });
}
function useSessionState(sessionId) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["sessionState", sessionId == null ? void 0 : sessionId.toString()],
    queryFn: async () => {
      if (!actor || sessionId === null) return null;
      return actor.getSessionState(sessionId);
    },
    enabled: !!actor && !isFetching && sessionId !== null,
    refetchInterval: 1e3,
    staleTime: 0
  });
}
function useFinalResults(sessionId) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["finalResults", sessionId == null ? void 0 : sessionId.toString()],
    queryFn: async () => {
      if (!actor || sessionId === null) return [];
      return actor.getFinalResults(sessionId);
    },
    enabled: !!actor && !isFetching && sessionId !== null,
    staleTime: 5e3
  });
}
export {
  Leaderboard as L,
  TimerBar as T,
  useLeaderboard as a,
  useFinalResults as b,
  useSessionState as u
};
