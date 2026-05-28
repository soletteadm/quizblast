import { c as createLucideIcon, r as reactExports, e as useAuth, j as jsxRuntimeExports, g as cn, s as LogIn, b as useNavigate, f as useRoleContext, k as useSearch, Z as Zap, l as SessionStatus, u as ue, a as createActor } from "./index-DLYx28nW.js";
import { u as useSessionStore } from "./sessionStore-B4Netxr4.js";
import { u as useActor } from "./useActor-3gIAwgxe.js";
import { u as useMutation } from "./useMutation-CGjQkAww.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2", key: "975kel" }],
  ["circle", { cx: "12", cy: "7", r: "4", key: "17ys0d" }]
];
const User = createLucideIcon("user", __iconNode);
function NicknameInput({
  onJoin,
  loading = false,
  className
}) {
  const [nickname, setNickname] = reactExports.useState("");
  const [error, setError] = reactExports.useState("");
  const { isAuthenticated, login, isLoggingIn } = useAuth();
  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = nickname.trim();
    if (!trimmed) {
      setError("Please enter a nickname");
      return;
    }
    if (trimmed.length < 2) {
      setError("Nickname must be at least 2 characters");
      return;
    }
    if (trimmed.length > 20) {
      setError("Nickname must be 20 characters or less");
      return;
    }
    setError("");
    onJoin(trimmed);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: cn(
        "flex flex-col gap-6 w-full max-w-sm md:max-w-md mx-auto",
        className
      ),
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "form",
          {
            onSubmit: handleSubmit,
            className: "flex flex-col gap-4",
            "data-ocid": "nickname.form",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "label",
                  {
                    htmlFor: "nickname-input",
                    className: "text-sm font-medium text-muted-foreground",
                    children: "Your nickname"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    User,
                    {
                      size: 18,
                      className: "absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      id: "nickname-input",
                      type: "text",
                      value: nickname,
                      onChange: (e) => {
                        setNickname(e.target.value);
                        setError("");
                      },
                      placeholder: "Enter your nickname...",
                      maxLength: 20,
                      autoComplete: "off",
                      className: cn(
                        "w-full pl-10 pr-4 py-3.5 rounded-xl bg-card border text-foreground",
                        "placeholder:text-muted-foreground font-medium text-lg",
                        "focus:outline-none focus:ring-2 focus:ring-primary transition-smooth",
                        error ? "border-destructive" : "border-border focus:border-primary"
                      ),
                      "data-ocid": "nickname.input"
                    }
                  )
                ] }),
                error && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "p",
                  {
                    className: "text-sm text-destructive",
                    "data-ocid": "nickname.field_error",
                    children: error
                  }
                )
              ] }),
              isAuthenticated ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "submit",
                  disabled: loading || !nickname.trim(),
                  className: cn(
                    "w-full min-h-14 rounded-xl font-display font-bold text-lg",
                    "bg-accent text-accent-foreground hover:opacity-90 transition-smooth",
                    "disabled:opacity-50 disabled:cursor-not-allowed"
                  ),
                  "data-ocid": "nickname.ii_submit_button",
                  children: loading ? "Joining..." : "Play & Save Score"
                }
              ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "submit",
                  disabled: loading || !nickname.trim(),
                  className: cn(
                    "w-full min-h-14 rounded-xl font-display font-bold text-lg",
                    "bg-primary text-primary-foreground hover:opacity-90 transition-smooth",
                    "disabled:opacity-50 disabled:cursor-not-allowed"
                  ),
                  "data-ocid": "nickname.submit_button",
                  children: loading ? "Joining..." : "Play as Guest"
                }
              )
            ]
          }
        ),
        !isAuthenticated && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 h-px bg-border" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground uppercase tracking-wider", children: "or" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 h-px bg-border" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => login(),
              disabled: isLoggingIn,
              className: cn(
                "w-full min-h-14 rounded-xl font-display font-bold text-lg",
                "border-2 border-primary/40 text-foreground hover:border-primary hover:bg-primary/10 transition-smooth",
                "flex items-center justify-center gap-3",
                "disabled:opacity-50 disabled:cursor-not-allowed"
              ),
              "data-ocid": "nickname.login_button",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(LogIn, { size: 20 }),
                isLoggingIn ? "Connecting..." : "Sign in to Save Score"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-center text-muted-foreground", children: [
            "Guest scores are visible during session but not saved permanently.",
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
            "Sign in with Internet Identity to save your results."
          ] })
        ] })
      ]
    }
  );
}
function resolveQuestionnaireId(sessionId) {
  try {
    const raw = localStorage.getItem("quizbolt_sessions");
    if (!raw) return null;
    const sessions = JSON.parse(raw);
    const match = sessions.find((s) => s.sessionId === sessionId);
    return match ? BigInt(match.questionnaireId) : null;
  } catch {
    return null;
  }
}
function ResolvingScreen() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-background flex flex-col items-center justify-center gap-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { size: 32, className: "text-primary fill-primary animate-pulse" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Loading…" })
  ] });
}
function PlayerJoinPage() {
  const navigate = useNavigate();
  const { actor } = useActor(createActor);
  const { isAuthenticated, principal } = useAuth();
  const { role, isLoading } = useRoleContext();
  const search = useSearch({ strict: false });
  const prefilledSessionId = (search == null ? void 0 : search.sessionId) ?? "";
  const {
    setSessionId,
    setQuestionnaireId,
    setPlayerIdentity,
    generateGuestId
  } = useSessionStore();
  const [sessionCode, setSessionCode] = reactExports.useState(prefilledSessionId);
  const [codeError, setCodeError] = reactExports.useState("");
  const [codeChecking, setCodeChecking] = reactExports.useState(false);
  const [showNicknameStep, setShowNicknameStep] = reactExports.useState(
    prefilledSessionId.trim().length > 0
  );
  reactExports.useEffect(() => {
    if (prefilledSessionId) {
      setSessionCode(prefilledSessionId);
      setShowNicknameStep(true);
    }
  }, [prefilledSessionId]);
  reactExports.useEffect(() => {
    if (!isLoading && role === "admin") {
      navigate({ to: "/admin/questionnaires" });
    }
  }, [isLoading, role, navigate]);
  const joinMutation = useMutation({
    mutationFn: async (nickname) => {
      if (!actor) throw new Error("No actor");
      const sid = BigInt(sessionCode.trim());
      if (isAuthenticated) {
        const success2 = await actor.joinSession(sid, nickname);
        if (!success2) throw new Error("SESSION_NOT_FOUND");
        return {
          sessionId: sid,
          type: "authenticated",
          nickname,
          guestId: void 0
        };
      }
      const guestId = generateGuestId();
      const success = await actor.joinSessionAsGuest(sid, guestId, nickname);
      if (!success) throw new Error("SESSION_NOT_FOUND");
      return { sessionId: sid, type: "guest", nickname, guestId };
    },
    onSuccess: ({ sessionId, type, nickname, guestId }) => {
      setSessionId(sessionId);
      const qId = resolveQuestionnaireId(sessionId.toString());
      if (qId !== null) setQuestionnaireId(qId);
      setPlayerIdentity(type, nickname, principal ?? void 0, guestId);
      navigate({
        to: "/play/session/$id",
        params: { id: sessionId.toString() }
      });
    },
    onError: (err) => {
      if (err.message === "SESSION_NOT_FOUND") {
        ue.error(
          "Session not found or is no longer active. Please check the code and try again."
        );
      } else {
        ue.error(
          "Unable to join session. Please check your connection and try again."
        );
      }
    }
  });
  const handleCodeSubmit = async (e) => {
    e.preventDefault();
    const code = sessionCode.trim();
    if (!code) {
      setCodeError("Please enter a session code");
      return;
    }
    let sessionBigInt;
    try {
      sessionBigInt = BigInt(code);
    } catch {
      setCodeError("Invalid session code");
      return;
    }
    setCodeError("");
    if (!actor) {
      setShowNicknameStep(true);
      return;
    }
    setCodeChecking(true);
    try {
      const state = await actor.getSessionState(sessionBigInt);
      if (state === null || state === void 0 || state.status !== SessionStatus.active && state.status !== SessionStatus.waiting) {
        ue.error(
          "Session not found or is no longer active. Please check the code and try again."
        );
        setCodeChecking(false);
        return;
      }
      setCodeChecking(false);
      setShowNicknameStep(true);
    } catch {
      ue.error(
        "Unable to verify session. Please check your connection and try again."
      );
      setCodeChecking(false);
    }
  };
  if (isLoading || role === "admin") {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(ResolvingScreen, {});
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-background flex flex-col", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-1.5 bg-gradient-to-r from-primary via-accent to-[oklch(0.65_0.22_145)]" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 flex flex-col items-center justify-center p-6 md:p-10 gap-8", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center shadow-lg", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { size: 36, className: "text-primary fill-primary" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display font-black text-3xl md:text-4xl text-foreground tracking-tight", children: "QuizBlast" })
      ] }),
      !showNicknameStep ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full max-w-sm md:max-w-lg flex flex-col gap-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-bold text-xl md:text-2xl text-foreground", children: "Join a Session" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm md:text-base mt-1", children: "Enter your session code to get started" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "form",
          {
            onSubmit: handleCodeSubmit,
            className: "flex flex-col gap-4 md:gap-5",
            "data-ocid": "player_join.session_code_form",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    id: "session-code",
                    type: "text",
                    inputMode: "numeric",
                    value: sessionCode,
                    onChange: (e) => {
                      setSessionCode(e.target.value);
                      setCodeError("");
                    },
                    placeholder: "Session code",
                    className: `w-full px-6 py-5 rounded-2xl bg-card border-2 text-foreground text-3xl md:text-4xl font-display font-black text-center
                    placeholder:text-muted-foreground/40 placeholder:text-lg placeholder:font-normal
                    focus:outline-none focus:ring-0 transition-smooth tracking-widest
                    ${codeError ? "border-destructive" : "border-border focus:border-primary"}`,
                    "data-ocid": "player_join.session_code_input"
                  }
                ),
                codeError && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "p",
                  {
                    className: "text-sm text-destructive text-center",
                    "data-ocid": "player_join.code_field_error",
                    children: codeError
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "submit",
                  disabled: !sessionCode.trim() || codeChecking,
                  className: "w-full min-h-14 md:min-h-16 rounded-2xl bg-primary text-primary-foreground font-display font-bold text-lg md:text-xl\n                  hover:opacity-90 disabled:opacity-40 transition-smooth shadow-lg",
                  "data-ocid": "player_join.enter_session_button",
                  children: codeChecking ? "Checking..." : "Enter Session →"
                }
              )
            ]
          }
        )
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "w-full max-w-sm md:max-w-lg",
          "data-ocid": "player_join.nickname_step",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center mb-6 md:mb-8", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "inline-flex items-center gap-2 bg-primary/15 border border-primary/30 rounded-full px-4 py-1.5 mb-4", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { size: 12, className: "text-primary fill-primary" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-bold text-primary tracking-wide", children: [
                  "Session #",
                  sessionCode
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-bold text-2xl md:text-3xl text-foreground", children: "Choose your nickname" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm md:text-base mt-1", children: "This is how other players will see you" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              NicknameInput,
              {
                onJoin: (nickname) => joinMutation.mutate(nickname),
                loading: joinMutation.isPending
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setShowNicknameStep(false),
                className: "mt-5 w-full text-sm text-muted-foreground hover:text-foreground transition-colors text-center py-2",
                "data-ocid": "player_join.back_to_code_button",
                children: "← Change session code"
              }
            )
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("footer", { className: "py-4 text-center", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground/60", children: [
      "© ",
      (/* @__PURE__ */ new Date()).getFullYear(),
      ". Built with love using",
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "a",
        {
          href: `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`,
          className: "underline underline-offset-2 hover:text-muted-foreground transition-colors",
          target: "_blank",
          rel: "noopener noreferrer",
          children: "caffeine.ai"
        }
      )
    ] }) })
  ] });
}
export {
  PlayerJoinPage
};
