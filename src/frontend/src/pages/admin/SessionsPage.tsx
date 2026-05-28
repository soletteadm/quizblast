import { createActor } from "@/backend";
import { SessionStatus } from "@/backend";
import type { SessionStateView } from "@/backend";
import { useRoleContext } from "@/components/shared/RoleProvider";
import { cn } from "@/lib/utils";
import type { Questionnaire } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { MonitorPlay, Plus, Radio, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface SessionRecord {
  sessionId: string;
  questionnaireId: string;
  questionnaireTitle: string;
  status: SessionStatus;
  playerCount: number;
  launchedAt: number;
}

function loadSessions(): SessionRecord[] {
  try {
    const raw = localStorage.getItem("quizbolt_sessions");
    return raw ? (JSON.parse(raw) as SessionRecord[]) : [];
  } catch {
    return [];
  }
}

function saveSessions(sessions: SessionRecord[]) {
  localStorage.setItem("quizbolt_sessions", JSON.stringify(sessions));
}

function StatusPill({ status }: { status: SessionStatus }) {
  if (status === SessionStatus.active) {
    return (
      <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-bold bg-[oklch(0.55_0.22_145)]/20 text-[oklch(0.65_0.22_145)]">
        <Radio size={9} className="animate-pulse" />
        Live
      </span>
    );
  }
  if (status === SessionStatus.waiting) {
    return (
      <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-accent/20 text-accent">
        Waiting
      </span>
    );
  }
  return (
    <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-muted text-muted-foreground">
      Ended
    </span>
  );
}

export function SessionsPage() {
  const { actor, isFetching } = useActor(createActor);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAdmin } = useRoleContext();
  const [launchOpen, setLaunchOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SessionRecord | null>(null);

  const { data: questionnaires = [] } = useQuery<Questionnaire[]>({
    queryKey: ["questionnaires"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listQuestionnaires();
    },
    enabled: !!actor && !isFetching,
  });

  // Primary data source: backend getSessions()
  const { data: sessions = [] } = useQuery<SessionRecord[]>({
    queryKey: ["sessions"],
    queryFn: async () => {
      if (!actor) return [];
      const raw: SessionStateView[] = await actor.getSessions();
      const titleMap = new Map(
        questionnaires.map((q) => [q.id.toString(), q.title]),
      );
      const mapped = raw.map((s) => ({
        sessionId: s.sessionId.toString(),
        questionnaireId: s.questionnaireId.toString(),
        questionnaireTitle:
          titleMap.get(s.questionnaireId.toString()) ??
          `Quiz #${s.questionnaireId}`,
        status: s.status,
        playerCount: Number(s.playerCount),
        launchedAt: s.currentQuestionStartedAtMs
          ? Number(s.currentQuestionStartedAtMs)
          : Date.now(),
      }));
      // Keep localStorage as secondary cache
      saveSessions(mapped);
      return mapped;
    },
    enabled: !!actor && !isFetching,
    initialData: loadSessions,
  });

  const deleteMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      if (!actor) throw new Error("No actor");
      const result = await actor.deleteSession(BigInt(sessionId));
      if (result.__kind__ === "err") throw new Error(result.err);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      toast.success("Session deleted");
      setDeleteTarget(null);
    },
    onError: (err: Error) =>
      toast.error(err.message ?? "Failed to delete session"),
  });

  const launchMutation = useMutation({
    mutationFn: async (q: Questionnaire) => {
      if (!actor) throw new Error("No actor");
      const sessionId = await actor.launchSession(q.id);
      return { sessionId, q };
    },
    onSuccess: ({ sessionId, q }) => {
      const record: SessionRecord = {
        sessionId: sessionId.toString(),
        questionnaireId: q.id.toString(),
        questionnaireTitle: q.title,
        status: SessionStatus.waiting,
        playerCount: 0,
        launchedAt: Date.now(),
      };
      saveSessions([record, ...sessions]);
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      setLaunchOpen(false);
      toast.success("Session launched!");
      navigate({
        to: "/admin/sessions/$id",
        params: { id: sessionId.toString() },
      });
    },
    onError: () => toast.error("Failed to launch session"),
  });

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto pb-24 md:pb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Sessions
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Launch and monitor live quiz sessions
          </p>
        </div>
        <button
          type="button"
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-bold hover:opacity-90 transition-smooth shrink-0 text-sm"
          onClick={() => setLaunchOpen(true)}
          data-ocid="sessions.launch_button"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Launch</span>
        </button>
      </div>

      {/* Empty state */}
      {sessions.length === 0 && (
        <div
          className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-border rounded-2xl bg-card/30"
          data-ocid="sessions.empty_state"
        >
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <MonitorPlay size={32} className="text-primary" />
          </div>
          <h3 className="font-display font-bold text-lg text-foreground mb-1">
            No sessions yet
          </h3>
          <p className="text-muted-foreground text-sm mb-6 max-w-xs">
            Launch a questionnaire as a live session to start a Kahoot-style
            quiz game.
          </p>
          <button
            type="button"
            className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-3 rounded-xl font-bold hover:opacity-90 transition-smooth"
            onClick={() => setLaunchOpen(true)}
            data-ocid="sessions.empty_launch_button"
          >
            <Plus size={18} />
            Launch New Session
          </button>
        </div>
      )}

      {/* Session list */}
      {sessions.length > 0 && (
        <div className="space-y-3" data-ocid="sessions.list">
          {sessions.map((s, idx) => (
            <div
              key={s.sessionId}
              className="relative bg-card border border-border rounded-2xl p-5 hover:border-primary/40 transition-smooth"
              data-ocid={`sessions.item.${idx + 1}`}
            >
              <Link
                to="/admin/sessions/$id"
                params={{ id: s.sessionId }}
                className="block"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display font-bold text-foreground truncate">
                      {s.questionnaireTitle}
                    </h3>
                    <p className="text-muted-foreground text-xs mt-0.5">
                      {new Date(s.launchedAt).toLocaleString()}
                    </p>
                  </div>
                  <StatusPill status={s.status} />
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Users size={11} />
                    {s.playerCount} players
                  </span>
                  <span className="font-mono">ID: {s.sessionId}</span>
                </div>
              </Link>
              {isAdmin && (
                <button
                  type="button"
                  className="absolute top-4 right-4 p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-smooth"
                  onClick={(e) => {
                    e.preventDefault();
                    setDeleteTarget(s);
                  }}
                  aria-label="Delete session"
                  data-ocid={`sessions.delete_button.${idx + 1}`}
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Delete confirmation dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          data-ocid="sessions.delete_dialog"
        >
          <div
            role="button"
            tabIndex={0}
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setDeleteTarget(null)}
            onKeyDown={(e) => e.key === "Escape" && setDeleteTarget(null)}
            aria-label="Close dialog"
          />
          <div className="relative z-10 w-full max-w-sm bg-card border border-border rounded-2xl p-6 mx-4 shadow-elevated">
            <h2 className="font-display font-bold text-lg text-foreground mb-2">
              Delete Session
            </h2>
            <p className="text-muted-foreground text-sm mb-6">
              Are you sure you want to delete this session? This action cannot
              be undone.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                className="flex-1 py-2.5 rounded-xl border border-border text-foreground text-sm font-medium hover:bg-muted transition-smooth"
                onClick={() => setDeleteTarget(null)}
                disabled={deleteMutation.isPending}
                data-ocid="sessions.delete_cancel_button"
              >
                Cancel
              </button>
              <button
                type="button"
                className="flex-1 py-2.5 rounded-xl bg-destructive text-destructive-foreground text-sm font-bold hover:opacity-90 transition-smooth disabled:opacity-50"
                onClick={() => deleteMutation.mutate(deleteTarget.sessionId)}
                disabled={deleteMutation.isPending}
                data-ocid="sessions.delete_confirm_button"
              >
                {deleteMutation.isPending ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Launch questionnaire picker modal */}
      {launchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
          data-ocid="sessions.launch_dialog"
        >
          <div
            role="button"
            tabIndex={0}
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setLaunchOpen(false)}
            onKeyDown={(e) => e.key === "Escape" && setLaunchOpen(false)}
            aria-label="Close dialog"
          />
          <div className="relative z-10 w-full max-w-md bg-card border border-border rounded-t-3xl md:rounded-2xl p-5 mx-0 md:mx-4 shadow-elevated">
            <h2 className="font-display font-bold text-lg text-foreground mb-4">
              Pick a Questionnaire
            </h2>
            <div className={cn("space-y-2 max-h-80 overflow-y-auto")}>
              {questionnaires.length === 0 ? (
                <div
                  className="text-center py-8"
                  data-ocid="sessions.launch_no_questionnaires"
                >
                  <p className="text-muted-foreground text-sm mb-4">
                    No questionnaires yet.
                  </p>
                  <Link
                    to="/admin/questionnaires/new"
                    className="text-primary text-sm font-medium hover:underline"
                    onClick={() => setLaunchOpen(false)}
                  >
                    Create one →
                  </Link>
                </div>
              ) : (
                questionnaires.map((q, idx) => (
                  <button
                    key={q.id.toString()}
                    type="button"
                    className="w-full flex items-center gap-3 p-4 rounded-xl bg-muted hover:bg-primary/10 hover:border-primary/40 border border-transparent transition-smooth text-left disabled:opacity-50"
                    onClick={() => launchMutation.mutate(q)}
                    disabled={launchMutation.isPending}
                    data-ocid={`sessions.questionnaire_option.${idx + 1}`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
                      <MonitorPlay size={18} className="text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-foreground text-sm truncate">
                        {q.title}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {q.questions.length} questions
                      </p>
                    </div>
                    {launchMutation.isPending &&
                      launchMutation.variables?.id === q.id && (
                        <div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin shrink-0" />
                      )}
                  </button>
                ))
              )}
            </div>
            <button
              type="button"
              className="mt-4 w-full py-2.5 rounded-xl border border-border text-foreground text-sm font-medium hover:bg-muted transition-smooth"
              onClick={() => setLaunchOpen(false)}
              data-ocid="sessions.launch_cancel_button"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
