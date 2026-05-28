module {
  // ── Sharing permission level ─────────────────────────────────────────────
  public type SharePermission = { #viewOnly; #viewEdit };

  // ── Per-principal share entry ─────────────────────────────────────────────
  public type QuestionnaireShare = {
    principalId : Text;
    accessType : SharePermission;
  };

  // ── Admin-wide share setting ──────────────────────────────────────────────
  public type AdminShareType = { #none; #viewOnly; #viewEdit };
};
