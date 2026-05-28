import { createActor } from "@/backend";
import { SessionStatus } from "@/backend";
import { NicknameInput } from "@/components/shared/NicknameInput";
import { useRoleContext } from "@/components/shared/RoleProvider";
import { useAuth } from "@/hooks/useAuth";
import { useSessionStore } from "@/store/sessionStore";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface StoredSession {
  sessionId: string;
  questionnaireId: string;
}

function resolveQuestionnaireId(sessionId: string): bigint | null {
  try {
    const raw = localStorage.getItem("quizbolt_sessions");
    if (!raw) return null;
    const sessions = JSON.parse(raw) as StoredSession[];
    const match = sessions.find((s) => s.sessionId === sessionId);
    return match ? BigInt(match.questionnaireId) : null;
  } catch {
    return null;
  }
}

/** Full-screen spinner shown while role is resolving */
function ResolvingScreen() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
      <Zap size={32} className="text-primary fill-primary animate-pulse" />
      <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      <p className="text-sm text-muted-foreground">Loading…</p>
    </div>
  );
}

export function PlayerJoinPage() {
  const navigate = useNavigate();
  const { actor } = useActor(createActor);
  const { isAuthenticated, principal } = useAuth();
  const { role, isLoading } = useRoleContext();

  // Read optional ?sessionId= search param from deep links like /play?sessionId=12
  const search = useSearch({ strict: false }) as { sessionId?: string };
  const prefilledSessionId = search?.sessionId ?? "";

  const {
    setSessionId,
    setQuestionnaireId,
    setPlayerIdentity,
    generateGuestId,
  } = useSessionStore();

  const [sessionCode, setSessionCode] = useState(prefilledSessionId);
  const [codeError, setCodeError] = useState("");
  const [codeChecking, setCodeChecking] = useState(false);
  // If pre-filled with a session ID, skip directly to the nickname step
  const [showNicknameStep, setShowNicknameStep] = useState(
    prefilledSessionId.trim().length > 0,
  );

  // Sync sessionCode if the search param changes (e.g. browser back/forward)
  useEffect(() => {
    if (prefilledSessionId) {
      setSessionCode(prefilledSessionId);
      setShowNicknameStep(true);
    }
  }, [prefilledSessionId]);

  // Redirect admins to the admin dashboard — only after role is definitively resolved.
  // Never fire while isLoading is true so we don't redirect based on stale data.
  useEffect(() => {
    if (!isLoading && role === "admin") {
      navigate({ to: "/admin/questionnaires" });
    }
  }, [isLoading, role, navigate]);

  // All hooks must be called unconditionally — declare joinMutation before early return.
  const joinMutation = useMutation({
    mutationFn: async (nickname: string) => {
      if (!actor) throw new Error("No actor");
      const sid = BigInt(sessionCode.trim());

      if (isAuthenticated) {
        const success = await actor.joinSession(sid, nickname);
        if (!success) throw new Error("SESSION_NOT_FOUND");
        return {
          sessionId: sid,
          type: "authenticated" as const,
          nickname,
          guestId: undefined,
        };
      }
      const guestId = generateGuestId();
      const success = await actor.joinSessionAsGuest(sid, guestId, nickname);
      if (!success) throw new Error("SESSION_NOT_FOUND");
      return { sessionId: sid, type: "guest" as const, nickname, guestId };
    },
    onSuccess: ({ sessionId, type, nickname, guestId }) => {
      setSessionId(sessionId);
      const qId = resolveQuestionnaireId(sessionId.toString());
      if (qId !== null) setQuestionnaireId(qId);
      setPlayerIdentity(type, nickname, principal ?? undefined, guestId);
      navigate({
        to: "/play/session/$id",
        params: { id: sessionId.toString() },
      });
    },
    onError: (err: Error) => {
      if (err.message === "SESSION_NOT_FOUND") {
        toast.error(
          "Session not found or is no longer active. Please check the code and try again.",
        );
      } else {
        toast.error(
          "Unable to join session. Please check your connection and try again.",
        );
      }
    },
  });

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = sessionCode.trim();
    if (!code) {
      setCodeError("Please enter a session code");
      return;
    }
    let sessionBigInt: bigint;
    try {
      sessionBigInt = BigInt(code);
    } catch {
      setCodeError("Invalid session code");
      return;
    }
    setCodeError("");

    // Validate that the session exists and is active/waiting before proceeding
    if (!actor) {
      setShowNicknameStep(true);
      return;
    }
    setCodeChecking(true);
    try {
      const state = await actor.getSessionState(sessionBigInt);
      if (
        state === null ||
        state === undefined ||
        (state.status !== SessionStatus.active &&
          state.status !== SessionStatus.waiting)
      ) {
        toast.error(
          "Session not found or is no longer active. Please check the code and try again.",
        );
        setCodeChecking(false);
        return; // Stay on the code entry step
      }
      setCodeChecking(false);
      setShowNicknameStep(true);
    } catch {
      toast.error(
        "Unable to verify session. Please check your connection and try again.",
      );
      setCodeChecking(false);
      // Stay on the code entry step
    }
  };

  // While role is still resolving, show a neutral loading screen.
  // This prevents the Join Session UI from ever flashing to an admin.
  if (isLoading || role === "admin") {
    return <ResolvingScreen />;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Decorative top accent bar */}
      <div className="h-1.5 bg-gradient-to-r from-primary via-accent to-[oklch(0.65_0.22_145)]" />

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-10 gap-8">
        {/* Logo mark */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center shadow-lg">
            <Zap size={36} className="text-primary fill-primary" />
          </div>
          <h1 className="font-display font-black text-3xl md:text-4xl text-foreground tracking-tight">
            QuizBlast
          </h1>
        </div>

        {!showNicknameStep ? (
          <div className="w-full max-w-sm md:max-w-lg flex flex-col gap-6">
            <div className="text-center">
              <h2 className="font-display font-bold text-xl md:text-2xl text-foreground">
                Join a Session
              </h2>
              <p className="text-muted-foreground text-sm md:text-base mt-1">
                Enter your session code to get started
              </p>
            </div>

            <form
              onSubmit={handleCodeSubmit}
              className="flex flex-col gap-4 md:gap-5"
              data-ocid="player_join.session_code_form"
            >
              <div className="flex flex-col gap-1.5">
                <input
                  id="session-code"
                  type="text"
                  inputMode="numeric"
                  value={sessionCode}
                  onChange={(e) => {
                    setSessionCode(e.target.value);
                    setCodeError("");
                  }}
                  placeholder="Session code"
                  className={`w-full px-6 py-5 rounded-2xl bg-card border-2 text-foreground text-3xl md:text-4xl font-display font-black text-center
                    placeholder:text-muted-foreground/40 placeholder:text-lg placeholder:font-normal
                    focus:outline-none focus:ring-0 transition-smooth tracking-widest
                    ${codeError ? "border-destructive" : "border-border focus:border-primary"}`}
                  data-ocid="player_join.session_code_input"
                />
                {codeError && (
                  <p
                    className="text-sm text-destructive text-center"
                    data-ocid="player_join.code_field_error"
                  >
                    {codeError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={!sessionCode.trim() || codeChecking}
                className="w-full min-h-14 md:min-h-16 rounded-2xl bg-primary text-primary-foreground font-display font-bold text-lg md:text-xl
                  hover:opacity-90 disabled:opacity-40 transition-smooth shadow-lg"
                data-ocid="player_join.enter_session_button"
              >
                {codeChecking ? "Checking..." : "Enter Session →"}
              </button>
            </form>
          </div>
        ) : (
          <div
            className="w-full max-w-sm md:max-w-lg"
            data-ocid="player_join.nickname_step"
          >
            <div className="text-center mb-6 md:mb-8">
              <div className="inline-flex items-center gap-2 bg-primary/15 border border-primary/30 rounded-full px-4 py-1.5 mb-4">
                <Zap size={12} className="text-primary fill-primary" />
                <span className="text-xs font-bold text-primary tracking-wide">
                  Session #{sessionCode}
                </span>
              </div>
              <h2 className="font-display font-bold text-2xl md:text-3xl text-foreground">
                Choose your nickname
              </h2>
              <p className="text-muted-foreground text-sm md:text-base mt-1">
                This is how other players will see you
              </p>
            </div>

            <NicknameInput
              onJoin={(nickname) => joinMutation.mutate(nickname)}
              loading={joinMutation.isPending}
            />

            <button
              type="button"
              onClick={() => setShowNicknameStep(false)}
              className="mt-5 w-full text-sm text-muted-foreground hover:text-foreground transition-colors text-center py-2"
              data-ocid="player_join.back_to_code_button"
            >
              ← Change session code
            </button>
          </div>
        )}
      </div>

      <footer className="py-4 text-center">
        <p className="text-xs text-muted-foreground/60">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            className="underline underline-offset-2 hover:text-muted-foreground transition-colors"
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
