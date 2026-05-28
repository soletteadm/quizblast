import { c as createLucideIcon, b as useNavigate, i as useParams, d as useQueryClient, r as reactExports, l as SessionStatus, j as jsxRuntimeExports, g as cn, U as Users, T as Trophy, u as ue, a as createActor } from "./index-DLYx28nW.js";
import { u as useSessionState, a as useLeaderboard, T as TimerBar, L as Leaderboard } from "./useSessionState-yZffS6L4.js";
import { u as useActor, a as useQuery } from "./useActor-3gIAwgxe.js";
import { u as useMutation } from "./useMutation-CGjQkAww.js";
import { L as LoaderCircle } from "./loader-circle-BBlJzGWt.js";
import { A as ArrowLeft } from "./arrow-left-BaS2WnYe.js";
import { R as Radio } from "./radio-l7S73Emt.js";
import { C as ChevronRight } from "./chevron-right-CyV2dpvj.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["rect", { width: "8", height: "4", x: "8", y: "2", rx: "1", ry: "1", key: "tgr4d6" }],
  ["path", { d: "M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2", key: "4jdomd" }],
  ["path", { d: "M16 4h2a2 2 0 0 1 2 2v4", key: "3hqy98" }],
  ["path", { d: "M21 14H11", key: "1bme5i" }],
  ["path", { d: "m15 10-4 4 4 4", key: "5dvupr" }]
];
const ClipboardCopy = createLucideIcon("clipboard-copy", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]
];
const Square = createLucideIcon("square", __iconNode);
function statusLabel(status) {
  if (status === SessionStatus.active) {
    return {
      label: "● Live",
      className: "bg-[oklch(0.55_0.22_145)]/20 text-[oklch(0.65_0.22_145)]"
    };
  }
  if (status === SessionStatus.ended) {
    return { label: "Ended", className: "bg-muted text-muted-foreground" };
  }
  return { label: "Waiting", className: "bg-accent/20 text-accent" };
}
function useQuestionCountdown(startedAtMs, totalSeconds) {
  const [secsLeft, setSecsLeft] = reactExports.useState(totalSeconds);
  reactExports.useEffect(() => {
    if (startedAtMs === null) {
      setSecsLeft(totalSeconds);
      return;
    }
    const calc = () => {
      const elapsed = (Date.now() - startedAtMs) / 1e3;
      const remaining = Math.max(0, Math.ceil(totalSeconds - elapsed));
      setSecsLeft(remaining);
    };
    calc();
    const id = setInterval(calc, 500);
    return () => clearInterval(id);
  }, [startedAtMs, totalSeconds]);
  return secsLeft;
}
function SessionDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams({ from: "/admin/sessions/$id" });
  const sessionId = BigInt(id);
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  const [autoRelease, setAutoRelease] = reactExports.useState(false);
  const autoReleasedRef = reactExports.useRef(-1);
  const { data: sessionState, isLoading: stateLoading } = useSessionState(sessionId);
  const { data: leaderboard = [] } = useLeaderboard(
    sessionId,
    (sessionState == null ? void 0 : sessionState.status) === SessionStatus.active || (sessionState == null ? void 0 : sessionState.status) === SessionStatus.ended
  );
  const { data: questionnaire } = useQuery({
    queryKey: ["questionnaire-for-session", id],
    queryFn: async () => {
      if (!actor || !sessionState) return null;
      const qId = sessionState.questionnaireId;
      if (!qId) return null;
      const result = await actor.getQuestionnaire(qId);
      if (result.__kind__ === "err") throw new Error(result.err);
      return result.ok;
    },
    enabled: !!actor && !!sessionState
  });
  const advanceMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.advanceQuestion(sessionId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessionState", id] });
    },
    onError: () => ue.error("Failed to advance question")
  });
  const endMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.endSession(sessionId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessionState", id] });
      try {
        const raw = localStorage.getItem("quizbolt_sessions");
        if (raw) {
          const sessions = JSON.parse(raw);
          const updated = sessions.map(
            (s) => s.sessionId.toString() === id ? { ...s, status: SessionStatus.ended } : s
          );
          localStorage.setItem("quizbolt_sessions", JSON.stringify(updated));
        }
      } catch {
      }
      ue.success("Session ended");
    },
    onError: () => ue.error("Failed to end session")
  });
  const copyLink = () => {
    navigator.clipboard.writeText(
      `${window.location.origin}/play/session/${id}`
    );
    ue.success("Link copied!");
  };
  const isActive = (sessionState == null ? void 0 : sessionState.status) === SessionStatus.active;
  const isEnded = (sessionState == null ? void 0 : sessionState.status) === SessionStatus.ended;
  const isWaiting = !sessionState || sessionState.status === SessionStatus.waiting;
  const currentQIdx = Number((sessionState == null ? void 0 : sessionState.currentQuestionIndex) ?? 0);
  const totalQ = Number((sessionState == null ? void 0 : sessionState.totalQuestions) ?? 0);
  const playerCount = Number((sessionState == null ? void 0 : sessionState.playerCount) ?? 0);
  const currentQuestion = questionnaire == null ? void 0 : questionnaire.questions[currentQIdx];
  const status = sessionState ? statusLabel(sessionState.status) : { label: "Unknown", className: "bg-muted text-muted-foreground" };
  const startedAtMs = (sessionState == null ? void 0 : sessionState.currentQuestionStartedAtMs) ? Number(sessionState.currentQuestionStartedAtMs) : null;
  const questionTimeSecs = currentQuestion ? Math.max(1, Number(currentQuestion.timeLimitSeconds)) : 30;
  const secsLeft = useQuestionCountdown(
    isActive ? startedAtMs : null,
    questionTimeSecs
  );
  const handleAutoRelease = reactExports.useCallback(() => {
    if (!autoRelease) return;
    if (advanceMutation.isPending) return;
    if (autoReleasedRef.current === currentQIdx) return;
    autoReleasedRef.current = currentQIdx;
    advanceMutation.mutate();
  }, [autoRelease, advanceMutation, currentQIdx]);
  reactExports.useEffect(() => {
    if (secsLeft === 0 && isActive) {
      handleAutoRelease();
    }
  }, [secsLeft, isActive, handleAutoRelease]);
  if (stateLoading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "p-6 flex items-center justify-center min-h-[60vh]",
        "data-ocid": "session_detail.loading_state",
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 32, className: "animate-spin text-primary" })
      }
    );
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 md:p-6 max-w-5xl mx-auto pb-24 md:pb-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 mb-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => navigate({ to: "/admin/sessions" }),
          className: "p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-smooth",
          "data-ocid": "session_detail.back_button",
          "aria-label": "Go back",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { size: 20 })
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "text-2xl font-display font-bold text-foreground truncate", children: [
          "Session #",
          id
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 mt-0.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              className: cn(
                "text-xs px-2 py-0.5 rounded-full font-bold",
                status.className
              ),
              "data-ocid": "session_detail.status_badge",
              children: status.label
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground flex items-center gap-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Users, { size: 11 }),
            playerCount,
            " player",
            playerCount !== 1 ? "s" : ""
          ] }),
          isActive && totalQ > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground", children: [
            "Q ",
            currentQIdx + 1,
            " / ",
            totalQ
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid md:grid-cols-5 gap-5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "md:col-span-3 space-y-4", children: [
        (isActive || isEnded) && currentQuestion && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "bg-card border border-border rounded-2xl overflow-hidden",
            "data-ocid": "session_detail.question_card",
            children: [
              currentQuestion.imageUrl && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full max-h-40 bg-muted/40 flex items-center justify-center overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "img",
                {
                  src: currentQuestion.imageUrl,
                  alt: "Question",
                  className: "max-w-full object-contain max-h-40"
                }
              ) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground font-bold mb-2 flex items-center gap-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Radio, { size: 11, className: "text-primary" }),
                  "Question ",
                  currentQIdx + 1,
                  " of ",
                  totalQ
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-bold text-xl text-foreground leading-snug mb-4", children: currentQuestion.text }),
                isActive && (sessionState == null ? void 0 : sessionState.currentQuestionStartedAtMs) && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  TimerBar,
                  {
                    totalSeconds: Math.max(
                      1,
                      Number(currentQuestion.timeLimitSeconds)
                    ),
                    startedAtMs: Number(
                      sessionState.currentQuestionStartedAtMs
                    ),
                    className: "mb-4"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-2", children: currentQuestion.choices.map((choice, ci) => {
                  const colors = [
                    "bg-[oklch(0.55_0.22_305)]/70",
                    "bg-[oklch(0.55_0.22_230)]/70",
                    "bg-[oklch(0.65_0.20_60)]/70",
                    "bg-[oklch(0.55_0.22_15)]/70"
                  ];
                  const isCorrect = currentQuestion.correctChoiceIds.includes(
                    choice.id
                  );
                  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "div",
                    {
                      className: cn(
                        "px-3 py-2.5 rounded-xl text-sm font-bold text-foreground/90 relative",
                        colors[ci % colors.length],
                        isCorrect && "ring-2 ring-[oklch(0.55_0.22_145)] ring-offset-1 ring-offset-card"
                      ),
                      "data-ocid": `session_detail.choice.${ci + 1}`,
                      children: [
                        choice.text,
                        isCorrect && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "absolute top-1 right-1.5 text-[oklch(0.7_0.22_145)] text-xs", children: "✓" })
                      ]
                    },
                    choice.id.toString()
                  );
                }) })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-2xl p-5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-bold text-foreground mb-4", children: "Controls" }),
          isWaiting && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "text-center py-6",
              "data-ocid": "session_detail.waiting_state",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mb-4", children: "Waiting for the session to start. Share the link with players." }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => advanceMutation.mutate(),
                    disabled: advanceMutation.isPending,
                    className: "w-full min-h-14 flex items-center justify-center gap-3 bg-[oklch(0.55_0.22_145)] text-white rounded-xl font-display font-bold text-lg hover:opacity-90 disabled:opacity-50 transition-smooth",
                    "data-ocid": "session_detail.start_button",
                    children: [
                      advanceMutation.isPending ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 20, className: "animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { size: 20 }),
                      advanceMutation.isPending ? "Starting…" : "Start Session"
                    ]
                  }
                )
              ]
            }
          ),
          isActive && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
            startedAtMs !== null && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: cn(
                  "flex items-center justify-between px-4 py-3 rounded-xl border",
                  secsLeft <= 3 ? "bg-destructive/10 border-destructive/40 text-destructive" : secsLeft <= 8 ? "bg-accent/10 border-accent/40 text-accent" : "bg-muted/60 border-border text-muted-foreground"
                ),
                "data-ocid": "session_detail.countdown_display",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-medium flex items-center gap-1.5", children: "⏱ Time remaining for current question" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "span",
                    {
                      className: cn(
                        "font-display font-black text-2xl tabular-nums",
                        secsLeft <= 3 ? "text-destructive animate-pulse" : secsLeft <= 8 ? "text-accent" : "text-foreground"
                      ),
                      children: [
                        secsLeft,
                        "s"
                      ]
                    }
                  )
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "label",
              {
                className: "flex items-center gap-3 px-4 py-3 bg-muted/40 border border-border rounded-xl cursor-pointer hover:bg-muted/70 transition-smooth select-none",
                "data-ocid": "session_detail.auto_release_toggle",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "checkbox",
                      checked: autoRelease,
                      onChange: (e) => setAutoRelease(e.target.checked),
                      className: "w-4 h-4 accent-primary rounded",
                      "data-ocid": "session_detail.auto_release_checkbox"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-foreground", children: "Auto-release next question" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Automatically advance when the timer runs out" })
                  ] })
                ]
              }
            ),
            currentQIdx + 1 < totalQ && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => advanceMutation.mutate(),
                disabled: advanceMutation.isPending,
                className: "w-full min-h-12 flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-xl font-display font-bold hover:opacity-90 disabled:opacity-50 transition-smooth",
                "data-ocid": "session_detail.advance_button",
                children: [
                  advanceMutation.isPending ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 18, className: "animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { size: 18 }),
                  "Release Next Question"
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => {
                  if (confirm("Are you sure you want to end this session?"))
                    endMutation.mutate();
                },
                disabled: endMutation.isPending,
                className: "w-full min-h-10 flex items-center justify-center gap-2 border border-destructive/50 text-destructive rounded-xl text-sm font-medium hover:bg-destructive/10 disabled:opacity-50 transition-smooth",
                "data-ocid": "session_detail.end_button",
                children: [
                  endMutation.isPending ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 14, className: "animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Square, { size: 14 }),
                  "End Session"
                ]
              }
            )
          ] }),
          isEnded && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "text-center py-4",
              "data-ocid": "session_detail.ended_state",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm", children: "Session has ended. Final results below." })
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-2xl p-5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-bold text-foreground mb-3", children: "Player Link" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                readOnly: true,
                value: `${window.location.origin}/play/session/${id}`,
                className: "flex-1 px-3 py-2 rounded-lg bg-background border border-border text-sm text-muted-foreground focus:outline-none",
                "data-ocid": "session_detail.share_link_input"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: copyLink,
                className: "flex items-center gap-1.5 px-3 py-2 rounded-lg bg-muted text-sm font-medium hover:bg-muted/80 transition-smooth",
                "data-ocid": "session_detail.copy_link_button",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ClipboardCopy, { size: 14 }),
                  "Copy"
                ]
              }
            )
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "md:col-span-2", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-2xl overflow-hidden sticky top-20", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-primary/10 border-b border-primary/20 px-5 py-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "font-display font-bold text-foreground flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Trophy, { size: 16, className: "text-accent" }),
          isEnded ? "Final Results" : "Live Leaderboard"
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Leaderboard,
          {
            entries: leaderboard,
            compact: true,
            "data-ocid": "session_detail.leaderboard"
          }
        ) })
      ] }) })
    ] })
  ] });
}
export {
  SessionDetailPage
};
