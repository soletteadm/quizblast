import Map "mo:core/Map";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Types "../types/session";
import QTypes "../types/questionnaire";
import UserTypes "../types/user";
import CommonTypes "../types/common";
import Debug "mo:core/Debug";
import Int "mo:core/Int";

module {

  // ── helpers ──────────────────────────────────────────────────────────────

  func identityEq(a : UserTypes.PlayerIdentity, b : UserTypes.PlayerIdentity) : Bool {
    switch (a, b) {
      case (#registered(pa), #registered(pb)) { pa == pb };
      case (#guest(ga), #guest(gb)) { ga == gb };
      case _ false;
    }
  };

  // Kahoot-style score for one correctly answered question.
  // pointMultiplier: "normal"=1x, "bonus"=2x, "booster"=3x
  func calcScore(
    timeLimitSeconds : Nat,
    questionStartedAtMs : Int,
    answeredAtMs : Int,
    pointMultiplier : Text,
  ) : Nat {
    let timeLimitMs : Int = timeLimitSeconds * 1000;
    let elapsed : Int = answeredAtMs - questionStartedAtMs;

    // Speed factor: 1000 base points, scaled by time remaining
    let remaining : Int = timeLimitMs - elapsed;
    let clamped : Int = if (remaining < 0) 0 else if (remaining > timeLimitMs) timeLimitMs else remaining;
    let basePoints : Nat = 500 + (500 * clamped / timeLimitMs).toNat();

    // Apply multiplier
    let multiplied : Nat = switch (pointMultiplier) {
      case "bonus"   { basePoints * 2 };
      case "booster" { basePoints * 3 };
      case _         { basePoints };
    };
    multiplied
  };

  // Replace all players in a session with an updated list
  func putSession(
    sessions : Map.Map<Nat, Types.Session>,
    session : Types.Session,
  ) {
    sessions.add(session.id, session);
  };

  // ── public functions ──────────────────────────────────────────────────────

  public func launchSession(
    sessions : Map.Map<Nat, Types.Session>,
    nextId : Nat,
    questionnaireId : Nat,
    _questionnaire : QTypes.Questionnaire,
    now : CommonTypes.Timestamp,
  ) : Nat {
    let session : Types.Session = {
      id = nextId;
      questionnaireId;
      status = #waiting;
      currentQuestionIndex = 0;
      questionRounds = [];
      players = [];
      startedAt = ?now;
      endedAt = null;
    };
    sessions.add(nextId, session);
    nextId
  };

  public func advanceQuestion(
    sessions : Map.Map<Nat, Types.Session>,
    sessionId : Nat,
    nowMs : Int,
  ) : Bool {
    switch (sessions.get(sessionId)) {
      case null false;
      case (?session) {
        // Determine next index
        let nextIndex = if (session.status == #waiting) {
          // First advance: activate session at question 0
          0
        } else {
          session.currentQuestionIndex + 1
        };

        // Look up the question for this index via questionRounds length
        // We just record the round; the questionnaire is fetched by the API layer
        let round : Types.QuestionRound = {
          questionId = nextIndex; // index used as questionId placeholder; real questionId comes from questionnaire
          startedAtMs = nowMs;
        };
        let updatedRounds = session.questionRounds.concat([round]);
        putSession(sessions, {
          session with
          status = #active;
          currentQuestionIndex = nextIndex;
          questionRounds = updatedRounds;
        });
        true
      };
    }
  };

  // advanceQuestion with actual questionId from questionnaire
  public func advanceQuestionWithId(
    sessions : Map.Map<Nat, Types.Session>,
    sessionId : Nat,
    nowMs : Int,
    questionId : Nat,
  ) : Bool {
    switch (sessions.get(sessionId)) {
      case null false;
      case (?session) {
        let nextIndex = if (session.status == #waiting) 0
                        else session.currentQuestionIndex + 1;

        let round : Types.QuestionRound = {
          questionId;
          startedAtMs = nowMs;
        };
        let updatedRounds = session.questionRounds.concat([round]);
        putSession(sessions, {
          session with
          status = #active;
          currentQuestionIndex = nextIndex;
          questionRounds = updatedRounds;
        });
        true
      };
    }
  };

  public func endSession(
    sessions : Map.Map<Nat, Types.Session>,
    sessionId : Nat,
    now : CommonTypes.Timestamp,
  ) : Bool {
    switch (sessions.get(sessionId)) {
      case null false;
      case (?session) {
        putSession(sessions, { session with status = #ended; endedAt = ?now });
        true
      };
    }
  };

  public func getSession(
    sessions : Map.Map<Nat, Types.Session>,
    sessionId : Nat,
  ) : ?Types.Session {
    sessions.get(sessionId)
  };

  public func getSessionStateView(
    sessions : Map.Map<Nat, Types.Session>,
    sessionId : Nat,
    totalQuestions : Nat,
  ) : ?Types.SessionStateView {
    switch (sessions.get(sessionId)) {
      case null null;
      case (?session) {
        let currentRound : ?Int =
          if (session.questionRounds.size() > 0) {
            ?(session.questionRounds[session.questionRounds.size() - 1].startedAtMs)
          } else null;
        ?{
          sessionId;
          questionnaireId = session.questionnaireId;
          status = session.status;
          currentQuestionIndex = session.currentQuestionIndex;
          currentQuestionStartedAtMs = currentRound;
          totalQuestions;
          playerCount = session.players.size();
        }
      };
    }
  };

  public func joinSession(
    sessions : Map.Map<Nat, Types.Session>,
    sessionId : Nat,
    identity : UserTypes.PlayerIdentity,
    nickname : Text,
  ) : Bool {
    switch (sessions.get(sessionId)) {
      case null false;
      case (?session) {
        if (session.status == #ended) return false;
        // Idempotent: don't add duplicate
        let exists = session.players.any(func(p : Types.SessionPlayer) : Bool {
          identityEq(p.identity, identity)
        });
        if (exists) return true;
        let player : Types.SessionPlayer = {
          identity;
          nickname;
          score = 0;
          rank = 0;
          answeredQuestions = [];
        };
        putSession(sessions, {
          session with
          players = session.players.concat([player])
        });
        true
      };
    }
  };

  public func submitAnswer(
    sessions : Map.Map<Nat, Types.Session>,
    sessionId : Nat,
    identity : UserTypes.PlayerIdentity,
    questionId : Nat,
    choiceIds : [Nat],
    answeredAtMs : Int,
    questionnaire : QTypes.Questionnaire,
  ) : Bool {
    switch (sessions.get(sessionId)) {
      case null false;
      case (?session) {
        if (session.status != #active) return false;

        // Find the question in questionnaire
        let questionOpt = questionnaire.questions.find(func(q : QTypes.Question) : Bool {
          q.id == questionId
        });
        let question = switch (questionOpt) {
          case null { return false };
          case (?q) q;
        };

        // Find the round for this question to get startedAtMs
        let roundOpt = session.questionRounds.find(func(r : Types.QuestionRound) : Bool {
          r.questionId == questionId
        });
        let startedAtMs = switch (roundOpt) {
          case null { return false };
          case (?r) r.startedAtMs;
        };

        // Check if answer is correct
        let isCorrect = (
          switch (question.answerType) {
            case (#single) {
              choiceIds.size() == 1 and
              question.correctChoiceIds.size() == 1 and
              choiceIds[0] == question.correctChoiceIds[0]
            };
            case (#multi) {
              // All correct choices must be selected and no wrong ones
              let correct = question.correctChoiceIds;
              choiceIds.size() == correct.size() and
              correct.all(func(c : Nat) : Bool {
                choiceIds.any(func(s : Nat) : Bool { s == c })
              })
            };
          }
        );

        let gained = if (isCorrect) {
          calcScore(question.timeLimitSeconds, startedAtMs, answeredAtMs, switch (question.pointMultiplier) { case null "normal"; case (?m) m })
        } else 0;

        // Update the player
        let newPlayers = session.players.map(
          func(p : Types.SessionPlayer) : Types.SessionPlayer {
            if (identityEq(p.identity, identity)) {
              // Skip if already answered this question
              let alreadyAnswered = p.answeredQuestions.any(func(a : Types.PlayerAnswer) : Bool {
                a.questionId == questionId
              });
              if (alreadyAnswered) return p;
              let answer : Types.PlayerAnswer = {
                questionId;
                choiceIds;
                answeredAtMs;
              };
              { p with
                score = p.score + gained;
                answeredQuestions = p.answeredQuestions.concat([answer]);
              }
            } else p
          }
        );
        putSession(sessions, { session with players = newPlayers });
        true
      };
    }
  };

  public func computeRanks(
    sessions : Map.Map<Nat, Types.Session>,
    sessionId : Nat,
  ) : () {
    switch (sessions.get(sessionId)) {
      case null {};
      case (?session) {
        // Sort players by score descending
        let sorted = session.players.sort(
          func(a : Types.SessionPlayer, b : Types.SessionPlayer) : Order.Order {
            if (a.score > b.score) #less
            else if (a.score < b.score) #greater
            else #equal
          }
        );
        // Assign ranks (ties get same rank)
        var currentRank = 1;
        var lastScore : ?Nat = null;
        let ranked = sorted.mapEntries(
          func(p : Types.SessionPlayer, i : Nat) : Types.SessionPlayer {
            let assignedRank = switch (lastScore) {
              case (?ls) {
                if (p.score == ls) currentRank
                else {
                  currentRank := i + 1;
                  currentRank
                }
              };
              case null { currentRank };
            };
            lastScore := ?p.score;
            { p with rank = assignedRank }
          }
        );
        putSession(sessions, { session with players = ranked });
      };
    }
  };

  public func getLeaderboard(
    sessions : Map.Map<Nat, Types.Session>,
    sessionId : Nat,
  ) : [Types.LeaderboardEntry] {
    switch (sessions.get(sessionId)) {
      case null [];
      case (?session) {
        let sorted = session.players.sort(
          func(a : Types.SessionPlayer, b : Types.SessionPlayer) : Order.Order {
            if (a.score > b.score) #less
            else if (a.score < b.score) #greater
            else #equal
          }
        );
        sorted.mapEntries(
          func(p : Types.SessionPlayer, i : Nat) : Types.LeaderboardEntry {
            { nickname = p.nickname; score = p.score; rank = i + 1 }
          }
        )
      };
    }
  };

  public func getFinalResults(
    sessions : Map.Map<Nat, Types.Session>,
    sessionId : Nat,
  ) : [Types.LeaderboardEntry] {
    // Same as leaderboard but only meaningful after session ended
    getLeaderboard(sessions, sessionId)
  };
};
