import { createActor } from "@/backend";
import { SessionStatus } from "@/backend";
import { Leaderboard } from "@/components/shared/Leaderboard";
import { QuestionCard } from "@/components/shared/QuestionCard";
import { TimerBar } from "@/components/shared/TimerBar";
import { useAuth } from "@/hooks/useAuth";
import { useLeaderboard } from "@/hooks/useLeaderboard";
import { useFinalResults, useSessionState } from "@/hooks/useSessionState";
import { cn } from "@/lib/utils";
import { useSessionStore } from "@/store/sessionStore";
import type { AnimationType, PointMultiplier } from "@/types";
import type { Question, SessionStateView } from "@/types";
import { AnswerType } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { CheckCircle2, Loader2, Trophy, XCircle, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Fallback: recover questionnaireId from admin-written localStorage record
 * (`quizbolt_sessions`) when sessionState hasn't loaded yet.
 * Primary source of truth is always sessionState.questionnaireId from the backend.
 */
function recoverQuestionnaireIdFallback(sessionId: string): bigint | null {
  try {
    const raw = localStorage.getItem("quizbolt_sessions");
    if (!raw) return null;
    const sessions = JSON.parse(raw) as Array<{
      sessionId: string | number | bigint;
      questionnaireId: string | number | bigint;
    }>;
    const match = sessions.find((s) => s.sessionId.toString() === sessionId);
    return match ? BigInt(match.questionnaireId) : null;
  } catch {
    return null;
  }
}

// ── Sub-components ────────────────────────────────────────────────────────────

function WaitingState({
  nickname,
  playerCount,
}: { nickname: string; playerCount: number }) {
  return (
    <div
      className="flex-1 flex flex-col items-center justify-center p-6 gap-8"
      data-ocid="player_game.waiting_state"
    >
      {/* Decorative pulsing icon */}
      <div className="relative">
        <div className="w-28 h-28 rounded-3xl bg-primary/20 border-2 border-primary/30 flex items-center justify-center shadow-lg">
          <Zap size={52} className="text-primary fill-primary animate-pulse" />
        </div>
        <div className="absolute -inset-3 rounded-3xl border-2 border-primary/15 animate-ping" />
      </div>

      <div className="text-center space-y-2">
        <h2 className="font-display font-black text-4xl text-foreground">
          Get Ready!
        </h2>
        <p className="text-muted-foreground text-lg">
          Waiting for the host to start...
        </p>
        {/* Nickname pill */}
        <div className="mt-4 inline-flex items-center gap-3 bg-card border border-primary/30 rounded-full px-6 py-3 shadow-lg">
          <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
          <span className="font-display font-bold text-foreground text-lg">
            {nickname}
          </span>
        </div>
        {playerCount > 0 && (
          <p className="text-sm text-muted-foreground mt-3">
            {playerCount} player{playerCount !== 1 ? "s" : ""} in the lobby
          </p>
        )}
      </div>

      <div className="flex gap-2.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-3 h-3 rounded-full bg-primary/50"
            style={{
              animation: "pulse 1.5s ease-in-out infinite",
              animationDelay: `${i * 0.35}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

function GuestBanner() {
  return (
    <div
      className="flex items-center gap-2 px-4 py-2.5 bg-accent/10 border border-accent/30 rounded-xl"
      data-ocid="player_game.guest_banner"
    >
      <span className="text-accent text-xs">⚠</span>
      <span className="text-accent/90 text-xs font-medium">
        Guest mode — your score won't be saved permanently
      </span>
    </div>
  );
}

function AnswerResultBanner({ isCorrect }: { isCorrect: boolean | null }) {
  if (isCorrect === null) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-primary/10 border border-primary/30"
        data-ocid="player_game.answer_submitted_state"
      >
        <Loader2 size={18} className="text-primary animate-spin" />
        <span className="text-primary font-display font-bold">
          Answer submitted! Waiting for results...
        </span>
      </div>
    );
  }
  return (
    <div
      className={cn(
        "flex items-center justify-center gap-2 py-4 rounded-2xl border",
        isCorrect
          ? "bg-[oklch(0.55_0.22_145)]/10 border-[oklch(0.55_0.22_145)]/40"
          : "bg-destructive/10 border-destructive/30",
      )}
      data-ocid={
        isCorrect
          ? "player_game.answer_correct_state"
          : "player_game.answer_wrong_state"
      }
    >
      {isCorrect ? (
        <>
          <CheckCircle2 size={20} className="text-[oklch(0.65_0.22_145)]" />
          <span className="text-[oklch(0.65_0.22_145)] font-display font-bold text-lg">
            Correct! 🎉
          </span>
        </>
      ) : (
        <>
          <XCircle size={20} className="text-destructive" />
          <span className="text-destructive font-display font-bold text-lg">
            Wrong answer
          </span>
        </>
      )}
    </div>
  );
}

function WaitingForNextQuestion({
  nickname,
  score,
  questionNumber,
  totalQuestions,
  leaderboard,
}: {
  nickname: string;
  score: number;
  questionNumber: number;
  totalQuestions: number;
  leaderboard: Array<{ nickname: string; rank: bigint; score: bigint }>;
}) {
  return (
    <div
      className="min-h-screen bg-background flex flex-col"
      data-ocid="player_game.between_questions_state"
    >
      {/* Top bar */}
      <div className="bg-card border-b border-border/50 px-5 md:px-8 py-4 flex items-center justify-between">
        <span className="font-display font-bold text-sm text-muted-foreground">
          Q {questionNumber} / {totalQuestions}
        </span>
        <span className="font-display font-bold text-accent text-sm md:text-base">
          {score.toLocaleString()} pts
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-5 md:p-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-6">
            <h3 className="font-display font-black text-2xl md:text-3xl text-foreground">
              Leaderboard
            </h3>
            <p className="text-muted-foreground text-sm mt-1">
              Waiting for the next question...
            </p>
          </div>

          <Leaderboard
            entries={leaderboard.slice(0, 10)}
            highlightNickname={nickname}
          />

          <div className="flex justify-center pt-6">
            <div className="flex items-center gap-2 bg-card border border-border/50 rounded-full px-5 py-2.5">
              <Loader2 size={14} className="text-primary animate-spin" />
              <span className="text-sm text-muted-foreground font-medium">
                Next question coming up...
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Active game inner view ────────────────────────────────────────────────────

interface ActiveGameViewProps {
  sessionId: bigint;
  questionnaireId: bigint | null;
  sessionState: SessionStateView;
  /**
   * The question index that is currently DISPLAYED to the player.
   * This may lag behind sessionState.currentQuestionIndex while the player
   * hasn't answered and the timer hasn't expired yet.
   */
  displayedQuestionIndex: number;
  leaderboard: Array<{ nickname: string; rank: bigint; score: bigint }>;
  nickname: string;
  playerType: "authenticated" | "guest";
  guestId: string | null;
  score: number;
  submitted: boolean;
  selectedIds: bigint[];
  isCorrect: boolean | null;
  pointsEarned: number | null;
  waitingForNext: boolean;
  /** Elapsed ms since this question started (updated every 250ms) */
  elapsedMs: number;
  onSelect: (choiceId: bigint, question: Question) => void;
  onSubmit: (question: Question) => void;
  onTimerExpire: (question: Question) => void;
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
  onTimerExpire,
}: ActiveGameViewProps) {
  const { actor, isFetching } = useActor(createActor);

  const totalQuestions = Number(sessionState.totalQuestions);
  const questionNumber = displayedQuestionIndex + 1;

  // Fetch questionnaire via the open session endpoint — accessible to all players (no auth required)
  const { data: questionnaire = null } = useQuery({
    queryKey: [
      "sessionQuestionnaire",
      sessionId.toString(),
      questionnaireId?.toString() ?? "none",
    ],
    queryFn: async () => {
      if (!actor || questionnaireId === null) return null;
      const result = await actor.getSessionQuestionnaire(
        sessionId,
        questionnaireId,
      );
      if (result.__kind__ === "err") throw new Error(result.err);
      return result.ok;
    },
    enabled: !!actor && !isFetching && questionnaireId !== null,
    staleTime: 60_000,
  });

  // Always show the DISPLAYED question, not the backend's current one
  const currentQuestion: Question | null =
    questionnaire?.questions[displayedQuestionIndex] ?? null;

  const totalSeconds = currentQuestion
    ? Number(currentQuestion.timeLimitSeconds)
    : 30;
  // Backend stores currentQuestionStartedAtMs already in epoch milliseconds — no division needed.
  const startedAtMs = sessionState.currentQuestionStartedAtMs
    ? Number(sessionState.currentQuestionStartedAtMs)
    : Date.now();

  // Between questions: waiting for admin to release next — show leaderboard overlay
  if (waitingForNext) {
    return (
      <WaitingForNextQuestion
        nickname={nickname}
        score={score}
        questionNumber={questionNumber}
        totalQuestions={totalQuestions}
        leaderboard={leaderboard}
      />
    );
  }

  return (
    <div
      className="min-h-screen bg-background flex flex-col"
      data-ocid="player_game.active_state"
    >
      {/* Top bar */}
      <div className="bg-card border-b border-border/50 px-5 md:px-8 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Zap size={16} className="text-primary fill-primary" />
          <span className="font-display font-bold text-sm md:text-base text-muted-foreground">
            Q {questionNumber} / {totalQuestions}
          </span>
        </div>
        <span className="font-display font-bold text-accent text-sm md:text-base">
          {score.toLocaleString()} pts
        </span>
      </div>

      {/* Content — centered with max-width on desktop */}
      <div className="flex-1 flex flex-col overflow-y-auto">
        <div className="w-full max-w-4xl mx-auto flex flex-col p-4 md:p-6 lg:p-8 gap-4 md:gap-6">
          {playerType === "guest" && <GuestBanner />}

          {/* Timer — only show while question is not yet submitted/expired */}
          {!submitted && sessionState.currentQuestionStartedAtMs && (
            <TimerBar
              totalSeconds={totalSeconds}
              startedAtMs={startedAtMs}
              onExpire={() => currentQuestion && onTimerExpire(currentQuestion)}
            />
          )}

          {questionnaireId === null ? (
            // questionnaireId not yet available — still loading from store/localStorage
            <div className="flex-1 flex flex-col items-center justify-center gap-6 py-12">
              <Loader2 size={28} className="text-primary animate-spin" />
              <div className="text-center">
                <p className="font-display font-bold text-xl text-foreground">
                  Connecting to session...
                </p>
                <p className="text-muted-foreground text-sm mt-1">
                  Please wait a moment
                </p>
              </div>
            </div>
          ) : currentQuestion ? (
            <>
              <QuestionCard
                question={currentQuestion}
                selectedIds={selectedIds}
                onSelect={(choiceId) => onSelect(choiceId, currentQuestion)}
                submitted={submitted}
                correctIds={
                  submitted && isCorrect !== null
                    ? currentQuestion.correctChoiceIds
                    : undefined
                }
                animationType={
                  (
                    currentQuestion as Question & {
                      animationType?: AnimationType;
                    }
                  ).animationType ?? null
                }
                pointMultiplier={
                  (
                    currentQuestion as Question & {
                      pointMultiplier?: PointMultiplier;
                    }
                  ).pointMultiplier ?? "normal"
                }
                timeLimitSeconds={Number(currentQuestion.timeLimitSeconds)}
                elapsedMs={submitted ? 0 : elapsedMs}
              />

              {submitted && <AnswerResultBanner isCorrect={isCorrect} />}
              {submitted && pointsEarned !== null && pointsEarned > 0 && (
                <div
                  className="flex items-center justify-center gap-2 py-3 rounded-2xl"
                  style={{
                    background: "oklch(0.55 0.22 145 / 0.12)",
                    border: "1px solid oklch(0.55 0.22 145 / 0.35)",
                  }}
                  data-ocid="player_game.points_earned_state"
                >
                  <span
                    className="font-display font-black text-2xl"
                    style={{ color: "oklch(0.70 0.22 145)" }}
                  >
                    +{pointsEarned.toLocaleString()} pts
                  </span>
                </div>
              )}
              {submitted && pointsEarned === 0 && (
                <div
                  className="flex items-center justify-center gap-2 py-3 rounded-2xl"
                  style={{
                    background: "oklch(0.55 0.15 60 / 0.10)",
                    border: "1px solid oklch(0.72 0.21 60 / 0.30)",
                  }}
                  data-ocid="player_game.points_zero_state"
                >
                  <span
                    className="font-display font-bold text-lg"
                    style={{ color: "oklch(0.72 0.21 60)" }}
                  >
                    +0 pts
                  </span>
                </div>
              )}

              {!submitted && (
                <button
                  type="button"
                  onClick={() => onSubmit(currentQuestion)}
                  disabled={selectedIds.length === 0}
                  className={cn(
                    "w-full min-h-14 md:min-h-16 rounded-2xl font-display font-bold text-xl tracking-wide transition-smooth shadow-elevated",
                    selectedIds.length > 0
                      ? "bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.98]"
                      : "bg-muted text-muted-foreground cursor-not-allowed opacity-50",
                  )}
                  data-ocid="player_game.submit_answer_button"
                >
                  {currentQuestion.answerType === AnswerType.multi &&
                  selectedIds.length > 0
                    ? `Submit ${selectedIds.length} Answer${selectedIds.length > 1 ? "s" : ""}`
                    : "Submit Answer"}
                </button>
              )}
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-6 py-12">
              <Loader2 size={28} className="text-primary animate-spin" />
              <div className="text-center">
                <p className="font-display font-bold text-xl text-foreground">
                  Question {questionNumber}
                </p>
                <p className="text-muted-foreground text-sm mt-1">
                  Loading question...
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

/**
 * Deep-link check phase:
 *   "checking" — initial mount, one-shot backend call in progress
 *   "ready"    — session exists, is active, and user is already joined → show game
 *   "redirect" — navigating away (scenario A or C) — nothing to render
 */
type CheckPhase = "checking" | "ready" | "redirect";

export function PlayerGamePage() {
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
    submitAnswer: storeSubmitAnswer,
  } = useSessionStore();

  // ── Deep-link entry check ─────────────────────────────────────────────────
  // On initial mount, do a one-shot check to determine which scenario applies.
  const [checkPhase, setCheckPhase] = useState<CheckPhase>(() => {
    // Fast path: if the store already has a matching session + nickname, skip the check
    // We'll still verify with the backend asynchronously, but show content immediately.
    const storeIdStr =
      storeSessionId !== null ? storeSessionId.toString() : null;
    if (storeIdStr === id && nickname && nickname.trim().length > 0) {
      return "ready";
    }
    return "checking";
  });

  const checkDoneRef = useRef(false);
  // Track whether we've already silently re-joined on mount (for guests on page refresh)
  const rejoinDoneRef = useRef(false);

  // Silent re-join: when the store already has a matching session for this page (fast-path
  // set phase to "ready"), guests must call joinSessionAsGuest again so the backend
  // re-registers them. The call is idempotent — duplicate guestIds are ignored.
  useEffect(() => {
    if (rejoinDoneRef.current) return;
    if (!actor || actorFetching) return;
    if (checkPhase !== "ready") return;
    if (playerType !== "guest" || !guestId || !nickname) return;

    rejoinDoneRef.current = true;
    void actor.joinSessionAsGuest(sessionId, guestId, nickname).catch(() => {
      // Silent failure — the player is already in the session or session ended;
      // either way the game view should still work.
    });
  }, [
    actor,
    actorFetching,
    checkPhase,
    playerType,
    guestId,
    nickname,
    sessionId,
  ]);

  useEffect(() => {
    // Only run once; also skip if fast-path already set phase to "ready"
    if (checkDoneRef.current || checkPhase === "ready") return;
    // Wait until actor is available
    if (!actor || actorFetching) return;

    checkDoneRef.current = true;

    void (async () => {
      try {
        const state = await actor.getSessionState(sessionId);

        // Scenario A — session not found or not active/waiting
        if (
          state === null ||
          state === undefined ||
          (state.status !== SessionStatus.active &&
            state.status !== SessionStatus.waiting)
        ) {
          // Show toast error and redirect to join page — do NOT stay on this deep-link URL
          toast.error(
            "Session not found or is no longer active. Please check the code and try again.",
          );
          // Navigate first so the join page is visible, then the toast appears on top
          void navigate({ to: "/play" });
          setCheckPhase("redirect");
          return;
        }

        // Session is valid (active or waiting). Check if user has already joined
        // using the persisted zustand store (backed by localStorage).
        const storeIdStr =
          storeSessionId !== null ? storeSessionId.toString() : null;
        const alreadyJoined =
          storeIdStr === id && nickname !== null && nickname.trim().length > 0;

        if (alreadyJoined) {
          // Scenario B — already joined this session, go straight to game
          setCheckPhase("ready");
        } else {
          // Scenario C — session exists but user hasn't joined yet → nickname entry
          void navigate({ to: "/play", search: { sessionId: id } });
          setCheckPhase("redirect");
        }
      } catch {
        // Network error or canister issue — treat as not found, stay on join page
        toast.error(
          "Could not connect to session. Please check your connection and try again.",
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
    navigate,
  ]);

  // ── Game state ────────────────────────────────────────────────────────────

  const [selectedIds, setSelectedIds] = useState<bigint[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [pointsEarned, setPointsEarned] = useState<number | null>(null);

  // Elapsed ms tracker — resets each time a new question is displayed
  const [elapsedMs, setElapsedMs] = useState(0);
  const elapsedIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null,
  );
  const questionStartRef = useRef<number>(Date.now());
  // Stable refs for use inside mutation callbacks (avoid stale closures)
  const elapsedRef = useRef<number>(0);
  const currentQuestionRef = useRef<Question | null>(null);

  /**
   * `displayedQuestionIndex` is what the player actually SEES.
   * It only advances when:
   *   a) The player submitted an answer, OR
   *   b) The local TimerBar fires onExpire for the currently displayed question
   *
   * It does NOT immediately follow `currentQuestionIndex` from the backend.
   */
  const [displayedQuestionIndex, setDisplayedQuestionIndex] = useState<
    number | null
  >(null);

  // Start/reset elapsed timer whenever displayedQuestionIndex changes and we're active
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally only reset on question change, not on submit
  useEffect(() => {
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

  /**
   * `waitingForNext` is true when the player has finished the current question
   * (submitted or timer expired) but the backend hasn't advanced to the next one yet,
   * OR the displayedQuestionIndex hasn't caught up with currentQuestionIndex yet.
   */
  const [waitingForNext, setWaitingForNext] = useState(false);

  // Resolved questionnaireId — seeded from store (persisted), updated from backend as soon as it loads
  const [resolvedQuestionnaireId, setResolvedQuestionnaireId] = useState<
    bigint | null
  >(storeQuestionnaireId);

  // Track the last index we've completed (answered or timer expired)
  const completedIndexRef = useRef<number>(-1);

  // sessionState is polled every 1s — only enabled once we're in "ready" phase
  const { data: sessionState, isLoading: stateLoading } = useSessionState(
    checkPhase === "ready" ? sessionId : null,
  );
  const { data: leaderboard = [] } = useLeaderboard(
    sessionId,
    checkPhase === "ready" && sessionState?.status === SessionStatus.active,
  );
  const { data: finalResults = [] } = useFinalResults(
    checkPhase === "ready" && sessionState?.status === SessionStatus.ended
      ? sessionId
      : null,
  );

  const backendQuestionIndex = Number(sessionState?.currentQuestionIndex ?? 0);

  // Resolve questionnaireId — primary: sessionState (from backend, works on all devices)
  // Fallback: persisted store value, then same-device localStorage admin record
  useEffect(() => {
    if (checkPhase !== "ready") return;
    if (sessionState?.questionnaireId) {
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

  /**
   * Sync displayedQuestionIndex with the backend whenever appropriate:
   * - On initial load: immediately show whatever question the backend is on
   * - While waiting for next: advance as soon as backend moves forward
   * - While actively answering: do NOT advance (protect the current question)
   */
  useEffect(() => {
    if (sessionState?.status !== SessionStatus.active) return;

    if (displayedQuestionIndex === null) {
      // First time — show whatever question is currently active
      setDisplayedQuestionIndex(backendQuestionIndex);
      setSelectedIds([]);
      setSubmitted(false);
      setIsCorrect(null);
      setPointsEarned(null);
      setWaitingForNext(false);
      return;
    }

    // If backend advanced to a new question
    if (backendQuestionIndex > displayedQuestionIndex) {
      // Player has answered (submitted) — move to next question immediately
      if (submitted) {
        setDisplayedQuestionIndex(backendQuestionIndex);
        setSelectedIds([]);
        setSubmitted(false);
        setIsCorrect(null);
        setPointsEarned(null);
        setWaitingForNext(false);
      } else if (waitingForNext) {
        // Shouldn't normally reach here but handle gracefully
        setDisplayedQuestionIndex(backendQuestionIndex);
        setSelectedIds([]);
        setSubmitted(false);
        setIsCorrect(null);
        setPointsEarned(null);
        setWaitingForNext(false);
      }
      // If player is actively answering (not submitted, not waiting):
      // do NOT change displayedQuestionIndex — protect the current question.
    }

    // If player submitted and is waiting: transition to waitingForNext
    // so they see the leaderboard between-questions screen.
    if (
      submitted &&
      !waitingForNext &&
      backendQuestionIndex === displayedQuestionIndex
    ) {
      // Player answered but admin hasn't released next yet — show waiting screen
      setWaitingForNext(true);
    }
  }, [
    backendQuestionIndex,
    displayedQuestionIndex,
    waitingForNext,
    submitted,
    sessionState?.status,
  ]);

  const submitAnswerMutation = useMutation({
    mutationFn: async ({
      questionId,
      choiceIds,
      answeredAtMs,
    }: { questionId: bigint; choiceIds: bigint[]; answeredAtMs: bigint }) => {
      if (!actor) throw new Error("No actor");
      if (playerType === "guest" && guestId) {
        return actor.submitAnswerAsGuest(
          sessionId,
          guestId,
          questionId,
          choiceIds,
          answeredAtMs,
        );
      }
      return actor.submitAnswer(sessionId, questionId, choiceIds, answeredAtMs);
    },
    onSuccess: (result, { choiceIds }) => {
      setIsCorrect(result);
      // Compute points client-side immediately — leaderboard poll may not have updated yet.
      // Base score: 1000 pts. Speed bonus: up to +500 pts for answering quickly.
      // Multiplier: normal=1x, bonus=2x, booster=3x.
      if (!result || choiceIds.length === 0) {
        setPointsEarned(0);
        return;
      }
      const question = currentQuestionRef.current;
      if (!question) {
        setPointsEarned(0);
        return;
      }
      const timeLimitMs = Number(question.timeLimitSeconds) * 1000;
      const elapsed = elapsedRef.current;
      const mult =
        (question as Question & { pointMultiplier?: PointMultiplier })
          .pointMultiplier ?? "normal";
      const multiplier = mult === "booster" ? 3 : mult === "bonus" ? 2 : 1;
      const speedFraction =
        timeLimitMs > 0 ? Math.max(0, 1 - elapsed / timeLimitMs) : 1;
      const base = 1000;
      const speedBonus = Math.round(500 * speedFraction);
      setPointsEarned((base + speedBonus) * multiplier);
    },
  });

  const persistScoreMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.persistScore(sessionId);
    },
  });

  const handleSelect = (choiceId: bigint, question: Question) => {
    if (submitted) return;
    if (question.answerType === AnswerType.single) {
      setSelectedIds([choiceId]);
    } else {
      setSelectedIds((prev) =>
        prev.some((existingId) => existingId === choiceId)
          ? prev.filter((existingId) => existingId !== choiceId)
          : [...prev, choiceId],
      );
    }
  };

  const handleSubmit = (question: Question) => {
    if (submitted || selectedIds.length === 0) return;
    const nowMs = BigInt(Date.now());

    // Stop elapsed timer
    if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
    const frozenElapsed = elapsedRef.current;

    // Store stable refs for the mutation's onSuccess callback
    currentQuestionRef.current = question;
    elapsedRef.current = frozenElapsed;

    setSubmitted(true);
    setPointsEarned(null);
    storeSubmitAnswer(question.id, selectedIds);
    submitAnswerMutation.mutate({
      questionId: question.id,
      choiceIds: selectedIds,
      answeredAtMs: nowMs,
    });
    completedIndexRef.current = displayedQuestionIndex ?? 0;

    // Do NOT auto-transition to waitingForNext — stay on this question showing
    // the result until the admin releases the next question (backend advances).
  };

  const handleTimerExpire = (question: Question) => {
    if (submitted) return; // already handled
    if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
    setSubmitted(true);
    setIsCorrect(false);
    setPointsEarned(0);
    storeSubmitAnswer(question.id, []);
    completedIndexRef.current = displayedQuestionIndex ?? 0;

    const me = leaderboard.find((e) => e.nickname === nickname);
    if (me) setScore(Number(me.score));

    // Do NOT auto-transition — stay on this question showing "time's up"
    // until the admin releases the next question.
  };

  // ── Render: checking phase ────────────────────────────────────────────────

  if (checkPhase === "checking" || checkPhase === "redirect") {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center"
        data-ocid="player_game.loading_state"
      >
        <Loader2 size={36} className="animate-spin text-primary" />
      </div>
    );
  }

  // ── Guards (ready phase) ──────────────────────────────────────────────────

  // Only block if there's truly no session data at all (store empty AND no sessionState yet)
  // This prevents the "Session expired" wall on page refresh while store is rehydrating
  if (!nickname || !playerType) {
    // If sessionState is available, we know the session is real — prompt a soft rejoin
    if (!stateLoading && sessionState) {
      return (
        <div
          className="min-h-screen bg-background flex flex-col items-center justify-center p-6 gap-4"
          data-ocid="player_game.rejoin_prompt"
        >
          <Zap size={36} className="text-primary fill-primary" />
          <div className="text-center">
            <p className="font-display font-bold text-xl text-foreground">
              Session is live!
            </p>
            <p className="text-muted-foreground text-sm mt-1">
              Enter your nickname to join
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              void navigate({ to: "/play", search: { sessionId: id } })
            }
            className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 transition-smooth"
            data-ocid="player_game.rejoin_button"
          >
            Join Session #{id}
          </button>
        </div>
      );
    }

    // Still loading or session not found — show spinner briefly then redirect
    if (stateLoading) {
      return (
        <div
          className="min-h-screen bg-background flex items-center justify-center"
          data-ocid="player_game.loading_state"
        >
          <Loader2 size={36} className="animate-spin text-primary" />
        </div>
      );
    }

    // Session not found at all
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 gap-4">
        <p className="text-muted-foreground">Session expired. Please rejoin.</p>
        <button
          type="button"
          onClick={() => void navigate({ to: "/play" })}
          className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 transition-smooth"
          data-ocid="player_game.rejoin_button"
        >
          Back to Join
        </button>
      </div>
    );
  }

  if (stateLoading || !sessionState) {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center"
        data-ocid="player_game.loading_state"
      >
        <Loader2 size={36} className="animate-spin text-primary" />
      </div>
    );
  }

  // ── Waiting ───────────────────────────────────────────────────────────────

  if (sessionState.status === SessionStatus.waiting) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <WaitingState
          nickname={nickname}
          playerCount={Number(sessionState.playerCount)}
        />
        <footer className="py-3 text-center">
          <p className="text-xs text-muted-foreground/60">
            © {new Date().getFullYear()} QuizBlast · Built with{" "}
            <a
              href="https://caffeine.ai"
              className="underline hover:text-muted-foreground"
              target="_blank"
              rel="noopener noreferrer"
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      </div>
    );
  }

  // ── Ended ─────────────────────────────────────────────────────────────────

  if (sessionState.status === SessionStatus.ended) {
    const results = finalResults.length > 0 ? finalResults : leaderboard;
    const myEntry = results.find((e) => e.nickname === nickname);
    const myRank = myEntry ? Number(myEntry.rank) : null;
    const myScore = myEntry ? Number(myEntry.score) : score;

    return (
      <div
        className="min-h-screen bg-background flex flex-col"
        data-ocid="player_game.ended_state"
      >
        {/* Game Over header */}
        <div className="bg-card border-b border-border/50 py-8 md:py-12 px-6 flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-3xl bg-accent/20 border border-accent/30 flex items-center justify-center shadow-lg">
            <Trophy size={44} className="text-accent" />
          </div>
          <h2 className="font-display font-black text-4xl md:text-5xl text-foreground">
            Game Over!
          </h2>
          {myRank !== null && (
            <div className="bg-primary/15 border border-primary/30 rounded-full px-6 py-2">
              <span className="font-display font-bold text-primary text-base md:text-lg">
                Rank #{myRank} — {myScore.toLocaleString()} pts
              </span>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-5 md:p-8">
          <div className="max-w-4xl mx-auto flex flex-col gap-5 md:gap-6">
            {/* On desktop: leaderboard + save score side by side */}
            <div className="md:flex md:gap-8 md:items-start">
              <div className="flex-1">
                <h3 className="font-display font-bold text-sm text-muted-foreground uppercase tracking-wider mb-3 px-1">
                  Final Standings
                </h3>
                <Leaderboard
                  entries={results.slice(0, 10)}
                  highlightNickname={nickname}
                />
              </div>

              {isAuthenticated && playerType === "authenticated" && (
                <div className="mt-5 md:mt-0 md:w-72 bg-card border border-primary/30 rounded-2xl p-5 md:p-6 text-center shadow-elevated shrink-0">
                  <Trophy size={24} className="text-accent mx-auto mb-2" />
                  <p className="font-display font-bold text-foreground mb-1">
                    Save Your Score
                  </p>
                  <p className="text-xs text-muted-foreground mb-4">
                    Permanently record this result to your Internet Identity
                    profile.
                  </p>
                  <button
                    type="button"
                    onClick={() => persistScoreMutation.mutate()}
                    disabled={
                      persistScoreMutation.isPending ||
                      persistScoreMutation.isSuccess
                    }
                    className="w-full min-h-12 bg-accent text-accent-foreground rounded-xl font-display font-bold text-base
                      hover:opacity-90 disabled:opacity-50 transition-smooth"
                    data-ocid="player_game.persist_score_button"
                  >
                    {persistScoreMutation.isSuccess
                      ? "✓ Score Saved!"
                      : persistScoreMutation.isPending
                        ? "Saving..."
                        : "Save to Profile"}
                  </button>
                  {persistScoreMutation.isSuccess && (
                    <p
                      className="text-xs text-[oklch(0.65_0.22_145)] mt-2"
                      data-ocid="player_game.persist_score_success_state"
                    >
                      Score saved successfully!
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 md:flex-row md:gap-4">
              <button
                type="button"
                onClick={() => void navigate({ to: "/play" })}
                className="w-full min-h-14 rounded-2xl bg-primary text-primary-foreground font-display font-bold text-lg
                  hover:opacity-90 transition-smooth shadow-elevated"
                data-ocid="player_game.play_again_button"
              >
                Play Again
              </button>
              <button
                type="button"
                onClick={() => void navigate({ to: "/play" })}
                className="w-full min-h-12 rounded-2xl border border-border text-foreground font-medium hover:bg-muted transition-smooth"
                data-ocid="player_game.leave_button"
              >
                Leave
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Active ────────────────────────────────────────────────────────────────

  return (
    <ActiveGameView
      sessionId={sessionId}
      questionnaireId={resolvedQuestionnaireId}
      sessionState={sessionState}
      displayedQuestionIndex={displayedQuestionIndex ?? backendQuestionIndex}
      leaderboard={leaderboard}
      nickname={nickname}
      playerType={playerType}
      guestId={guestId}
      score={score}
      submitted={submitted}
      selectedIds={selectedIds}
      isCorrect={isCorrect}
      pointsEarned={pointsEarned}
      waitingForNext={waitingForNext}
      elapsedMs={elapsedMs}
      onSelect={handleSelect}
      onSubmit={handleSubmit}
      onTimerExpire={handleTimerExpire}
    />
  );
}
