import { type QuestionnaireMetadata, createActor } from "@/backend";
import { QuestionnaireSharePanel } from "@/components/QuestionnaireSharePanel";
import { useRoleContext } from "@/components/shared/RoleProvider";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import {
  AdminShareType,
  QUESTIONNAIRE_SIZE_LABELS,
  SharePermission,
} from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  BookOpen,
  CalendarDays,
  Eye,
  MonitorPlay,
  Pencil,
  Plus,
  Share2,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

function formatDate(ns: bigint): string {
  return new Date(Number(ns / 1_000_000n)).toLocaleDateString();
}

function formatDateTime(ns: bigint): string {
  return new Date(Number(ns / 1_000_000n)).toLocaleString();
}

function shortPrincipal(p: string): string {
  return p.length > 16
    ? `${p.substring(0, 6)}…${p.substring(p.length - 4)}`
    : p;
}

type QuestionnaireListItem = QuestionnaireMetadata;

interface SharePanelState {
  questionnaireId: bigint;
  shares: QuestionnaireMetadata["shares"];
  adminShare: AdminShareType;
}

export function QuestionnairesPage() {
  const { actor, isFetching } = useActor(createActor);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { principal } = useAuth();
  const { isAdmin } = useRoleContext();
  const [deletingId, setDeletingId] = useState<bigint | null>(null);
  const [sharePanel, setSharePanel] = useState<SharePanelState | null>(null);
  const [showPermissionDialog, setShowPermissionDialog] = useState(false);

  // Date filter: default to 7 days ago
  const defaultFromDate = () => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().slice(0, 10);
  };
  const [fromDate, setFromDate] = useState<string>(defaultFromDate);

  const currentPrincipalText = principal?.toText() ?? "";

  const { data: questionnaires = [], isLoading } = useQuery<
    QuestionnaireListItem[]
  >({
    queryKey: ["questionnaires"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listQuestionnairesMetadata();
    },
    enabled: !!actor && !isFetching,
  });

  const launchMutation = useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.launchSession(id);
    },
    onSuccess: (sessionId) => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      toast.success("Session launched!");
      navigate({
        to: "/admin/sessions/$id",
        params: { id: sessionId.toString() },
      });
    },
    onError: () => toast.error("Failed to launch session"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteQuestionnaire(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["questionnaires"] });
      toast.success("Questionnaire deleted");
      setDeletingId(null);
    },
    onError: () => toast.error("Failed to delete"),
  });

  const handleDelete = (q: QuestionnaireListItem) => {
    if (confirm(`Delete "${q.title}"? This cannot be undone.`)) {
      deleteMutation.mutate(q.id);
    }
  };

  const ROOT_PRINCIPALS = [
    "5f6v7-roe4g-shvuy-q5mgg-3we57-vqwbe-55ie6-7mrpn-2wyqx-ll5tv-5qe",
    "3wcyy-lqkdb-weqsm-uwgph-ldqrw-udiuv-ytql6-2uzib-aqxdk-rgh37-fae",
    "awurj-bnsle-lhdnp-hhnoh-qojhd-yfeiq-usnta-hbixn-knibv-k64qr-eae",
  ];

  function getAccessInfo(q: QuestionnaireListItem): {
    canView: boolean;
    canEdit: boolean;
  } {
    // 1. Root admin principals always have full access
    if (ROOT_PRINCIPALS.includes(currentPrincipalText))
      return { canView: true, canEdit: true };

    // 2. Creator always has full access
    if (q.createdBy.toText() === currentPrincipalText)
      return { canView: true, canEdit: true };

    // 3. Per-principal share
    const share = q.shares.find((s) => s.principalId === currentPrincipalText);
    if (share) {
      const canEdit = share.accessType === SharePermission.viewEdit;
      return { canView: true, canEdit };
    }

    // 4. Admin-wide share — only applies if the current user is an admin
    if (isAdmin) {
      if (q.adminShare === AdminShareType.viewEdit)
        return { canView: true, canEdit: true };
      if (q.adminShare === AdminShareType.viewOnly)
        return { canView: true, canEdit: false };
    }

    return { canView: false, canEdit: false };
  }

  function isCreator(q: QuestionnaireListItem): boolean {
    return q.createdBy.toText() === currentPrincipalText;
  }

  function hasShares(q: QuestionnaireListItem): boolean {
    return q.shares.length > 0 || q.adminShare !== AdminShareType.none;
  }

  // Effective date: max of createdAt and editedAt
  function effectiveDate(q: QuestionnaireListItem): bigint {
    const edited = q.editedAt;
    return edited !== undefined && edited > q.createdAt ? edited : q.createdAt;
  }

  // Sort most-recently-active first
  const sortedQuestionnaires = [...questionnaires].sort((a, b) =>
    Number(effectiveDate(b) - effectiveDate(a)),
  );

  // Filter by fromDate
  const fromDateNs = BigInt(new Date(fromDate).getTime()) * 1_000_000n;
  const filteredQuestionnaires = sortedQuestionnaires.filter(
    (q) => effectiveDate(q) >= fromDateNs,
  );

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto pb-24 md:pb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Questionnaires
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Create and manage your quiz questionnaires
          </p>
        </div>
        <Link
          to="/admin/questionnaires/new"
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-bold hover:opacity-90 transition-smooth shrink-0 text-sm"
          data-ocid="questionnaires.create_button"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">New</span>
        </Link>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="space-y-3" data-ocid="questionnaires.loading_state">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-card animate-pulse" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && questionnaires.length === 0 && (
        <div
          className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-border rounded-2xl bg-card/30"
          data-ocid="questionnaires.empty_state"
        >
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <BookOpen size={32} className="text-primary" />
          </div>
          <h3 className="font-display font-bold text-lg text-foreground mb-1">
            No questionnaires yet
          </h3>
          <p className="text-muted-foreground text-sm mb-6 max-w-xs">
            Create your first AI-assisted questionnaire to get started with live
            quiz sessions.
          </p>
          <Link
            to="/admin/questionnaires/new"
            className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-3 rounded-xl font-bold hover:opacity-90 transition-smooth"
            data-ocid="questionnaires.empty_create_button"
          >
            <Plus size={18} />
            Create your first questionnaire
          </Link>
        </div>
      )}

      {/* Date filter */}
      {!isLoading && (
        <div
          className="flex items-center gap-3 mb-5 flex-wrap"
          data-ocid="questionnaires.filter_section"
        >
          <label
            htmlFor="from-date"
            className="text-sm font-medium text-foreground shrink-0"
          >
            From date
          </label>
          <input
            id="from-date"
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="h-9 px-3 rounded-lg border border-input bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-smooth"
            data-ocid="questionnaires.from_date_input"
          />
          <span className="text-xs text-muted-foreground">
            {filteredQuestionnaires.length} of {questionnaires.length}{" "}
            questionnaire{questionnaires.length !== 1 ? "s" : ""}
          </span>
        </div>
      )}

      {/* No results after filtering */}
      {!isLoading &&
        questionnaires.length > 0 &&
        filteredQuestionnaires.length === 0 && (
          <div
            className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-border rounded-2xl bg-card/30"
            data-ocid="questionnaires.filtered_empty_state"
          >
            <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mb-3">
              <CalendarDays size={24} className="text-muted-foreground" />
            </div>
            <h3 className="font-display font-bold text-base text-foreground mb-1">
              No results for this date range
            </h3>
            <p className="text-muted-foreground text-sm">
              Try moving the from-date earlier to see more questionnaires.
            </p>
          </div>
        )}

      {/* List */}
      {!isLoading && filteredQuestionnaires.length > 0 && (
        <div className="space-y-3">
          {filteredQuestionnaires.map((q, idx) => {
            const size = QUESTIONNAIRE_SIZE_LABELS[q.presetSize];
            const isDeleting = deletingId === q.id || deleteMutation.isPending;
            const creatorDisplay = q.creatorNickname?.trim()
              ? q.creatorNickname
              : shortPrincipal(q.createdBy.toText());
            const { canView: userCanView, canEdit: userCanEdit } =
              getAccessInfo(q);
            const userIsCreator = isCreator(q);
            const showSharedBadge = hasShares(q);

            return (
              <div
                key={q.id.toString()}
                className="bg-card border border-border rounded-2xl p-5 hover:border-primary/40 transition-smooth"
                data-ocid={`questionnaires.item.${idx + 1}`}
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-bold text-foreground truncate">
                      {q.title}
                    </h3>
                    {q.description && (
                      <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">
                        {q.description}
                      </p>
                    )}
                    {/* Creator + Shared badges */}
                    <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                      <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full font-mono">
                        {creatorDisplay}
                      </span>
                      {showSharedBadge && (
                        <span className="text-xs bg-accent/20 text-accent-foreground px-2 py-0.5 rounded-full font-medium">
                          Shared
                        </span>
                      )}
                    </div>
                    {/* Edited-by line */}
                    {(q.editedByNickname || q.editedAt) && (
                      <p className="text-xs text-muted-foreground/70 mt-1">
                        Edited by{" "}
                        {q.editedByNickname
                          ? q.editedByNickname
                          : q.editedBy
                            ? shortPrincipal(
                                (q.editedBy as { toText(): string }).toText(),
                              )
                            : "unknown"}
                        {q.editedAt ? ` at ${formatDateTime(q.editedAt)}` : ""}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full font-bold">
                    {Number(q.questionCount)}/{size}Q
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-4">
                  <CalendarDays size={11} />
                  <span>{formatDate(q.createdAt)}</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {/* View — for view-only access (no edit rights) */}
                  {userCanView && !userCanEdit && (
                    <Link
                      to="/admin/questionnaires/$id/edit"
                      params={{ id: q.id.toString() }}
                      search={{ viewOnly: true }}
                      className={cn(
                        "flex items-center gap-1.5 text-xs h-8 px-3 rounded-lg border border-border font-medium hover:bg-muted transition-smooth",
                      )}
                      data-ocid={`questionnaires.view_button.${idx + 1}`}
                    >
                      <Eye size={12} />
                      View
                    </Link>
                  )}

                  {/* Edit — for those with edit access */}
                  {userCanEdit && (
                    <Link
                      to="/admin/questionnaires/$id/edit"
                      params={{ id: q.id.toString() }}
                      className={cn(
                        "flex items-center gap-1.5 text-xs h-8 px-3 rounded-lg border border-border font-medium hover:bg-muted transition-smooth",
                      )}
                      data-ocid={`questionnaires.edit_button.${idx + 1}`}
                    >
                      <Pencil size={12} />
                      Edit
                    </Link>
                  )}

                  {/* Share — only for creator */}
                  {userIsCreator && (
                    <button
                      type="button"
                      onClick={() =>
                        setSharePanel({
                          questionnaireId: q.id,
                          shares: q.shares,
                          adminShare: q.adminShare,
                        })
                      }
                      className="flex items-center gap-1.5 text-xs h-8 px-3 rounded-lg border border-border font-medium hover:bg-muted transition-smooth"
                      data-ocid={`questionnaires.share_button.${idx + 1}`}
                    >
                      <Share2 size={12} />
                      Share
                    </button>
                  )}

                  {/* Delete — only for creator */}
                  {userIsCreator && (
                    <button
                      type="button"
                      onClick={() => {
                        setDeletingId(q.id);
                        handleDelete(q);
                      }}
                      disabled={isDeleting}
                      className="flex items-center gap-1.5 text-xs h-8 px-3 rounded-lg border border-destructive/30 text-destructive font-medium hover:bg-destructive/10 transition-smooth disabled:opacity-50"
                      data-ocid={`questionnaires.delete_button.${idx + 1}`}
                    >
                      <Trash2 size={12} />
                      Delete
                    </button>
                  )}

                  {/* Launch Session — visible to all admins */}
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        const isRoot =
                          ROOT_PRINCIPALS.includes(currentPrincipalText);
                        const isOwner = isCreator(q);
                        const { canView, canEdit } = getAccessInfo(q);
                        if (!isRoot && !isOwner && !canView && !canEdit) {
                          setShowPermissionDialog(true);
                        } else {
                          launchMutation.mutate(q.id);
                        }
                      }}
                      disabled={
                        launchMutation.isPending &&
                        launchMutation.variables === q.id
                      }
                      className="flex items-center gap-1.5 text-xs h-8 px-3 rounded-lg bg-accent text-accent-foreground font-bold hover:opacity-90 transition-smooth ml-auto disabled:opacity-50"
                      data-ocid={`questionnaires.launch_button.${idx + 1}`}
                    >
                      <MonitorPlay size={12} />
                      {launchMutation.isPending &&
                      launchMutation.variables === q.id
                        ? "Launching\u2026"
                        : "Launch Session"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Permission Required Dialog */}
      <AlertDialog
        open={showPermissionDialog}
        onOpenChange={setShowPermissionDialog}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Permission Required</AlertDialogTitle>
            <AlertDialogDescription>
              You don't have permission to start a session for this
              questionnaire. Please ask the owner to grant you view or edit
              access.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction
              onClick={() => setShowPermissionDialog(false)}
              data-ocid="questionnaires.permission_dialog.close_button"
            >
              OK
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Share Panel Modal */}
      {sharePanel && (
        <QuestionnaireSharePanel
          questionnaireId={sharePanel.questionnaireId}
          initialShares={sharePanel.shares}
          initialAdminShare={sharePanel.adminShare}
          onClose={() => setSharePanel(null)}
          onSharesChanged={() => {
            queryClient.invalidateQueries({ queryKey: ["questionnaires"] });
            setSharePanel(null);
          }}
        />
      )}
    </div>
  );
}
