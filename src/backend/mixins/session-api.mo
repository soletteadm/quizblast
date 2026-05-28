import Map "mo:core/Map";
import List "mo:core/List";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import SessionLib "../lib/session";
import ScoreLib "../lib/score";
import SessionTypes "../types/session";
import QTypes "../types/questionnaire";
import AdminTypes "../types/admin";
import AdminLib "../lib/admin";

// nextIdCell is a single-element List<Nat> used as a mutable session-id counter
mixin (
  sessions : Map.Map<Nat, SessionTypes.Session>,
  nextIdCell : List.List<Nat>,
  questionnaires : Map.Map<Nat, QTypes.Questionnaire>,
  scores : List.List<SessionTypes.ScoreEntry>,
  admins : List.List<AdminTypes.Admin>,
) {

  // Admin: launch a session for a questionnaire
  public shared ({ caller }) func launchSession(questionnaireId : Nat) : async Nat {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let q = switch (questionnaires.get(questionnaireId)) {
      case null Runtime.trap("Questionnaire not found");
      case (?q) q;
    };
    let nextId = nextIdCell.at(0);
    let id = SessionLib.launchSession(sessions, nextId, questionnaireId, q, Time.now());
    nextIdCell.put(0, nextId + 1);
    id
  };

  // Admin: release the next question (after timeout reached)
  public shared ({ caller }) func advanceQuestion(sessionId : Nat) : async Bool {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let session = switch (sessions.get(sessionId)) {
      case null { return false };
      case (?s) s;
    };
    let q = switch (questionnaires.get(session.questionnaireId)) {
      case null { return false };
      case (?q) q;
    };
    // Determine next question index and get its id
    let nextIndex = if (session.status == #waiting) 0
                    else session.currentQuestionIndex + 1;
    if (nextIndex >= q.questions.size()) return false;
    let questionId = q.questions[nextIndex].id;
    let nowMs = Time.now() / 1_000_000; // ns → ms
    SessionLib.advanceQuestionWithId(sessions, sessionId, nowMs, questionId)
  };

  // Admin: end the session
  public shared ({ caller }) func endSession(sessionId : Nat) : async Bool {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    // Compute ranks before ending
    SessionLib.computeRanks(sessions, sessionId);
    SessionLib.endSession(sessions, sessionId, Time.now())
  };

  // Player: get current session state (for polling)
  public query func getSessionState(sessionId : Nat) : async ?SessionTypes.SessionStateView {
    let totalQuestions = switch (sessions.get(sessionId)) {
      case null 0;
      case (?s) switch (questionnaires.get(s.questionnaireId)) {
        case null 0;
        case (?q) q.questions.size();
      };
    };
    SessionLib.getSessionStateView(sessions, sessionId, totalQuestions)
  };

  // Registered player: join a session with a nickname (caller = principal)
  public shared ({ caller }) func joinSession(sessionId : Nat, nickname : Text) : async Bool {
    SessionLib.joinSession(sessions, sessionId, #registered caller, nickname)
  };

  // Guest: join without identity (uses a provided guestId)
  public func joinSessionAsGuest(sessionId : Nat, guestId : Text, nickname : Text) : async Bool {
    SessionLib.joinSession(sessions, sessionId, #guest guestId, nickname)
  };

  // Registered player: submit an answer
  public shared ({ caller }) func submitAnswer(
    sessionId : Nat,
    questionId : Nat,
    choiceIds : [Nat],
    answeredAtMs : Int,
  ) : async Bool {
    let q = switch (sessions.get(sessionId)) {
      case null { return false };
      case (?s) switch (questionnaires.get(s.questionnaireId)) {
        case null { return false };
        case (?q) q;
      };
    };
    SessionLib.submitAnswer(sessions, sessionId, #registered caller, questionId, choiceIds, answeredAtMs, q)
  };

  // Guest: submit an answer
  public func submitAnswerAsGuest(
    sessionId : Nat,
    guestId : Text,
    questionId : Nat,
    choiceIds : [Nat],
    answeredAtMs : Int,
  ) : async Bool {
    let q = switch (sessions.get(sessionId)) {
      case null { return false };
      case (?s) switch (questionnaires.get(s.questionnaireId)) {
        case null { return false };
        case (?q) q;
      };
    };
    SessionLib.submitAnswer(sessions, sessionId, #guest guestId, questionId, choiceIds, answeredAtMs, q)
  };

  /// Open endpoint for players inside an active session to fetch questionnaire content.
  /// No ownership or sharing check — the admin already validated the questionnaire by starting the session.
  public query func getSessionQuestionnaire(
    sessionId : Nat,
    questionnaireId : Nat,
  ) : async { #ok : QTypes.Questionnaire; #err : Text } {
    let session = switch (sessions.get(sessionId)) {
      case null { return #err "Session not found" };
      case (?s) s;
    };
    if (session.status != #active) return #err "Session is not active";
    if (session.questionnaireId != questionnaireId) return #err "Questionnaire ID mismatch";
    switch (questionnaires.get(questionnaireId)) {
      case null { #err "Questionnaire not found" };
      case (?q) { #ok q };
    }
  };

  // Get live leaderboard
  public query func getLeaderboard(sessionId : Nat) : async [SessionTypes.LeaderboardEntry] {
    SessionLib.getLeaderboard(sessions, sessionId)
  };

  // Get final results after session ends
  public query func getFinalResults(sessionId : Nat) : async [SessionTypes.LeaderboardEntry] {
    SessionLib.getFinalResults(sessions, sessionId)
  };

  // Persist score for logged-in player after session ends (returns false if session not ended or player not found)
  public shared ({ caller }) func persistScore(sessionId : Nat) : async Bool {
    if (caller.isAnonymous()) {
      Runtime.trap("Must be logged in to persist score");
    };
    let session = switch (sessions.get(sessionId)) {
      case null { return false };
      case (?s) s;
    };
    if (session.status != #ended) return false;
    let playerOpt = session.players.find(
      func(p : SessionTypes.SessionPlayer) : Bool {
        switch (p.identity) {
          case (#registered(pr)) pr == caller;
          case (#guest(_)) false;
        }
      }
    );
    let player = switch (playerOpt) {
      case null { return false };
      case (?p) p;
    };
    let entry : SessionTypes.ScoreEntry = {
      nickname = player.nickname;
      principal = ?caller;
      score = player.score;
      rank = player.rank;
      sessionId;
      questionnaireId = session.questionnaireId;
      completedAt = Time.now();
    };
    ScoreLib.persistScore(scores, entry);
    true
  };

  // Get own score history (logged-in users only)
  public query ({ caller }) func getMyScores() : async [SessionTypes.ScoreEntry] {
    if (caller.isAnonymous()) {
      Runtime.trap("Must be logged in to view scores");
    };
    ScoreLib.getScoresByPrincipal(scores, caller)
  };

  // Admin: delete a session by ID
  public shared ({ caller }) func deleteSession(sessionId : Nat) : async { #ok; #err : Text } {
    if (not AdminLib.isAdmin(admins, caller)) {
      return #err("Unauthorized: admin only");
    };
    switch (sessions.get(sessionId)) {
      case null { #err("Session not found") };
      case (?_) {
        sessions.remove(sessionId);
        #ok;
      };
    }
  };

  // Admin: get all sessions as state views
  public query ({ caller }) func getSessions() : async [SessionTypes.SessionStateView] {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let result = List.empty<SessionTypes.SessionStateView>();
    for ((_, session) in sessions.entries()) {
      let totalQuestions = switch (questionnaires.get(session.questionnaireId)) {
        case null 0;
        case (?q) q.questions.size();
      };
      let currentRound : ?Int =
        if (session.questionRounds.size() > 0) {
          ?(session.questionRounds[session.questionRounds.size() - 1].startedAtMs)
        } else null;
      let view : SessionTypes.SessionStateView = {
        sessionId = session.id;
        questionnaireId = session.questionnaireId;
        status = session.status;
        currentQuestionIndex = session.currentQuestionIndex;
        currentQuestionStartedAtMs = currentRound;
        totalQuestions;
        playerCount = session.players.size();
      };
      result.add(view);
    };
    result.toArray()
  };
};
