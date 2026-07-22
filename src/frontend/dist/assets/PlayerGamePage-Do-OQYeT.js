import { c as createLucideIcon, h as AnswerType, r as reactExports, j as jsxRuntimeExports, g as cn, b as useNavigate, i as useParams, e as useAuth, l as SessionStatus, u as ue, Z as Zap, T as Trophy, a as createActor } from "./index-mo7HCV2X.js";
import { u as useSessionState, a as useLeaderboard, b as useFinalResults, L as Leaderboard, T as TimerBar } from "./useSessionState-C2urcCyj.js";
import { u as useObjectStorage } from "./useObjectStorage-CGRLbBus.js";
import "./index-Cr6UPtGP.js";
import { u as useSessionStore } from "./sessionStore-5OuRF9Md.js";
import { u as useActor, a as useQuery } from "./useActor-n1qDWNDe.js";
import { u as useMutation } from "./useMutation-C3urlTxH.js";
import { L as LoaderCircle } from "./loader-circle-BK7_HlC7.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
];
const CircleCheck = createLucideIcon("circle-check", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "m15 9-6 6", key: "1uzhvr" }],
  ["path", { d: "m9 9 6 6", key: "z0biqf" }]
];
const CircleX = createLucideIcon("circle-x", __iconNode);
const ANSWER_COLORS = [
  "bg-[oklch(0.50_0.22_305)] hover:bg-[oklch(0.55_0.22_305)] active:scale-[0.98]",
  "bg-[oklch(0.50_0.22_230)] hover:bg-[oklch(0.55_0.22_230)] active:scale-[0.98]",
  "bg-[oklch(0.58_0.20_60)] hover:bg-[oklch(0.63_0.20_60)] active:scale-[0.98]",
  "bg-[oklch(0.50_0.22_15)] hover:bg-[oklch(0.55_0.22_15)] active:scale-[0.98]"
];
const ANSWER_SHAPES = ["▲", "◆", "●", "■"];
function seededShuffle(length, seed) {
  const arr = Array.from({ length }, (_, i) => i);
  let s = seed;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223 | 0) >>> 0;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function PatchRevealOverlay({
  visibleCount,
  tileOrder,
  cols,
  rows
}) {
  const total = cols * rows;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "absolute inset-0 pointer-events-none",
      style: {
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`
      },
      children: Array.from({ length: total }, (_, i) => {
        const position = tileOrder.indexOf(i);
        const revealed = position < visibleCount;
        return /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            style: {
              backgroundColor: "oklch(0.14 0.018 15)",
              opacity: revealed ? 0 : 1,
              transition: "opacity 0.25s ease"
            }
          },
          `tile-${tileOrder[i] ?? i}`
        );
      })
    }
  );
}
function QuestionCard({
  question,
  selectedIds,
  onSelect,
  submitted = false,
  correctIds,
  className,
  animationType = null,
  pointMultiplier = "normal",
  timeLimitSeconds,
  elapsedMs = 0
}) {
  const isMulti = question.answerType === AnswerType.multi;
  const tileLimit = Number(timeLimitSeconds ?? question.timeLimitSeconds) * 1e3;
  const progress = tileLimit > 0 ? Math.min(1, elapsedMs / tileLimit) : 1;
  const COLS = 6;
  const ROWS = 4;
  const TOTAL_TILES = COLS * ROWS;
  const tileOrder = reactExports.useMemo(
    () => seededShuffle(TOTAL_TILES, Number(question.id) || 1),
    [question.id]
  );
  const visibleTileCount = Math.round(TOTAL_TILES * progress);
  const questionIdRef = reactExports.useRef(question.id);
  if (questionIdRef.current !== question.id) {
    questionIdRef.current = question.id;
  }
  const { getImageUrl } = useObjectStorage();
  const [resolvedImageUrl, setResolvedImageUrl] = reactExports.useState(
    void 0
  );
  reactExports.useEffect(() => {
    if (!question.imageStorageKey) {
      setResolvedImageUrl(void 0);
      return;
    }
    let cancelled = false;
    getImageUrl(question.imageStorageKey).then((url) => {
      if (!cancelled) setResolvedImageUrl(url ?? void 0);
    });
    return () => {
      cancelled = true;
    };
  }, [question.imageStorageKey, getImageUrl]);
  const displayImageUrl = resolvedImageUrl ?? question.imageUrl;
  const handleSelect = (choiceId) => {
    if (submitted) return;
    onSelect(choiceId);
  };
  const getChoiceState = (choice) => {
    const isSelected = selectedIds.some((id) => id === choice.id);
    if (!submitted) return isSelected ? "selected" : "idle";
    const isCorrect = correctIds == null ? void 0 : correctIds.some((id) => id === choice.id);
    if (isCorrect) return "correct";
    if (isSelected && !isCorrect) return "wrong";
    return "idle";
  };
  const getCoverStyle = () => {
    const coverOpacity = progress >= 1 ? 0 : 1;
    const scaleValue = 1 - progress;
    const base = {
      position: "absolute",
      inset: 0,
      backgroundColor: "oklch(0.14 0.018 15)",
      opacity: coverOpacity,
      transition: "transform 0.1s linear",
      pointerEvents: "none"
    };
    switch (animationType) {
      case "rollTopBottom":
        return {
          ...base,
          transformOrigin: "bottom",
          transform: `scaleY(${scaleValue})`
        };
      case "rollBottomTop":
        return {
          ...base,
          transformOrigin: "top",
          transform: `scaleY(${scaleValue})`
        };
      case "rollRightLeft":
        return {
          ...base,
          transformOrigin: "left",
          transform: `scaleX(${scaleValue})`
        };
      case "rollLeftRight":
        return {
          ...base,
          transformOrigin: "right",
          transform: `scaleX(${scaleValue})`
        };
      default:
        return base;
    }
  };
  const hasImage = Boolean(displayImageUrl);
  const isRollAnim = animationType === "rollTopBottom" || animationType === "rollBottomTop" || animationType === "rollRightLeft" || animationType === "rollLeftRight";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: cn("flex flex-col gap-4 md:gap-6 w-full", className),
      "data-ocid": "question.card",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center px-2 md:px-6 lg:px-12", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "h2",
            {
              className: "font-display font-bold text-2xl md:text-3xl lg:text-4xl text-foreground leading-tight",
              "data-ocid": "question.text",
              children: question.text
            }
          ),
          isMulti && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm md:text-base text-muted-foreground mt-1", children: "Select all that apply" })
        ] }),
        pointMultiplier !== "normal" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-center", children: pointMultiplier === "bonus" ? /* @__PURE__ */ jsxRuntimeExports.jsx(
          "span",
          {
            className: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold",
            style: {
              background: "oklch(0.72 0.21 60 / 0.18)",
              color: "oklch(0.85 0.20 60)",
              border: "1px solid oklch(0.72 0.21 60 / 0.40)"
            },
            "data-ocid": "question.multiplier_badge",
            children: "⭐ 2× Bonus"
          }
        ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
          "span",
          {
            className: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold",
            style: {
              background: "oklch(0.65 0.22 40 / 0.18)",
              color: "oklch(0.82 0.22 40)",
              border: "1px solid oklch(0.65 0.22 40 / 0.40)"
            },
            "data-ocid": "question.multiplier_badge",
            children: "🚀 3× Booster"
          }
        ) }),
        hasImage && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl overflow-hidden w-full bg-muted mx-auto max-w-2xl flex items-center justify-center relative", children: [
          animationType === "fade" ? /* @__PURE__ */ jsxRuntimeExports.jsx(
            "img",
            {
              src: displayImageUrl,
              alt: "Question visual",
              style: { opacity: progress },
              className: "max-w-full object-contain max-h-64 md:max-h-80 lg:max-h-96 transition-none",
              "data-ocid": "question.image"
            }
          ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
            "img",
            {
              src: displayImageUrl,
              alt: "Question visual",
              className: "max-w-full object-contain max-h-64 md:max-h-80 lg:max-h-96",
              "data-ocid": "question.image"
            }
          ),
          isRollAnim && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: getCoverStyle() }),
          animationType === "patchReveal" && /* @__PURE__ */ jsxRuntimeExports.jsx(
            PatchRevealOverlay,
            {
              visibleCount: visibleTileCount,
              tileOrder,
              cols: COLS,
              rows: ROWS
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 w-full",
            "data-ocid": "question.choices_list",
            children: question.choices.map((choice, idx) => {
              const state = getChoiceState(choice);
              const colorClass = ANSWER_COLORS[idx % ANSWER_COLORS.length];
              const shape = ANSWER_SHAPES[idx % ANSWER_SHAPES.length];
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => handleSelect(choice.id),
                  disabled: submitted,
                  className: cn(
                    "w-full min-h-14 md:min-h-16 flex items-center gap-4 px-5 py-4 md:px-6 md:py-5 rounded-2xl",
                    "text-left font-bold text-lg md:text-xl text-white transition-all duration-150",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    submitted ? "cursor-default" : "cursor-pointer",
                    state === "idle" ? colorClass : "",
                    state === "selected" ? cn(colorClass, "ring-4 ring-white/60 scale-[1.02]") : "",
                    state === "correct" ? "bg-[oklch(0.55_0.22_145)] ring-4 ring-[oklch(0.70_0.22_145)/60]" : "",
                    state === "wrong" ? "bg-[oklch(0.45_0.15_258)] opacity-70" : ""
                  ),
                  "data-ocid": `question.choice.${idx + 1}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xl opacity-80 shrink-0", children: shape }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex-1 min-w-0 break-words", children: choice.text }),
                    state === "correct" && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "shrink-0 text-xl", children: "✓" }),
                    state === "wrong" && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "shrink-0 text-xl", children: "✗" })
                  ]
                },
                choice.id.toString()
              );
            })
          }
        )
      ]
    }
  );
}
function recoverQuestionnaireIdFallback(sessionId) {
  try {
    const raw = localStorage.getItem("quizbolt_sessions");
    if (!raw) return null;
    const sessions = JSON.parse(raw);
    const match = sessions.find((s) => s.sessionId.toString() === sessionId);
    return match ? BigInt(match.questionnaireId) : null;
  } catch {
    return null;
  }
}
function WaitingState({
  nickname,
  playerCount
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "flex-1 flex flex-col items-center justify-center p-6 gap-8",
      "data-ocid": "player_game.waiting_state",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-28 h-28 rounded-3xl bg-primary/20 border-2 border-primary/30 flex items-center justify-center shadow-lg", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { size: 52, className: "text-primary fill-primary animate-pulse" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute -inset-3 rounded-3xl border-2 border-primary/15 animate-ping" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-black text-4xl text-foreground", children: "Get Ready!" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-lg", children: "Waiting for the host to start..." }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 inline-flex items-center gap-3 bg-card border border-primary/30 rounded-full px-6 py-3 shadow-lg", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-2.5 h-2.5 rounded-full bg-primary animate-pulse" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-display font-bold text-foreground text-lg", children: nickname })
          ] }),
          playerCount > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground mt-3", children: [
            playerCount,
            " player",
            playerCount !== 1 ? "s" : "",
            " in the lobby"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-2.5", children: [0, 1, 2].map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "w-3 h-3 rounded-full bg-primary/50",
            style: {
              animation: "pulse 1.5s ease-in-out infinite",
              animationDelay: `${i * 0.35}s`
            }
          },
          i
        )) })
      ]
    }
  );
}
function GuestBanner() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "flex items-center gap-2 px-4 py-2.5 bg-accent/10 border border-accent/30 rounded-xl",
      "data-ocid": "player_game.guest_banner",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-accent text-xs", children: "⚠" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-accent/90 text-xs font-medium", children: "Guest mode — your score won't be saved permanently" })
      ]
    }
  );
}
function AnswerResultBanner({ isCorrect }) {
  if (isCorrect === null) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "flex items-center justify-center gap-2 py-4 rounded-2xl bg-primary/10 border border-primary/30",
        "data-ocid": "player_game.answer_submitted_state",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 18, className: "text-primary animate-spin" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-primary font-display font-bold", children: "Answer submitted! Waiting for results..." })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: cn(
        "flex items-center justify-center gap-2 py-4 rounded-2xl border",
        isCorrect ? "bg-[oklch(0.55_0.22_145)]/10 border-[oklch(0.55_0.22_145)]/40" : "bg-destructive/10 border-destructive/30"
      ),
      "data-ocid": isCorrect ? "player_game.answer_correct_state" : "player_game.answer_wrong_state",
      children: isCorrect ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { size: 20, className: "text-[oklch(0.65_0.22_145)]" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[oklch(0.65_0.22_145)] font-display font-bold text-lg", children: "Correct! 🎉" })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CircleX, { size: 20, className: "text-destructive" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-destructive font-display font-bold text-lg", children: "Wrong answer" })
      ] })
    }
  );
}
function WaitingForNextQuestion({
  nickname,
  score,
  questionNumber,
  totalQuestions,
  leaderboard
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "min-h-screen bg-background flex flex-col",
      "data-ocid": "player_game.between_questions_state",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border-b border-border/50 px-5 md:px-8 py-4 flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-display font-bold text-sm text-muted-foreground", children: [
            "Q ",
            questionNumber,
            " / ",
            totalQuestions
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-display font-bold text-accent text-sm md:text-base", children: [
            score.toLocaleString(),
            " pts"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 overflow-y-auto p-5 md:p-8", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-3xl mx-auto", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center mb-6", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-black text-2xl md:text-3xl text-foreground", children: "Leaderboard" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mt-1", children: "Waiting for the next question..." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Leaderboard,
            {
              entries: leaderboard.slice(0, 10),
              highlightNickname: nickname
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-center pt-6", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 bg-card border border-border/50 rounded-full px-5 py-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 14, className: "text-primary animate-spin" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm text-muted-foreground font-medium", children: "Next question coming up..." })
          ] }) })
        ] }) })
      ]
    }
  );
}
function ActiveGameView({
  sessionId,
  questionnaireId,
  sessionState,
  displayedQuestionIndex,
  leaderboard,
  nickname,
  playerType,
  score,
  submitted,
  selectedIds,
  isCorrect,
  pointsEarned,
  waitingForNext,
  elapsedMs,
  onSelect,
  onSubmit,
  onTimerExpire
}) {
  const { actor, isFetching } = useActor(createActor);
  const totalQuestions = Number(sessionState.totalQuestions);
  const questionNumber = displayedQuestionIndex + 1;
  const { data: questionnaire = null } = useQuery({
    queryKey: [
      "sessionQuestionnaire",
      sessionId.toString(),
      (questionnaireId == null ? void 0 : questionnaireId.toString()) ?? "none"
    ],
    queryFn: async () => {
      if (!actor || questionnaireId === null) return null;
      const result = await actor.getSessionQuestionnaire(
        sessionId,
        questionnaireId
      );
      if (result.__kind__ === "err") throw new Error(result.err);
      return result.ok;
    },
    enabled: !!actor && !isFetching && questionnaireId !== null,
    staleTime: 6e4
  });
  const currentQuestion = (questionnaire == null ? void 0 : questionnaire.questions[displayedQuestionIndex]) ?? null;
  const totalSeconds = currentQuestion ? Number(currentQuestion.timeLimitSeconds) : 30;
  const startedAtMs = sessionState.currentQuestionStartedAtMs ? Number(sessionState.currentQuestionStartedAtMs) : Date.now();
  if (waitingForNext) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      WaitingForNextQuestion,
      {
        nickname,
        score,
        questionNumber,
        totalQuestions,
        leaderboard
      }
    );
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "min-h-screen bg-background flex flex-col",
      "data-ocid": "player_game.active_state",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border-b border-border/50 px-5 md:px-8 py-3 flex items-center justify-between shrink-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { size: 16, className: "text-primary fill-primary" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-display font-bold text-sm md:text-base text-muted-foreground", children: [
              "Q ",
              questionNumber,
              " / ",
              totalQuestions
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-display font-bold text-accent text-sm md:text-base", children: [
            score.toLocaleString(),
            " pts"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 flex flex-col overflow-y-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full max-w-4xl mx-auto flex flex-col p-4 md:p-6 lg:p-8 gap-4 md:gap-6", children: [
          playerType === "guest" && /* @__PURE__ */ jsxRuntimeExports.jsx(GuestBanner, {}),
          !submitted && sessionState.currentQuestionStartedAtMs && /* @__PURE__ */ jsxRuntimeExports.jsx(
            TimerBar,
            {
              totalSeconds,
              startedAtMs,
              onExpire: () => currentQuestion && onTimerExpire(currentQuestion)
            }
          ),
          questionnaireId === null ? (
            // questionnaireId not yet available — still loading from store/localStorage
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 flex flex-col items-center justify-center gap-6 py-12", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 28, className: "text-primary animate-spin" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-display font-bold text-xl text-foreground", children: "Connecting to session..." }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mt-1", children: "Please wait a moment" })
              ] })
            ] })
          ) : currentQuestion ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              QuestionCard,
              {
                question: currentQuestion,
                selectedIds,
                onSelect: (choiceId) => onSelect(choiceId, currentQuestion),
                submitted,
                correctIds: submitted && isCorrect !== null ? currentQuestion.correctChoiceIds : void 0,
                animationType: currentQuestion.animationType ?? null,
                pointMultiplier: currentQuestion.pointMultiplier ?? "normal",
                timeLimitSeconds: Number(currentQuestion.timeLimitSeconds),
                elapsedMs: submitted ? 0 : elapsedMs
              }
            ),
            submitted && /* @__PURE__ */ jsxRuntimeExports.jsx(AnswerResultBanner, { isCorrect }),
            submitted && pointsEarned !== null && pointsEarned > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "flex items-center justify-center gap-2 py-3 rounded-2xl",
                style: {
                  background: "oklch(0.55 0.22 145 / 0.12)",
                  border: "1px solid oklch(0.55 0.22 145 / 0.35)"
                },
                "data-ocid": "player_game.points_earned_state",
                children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "span",
                  {
                    className: "font-display font-black text-2xl",
                    style: { color: "oklch(0.70 0.22 145)" },
                    children: [
                      "+",
                      pointsEarned.toLocaleString(),
                      " pts"
                    ]
                  }
                )
              }
            ),
            submitted && pointsEarned === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "flex items-center justify-center gap-2 py-3 rounded-2xl",
                style: {
                  background: "oklch(0.55 0.15 60 / 0.10)",
                  border: "1px solid oklch(0.72 0.21 60 / 0.30)"
                },
                "data-ocid": "player_game.points_zero_state",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: "font-display font-bold text-lg",
                    style: { color: "oklch(0.72 0.21 60)" },
                    children: "+0 pts"
                  }
                )
              }
            ),
            !submitted && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => onSubmit(currentQuestion),
                disabled: selectedIds.length === 0,
                className: cn(
                  "w-full min-h-14 md:min-h-16 rounded-2xl font-display font-bold text-xl tracking-wide transition-smooth shadow-elevated",
                  selectedIds.length > 0 ? "bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.98]" : "bg-muted text-muted-foreground cursor-not-allowed opacity-50"
                ),
                "data-ocid": "player_game.submit_answer_button",
                children: currentQuestion.answerType === AnswerType.multi && selectedIds.length > 0 ? `Submit ${selectedIds.length} Answer${selectedIds.length > 1 ? "s" : ""}` : "Submit Answer"
              }
            )
          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 flex flex-col items-center justify-center gap-6 py-12", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 28, className: "text-primary animate-spin" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-display font-bold text-xl text-foreground", children: [
                "Question ",
                questionNumber
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mt-1", children: "Loading question..." })
            ] })
          ] })
        ] }) })
      ]
    }
  );
}
function PlayerGamePage() {
  const navigate = useNavigate();
  const { id } = useParams({ from: "/play/session/$id" });
  const sessionId = BigInt(id);
  const { actor, isFetching: actorFetching } = useActor(createActor);
  const { isAuthenticated } = useAuth();
  const {
    nickname,
    playerType,
    guestId,
    sessionId: storeSessionId,
    questionnaireId: storeQuestionnaireId,
    score,
    setQuestionnaireId,
    setScore,
    submitAnswer: storeSubmitAnswer
  } = useSessionStore();
  const [checkPhase, setCheckPhase] = reactExports.useState(() => {
    const storeIdStr = storeSessionId !== null ? storeSessionId.toString() : null;
    if (storeIdStr === id && nickname && nickname.trim().length > 0) {
      return "ready";
    }
    return "checking";
  });
  const checkDoneRef = reactExports.useRef(false);
  const rejoinDoneRef = reactExports.useRef(false);
  reactExports.useEffect(() => {
    if (rejoinDoneRef.current) return;
    if (!actor || actorFetching) return;
    if (checkPhase !== "ready") return;
    if (playerType !== "guest" || !guestId || !nickname) return;
    rejoinDoneRef.current = true;
    void actor.joinSessionAsGuest(sessionId, guestId, nickname).catch(() => {
    });
  }, [
    actor,
    actorFetching,
    checkPhase,
    playerType,
    guestId,
    nickname,
    sessionId
  ]);
  reactExports.useEffect(() => {
    if (checkDoneRef.current || checkPhase === "ready") return;
    if (!actor || actorFetching) return;
    checkDoneRef.current = true;
    void (async () => {
      try {
        const state = await actor.getSessionState(sessionId);
        if (state === null || state === void 0 || state.status !== SessionStatus.active && state.status !== SessionStatus.waiting) {
          ue.error(
            "Session not found or is no longer active. Please check the code and try again."
          );
          void navigate({ to: "/play" });
          setCheckPhase("redirect");
          return;
        }
        const storeIdStr = storeSessionId !== null ? storeSessionId.toString() : null;
        const alreadyJoined = storeIdStr === id && nickname !== null && nickname.trim().length > 0;
        if (alreadyJoined) {
          setCheckPhase("ready");
        } else {
          void navigate({ to: "/play", search: { sessionId: id } });
          setCheckPhase("redirect");
        }
      } catch {
        ue.error(
          "Could not connect to session. Please check your connection and try again."
        );
        void navigate({ to: "/play" });
        setCheckPhase("redirect");
      }
    })();
  }, [
    actor,
    actorFetching,
    checkPhase,
    id,
    sessionId,
    storeSessionId,
    nickname,
    navigate
  ]);
  const [selectedIds, setSelectedIds] = reactExports.useState([]);
  const [submitted, setSubmitted] = reactExports.useState(false);
  const [isCorrect, setIsCorrect] = reactExports.useState(null);
  const [pointsEarned, setPointsEarned] = reactExports.useState(null);
  const [elapsedMs, setElapsedMs] = reactExports.useState(0);
  const elapsedIntervalRef = reactExports.useRef(
    null
  );
  const questionStartRef = reactExports.useRef(Date.now());
  const elapsedRef = reactExports.useRef(0);
  const currentQuestionRef = reactExports.useRef(null);
  const [displayedQuestionIndex, setDisplayedQuestionIndex] = reactExports.useState(null);
  reactExports.useEffect(() => {
    if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
    questionStartRef.current = Date.now();
    setElapsedMs(0);
    elapsedIntervalRef.current = setInterval(() => {
      const ms = Date.now() - questionStartRef.current;
      setElapsedMs(ms);
      elapsedRef.current = ms;
    }, 250);
    return () => {
      if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
    };
  }, [displayedQuestionIndex]);
  const [waitingForNext, setWaitingForNext] = reactExports.useState(false);
  const [resolvedQuestionnaireId, setResolvedQuestionnaireId] = reactExports.useState(storeQuestionnaireId);
  const completedIndexRef = reactExports.useRef(-1);
  const { data: sessionState, isLoading: stateLoading } = useSessionState(
    checkPhase === "ready" ? sessionId : null
  );
  const { data: leaderboard = [] } = useLeaderboard(
    sessionId,
    checkPhase === "ready" && (sessionState == null ? void 0 : sessionState.status) === SessionStatus.active
  );
  const { data: finalResults = [] } = useFinalResults(
    checkPhase === "ready" && (sessionState == null ? void 0 : sessionState.status) === SessionStatus.ended ? sessionId : null
  );
  const backendQuestionIndex = Number((sessionState == null ? void 0 : sessionState.currentQuestionIndex) ?? 0);
  reactExports.useEffect(() => {
    if (checkPhase !== "ready") return;
    if (sessionState == null ? void 0 : sessionState.questionnaireId) {
      const fromBackend = sessionState.questionnaireId;
      setResolvedQuestionnaireId(fromBackend);
      setQuestionnaireId(fromBackend);
      return;
    }
    if (storeQuestionnaireId !== null) {
      setResolvedQuestionnaireId(storeQuestionnaireId);
      return;
    }
    const recovered = recoverQuestionnaireIdFallback(id);
    if (recovered !== null) {
      setQuestionnaireId(recovered);
      setResolvedQuestionnaireId(recovered);
    }
  }, [sessionState, storeQuestionnaireId, id, setQuestionnaireId, checkPhase]);
  reactExports.useEffect(() => {
    if ((sessionState == null ? void 0 : sessionState.status) !== SessionStatus.active) return;
    if (displayedQuestionIndex === null) {
      setDisplayedQuestionIndex(backendQuestionIndex);
      setSelectedIds([]);
      setSubmitted(false);
      setIsCorrect(null);
      setPointsEarned(null);
      setWaitingForNext(false);
      return;
    }
    if (backendQuestionIndex > displayedQuestionIndex) {
      if (submitted) {
        setDisplayedQuestionIndex(backendQuestionIndex);
        setSelectedIds([]);
        setSubmitted(false);
        setIsCorrect(null);
        setPointsEarned(null);
        setWaitingForNext(false);
      } else if (waitingForNext) {
        setDisplayedQuestionIndex(backendQuestionIndex);
        setSelectedIds([]);
        setSubmitted(false);
        setIsCorrect(null);
        setPointsEarned(null);
        setWaitingForNext(false);
      }
    }
    if (submitted && !waitingForNext && backendQuestionIndex === displayedQuestionIndex) {
      setWaitingForNext(true);
    }
  }, [
    backendQuestionIndex,
    displayedQuestionIndex,
    waitingForNext,
    submitted,
    sessionState == null ? void 0 : sessionState.status
  ]);
  const submitAnswerMutation = useMutation({
    mutationFn: async ({
      questionId,
      choiceIds,
      answeredAtMs
    }) => {
      if (!actor) throw new Error("No actor");
      if (playerType === "guest" && guestId) {
        return actor.submitAnswerAsGuest(
          sessionId,
          guestId,
          questionId,
          choiceIds,
          answeredAtMs
        );
      }
      return actor.submitAnswer(sessionId, questionId, choiceIds, answeredAtMs);
    },
    onSuccess: (result, { choiceIds }) => {
      setIsCorrect(result);
      if (!result || choiceIds.length === 0) {
        setPointsEarned(0);
        return;
      }
      const question = currentQuestionRef.current;
      if (!question) {
        setPointsEarned(0);
        return;
      }
      const timeLimitMs = Number(question.timeLimitSeconds) * 1e3;
      const elapsed = elapsedRef.current;
      const mult = question.pointMultiplier ?? "normal";
      const multiplier = mult === "booster" ? 3 : mult === "bonus" ? 2 : 1;
      const speedFraction = timeLimitMs > 0 ? Math.max(0, 1 - elapsed / timeLimitMs) : 1;
      const base = 1e3;
      const speedBonus = Math.round(500 * speedFraction);
      setPointsEarned((base + speedBonus) * multiplier);
    }
  });
  const persistScoreMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.persistScore(sessionId);
    }
  });
  const handleSelect = (choiceId, question) => {
    if (submitted) return;
    if (question.answerType === AnswerType.single) {
      setSelectedIds([choiceId]);
    } else {
      setSelectedIds(
        (prev) => prev.some((existingId) => existingId === choiceId) ? prev.filter((existingId) => existingId !== choiceId) : [...prev, choiceId]
      );
    }
  };
  const handleSubmit = (question) => {
    if (submitted || selectedIds.length === 0) return;
    const nowMs = BigInt(Date.now());
    if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
    const frozenElapsed = elapsedRef.current;
    currentQuestionRef.current = question;
    elapsedRef.current = frozenElapsed;
    setSubmitted(true);
    setPointsEarned(null);
    storeSubmitAnswer(question.id, selectedIds);
    submitAnswerMutation.mutate({
      questionId: question.id,
      choiceIds: selectedIds,
      answeredAtMs: nowMs
    });
    completedIndexRef.current = displayedQuestionIndex ?? 0;
  };
  const handleTimerExpire = (question) => {
    if (submitted) return;
    if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
    setSubmitted(true);
    setIsCorrect(false);
    setPointsEarned(0);
    storeSubmitAnswer(question.id, []);
    completedIndexRef.current = displayedQuestionIndex ?? 0;
    const me = leaderboard.find((e) => e.nickname === nickname);
    if (me) setScore(Number(me.score));
  };
  if (checkPhase === "checking" || checkPhase === "redirect") {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "min-h-screen bg-background flex items-center justify-center",
        "data-ocid": "player_game.loading_state",
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 36, className: "animate-spin text-primary" })
      }
    );
  }
  if (!nickname || !playerType) {
    if (!stateLoading && sessionState) {
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "min-h-screen bg-background flex flex-col items-center justify-center p-6 gap-4",
          "data-ocid": "player_game.rejoin_prompt",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { size: 36, className: "text-primary fill-primary" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-display font-bold text-xl text-foreground", children: "Session is live!" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mt-1", children: "Enter your nickname to join" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => void navigate({ to: "/play", search: { sessionId: id } }),
                className: "px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 transition-smooth",
                "data-ocid": "player_game.rejoin_button",
                children: [
                  "Join Session #",
                  id
                ]
              }
            )
          ]
        }
      );
    }
    if (stateLoading) {
      return /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "min-h-screen bg-background flex items-center justify-center",
          "data-ocid": "player_game.loading_state",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 36, className: "animate-spin text-primary" })
        }
      );
    }
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-background flex flex-col items-center justify-center p-6 gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground", children: "Session expired. Please rejoin." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => void navigate({ to: "/play" }),
          className: "px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 transition-smooth",
          "data-ocid": "player_game.rejoin_button",
          children: "Back to Join"
        }
      )
    ] });
  }
  if (stateLoading || !sessionState) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "min-h-screen bg-background flex items-center justify-center",
        "data-ocid": "player_game.loading_state",
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 36, className: "animate-spin text-primary" })
      }
    );
  }
  if (sessionState.status === SessionStatus.waiting) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-background flex flex-col", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        WaitingState,
        {
          nickname,
          playerCount: Number(sessionState.playerCount)
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("footer", { className: "py-3 text-center", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground/60", children: [
        "© ",
        (/* @__PURE__ */ new Date()).getFullYear(),
        " QuizBlast · Built with",
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "a",
          {
            href: "https://caffeine.ai",
            className: "underline hover:text-muted-foreground",
            target: "_blank",
            rel: "noopener noreferrer",
            children: "caffeine.ai"
          }
        )
      ] }) })
    ] });
  }
  if (sessionState.status === SessionStatus.ended) {
    const results = finalResults.length > 0 ? finalResults : leaderboard;
    const myEntry = results.find((e) => e.nickname === nickname);
    const myRank = myEntry ? Number(myEntry.rank) : null;
    const myScore = myEntry ? Number(myEntry.score) : score;
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "min-h-screen bg-background flex flex-col",
        "data-ocid": "player_game.ended_state",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border-b border-border/50 py-8 md:py-12 px-6 flex flex-col items-center gap-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-20 h-20 rounded-3xl bg-accent/20 border border-accent/30 flex items-center justify-center shadow-lg", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trophy, { size: 44, className: "text-accent" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-black text-4xl md:text-5xl text-foreground", children: "Game Over!" }),
            myRank !== null && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-primary/15 border border-primary/30 rounded-full px-6 py-2", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-display font-bold text-primary text-base md:text-lg", children: [
              "Rank #",
              myRank,
              " — ",
              myScore.toLocaleString(),
              " pts"
            ] }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 overflow-y-auto p-5 md:p-8", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-4xl mx-auto flex flex-col gap-5 md:gap-6", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "md:flex md:gap-8 md:items-start", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-bold text-sm text-muted-foreground uppercase tracking-wider mb-3 px-1", children: "Final Standings" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Leaderboard,
                  {
                    entries: results.slice(0, 10),
                    highlightNickname: nickname
                  }
                )
              ] }),
              isAuthenticated && playerType === "authenticated" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-5 md:mt-0 md:w-72 bg-card border border-primary/30 rounded-2xl p-5 md:p-6 text-center shadow-elevated shrink-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Trophy, { size: 24, className: "text-accent mx-auto mb-2" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-display font-bold text-foreground mb-1", children: "Save Your Score" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mb-4", children: "Permanently record this result to your Internet Identity profile." }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => persistScoreMutation.mutate(),
                    disabled: persistScoreMutation.isPending || persistScoreMutation.isSuccess,
                    className: "w-full min-h-12 bg-accent text-accent-foreground rounded-xl font-display font-bold text-base\n                      hover:opacity-90 disabled:opacity-50 transition-smooth",
                    "data-ocid": "player_game.persist_score_button",
                    children: persistScoreMutation.isSuccess ? "✓ Score Saved!" : persistScoreMutation.isPending ? "Saving..." : "Save to Profile"
                  }
                ),
                persistScoreMutation.isSuccess && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "p",
                  {
                    className: "text-xs text-[oklch(0.65_0.22_145)] mt-2",
                    "data-ocid": "player_game.persist_score_success_state",
                    children: "Score saved successfully!"
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-3 md:flex-row md:gap-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => void navigate({ to: "/play" }),
                  className: "w-full min-h-14 rounded-2xl bg-primary text-primary-foreground font-display font-bold text-lg\n                  hover:opacity-90 transition-smooth shadow-elevated",
                  "data-ocid": "player_game.play_again_button",
                  children: "Play Again"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => void navigate({ to: "/play" }),
                  className: "w-full min-h-12 rounded-2xl border border-border text-foreground font-medium hover:bg-muted transition-smooth",
                  "data-ocid": "player_game.leave_button",
                  children: "Leave"
                }
              )
            ] })
          ] }) })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    ActiveGameView,
    {
      sessionId,
      questionnaireId: resolvedQuestionnaireId,
      sessionState,
      displayedQuestionIndex: displayedQuestionIndex ?? backendQuestionIndex,
      leaderboard,
      nickname,
      playerType,
      guestId,
      score,
      submitted,
      selectedIds,
      isCorrect,
      pointsEarned,
      waitingForNext,
      elapsedMs,
      onSelect: handleSelect,
      onSubmit: handleSubmit,
      onTimerExpire: handleTimerExpire
    }
  );
}
export {
  PlayerGamePage
};
