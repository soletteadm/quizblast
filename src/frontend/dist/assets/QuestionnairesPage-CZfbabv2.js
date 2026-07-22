import { c as createLucideIcon, r as reactExports, S as SharePermission, A as AdminShareType, j as jsxRuntimeExports, u as ue, a as createActor, b as useNavigate, d as useQueryClient, e as useAuth, f as useRoleContext, L as Link, B as BookOpen, g as cn, M as MonitorPlay } from "./index-mo7HCV2X.js";
import { Q as QUESTIONNAIRE_SIZE_LABELS } from "./index-Cr6UPtGP.js";
import { u as useActor, a as useQuery } from "./useActor-n1qDWNDe.js";
import { X } from "./x-DguUNA06.js";
import { A as AlertDialog, a as AlertDialogContent, b as AlertDialogHeader, c as AlertDialogTitle, d as AlertDialogDescription, e as AlertDialogFooter, f as AlertDialogAction } from "./alert-dialog-DchnKsBv.js";
import { u as useMutation } from "./useMutation-C3urlTxH.js";
import { P as Plus } from "./plus-DfvWHmgL.js";
import { C as CalendarDays } from "./calendar-days-DfCTGQab.js";
import { E as Eye } from "./eye-AosBasId.js";
import { T as Trash2 } from "./trash-2-BhCQKpnP.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  [
    "path",
    {
      d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
      key: "1a8usu"
    }
  ],
  ["path", { d: "m15 5 4 4", key: "1mk7zo" }]
];
const Pencil = createLucideIcon("pencil", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["circle", { cx: "18", cy: "5", r: "3", key: "gq8acd" }],
  ["circle", { cx: "6", cy: "12", r: "3", key: "w7nqdw" }],
  ["circle", { cx: "18", cy: "19", r: "3", key: "1xt0gg" }],
  ["line", { x1: "8.59", x2: "15.42", y1: "13.51", y2: "17.49", key: "47mynk" }],
  ["line", { x1: "15.41", x2: "8.59", y1: "6.51", y2: "10.49", key: "1n3mei" }]
];
const Share2 = createLucideIcon("share-2", __iconNode);
function shortPrincipal$1(p) {
  return p.length > 16 ? `${p.substring(0, 8)}…${p.substring(p.length - 4)}` : p;
}
function QuestionnaireSharePanel({
  questionnaireId,
  initialShares,
  initialAdminShare,
  onClose,
  onSharesChanged
}) {
  const { actor } = useActor(createActor);
  const [shares, setShares] = reactExports.useState(initialShares);
  const [adminShare, setAdminShare] = reactExports.useState(initialAdminShare);
  const [newPrincipalId, setNewPrincipalId] = reactExports.useState("");
  const [newAccessType, setNewAccessType] = reactExports.useState(
    SharePermission.viewOnly
  );
  const [isLoading, setIsLoading] = reactExports.useState(false);
  const refreshShares = reactExports.useCallback(async () => {
    if (!actor) return;
    try {
      const result = await actor.getQuestionnaireShares(questionnaireId);
      if (result.__kind__ === "ok") {
        setShares(result.ok);
      }
    } catch {
    }
  }, [actor, questionnaireId]);
  reactExports.useEffect(() => {
    void refreshShares();
  }, [refreshShares]);
  const handleAddShare = async () => {
    if (!actor || !newPrincipalId.trim()) return;
    setIsLoading(true);
    try {
      await actor.shareQuestionnaireWithPrincipal(
        questionnaireId,
        newPrincipalId.trim(),
        newAccessType
      );
      const updated = await actor.getQuestionnaireShares(questionnaireId);
      if (updated.__kind__ === "ok") {
        setShares(updated.ok);
      }
      setNewPrincipalId("");
      ue.success("Share added");
      onSharesChanged();
    } catch {
      ue.error("Failed to add share");
    } finally {
      setIsLoading(false);
    }
  };
  const handleRevokePrincipal = async (principalId) => {
    if (!actor) return;
    setIsLoading(true);
    try {
      await actor.revokeQuestionnaireShare(questionnaireId, principalId);
      await refreshShares();
      ue.success("Access revoked");
      onSharesChanged();
    } catch {
      ue.error("Failed to revoke access");
    } finally {
      setIsLoading(false);
    }
  };
  const handleGrantAdmins = async (level) => {
    if (!actor) return;
    setIsLoading(true);
    try {
      await actor.shareQuestionnaireWithAllAdmins(questionnaireId, level);
      setAdminShare(
        level === SharePermission.viewOnly ? AdminShareType.viewOnly : AdminShareType.viewEdit
      );
      await refreshShares();
      ue.success("Admin access updated");
      onSharesChanged();
    } catch {
      ue.error("Failed to update admin access");
    } finally {
      setIsLoading(false);
    }
  };
  const handleRevokeAdmins = async () => {
    if (!actor) return;
    setIsLoading(true);
    try {
      await actor.revokeAdminShare(questionnaireId);
      setAdminShare(AdminShareType.none);
      await refreshShares();
      ue.success("Admin access revoked");
      onSharesChanged();
    } catch {
      ue.error("Failed to revoke admin access");
    } finally {
      setIsLoading(false);
    }
  };
  const adminStatusLabel = adminShare === AdminShareType.none ? "Not shared with admins" : adminShare === AdminShareType.viewOnly ? "Admins can view" : "Admins can view & edit";
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4",
      "data-ocid": "questionnaires.share_panel",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto shadow-xl", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between p-5 border-b border-border", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-foreground text-lg font-display font-bold", children: "Manage Sharing" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onClose,
              className: "text-muted-foreground hover:text-foreground transition-colors p-1 rounded-lg hover:bg-muted",
              "data-ocid": "questionnaires.share_panel.close_button",
              "aria-label": "Close sharing panel",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 18 })
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5 space-y-6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-bold text-foreground mb-3", children: "Share with a specific person" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 mb-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "text",
                  value: newPrincipalId,
                  onChange: (e) => setNewPrincipalId(e.target.value),
                  placeholder: "Principal ID",
                  className: "flex-1 min-w-0 text-sm px-3 py-2 rounded-lg bg-background border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40",
                  "data-ocid": "questionnaires.share_panel.principal_input"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "select",
                {
                  value: newAccessType,
                  onChange: (e) => setNewAccessType(e.target.value),
                  className: "text-sm px-2 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 shrink-0",
                  "data-ocid": "questionnaires.share_panel.access_select",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: SharePermission.viewOnly, children: "View only" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: SharePermission.viewEdit, children: "View & Edit" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: handleAddShare,
                  disabled: isLoading || !newPrincipalId.trim(),
                  className: "text-sm px-3 py-2 rounded-lg bg-primary text-primary-foreground font-bold hover:opacity-90 transition-smooth disabled:opacity-50 shrink-0",
                  "data-ocid": "questionnaires.share_panel.add_button",
                  children: "Add"
                }
              )
            ] }),
            shares.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground italic", children: "No individual shares yet." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-2", children: shares.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "li",
              {
                className: "flex items-center justify-between gap-2 bg-muted/40 rounded-lg px-3 py-2",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-mono text-foreground", children: shortPrincipal$1(s.principalId) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ml-2 text-xs text-muted-foreground", children: s.accessType === SharePermission.viewEdit ? "View & Edit" : "View only" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => handleRevokePrincipal(s.principalId),
                      disabled: isLoading,
                      className: "text-xs text-destructive hover:underline disabled:opacity-50 shrink-0",
                      "data-ocid": "questionnaires.share_panel.revoke_button",
                      children: "Revoke"
                    }
                  )
                ]
              },
              s.principalId
            )) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "border-t border-border" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-bold text-foreground mb-2", children: "Share with all admins" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground mb-3", children: [
              "Status:",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  className: `font-medium ${adminShare === AdminShareType.none ? "text-muted-foreground" : "text-primary"}`,
                  children: adminStatusLabel
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => handleGrantAdmins(SharePermission.viewOnly),
                  disabled: isLoading || adminShare === AdminShareType.viewOnly,
                  className: "text-xs px-3 py-1.5 rounded-lg border border-border font-medium hover:bg-muted transition-smooth disabled:opacity-50",
                  "data-ocid": "questionnaires.share_panel.admin_view_button",
                  children: "Grant View Access"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => handleGrantAdmins(SharePermission.viewEdit),
                  disabled: isLoading || adminShare === AdminShareType.viewEdit,
                  className: "text-xs px-3 py-1.5 rounded-lg border border-border font-medium hover:bg-muted transition-smooth disabled:opacity-50",
                  "data-ocid": "questionnaires.share_panel.admin_edit_button",
                  children: "Grant Edit Access"
                }
              ),
              adminShare !== AdminShareType.none && /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: handleRevokeAdmins,
                  disabled: isLoading,
                  className: "text-xs px-3 py-1.5 rounded-lg border border-destructive/30 text-destructive font-medium hover:bg-destructive/10 transition-smooth disabled:opacity-50",
                  "data-ocid": "questionnaires.share_panel.admin_revoke_button",
                  children: "Revoke Admin Access"
                }
              )
            ] })
          ] })
        ] })
      ] })
    }
  );
}
function formatDate(ns) {
  return new Date(Number(ns / 1000000n)).toLocaleDateString();
}
function formatDateTime(ns) {
  return new Date(Number(ns / 1000000n)).toLocaleString();
}
function shortPrincipal(p) {
  return p.length > 16 ? `${p.substring(0, 6)}…${p.substring(p.length - 4)}` : p;
}
function QuestionnairesPage() {
  const { actor, isFetching } = useActor(createActor);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { principal } = useAuth();
  const { isAdmin } = useRoleContext();
  const [deletingId, setDeletingId] = reactExports.useState(null);
  const [sharePanel, setSharePanel] = reactExports.useState(null);
  const [showPermissionDialog, setShowPermissionDialog] = reactExports.useState(false);
  const defaultFromDate = () => {
    const d = /* @__PURE__ */ new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().slice(0, 10);
  };
  const [fromDate, setFromDate] = reactExports.useState(defaultFromDate);
  const currentPrincipalText = (principal == null ? void 0 : principal.toText()) ?? "";
  const { data: questionnaires = [], isLoading } = useQuery({
    queryKey: ["questionnaires"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listQuestionnairesMetadata();
    },
    enabled: !!actor && !isFetching
  });
  const launchMutation = useMutation({
    mutationFn: async (id) => {
      if (!actor) throw new Error("No actor");
      return actor.launchSession(id);
    },
    onSuccess: (sessionId) => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      ue.success("Session launched!");
      navigate({
        to: "/admin/sessions/$id",
        params: { id: sessionId.toString() }
      });
    },
    onError: () => ue.error("Failed to launch session")
  });
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteQuestionnaire(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["questionnaires"] });
      ue.success("Questionnaire deleted");
      setDeletingId(null);
    },
    onError: () => ue.error("Failed to delete")
  });
  const handleDelete = (q) => {
    if (confirm(`Delete "${q.title}"? This cannot be undone.`)) {
      deleteMutation.mutate(q.id);
    }
  };
  const ROOT_PRINCIPALS = [
    "5f6v7-roe4g-shvuy-q5mgg-3we57-vqwbe-55ie6-7mrpn-2wyqx-ll5tv-5qe",
    "3wcyy-lqkdb-weqsm-uwgph-ldqrw-udiuv-ytql6-2uzib-aqxdk-rgh37-fae",
    "awurj-bnsle-lhdnp-hhnoh-qojhd-yfeiq-usnta-hbixn-knibv-k64qr-eae"
  ];
  function getAccessInfo(q) {
    if (ROOT_PRINCIPALS.includes(currentPrincipalText))
      return { canView: true, canEdit: true };
    if (q.createdBy.toText() === currentPrincipalText)
      return { canView: true, canEdit: true };
    const share = q.shares.find((s) => s.principalId === currentPrincipalText);
    if (share) {
      const canEdit = share.accessType === SharePermission.viewEdit;
      return { canView: true, canEdit };
    }
    if (isAdmin) {
      if (q.adminShare === AdminShareType.viewEdit)
        return { canView: true, canEdit: true };
      if (q.adminShare === AdminShareType.viewOnly)
        return { canView: true, canEdit: false };
    }
    return { canView: false, canEdit: false };
  }
  function isCreator(q) {
    return q.createdBy.toText() === currentPrincipalText;
  }
  function hasShares(q) {
    return q.shares.length > 0 || q.adminShare !== AdminShareType.none;
  }
  function effectiveDate(q) {
    const edited = q.editedAt;
    return edited !== void 0 && edited > q.createdAt ? edited : q.createdAt;
  }
  const sortedQuestionnaires = [...questionnaires].sort(
    (a, b) => Number(effectiveDate(b) - effectiveDate(a))
  );
  const fromDateNs = BigInt(new Date(fromDate).getTime()) * 1000000n;
  const filteredQuestionnaires = sortedQuestionnaires.filter(
    (q) => effectiveDate(q) >= fromDateNs
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 md:p-6 max-w-4xl mx-auto pb-24 md:pb-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-6 gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-display font-bold text-foreground", children: "Questionnaires" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mt-0.5", children: "Create and manage your quiz questionnaires" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Link,
        {
          to: "/admin/questionnaires/new",
          className: "flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-bold hover:opacity-90 transition-smooth shrink-0 text-sm",
          "data-ocid": "questionnaires.create_button",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 16 }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: "New" })
          ]
        }
      )
    ] }),
    isLoading && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", "data-ocid": "questionnaires.loading_state", children: [1, 2, 3].map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-28 rounded-2xl bg-card animate-pulse" }, i)) }),
    !isLoading && questionnaires.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "flex flex-col items-center justify-center py-20 text-center border border-dashed border-border rounded-2xl bg-card/30",
        "data-ocid": "questionnaires.empty_state",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4", children: /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { size: 32, className: "text-primary" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-bold text-lg text-foreground mb-1", children: "No questionnaires yet" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mb-6 max-w-xs", children: "Create your first AI-assisted questionnaire to get started with live quiz sessions." }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Link,
            {
              to: "/admin/questionnaires/new",
              className: "flex items-center gap-2 bg-primary text-primary-foreground px-5 py-3 rounded-xl font-bold hover:opacity-90 transition-smooth",
              "data-ocid": "questionnaires.empty_create_button",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 18 }),
                "Create your first questionnaire"
              ]
            }
          )
        ]
      }
    ),
    !isLoading && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "flex items-center gap-3 mb-5 flex-wrap",
        "data-ocid": "questionnaires.filter_section",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "label",
            {
              htmlFor: "from-date",
              className: "text-sm font-medium text-foreground shrink-0",
              children: "From date"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              id: "from-date",
              type: "date",
              value: fromDate,
              onChange: (e) => setFromDate(e.target.value),
              className: "h-9 px-3 rounded-lg border border-input bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-smooth",
              "data-ocid": "questionnaires.from_date_input"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground", children: [
            filteredQuestionnaires.length,
            " of ",
            questionnaires.length,
            " ",
            "questionnaire",
            questionnaires.length !== 1 ? "s" : ""
          ] })
        ]
      }
    ),
    !isLoading && questionnaires.length > 0 && filteredQuestionnaires.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "flex flex-col items-center justify-center py-16 text-center border border-dashed border-border rounded-2xl bg-card/30",
        "data-ocid": "questionnaires.filtered_empty_state",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarDays, { size: 24, className: "text-muted-foreground" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-bold text-base text-foreground mb-1", children: "No results for this date range" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm", children: "Try moving the from-date earlier to see more questionnaires." })
        ]
      }
    ),
    !isLoading && filteredQuestionnaires.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: filteredQuestionnaires.map((q, idx) => {
      var _a;
      const size = QUESTIONNAIRE_SIZE_LABELS[q.presetSize];
      const isDeleting = deletingId === q.id || deleteMutation.isPending;
      const creatorDisplay = ((_a = q.creatorNickname) == null ? void 0 : _a.trim()) ? q.creatorNickname : shortPrincipal(q.createdBy.toText());
      const { canView: userCanView, canEdit: userCanEdit } = getAccessInfo(q);
      const userIsCreator = isCreator(q);
      const showSharedBadge = hasShares(q);
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "bg-card border border-border rounded-2xl p-5 hover:border-primary/40 transition-smooth",
          "data-ocid": `questionnaires.item.${idx + 1}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3 mb-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-bold text-foreground truncate", children: q.title }),
                q.description && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground mt-0.5 line-clamp-1", children: q.description }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 mt-1.5 flex-wrap", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full font-mono", children: creatorDisplay }),
                  showSharedBadge && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs bg-accent/20 text-accent-foreground px-2 py-0.5 rounded-full font-medium", children: "Shared" })
                ] }),
                (q.editedByNickname || q.editedAt) && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground/70 mt-1", children: [
                  "Edited by",
                  " ",
                  q.editedByNickname ? q.editedByNickname : q.editedBy ? shortPrincipal(
                    q.editedBy.toText()
                  ) : "unknown",
                  q.editedAt ? ` at ${formatDateTime(q.editedAt)}` : ""
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "shrink-0 text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full font-bold", children: [
                Number(q.questionCount),
                "/",
                size,
                "Q"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-xs text-muted-foreground mb-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarDays, { size: 11 }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: formatDate(q.createdAt) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
              userCanView && !userCanEdit && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                Link,
                {
                  to: "/admin/questionnaires/$id/edit",
                  params: { id: q.id.toString() },
                  search: { viewOnly: true },
                  className: cn(
                    "flex items-center gap-1.5 text-xs h-8 px-3 rounded-lg border border-border font-medium hover:bg-muted transition-smooth"
                  ),
                  "data-ocid": `questionnaires.view_button.${idx + 1}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { size: 12 }),
                    "View"
                  ]
                }
              ),
              userCanEdit && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                Link,
                {
                  to: "/admin/questionnaires/$id/edit",
                  params: { id: q.id.toString() },
                  className: cn(
                    "flex items-center gap-1.5 text-xs h-8 px-3 rounded-lg border border-border font-medium hover:bg-muted transition-smooth"
                  ),
                  "data-ocid": `questionnaires.edit_button.${idx + 1}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { size: 12 }),
                    "Edit"
                  ]
                }
              ),
              userIsCreator && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setSharePanel({
                    questionnaireId: q.id,
                    shares: q.shares,
                    adminShare: q.adminShare
                  }),
                  className: "flex items-center gap-1.5 text-xs h-8 px-3 rounded-lg border border-border font-medium hover:bg-muted transition-smooth",
                  "data-ocid": `questionnaires.share_button.${idx + 1}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { size: 12 }),
                    "Share"
                  ]
                }
              ),
              userIsCreator && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setDeletingId(q.id);
                    handleDelete(q);
                  },
                  disabled: isDeleting,
                  className: "flex items-center gap-1.5 text-xs h-8 px-3 rounded-lg border border-destructive/30 text-destructive font-medium hover:bg-destructive/10 transition-smooth disabled:opacity-50",
                  "data-ocid": `questionnaires.delete_button.${idx + 1}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { size: 12 }),
                    "Delete"
                  ]
                }
              ),
              isAdmin && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    const isRoot = ROOT_PRINCIPALS.includes(currentPrincipalText);
                    const isOwner = isCreator(q);
                    const { canView, canEdit } = getAccessInfo(q);
                    if (!isRoot && !isOwner && !canView && !canEdit) {
                      setShowPermissionDialog(true);
                    } else {
                      launchMutation.mutate(q.id);
                    }
                  },
                  disabled: launchMutation.isPending && launchMutation.variables === q.id,
                  className: "flex items-center gap-1.5 text-xs h-8 px-3 rounded-lg bg-accent text-accent-foreground font-bold hover:opacity-90 transition-smooth ml-auto disabled:opacity-50",
                  "data-ocid": `questionnaires.launch_button.${idx + 1}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(MonitorPlay, { size: 12 }),
                    launchMutation.isPending && launchMutation.variables === q.id ? "Launching…" : "Launch Session"
                  ]
                }
              )
            ] })
          ]
        },
        q.id.toString()
      );
    }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AlertDialog,
      {
        open: showPermissionDialog,
        onOpenChange: setShowPermissionDialog,
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogContent, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogHeader, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogTitle, { children: "Permission Required" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogDescription, { children: "You don't have permission to start a session for this questionnaire. Please ask the owner to grant you view or edit access." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogFooter, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            AlertDialogAction,
            {
              onClick: () => setShowPermissionDialog(false),
              "data-ocid": "questionnaires.permission_dialog.close_button",
              children: "OK"
            }
          ) })
        ] })
      }
    ),
    sharePanel && /* @__PURE__ */ jsxRuntimeExports.jsx(
      QuestionnaireSharePanel,
      {
        questionnaireId: sharePanel.questionnaireId,
        initialShares: sharePanel.shares,
        initialAdminShare: sharePanel.adminShare,
        onClose: () => setSharePanel(null),
        onSharesChanged: () => {
          queryClient.invalidateQueries({ queryKey: ["questionnaires"] });
          setSharePanel(null);
        }
      }
    )
  ] });
}
export {
  QuestionnairesPage
};
