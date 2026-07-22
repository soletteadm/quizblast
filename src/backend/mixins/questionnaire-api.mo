import Map "mo:core/Map";
import List "mo:core/List";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import QuestionnaireLib "../lib/questionnaire";
import AiLib "../lib/ai";
import QTypes "../types/questionnaire";
import AdminTypes "../types/admin";
import AdminLib "../lib/admin";
import CommonTypes "../types/common";
import UserTypes "../types/user";
import UserLib "../lib/user";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import PermTypes "../types/questionnaire-permissions";
import Text "mo:core/Text";
import Int "mo:core/Int";
import Blob "mo:core/Blob";

// nextIdCell is a single-element List<Nat> used as a mutable counter
mixin (
  questionnaires : Map.Map<Nat, QTypes.Questionnaire>,
  nextIdCell : List.List<Nat>,
  admins : List.List<AdminTypes.Admin>,
  openAiApiKeyCell : List.List<Text>,
  users : List.List<UserTypes.User>,
) {

  // ── Access helpers ────────────────────────────────────────────────────────

  func canView(caller : Principal, q : QTypes.Questionnaire) : Bool {
    // Root admins bypass all sharing restrictions
    if (AdminLib.isRootAdmin(caller)) return true;
    if (caller == q.createdBy) return true;
    let callerText = caller.toText();
    for (s in q.shares.vals()) {
      if (s.principalId == callerText) return true;
    };
    if (AdminLib.isAdmin(admins, caller)) {
      switch (q.adminShare) {
        case (#viewOnly) return true;
        case (#viewEdit) return true;
        case (#none) {};
      };
    };
    false
  };

  func canEdit(caller : Principal, q : QTypes.Questionnaire) : Bool {
    // Root admins bypass all sharing restrictions
    if (AdminLib.isRootAdmin(caller)) return true;
    if (caller == q.createdBy) return true;
    let callerText = caller.toText();
    for (s in q.shares.vals()) {
      if (s.principalId == callerText) {
        switch (s.accessType) {
          case (#viewEdit) return true;
          case (#viewOnly) {};
        };
      };
    };
    if (AdminLib.isAdmin(admins, caller) and q.adminShare == #viewEdit) return true;
    false
  };

  func isRegisteredUser(caller : Principal) : Bool {
    switch (UserLib.getUser(users, caller)) {
      case (?_) true;
      case null false;
    }
  };

  // ── Transform callback (required by IC for HTTP outcalls) ──────────────────────
  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    AiLib.transform(input)
  };

  // ── API key management ───────────────────────────────────────────────────────────

  public shared ({ caller }) func setApiKey(key : Text) : async () {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    openAiApiKeyCell.put(0, key);
  };

  // ── CRUD ────────────────────────────────────────────────────────────────────────────

  public shared ({ caller }) func createQuestionnaire(
    title : Text,
    description : Text,
    questions : [QTypes.Question],
    presetSize : CommonTypes.QuestionnaireSize,
  ) : async Nat {
    if (not AdminLib.isAdmin(admins, caller) and not isRegisteredUser(caller)) {
      Runtime.trap("Unauthorized: admin or user only");
    };
    // Validate image sizes: uploaded images must not exceed 100 KB
    for (q in questions.vals()) {
      switch (q.imageSizeBytes) {
        case (?sz) {
          if (sz > 102400) {
            Runtime.trap("Image too large: max 100 KB per question image");
          };
        };
        case null {};
      };
    };
    let nextId = nextIdCell.at(0);
    let creatorNickname = switch (UserLib.getUser(users, caller)) {
      case (?u) u.nickname;
      case null "";
    };
    let q : QTypes.Questionnaire = {
      id = nextId;
      title;
      description;
      createdBy = caller;
      createdAt = Time.now();
      questions;
      presetSize;
      creatorNickname;
      shares = [];
      adminShare = #none;
      editedBy = null;
      editedByNickname = null;
      editedAt = null;
    };
    questionnaires.add(nextId, q);
    nextIdCell.put(0, nextId + 1);
    nextId
  };

  public shared ({ caller }) func updateQuestionnaire(
    id : Nat,
    title : Text,
    description : Text,
    questions : [QTypes.Question],
    presetSize : CommonTypes.QuestionnaireSize,
  ) : async Bool {
    switch (questionnaires.get(id)) {
      case null { false };
      case (?q) {
        if (not canEdit(caller, q)) {
          Runtime.trap("Access denied");
        };
        // Validate image sizes: uploaded images must not exceed 100 KB
        for (qi in questions.vals()) {
          switch (qi.imageSizeBytes) {
            case (?sz) {
              if (sz > 102400) {
                Runtime.trap("Image too large: max 100 KB per question image");
              };
            };
            case null {};
          };
        };
        // Resolve editor nickname: check users list, fallback to first 8 chars of principal
        let editorNickname = switch (UserLib.getUser(users, caller)) {
          case (?u) u.nickname;
          case null {
            let t = caller.toText();
            let chars = t.chars();
            var nick = "";
            var i = 0;
            label lp for (c in chars) {
              if (i >= 8) break lp;
              nick #= Text.fromChar(c);
              i += 1;
            };
            nick
          };
        };
        QuestionnaireLib.updateQuestionnaire(questionnaires, id, title, description, questions, presetSize, caller, editorNickname, Time.now())
      };
    }
  };

  public shared ({ caller }) func deleteQuestionnaire(id : Nat) : async Bool {
    switch (questionnaires.get(id)) {
      case null { false };
      case (?q) {
        if (caller != q.createdBy and not AdminLib.isRootAdmin(caller)) {
          Runtime.trap("Access denied: only creator or root can delete");
        };
        // Clear image fields on all questions before removal (GC handled by object-storage mixin)
        let clearedQuestions = Array.tabulate<QTypes.Question>(q.questions.size(), func(i) {
          { q.questions[i] with imageUrl = null; imageStorageKey = null; imageSizeBytes = null }
        });
        ignore clearedQuestions; // image fields nulled; object-storage GC will handle blob deletion
        QuestionnaireLib.deleteQuestionnaire(questionnaires, id)
      };
    }
  };

  public shared query ({ caller }) func getQuestionnaire(id : Nat) : async { #ok : QTypes.Questionnaire; #err : Text } {
    switch (questionnaires.get(id)) {
      case null { #err "Not found" };
      case (?q) {
        // Root admins always get any questionnaire
        if (AdminLib.isRootAdmin(caller)) return #ok q;
        if (not AdminLib.isAdmin(admins, caller) and not isRegisteredUser(caller)) {
          return #err "Access denied: not authorized";
        };
        if (not canView(caller, q)) {
          #err "Access denied"
        } else {
          #ok q
        }
      };
    }
  };

  /// Returns the access level the caller has for a specific questionnaire.
  /// Frontend uses this to decide which action buttons (view/edit) to show.
  public shared query ({ caller }) func getQuestionnaireAccessInfo(
    id : Nat,
  ) : async { #ok : { canView : Bool; canEdit : Bool }; #err : Text } {
    switch (questionnaires.get(id)) {
      case null { #err "Not found" };
      case (?q) {
        #ok {
          canView = canView(caller, q);
          canEdit = canEdit(caller, q);
        }
      };
    }
  };

  public shared query ({ caller }) func listQuestionnaires() : async [QTypes.Questionnaire] {
    if (not AdminLib.isAdmin(admins, caller) and not isRegisteredUser(caller)) {
      Runtime.trap("Unauthorized: admin or user only");
    };
    // Root admins and all admins see every questionnaire in the list.
    // Regular users only see questionnaires they have canView access to.
    if (AdminLib.isAdmin(admins, caller)) {
      questionnaires.values().toArray()
    } else {
      questionnaires.values().filter(func(q : QTypes.Questionnaire) : Bool {
        canView(caller, q)
      }).toArray()
    }
  };

  /// Returns lightweight metadata for every questionnaire the caller can see.
  /// Root admins see all; admins see all; regular users see only accessible ones.
  /// This avoids the 3 MB IC response limit hit by listQuestionnaires().
  public shared query ({ caller }) func listQuestionnairesMetadata() : async [QTypes.QuestionnaireMetadata] {
    if (not AdminLib.isAdmin(admins, caller) and not isRegisteredUser(caller)) {
      Runtime.trap("Unauthorized: admin or user only");
    };
    let qs : [QTypes.Questionnaire] = if (AdminLib.isAdmin(admins, caller)) {
      questionnaires.values().toArray()
    } else {
      questionnaires.values().filter(func(q : QTypes.Questionnaire) : Bool {
        canView(caller, q)
      }).toArray()
    };
    qs.map(
      func(q) {
        {
          id = q.id;
          title = q.title;
          description = q.description;
          createdBy = q.createdBy;
          creatorNickname = q.creatorNickname;
          createdAt = q.createdAt;
          editedAt = q.editedAt;
          editedBy = q.editedBy;
          editedByNickname = q.editedByNickname;
          questionCount = q.questions.size();
          presetSize = q.presetSize;
          shares = q.shares;
          adminShare = q.adminShare;
        }
      }
    )
  };

  /// Returns every questionnaire the caller can see in the list, with
  /// per-entry access flags (canView / canEdit) bundled in one call.
  /// Admins see all questionnaires; regular users see only those they can view.
  public shared query ({ caller }) func listQuestionnairesWithAccess()
    : async [{ questionnaire : QTypes.Questionnaire; canView : Bool; canEdit : Bool }] {
    if (not AdminLib.isAdmin(admins, caller) and not isRegisteredUser(caller)) {
      Runtime.trap("Unauthorized: admin or user only");
    };
    let qs : [QTypes.Questionnaire] = if (AdminLib.isAdmin(admins, caller)) {
      questionnaires.values().toArray()
    } else {
      questionnaires.values().filter(func(q : QTypes.Questionnaire) : Bool {
        canView(caller, q)
      }).toArray()
    };
    qs.map(
      func(q) {
        { questionnaire = q; canView = canView(caller, q); canEdit = canEdit(caller, q) }
      }
    )
  };

  // ── Questionnaire sharing ───────────────────────────────────────────────────────────

  /// Grant a specific principal view-only or view+edit access to a questionnaire.
  /// Callable by the creator or any admin/user with viewEdit access.
  public shared ({ caller }) func shareQuestionnaireWithPrincipal(
    id : Nat,
    principalId : Text,
    accessType : PermTypes.SharePermission,
  ) : async { #ok; #err : Text } {
    switch (questionnaires.get(id)) {
      case null { #err "Not found" };
      case (?q) {
        if (not canEdit(caller, q)) return #err "Access denied: only creator or editors can share";
        var found = false;
        let updated : [PermTypes.QuestionnaireShare] = q.shares.map(
          func(s) {
            if (s.principalId == principalId) {
              found := true;
              { s with accessType }
            } else { s }
          }
        );
        let newShares : [PermTypes.QuestionnaireShare] = if (found) {
          updated
        } else {
          Array.tabulate(updated.size() + 1, func(i) {
            if (i < updated.size()) { updated[i] } else {
              let entry : PermTypes.QuestionnaireShare = { principalId = principalId; accessType = accessType };
              entry
            }
          })
        };
        questionnaires.add(id, { q with shares = newShares });
        #ok
      };
    }
  };

  /// Share the questionnaire with all admins at once (view-only or view+edit).
  /// Callable by the creator or any admin/user with viewEdit access.
  public shared ({ caller }) func shareQuestionnaireWithAllAdmins(
    id : Nat,
    accessType : PermTypes.SharePermission,
  ) : async { #ok; #err : Text } {
    switch (questionnaires.get(id)) {
      case null { #err "Not found" };
      case (?q) {
        if (not canEdit(caller, q)) return #err "Access denied: only creator or editors can share";
        let adminShare : PermTypes.AdminShareType = switch (accessType) {
          case (#viewOnly) #viewOnly;
          case (#viewEdit) #viewEdit;
        };
        questionnaires.add(id, { q with adminShare });
        #ok
      };
    }
  };

  /// Remove a per-principal share entry from a questionnaire.
  /// Callable by the creator or any admin/user with viewEdit access.
  public shared ({ caller }) func revokeQuestionnaireShare(
    id : Nat,
    principalId : Text,
  ) : async { #ok; #err : Text } {
    switch (questionnaires.get(id)) {
      case null { #err "Not found" };
      case (?q) {
        if (not canEdit(caller, q)) return #err "Access denied: only creator or editors can revoke share";
        let newShares = q.shares.filter(func(s) { s.principalId != principalId });
        questionnaires.add(id, { q with shares = newShares });
        #ok
      };
    }
  };

  /// Remove the admin-wide share from a questionnaire.
  /// Callable by the creator or any admin/user with viewEdit access.
  public shared ({ caller }) func revokeAdminShare(
    id : Nat,
  ) : async { #ok; #err : Text } {
    switch (questionnaires.get(id)) {
      case null { #err "Not found" };
      case (?q) {
        if (not canEdit(caller, q)) return #err "Access denied: only creator or editors can revoke admin share";
        questionnaires.add(id, { q with adminShare = #none });
        #ok
      };
    }
  };

  /// List the sharing settings for a questionnaire.
  /// Accessible to creator or anyone with canEdit access.
  public shared query ({ caller }) func getQuestionnaireShares(
    id : Nat,
  ) : async { #ok : [PermTypes.QuestionnaireShare]; #err : Text } {
    switch (questionnaires.get(id)) {
      case null { #err "Not found" };
      case (?q) {
        if (not canEdit(caller, q)) return #err "Access denied: only creator or editors can view shares";
        #ok (q.shares)
      };
    }
  };


  // ── Image management endpoints ──────────────────────────────────────────────────

  /// Clear the image on a specific question. Caller must have edit access or be root.
  public shared ({ caller }) func deleteQuestionImage(
    questionnaireId : Nat,
    questionIndex : Nat,
  ) : async { #ok; #err : Text } {
    switch (questionnaires.get(questionnaireId)) {
      case null { #err "Not found" };
      case (?q) {
        if (not canEdit(caller, q) and not AdminLib.isRootAdmin(caller)) {
          return #err "Not authorized";
        };
        let newQuestions = QuestionnaireLib.clearQuestionImage(q.questions, questionIndex);
        questionnaires.add(questionnaireId, { q with questions = newQuestions });
        #ok
      };
    }
  };

  /// List image metadata for all questions in a questionnaire.
  /// Caller must have view access or be root.
  public shared query ({ caller }) func listQuestionnaireImages(
    questionnaireId : Nat,
  ) : async { #ok : [QTypes.ImageMeta]; #err : Text } {
    switch (questionnaires.get(questionnaireId)) {
      case null { #err "Not found" };
      case (?q) {
        if (not canView(caller, q) and not AdminLib.isRootAdmin(caller)) {
          return #err "Not authorized";
        };
        #ok (QuestionnaireLib.getImagesFromQuestions(q.questions))
      };
    }
  };

  /// List all images across all questionnaires the caller can access.
  /// List image metadata (no full blob) for all images the caller can access.
  /// Returns at most 100 entries, sorted newest-questionnaire first.
  /// This replaces the old listAllAccessibleImages that returned QuestionnaireImageGroup
  /// and hit the 3 MB IC response limit.
  public shared query ({ caller }) func listAllAccessibleImages() : async [QTypes.ImageMetaWithPreview] {
    // Collect all questionnaires the caller can access
    let allQs = questionnaires.values().toArray();

    // Build flat list of (createdAt, preview) across all accessible questionnaires
    let flat = List.empty<QTypes.ImageMetaWithPreview>();
    for (q in allQs.vals()) {
      let accessible = AdminLib.isRootAdmin(caller)
        or canView(caller, q)
        or caller == q.createdBy;
      if (accessible) {
        var idx = 0;
        for (question in q.questions.vals()) {
          let hasImage = switch (question.imageStorageKey) {
            case (?_) true;
            case null { switch (question.imageUrl) { case (?_) true; case null false } };
          };
          if (hasImage) {
            let entry : QTypes.ImageMetaWithPreview = {
              imageId = idx;
              questionnaireId = q.id;
              questionnaireTitle = q.title;
              creatorNickname = q.creatorNickname;
              questionIndex = idx;
              questionText = question.text;
              storageKey = question.imageStorageKey;
              imageUrl = question.imageUrl;
              sizeBytes = question.imageSizeBytes;
              mimeType = question.imageMimeType;
              previewBytes = Blob.fromArray([]); // externally stored blobs cannot be fetched in query
              createdAt = q.createdAt;
            };
            flat.add(entry);
          };
          idx += 1;
        };
      };
    };

    // Sort by createdAt descending (newest questionnaire first)
    let arr = flat.toArray();
    let sorted = arr.sort(
      func(a, b) { Int.compare(b.createdAt, a.createdAt) },
    );

    // Cap at 100
    let cap = if (sorted.size() <= 100) sorted.size() else 100;
    Array.tabulate(cap, func(i) { sorted[i] })
  };

  // ── Image link-back endpoint ──────────────────────────────────────────────────

  /// Link an already-uploaded object-storage image back to a specific question.
  /// Call this after saveImage succeeds on the frontend to persist the storageKey
  /// in the questionnaire's stable state. Without this call the image blob lives in
  /// object-storage but the question record has no reference to it — so the image
  /// appears to be missing when the questionnaire is loaded.
  ///
  /// Returns #err with a descriptive message on any failure so the caller can surface it.
  public shared ({ caller }) func linkImageToQuestion(
    questionnaireId : Nat,
    questionIndex : Nat,
    storageKey : Text,
    sizeBytes : Nat,
    mimeType : ?Text,
  ) : async { #ok; #err : Text } {
    switch (questionnaires.get(questionnaireId)) {
      case null {
        #err ("Questionnaire " # debug_show(questionnaireId) # " not found — create it before linking an image")
      };
      case (?q) {
        if (not canEdit(caller, q) and not AdminLib.isRootAdmin(caller)) {
          return #err "Not authorized: must have edit access to link an image";
        };
        if (questionIndex >= q.questions.size()) {
          return #err ("Question index " # debug_show(questionIndex) # " out of range (questionnaire has " # debug_show(q.questions.size()) # " questions)");
        };
        let newQuestions = Array.tabulate(q.questions.size(), func(i) {
          if (i == questionIndex) {
            { q.questions[i] with
              imageStorageKey = ?storageKey;
              imageSizeBytes = ?sizeBytes;
              imageMimeType = mimeType;
            }
          } else {
            q.questions[i]
          }
        });
        questionnaires.add(questionnaireId, { q with questions = newQuestions });
        #ok
      };
    }
  };

  // ── AI endpoints ───────────────────────────────────────────────────────────────

  public shared ({ caller }) func aiGetClarifyingQuestions(
    topic : Text,
    priorClarifications : [(Text, Text)],
  ) : async QTypes.AiClarifyResponse {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let apiKey = openAiApiKeyCell.at(0);
    switch (await AiLib.getClarifyingQuestions(topic, priorClarifications, apiKey, transform)) {
      case (#ok(resp)) resp;
      case (#err(msg)) {
        Runtime.trap("[AI Error] " # msg);
      };
    };
  };

  public shared ({ caller }) func aiGenerateQuestionnaire(
    req : QTypes.AiGenerateRequest,
  ) : async QTypes.Questionnaire {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let apiKey = openAiApiKeyCell.at(0);
    let nextId = nextIdCell.at(0);
    switch (await AiLib.generateQuestionnaire(req, nextId, caller, apiKey, Time.now(), transform)) {
      case (#ok(q)) {
        // Store the generated questionnaire
        questionnaires.add(nextId, q);
        nextIdCell.put(0, nextId + 1);
        q;
      };
      case (#err(msg)) {
        Runtime.trap("[AI Error] " # msg);
      };
    };
  };

  public shared ({ caller }) func aiGenerateImage(
    req : QTypes.AiImageRequest,
  ) : async QTypes.AiImageResponse {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let apiKey = openAiApiKeyCell.at(0);
    switch (await AiLib.generateImage(req, apiKey, transform)) {
      case (#ok(resp)) resp;
      case (#err(msg)) {
        Runtime.trap("[AI Error] " # msg);
      };
    };
  };
};
