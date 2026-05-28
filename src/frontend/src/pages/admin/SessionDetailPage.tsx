import { createActor } from "@/backend";
import { SessionStatus } from "@/backend";
import { Leaderboard } from "@/components/shared/Leaderboard";
import { TimerBar } from "@/components/shared/TimerBar";
import { useLeaderboard } from "@/hooks/useLeaderboard";
import { useSessionState } from "@/hooks/useSessionState";
import { cn } from "@/lib/utils";
import type { Questionnaire } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  ChevronRight,
  ClipboardCopy,
  Loader2,
  Radio,
  Square,
  Trophy,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

function statusLabel(status: SessionStatus): {
  label: string;
  className: string;
} {
  if (status === SessionStatus.active) {
    return {
      label: "● Live",
      className: "bg-[oklch(0.55_0.22_145)]/20 text-[oklch(0.65_0.22_145)]",
    };
  }
  if (status === SessionStatus.ended) {
    return { label: "Ended", className: "bg-muted text-muted-foreground" };
  }
  return { label: "Waiting", className: "bg-accent/20 text-accent" };
}

/**
 * Live countdown hook — returns integer seconds remaining for the current question.
 * Re-computes every 500ms from `startedAtMs` + `totalSeconds`.
 */
function useQuestionCountdown(
  startedAtMs: number | null,
  totalSeconds: number,
): number {
  const [secsLeft, setSecsLeft] = useState<number>(totalSeconds);

  useEffect(() => {
    if (startedAtMs === null) {
      setSecsLeft(totalSeconds);
      return;
    }

    const calc = () => {
      const elapsed = (Date.now() - startedAtMs) / 1000;
      const remaining = Math.max(0, Math.ceil(totalSeconds - elapsed));
      setSecsLeft(remaining);
    };

    calc();
    const id = setInterval(calc, 500);
    return () => clearInterval(id);
  }, [startedAtMs, totalSeconds]);

  return secsLeft;
}

export function SessionDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams({ from: "/admin/sessions/$id" });
  const sessionId = BigInt(id);
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  // Auto-release toggle — local state only, default off
  const [autoRelease, setAutoRelease] = useState(false);
  // Guard: prevent calling advanceQuestion multiple times for the same expiry
  const autoReleasedRef = useRef<number>(-1);

  const { data: sessionState, isLoading: stateLoading } =
    useSessionState(sessionId);
  const { data: leaderboard = [] } = useLeaderboard(
    sessionId,
    sessionState?.status === SessionStatus.active ||
      sessionState?.status === SessionStatus.ended,
  );

  // Load questionnaire to show question details
  // Primary: sessionState.questionnaireId (always available from backend for all users)
  // No localStorage fallback needed — questionnaireId is always in sessionState
  const { data: questionnaire } = useQuery<Questionnaire | null>({
    queryKey: ["questionnaire-for-session", id],
    queryFn: async () => {
      if (!actor || !sessionState) return null;
      const qId = sessionState.questionnaireId;
      if (!qId) return null;
      const result = await actor.getQuestionnaire(qId);
      if (result.__kind__ === "err") throw new Error(result.err);
      return result.ok;
    },
    enabled: !!actor && !!sessionState,
  });

  const advanceMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.advanceQuestion(sessionId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessionState", id] });
    },
    onError: () => toast.error("Failed to advance question"),
  });

  const endMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.endSession(sessionId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessionState", id] });
      // Update localStorage record
      try {
        const raw = localStorage.getItem("quizbolt_sessions");
        if (raw) {
          const sessions = JSON.parse(raw) as Array<{
            sessionId: bigint;
            status: SessionStatus;
          }>;
          const updated = sessions.map((s) =>
            s.sessionId.toString() === id
              ? { ...s, status: SessionStatus.ended }
              : s,
          );
          localStorage.setItem("quizbolt_sessions", JSON.stringify(updated));
        }
      } catch {
        // ignore
      }
      toast.success("Session ended");
    },
    onError: () => toast.error("Failed to end session"),
  });

  const copyLink = () => {
    navigator.clipboard.writeText(
      `${window.location.origin}/play/session/${id}`,
    );
    toast.success("Link copied!");
  };

  const isActive = sessionState?.status === SessionStatus.active;
  const isEnded = sessionState?.status === SessionStatus.ended;
  const isWaiting =
    !sessionState || sessionState.status === SessionStatus.waiting;
  const currentQIdx = Number(sessionState?.currentQuestionIndex ?? 0);
  const totalQ = Number(sessionState?.totalQuestions ?? 0);
  const playerCount = Number(sessionState?.playerCount ?? 0);
  const currentQuestion = questionnaire?.questions[currentQIdx];
  const status = sessionState
    ? statusLabel(sessionState.status)
    : { label: "Unknown", className: "bg-muted text-muted-foreground" };

  // The backend stores currentQuestionStartedAtMs already in milliseconds (epoch ms).
  // Just convert the bigint to Number directly — no further division needed.
  const startedAtMs = sessionState?.currentQuestionStartedAtMs
    ? Number(sessionState.currentQuestionStartedAtMs)
    : null;

  const questionTimeSecs = currentQuestion
    ? Math.max(1, Number(currentQuestion.timeLimitSeconds))
    : 30;

  const secsLeft = useQuestionCountdown(
    isActive ? startedAtMs : null,
    questionTimeSecs,
  );

  // Auto-release: when countdown hits 0 and auto-release is ON, trigger advance
  const handleAutoRelease = useCallback(() => {
    if (!autoRelease) return;
    if (advanceMutation.isPending) return;
    if (autoReleasedRef.current === currentQIdx) return; // already fired for this question
    autoReleasedRef.current = currentQIdx;
    advanceMutation.mutate();
  }, [autoRelease, advanceMutation, currentQIdx]);

  useEffect(() => {
    if (secsLeft === 0 && isActive) {
      handleAutoRelease();
    }
  }, [secsLeft, isActive, handleAutoRelease]);

  if (stateLoading) {
    return (
      <div
        className="p-6 flex items-center justify-center min-h-[60vh]"
        data-ocid="session_detail.loading_state"
      >
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto pb-24 md:pb-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          type="button"
          onClick={() => navigate({ to: "/admin/sessions" })}
          className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-smooth"
          data-ocid="session_detail.back_button"
          aria-label="Go back"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-display font-bold text-foreground truncate">
            Session #{id}
          </h1>
          <div className="flex items-center gap-3 mt-0.5">
            <span
              className={cn(
                "text-xs px-2 py-0.5 rounded-full font-bold",
                status.className,
              )}
              data-ocid="session_detail.status_badge"
            >
              {status.label}
            </span>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Users size={11} />
              {playerCount} player{playerCount !== 1 ? "s" : ""}
            </span>
            {isActive && totalQ > 0 && (
              <span className="text-xs text-muted-foreground">
                Q {currentQIdx + 1} / {totalQ}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-5 gap-5">
        {/* Left: controls + question preview */}
        <div className="md:col-span-3 space-y-4">
          {/* Current question card */}
          {(isActive || isEnded) && currentQuestion && (
            <div
              className="bg-card border border-border rounded-2xl overflow-hidden"
              data-ocid="session_detail.question_card"
            >
              {currentQuestion.imageUrl && (
                <div className="w-full max-h-40 bg-muted/40 flex items-center justify-center overflow-hidden">
                  <img
                    src={currentQuestion.imageUrl}
                    alt="Question"
                    className="max-w-full object-contain max-h-40"
                  />
                </div>
              )}
              <div className="p-5">
                <p className="text-xs text-muted-foreground font-bold mb-2 flex items-center gap-1.5">
                  <Radio size={11} className="text-primary" />
                  Question {currentQIdx + 1} of {totalQ}
                </p>
                <h2 className="font-display font-bold text-xl text-foreground leading-snug mb-4">
                  {currentQuestion.text}
                </h2>
                {/* Timer */}
                {isActive && sessionState?.currentQuestionStartedAtMs && (
                  <TimerBar
                    totalSeconds={Math.max(
                      1,
                      Number(currentQuestion.timeLimitSeconds),
                    )}
                    startedAtMs={Number(
                      sessionState.currentQuestionStartedAtMs,
                    )}
                    className="mb-4"
                  />
                )}
                {/* Answer choices */}
                <div className="grid grid-cols-2 gap-2">
                  {currentQuestion.choices.map((choice, ci) => {
                    const colors = [
                      "bg-[oklch(0.55_0.22_305)]/70",
                      "bg-[oklch(0.55_0.22_230)]/70",
                      "bg-[oklch(0.65_0.20_60)]/70",
                      "bg-[oklch(0.55_0.22_15)]/70",
                    ];
                    const isCorrect = currentQuestion.correctChoiceIds.includes(
                      choice.id,
                    );
                    return (
                      <div
                        key={choice.id.toString()}
                        className={cn(
                          "px-3 py-2.5 rounded-xl text-sm font-bold text-foreground/90 relative",
                          colors[ci % colors.length],
                          isCorrect &&
                            "ring-2 ring-[oklch(0.55_0.22_145)] ring-offset-1 ring-offset-card",
                        )}
                        data-ocid={`session_detail.choice.${ci + 1}`}
                      >
                        {choice.text}
                        {isCorrect && (
                          <span className="absolute top-1 right-1.5 text-[oklch(0.7_0.22_145)] text-xs">
                            ✓
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <h2 className="font-display font-bold text-foreground mb-4">
              Controls
            </h2>

            {isWaiting && (
              <div
                className="text-center py-6"
                data-ocid="session_detail.waiting_state"
              >
                <p className="text-muted-foreground text-sm mb-4">
                  Waiting for the session to start. Share the link with players.
                </p>
                <button
                  type="button"
                  onClick={() => advanceMutation.mutate()}
                  disabled={advanceMutation.isPending}
                  className="w-full min-h-14 flex items-center justify-center gap-3 bg-[oklch(0.55_0.22_145)] text-white rounded-xl font-display font-bold text-lg hover:opacity-90 disabled:opacity-50 transition-smooth"
                  data-ocid="session_detail.start_button"
                >
                  {advanceMutation.isPending ? (
                    <Loader2 size={20} className="animate-spin" />
                  ) : (
                    <ChevronRight size={20} />
                  )}
                  {advanceMutation.isPending ? "Starting…" : "Start Session"}
                </button>
              </div>
            )}

            {isActive && (
              <div className="space-y-3">
                {/* Countdown indicator */}
                {startedAtMs !== null && (
                  <div
                    className={cn(
                      "flex items-center justify-between px-4 py-3 rounded-xl border",
                      secsLeft <= 3
                        ? "bg-destructive/10 border-destructive/40 text-destructive"
                        : secsLeft <= 8
                          ? "bg-accent/10 border-accent/40 text-accent"
                          : "bg-muted/60 border-border text-muted-foreground",
                    )}
                    data-ocid="session_detail.countdown_display"
                  >
                    <span className="text-sm font-medium flex items-center gap-1.5">
                      ⏱ Time remaining for current question
                    </span>
                    <span
                      className={cn(
                        "font-display font-black text-2xl tabular-nums",
                        secsLeft <= 3
                          ? "text-destructive animate-pulse"
                          : secsLeft <= 8
                            ? "text-accent"
                            : "text-foreground",
                      )}
                    >
                      {secsLeft}s
                    </span>
                  </div>
                )}

                {/* Auto-release checkbox */}
                <label
                  className="flex items-center gap-3 px-4 py-3 bg-muted/40 border border-border rounded-xl cursor-pointer hover:bg-muted/70 transition-smooth select-none"
                  data-ocid="session_detail.auto_release_toggle"
                >
                  <input
                    type="checkbox"
                    checked={autoRelease}
                    onChange={(e) => setAutoRelease(e.target.checked)}
                    className="w-4 h-4 accent-primary rounded"
                    data-ocid="session_detail.auto_release_checkbox"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      Auto-release next question
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Automatically advance when the timer runs out
                    </p>
                  </div>
                </label>

                {currentQIdx + 1 < totalQ && (
                  <button
                    type="button"
                    onClick={() => advanceMutation.mutate()}
                    disabled={advanceMutation.isPending}
                    className="w-full min-h-12 flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-xl font-display font-bold hover:opacity-90 disabled:opacity-50 transition-smooth"
                    data-ocid="session_detail.advance_button"
                  >
                    {advanceMutation.isPending ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <ChevronRight size={18} />
                    )}
                    Release Next Question
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (confirm("Are you sure you want to end this session?"))
                      endMutation.mutate();
                  }}
                  disabled={endMutation.isPending}
                  className="w-full min-h-10 flex items-center justify-center gap-2 border border-destructive/50 text-destructive rounded-xl text-sm font-medium hover:bg-destructive/10 disabled:opacity-50 transition-smooth"
                  data-ocid="session_detail.end_button"
                >
                  {endMutation.isPending ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Square size={14} />
                  )}
                  End Session
                </button>
              </div>
            )}

            {isEnded && (
              <div
                className="text-center py-4"
                data-ocid="session_detail.ended_state"
              >
                <p className="text-muted-foreground text-sm">
                  Session has ended. Final results below.
                </p>
              </div>
            )}
          </div>

          {/* Share link */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <h2 className="font-display font-bold text-foreground mb-3">
              Player Link
            </h2>
            <div className="flex gap-2">
              <input
                readOnly
                value={`${window.location.origin}/play/session/${id}`}
                className="flex-1 px-3 py-2 rounded-lg bg-background border border-border text-sm text-muted-foreground focus:outline-none"
                data-ocid="session_detail.share_link_input"
              />
              <button
                type="button"
                onClick={copyLink}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-muted text-sm font-medium hover:bg-muted/80 transition-smooth"
                data-ocid="session_detail.copy_link_button"
              >
                <ClipboardCopy size={14} />
                Copy
              </button>
            </div>
          </div>
        </div>

        {/* Right: leaderboard */}
        <div className="md:col-span-2">
          <div className="bg-card border border-border rounded-2xl overflow-hidden sticky top-20">
            <div className="bg-primary/10 border-b border-primary/20 px-5 py-4">
              <h2 className="font-display font-bold text-foreground flex items-center gap-2">
                <Trophy size={16} className="text-accent" />
                {isEnded ? "Final Results" : "Live Leaderboard"}
              </h2>
            </div>
            <div className="p-4">
              <Leaderboard
                entries={leaderboard}
                compact
                data-ocid="session_detail.leaderboard"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
