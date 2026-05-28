import { createActor } from "@/backend";
import {
  AdminShareType,
  type QuestionnaireShare,
  SharePermission,
} from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

interface Props {
  questionnaireId: bigint;
  initialShares: QuestionnaireShare[];
  initialAdminShare: AdminShareType;
  onClose: () => void;
  onSharesChanged: () => void;
}

function shortPrincipal(p: string): string {
  return p.length > 16
    ? `${p.substring(0, 8)}…${p.substring(p.length - 4)}`
    : p;
}

export function QuestionnaireSharePanel({
  questionnaireId,
  initialShares,
  initialAdminShare,
  onClose,
  onSharesChanged,
}: Props) {
  const { actor } = useActor(createActor);
  const [shares, setShares] = useState<QuestionnaireShare[]>(initialShares);
  const [adminShare, setAdminShare] =
    useState<AdminShareType>(initialAdminShare);
  const [newPrincipalId, setNewPrincipalId] = useState("");
  const [newAccessType, setNewAccessType] = useState<SharePermission>(
    SharePermission.viewOnly,
  );
  const [isLoading, setIsLoading] = useState(false);

  // Refresh shares list from backend
  const refreshShares = useCallback(async () => {
    if (!actor) return;
    try {
      const result = await actor.getQuestionnaireShares(questionnaireId);
      if (result.__kind__ === "ok") {
        setShares(result.ok);
      }
    } catch {
      // non-fatal, keep existing state
    }
  }, [actor, questionnaireId]);

  // On mount: fetch current shares from backend instead of trusting prop
  useEffect(() => {
    void refreshShares();
  }, [refreshShares]);

  const handleAddShare = async () => {
    if (!actor || !newPrincipalId.trim()) return;
    setIsLoading(true);
    try {
      await actor.shareQuestionnaireWithPrincipal(
        questionnaireId,
        newPrincipalId.trim(),
        newAccessType,
      );
      const updated = await actor.getQuestionnaireShares(questionnaireId);
      if (updated.__kind__ === "ok") {
        setShares(updated.ok);
      }
      setNewPrincipalId("");
      toast.success("Share added");
      onSharesChanged();
    } catch {
      toast.error("Failed to add share");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevokePrincipal = async (principalId: string) => {
    if (!actor) return;
    setIsLoading(true);
    try {
      await actor.revokeQuestionnaireShare(questionnaireId, principalId);
      await refreshShares();
      toast.success("Access revoked");
      onSharesChanged();
    } catch {
      toast.error("Failed to revoke access");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGrantAdmins = async (level: SharePermission) => {
    if (!actor) return;
    setIsLoading(true);
    try {
      await actor.shareQuestionnaireWithAllAdmins(questionnaireId, level);
      setAdminShare(
        level === SharePermission.viewOnly
          ? AdminShareType.viewOnly
          : AdminShareType.viewEdit,
      );
      await refreshShares();
      toast.success("Admin access updated");
      onSharesChanged();
    } catch {
      toast.error("Failed to update admin access");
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
      toast.success("Admin access revoked");
      onSharesChanged();
    } catch {
      toast.error("Failed to revoke admin access");
    } finally {
      setIsLoading(false);
    }
  };

  const adminStatusLabel =
    adminShare === AdminShareType.none
      ? "Not shared with admins"
      : adminShare === AdminShareType.viewOnly
        ? "Admins can view"
        : "Admins can view & edit";

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      data-ocid="questionnaires.share_panel"
    >
      <div className="bg-card border border-border rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="text-foreground text-lg font-display font-bold">
            Manage Sharing
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-lg hover:bg-muted"
            data-ocid="questionnaires.share_panel.close_button"
            aria-label="Close sharing panel"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Section 1: Share with specific person */}
          <section>
            <h3 className="text-sm font-bold text-foreground mb-3">
              Share with a specific person
            </h3>

            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={newPrincipalId}
                onChange={(e) => setNewPrincipalId(e.target.value)}
                placeholder="Principal ID"
                className="flex-1 min-w-0 text-sm px-3 py-2 rounded-lg bg-background border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                data-ocid="questionnaires.share_panel.principal_input"
              />
              <select
                value={newAccessType}
                onChange={(e) =>
                  setNewAccessType(e.target.value as SharePermission)
                }
                className="text-sm px-2 py-2 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 shrink-0"
                data-ocid="questionnaires.share_panel.access_select"
              >
                <option value={SharePermission.viewOnly}>View only</option>
                <option value={SharePermission.viewEdit}>
                  View &amp; Edit
                </option>
              </select>
              <button
                type="button"
                onClick={handleAddShare}
                disabled={isLoading || !newPrincipalId.trim()}
                className="text-sm px-3 py-2 rounded-lg bg-primary text-primary-foreground font-bold hover:opacity-90 transition-smooth disabled:opacity-50 shrink-0"
                data-ocid="questionnaires.share_panel.add_button"
              >
                Add
              </button>
            </div>

            {shares.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">
                No individual shares yet.
              </p>
            ) : (
              <ul className="space-y-2">
                {shares.map((s) => (
                  <li
                    key={s.principalId}
                    className="flex items-center justify-between gap-2 bg-muted/40 rounded-lg px-3 py-2"
                  >
                    <div className="min-w-0">
                      <span className="text-xs font-mono text-foreground">
                        {shortPrincipal(s.principalId)}
                      </span>
                      <span className="ml-2 text-xs text-muted-foreground">
                        {s.accessType === SharePermission.viewEdit
                          ? "View & Edit"
                          : "View only"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRevokePrincipal(s.principalId)}
                      disabled={isLoading}
                      className="text-xs text-destructive hover:underline disabled:opacity-50 shrink-0"
                      data-ocid="questionnaires.share_panel.revoke_button"
                    >
                      Revoke
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Divider */}
          <div className="border-t border-border" />

          {/* Section 2: Share with all admins */}
          <section>
            <h3 className="text-sm font-bold text-foreground mb-2">
              Share with all admins
            </h3>
            <p className="text-xs text-muted-foreground mb-3">
              Status:{" "}
              <span
                className={`font-medium ${
                  adminShare === AdminShareType.none
                    ? "text-muted-foreground"
                    : "text-primary"
                }`}
              >
                {adminStatusLabel}
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleGrantAdmins(SharePermission.viewOnly)}
                disabled={isLoading || adminShare === AdminShareType.viewOnly}
                className="text-xs px-3 py-1.5 rounded-lg border border-border font-medium hover:bg-muted transition-smooth disabled:opacity-50"
                data-ocid="questionnaires.share_panel.admin_view_button"
              >
                Grant View Access
              </button>
              <button
                type="button"
                onClick={() => handleGrantAdmins(SharePermission.viewEdit)}
                disabled={isLoading || adminShare === AdminShareType.viewEdit}
                className="text-xs px-3 py-1.5 rounded-lg border border-border font-medium hover:bg-muted transition-smooth disabled:opacity-50"
                data-ocid="questionnaires.share_panel.admin_edit_button"
              >
                Grant Edit Access
              </button>
              {adminShare !== AdminShareType.none && (
                <button
                  type="button"
                  onClick={handleRevokeAdmins}
                  disabled={isLoading}
                  className="text-xs px-3 py-1.5 rounded-lg border border-destructive/30 text-destructive font-medium hover:bg-destructive/10 transition-smooth disabled:opacity-50"
                  data-ocid="questionnaires.share_panel.admin_revoke_button"
                >
                  Revoke Admin Access
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
