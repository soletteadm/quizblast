import { c as createLucideIcon, b as useNavigate, f as useRoleContext, j as jsxRuntimeExports, s as LogIn, Z as Zap, g as cn, T as Trophy, a as createActor } from "./index-mo7HCV2X.js";
import { u as useActor, a as useQuery } from "./useActor-n1qDWNDe.js";
import { C as CalendarDays } from "./calendar-days-DfCTGQab.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  [
    "path",
    {
      d: "M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15",
      key: "143lza"
    }
  ],
  ["path", { d: "M11 12 5.12 2.2", key: "qhuxz6" }],
  ["path", { d: "m13 12 5.88-9.8", key: "hbye0f" }],
  ["path", { d: "M8 7h8", key: "i86dvs" }],
  ["circle", { cx: "12", cy: "17", r: "5", key: "qbz8iq" }],
  ["path", { d: "M12 18v-2h-.5", key: "fawc4q" }]
];
const Medal = createLucideIcon("medal", __iconNode);
function formatDate(completedAt) {
  const ms = Number(completedAt) / 1e6;
  if (!ms || Number.isNaN(ms)) return "Unknown date";
  return new Intl.DateTimeFormat(void 0, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(ms));
}
function rankLabel(rank) {
  const n = Number(rank);
  if (n === 1) return "🥇 1st";
  if (n === 2) return "🥈 2nd";
  if (n === 3) return "🥉 3rd";
  return `#${n}`;
}
function ResultCard({ entry, index }) {
  const rank = Number(entry.rank);
  const isTop2 = rank <= 2;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: cn(
        "rounded-2xl p-4 md:p-5 flex flex-col gap-3 transition-smooth",
        isTop2 ? "bg-[oklch(0.65_0.20_145)] border-2 border-[oklch(0.55_0.18_145)]" : "bg-card border border-border"
      ),
      "data-ocid": `my_results.result.item.${index + 1}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-0.5 min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "p",
              {
                className: cn(
                  "font-display font-bold text-base md:text-lg truncate",
                  isTop2 ? "text-[oklch(0.10_0.04_145)]" : "text-foreground"
                ),
                children: [
                  "Quiz #",
                  entry.questionnaireId.toString()
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "p",
              {
                className: cn(
                  "text-xs truncate",
                  isTop2 ? "text-[oklch(0.20_0.05_145)]" : "text-muted-foreground"
                ),
                children: [
                  "Played as ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium", children: entry.nickname })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              className: cn(
                "shrink-0 text-sm font-display font-bold px-3 py-1 rounded-full border",
                rank === 1 ? "bg-[oklch(0.20_0.05_145)] border-[oklch(0.30_0.08_145)] text-[oklch(0.90_0.08_145)]" : rank === 2 ? "bg-[oklch(0.25_0.06_145)] border-[oklch(0.35_0.08_145)] text-[oklch(0.90_0.08_145)]" : rank === 3 ? "bg-[oklch(0.55_0.18_40)] border-[oklch(0.50_0.18_40)] text-white" : "bg-muted border-border text-muted-foreground"
              ),
              children: rankLabel(entry.rank)
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: cn(
              "flex items-center gap-4 pt-1 border-t",
              isTop2 ? "border-[oklch(0.55_0.18_145)/40]" : "border-border/60"
            ),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Trophy,
                  {
                    size: 13,
                    className: isTop2 ? "text-[oklch(0.20_0.05_145)]" : "text-accent"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "span",
                  {
                    className: cn(
                      "font-display font-bold text-sm",
                      isTop2 ? "text-[oklch(0.10_0.04_145)]" : "text-foreground"
                    ),
                    children: [
                      Number(entry.score).toLocaleString(),
                      " pts"
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  CalendarDays,
                  {
                    size: 13,
                    className: isTop2 ? "text-[oklch(0.25_0.06_145)]" : "text-muted-foreground"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: cn(
                      "text-xs truncate",
                      isTop2 ? "text-[oklch(0.20_0.05_145)]" : "text-muted-foreground"
                    ),
                    children: formatDate(entry.completedAt)
                  }
                )
              ] })
            ]
          }
        )
      ]
    }
  );
}
function SkeletonCard() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-2xl p-4 flex flex-col gap-3 animate-pulse", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-4 w-32 bg-muted rounded-md" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-3 w-24 bg-muted/70 rounded-md" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-7 w-14 bg-muted rounded-full" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-4 pt-1 border-t border-border/60", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-3 w-20 bg-muted rounded-md" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-3 w-28 bg-muted rounded-md" })
    ] })
  ] });
}
function MyResultsPage() {
  const navigate = useNavigate();
  const { actor, isFetching } = useActor(createActor);
  const { role, isLoading: roleLoading } = useRoleContext();
  const isLoggedIn = role === "user" || role === "guest";
  const { data: scores, isLoading: scoresLoading } = useQuery({
    queryKey: ["myScores"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyScores();
    },
    enabled: !!actor && !isFetching && isLoggedIn,
    staleTime: 3e4
  });
  const isLoading = roleLoading || scoresLoading;
  if (!roleLoading && !isLoggedIn) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "flex-1 flex flex-col items-center justify-center p-8 gap-6",
        "data-ocid": "my_results.not_logged_in_state",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-16 h-16 rounded-2xl bg-muted flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(LogIn, { size: 28, className: "text-muted-foreground" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-bold text-xl text-foreground", children: "Sign in to view your results" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mt-1 max-w-xs", children: "Your quiz history is saved to your Internet Identity. Sign in to see all your past sessions." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => navigate({ to: "/play" }),
              className: "px-6 py-3 bg-primary text-primary-foreground rounded-xl font-display font-bold text-sm hover:opacity-90 transition-smooth",
              "data-ocid": "my_results.go_back_button",
              children: "← Back to Join"
            }
          )
        ]
      }
    );
  }
  if (isLoading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "flex-1 overflow-y-auto p-4 flex flex-col gap-4",
        "data-ocid": "my_results.loading_state",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-6 w-36 bg-muted animate-pulse rounded-md" }),
          [1, 2, 3].map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx(SkeletonCard, {}, i))
        ]
      }
    );
  }
  if (!scores || scores.length === 0) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "flex-1 flex flex-col items-center justify-center p-8 gap-6",
        "data-ocid": "my_results.empty_state",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Medal, { size: 36, className: "text-primary" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-bold text-xl text-foreground", children: "No quiz results yet" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mt-1 max-w-xs", children: "Join a session and save your score after finishing to see your results here." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => navigate({ to: "/play" }),
              className: "px-6 py-3 bg-primary text-primary-foreground rounded-xl font-display font-bold text-sm hover:opacity-90 transition-smooth shadow-elevated",
              "data-ocid": "my_results.join_session_button",
              children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { size: 16, className: "fill-primary-foreground" }),
                "Join a Session"
              ] })
            }
          )
        ]
      }
    );
  }
  const sorted = [...scores].sort(
    (a, b) => Number(b.completedAt) - Number(a.completedAt)
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 flex flex-col gap-4 max-w-5xl w-full mx-auto",
      "data-ocid": "my_results.list",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-bold text-lg md:text-2xl text-foreground", children: "My Results" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full", children: [
            sorted.length,
            " session",
            sorted.length !== 1 ? "s" : ""
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4", children: sorted.map((entry, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          ResultCard,
          {
            entry,
            index: i
          },
          `${entry.sessionId}-${entry.completedAt}`
        )) })
      ]
    }
  );
}
export {
  MyResultsPage
};
