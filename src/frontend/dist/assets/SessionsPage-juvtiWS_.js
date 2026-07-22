import { b as useNavigate, d as useQueryClient, f as useRoleContext, r as reactExports, j as jsxRuntimeExports, M as MonitorPlay, L as Link, U as Users, g as cn, l as SessionStatus, u as ue, a as createActor } from "./index-mo7HCV2X.js";
import { u as useActor, a as useQuery } from "./useActor-n1qDWNDe.js";
import { u as useMutation } from "./useMutation-C3urlTxH.js";
import { P as Plus } from "./plus-DfvWHmgL.js";
import { T as Trash2 } from "./trash-2-BhCQKpnP.js";
import { R as Radio } from "./radio-GhW_ELb-.js";
function loadSessions() {
  try {
    const raw = localStorage.getItem("quizbolt_sessions");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
function saveSessions(sessions) {
  localStorage.setItem("quizbolt_sessions", JSON.stringify(sessions));
}
function StatusPill({ status }) {
  if (status === SessionStatus.active) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-bold bg-[oklch(0.55_0.22_145)]/20 text-[oklch(0.65_0.22_145)]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Radio, { size: 9, className: "animate-pulse" }),
      "Live"
    ] });
  }
  if (status === SessionStatus.waiting) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs px-2 py-0.5 rounded-full font-bold bg-accent/20 text-accent", children: "Waiting" });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs px-2 py-0.5 rounded-full font-bold bg-muted text-muted-foreground", children: "Ended" });
}
function SessionsPage() {
  const { actor, isFetching } = useActor(createActor);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAdmin } = useRoleContext();
  const [launchOpen, setLaunchOpen] = reactExports.useState(false);
  const [deleteTarget, setDeleteTarget] = reactExports.useState(null);
  const { data: questionnaires = [] } = useQuery({
    queryKey: ["questionnaires"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listQuestionnaires();
    },
    enabled: !!actor && !isFetching
  });
  const { data: sessions = [] } = useQuery({
    queryKey: ["sessions"],
    queryFn: async () => {
      if (!actor) return [];
      const raw = await actor.getSessions();
      const titleMap = new Map(
        questionnaires.map((q) => [q.id.toString(), q.title])
      );
      const mapped = raw.map((s) => ({
        sessionId: s.sessionId.toString(),
        questionnaireId: s.questionnaireId.toString(),
        questionnaireTitle: titleMap.get(s.questionnaireId.toString()) ?? `Quiz #${s.questionnaireId}`,
        status: s.status,
        playerCount: Number(s.playerCount),
        launchedAt: s.currentQuestionStartedAtMs ? Number(s.currentQuestionStartedAtMs) : Date.now()
      }));
      saveSessions(mapped);
      return mapped;
    },
    enabled: !!actor && !isFetching,
    initialData: loadSessions
  });
  const deleteMutation = useMutation({
    mutationFn: async (sessionId) => {
      if (!actor) throw new Error("No actor");
      const result = await actor.deleteSession(BigInt(sessionId));
      if (result.__kind__ === "err") throw new Error(result.err);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      ue.success("Session deleted");
      setDeleteTarget(null);
    },
    onError: (err) => ue.error(err.message ?? "Failed to delete session")
  });
  const launchMutation = useMutation({
    mutationFn: async (q) => {
      if (!actor) throw new Error("No actor");
      const sessionId = await actor.launchSession(q.id);
      return { sessionId, q };
    },
    onSuccess: ({ sessionId, q }) => {
      const record = {
        sessionId: sessionId.toString(),
        questionnaireId: q.id.toString(),
        questionnaireTitle: q.title,
        status: SessionStatus.waiting,
        playerCount: 0,
        launchedAt: Date.now()
      };
      saveSessions([record, ...sessions]);
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      setLaunchOpen(false);
      ue.success("Session launched!");
      navigate({
        to: "/admin/sessions/$id",
        params: { id: sessionId.toString() }
      });
    },
    onError: () => ue.error("Failed to launch session")
  });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 md:p-6 max-w-4xl mx-auto pb-24 md:pb-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-6 gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-display font-bold text-foreground", children: "Sessions" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mt-0.5", children: "Launch and monitor live quiz sessions" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          className: "flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-bold hover:opacity-90 transition-smooth shrink-0 text-sm",
          onClick: () => setLaunchOpen(true),
          "data-ocid": "sessions.launch_button",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 16 }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: "Launch" })
          ]
        }
      )
    ] }),
    sessions.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "flex flex-col items-center justify-center py-20 text-center border border-dashed border-border rounded-2xl bg-card/30",
        "data-ocid": "sessions.empty_state",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4", children: /* @__PURE__ */ jsxRuntimeExports.jsx(MonitorPlay, { size: 32, className: "text-primary" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-bold text-lg text-foreground mb-1", children: "No sessions yet" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mb-6 max-w-xs", children: "Launch a questionnaire as a live session to start a Kahoot-style quiz game." }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              className: "flex items-center gap-2 bg-primary text-primary-foreground px-5 py-3 rounded-xl font-bold hover:opacity-90 transition-smooth",
              onClick: () => setLaunchOpen(true),
              "data-ocid": "sessions.empty_launch_button",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 18 }),
                "Launch New Session"
              ]
            }
          )
        ]
      }
    ),
    sessions.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", "data-ocid": "sessions.list", children: sessions.map((s, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "relative bg-card border border-border rounded-2xl p-5 hover:border-primary/40 transition-smooth",
        "data-ocid": `sessions.item.${idx + 1}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Link,
            {
              to: "/admin/sessions/$id",
              params: { id: s.sessionId },
              className: "block",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3 mb-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-bold text-foreground truncate", children: s.questionnaireTitle }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-xs mt-0.5", children: new Date(s.launchedAt).toLocaleString() })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(StatusPill, { status: s.status })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 text-xs text-muted-foreground", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Users, { size: 11 }),
                    s.playerCount,
                    " players"
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono", children: [
                    "ID: ",
                    s.sessionId
                  ] })
                ] })
              ]
            }
          ),
          isAdmin && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              className: "absolute top-4 right-4 p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-smooth",
              onClick: (e) => {
                e.preventDefault();
                setDeleteTarget(s);
              },
              "aria-label": "Delete session",
              "data-ocid": `sessions.delete_button.${idx + 1}`,
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { size: 15 })
            }
          )
        ]
      },
      s.sessionId
    )) }),
    deleteTarget && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "fixed inset-0 z-50 flex items-center justify-center",
        "data-ocid": "sessions.delete_dialog",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              role: "button",
              tabIndex: 0,
              className: "absolute inset-0 bg-background/80 backdrop-blur-sm",
              onClick: () => setDeleteTarget(null),
              onKeyDown: (e) => e.key === "Escape" && setDeleteTarget(null),
              "aria-label": "Close dialog"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 w-full max-w-sm bg-card border border-border rounded-2xl p-6 mx-4 shadow-elevated", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-bold text-lg text-foreground mb-2", children: "Delete Session" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mb-6", children: "Are you sure you want to delete this session? This action cannot be undone." }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  className: "flex-1 py-2.5 rounded-xl border border-border text-foreground text-sm font-medium hover:bg-muted transition-smooth",
                  onClick: () => setDeleteTarget(null),
                  disabled: deleteMutation.isPending,
                  "data-ocid": "sessions.delete_cancel_button",
                  children: "Cancel"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  className: "flex-1 py-2.5 rounded-xl bg-destructive text-destructive-foreground text-sm font-bold hover:opacity-90 transition-smooth disabled:opacity-50",
                  onClick: () => deleteMutation.mutate(deleteTarget.sessionId),
                  disabled: deleteMutation.isPending,
                  "data-ocid": "sessions.delete_confirm_button",
                  children: deleteMutation.isPending ? "Deleting…" : "Delete"
                }
              )
            ] })
          ] })
        ]
      }
    ),
    launchOpen && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "fixed inset-0 z-50 flex items-end md:items-center justify-center",
        "data-ocid": "sessions.launch_dialog",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              role: "button",
              tabIndex: 0,
              className: "absolute inset-0 bg-background/80 backdrop-blur-sm",
              onClick: () => setLaunchOpen(false),
              onKeyDown: (e) => e.key === "Escape" && setLaunchOpen(false),
              "aria-label": "Close dialog"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 w-full max-w-md bg-card border border-border rounded-t-3xl md:rounded-2xl p-5 mx-0 md:mx-4 shadow-elevated", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-bold text-lg text-foreground mb-4", children: "Pick a Questionnaire" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: cn("space-y-2 max-h-80 overflow-y-auto"), children: questionnaires.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "text-center py-8",
                "data-ocid": "sessions.launch_no_questionnaires",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mb-4", children: "No questionnaires yet." }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Link,
                    {
                      to: "/admin/questionnaires/new",
                      className: "text-primary text-sm font-medium hover:underline",
                      onClick: () => setLaunchOpen(false),
                      children: "Create one →"
                    }
                  )
                ]
              }
            ) : questionnaires.map((q, idx) => {
              var _a;
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  className: "w-full flex items-center gap-3 p-4 rounded-xl bg-muted hover:bg-primary/10 hover:border-primary/40 border border-transparent transition-smooth text-left disabled:opacity-50",
                  onClick: () => launchMutation.mutate(q),
                  disabled: launchMutation.isPending,
                  "data-ocid": `sessions.questionnaire_option.${idx + 1}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(MonitorPlay, { size: 18, className: "text-primary" }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-bold text-foreground text-sm truncate", children: q.title }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-muted-foreground text-xs", children: [
                        q.questions.length,
                        " questions"
                      ] })
                    ] }),
                    launchMutation.isPending && ((_a = launchMutation.variables) == null ? void 0 : _a.id) === q.id && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin shrink-0" })
                  ]
                },
                q.id.toString()
              );
            }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                className: "mt-4 w-full py-2.5 rounded-xl border border-border text-foreground text-sm font-medium hover:bg-muted transition-smooth",
                onClick: () => setLaunchOpen(false),
                "data-ocid": "sessions.launch_cancel_button",
                children: "Cancel"
              }
            )
          ] })
        ]
      }
    )
  ] });
}
export {
  SessionsPage
};
