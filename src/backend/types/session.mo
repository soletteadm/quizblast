import CommonTypes "common";
import UserTypes "user";

module {
  public type SessionStatus = { #waiting; #active; #ended };

  public type PlayerAnswer = {
    questionId : Nat;
    choiceIds : [Nat];
    answeredAtMs : Int; // epoch ms — used for Kahoot-style faster-answer scoring
  };

  public type SessionPlayer = {
    identity : UserTypes.PlayerIdentity;
    nickname : Text;
    score : Nat;
    rank : Nat;
    answeredQuestions : [PlayerAnswer];
  };

  // Per-question timing info stored server-side
  public type QuestionRound = {
    questionId : Nat;
    startedAtMs : Int; // epoch ms when admin released this question
  };

  public type Session = {
    id : Nat;
    questionnaireId : Nat;
    status : SessionStatus;
    currentQuestionIndex : Nat;
    questionRounds : [QuestionRound]; // history of released questions
    players : [SessionPlayer];
    startedAt : ?CommonTypes.Timestamp;
    endedAt : ?CommonTypes.Timestamp;
  };

  // Leaderboard entry (public view)
  public type LeaderboardEntry = {
    nickname : Text;
    score : Nat;
    rank : Nat;
  };

  // Final score entry persisted for logged-in players
  public type ScoreEntry = {
    nickname : Text;
    principal : ?Principal;
    score : Nat;
    rank : Nat;
    sessionId : Nat;
    questionnaireId : Nat;
    completedAt : CommonTypes.Timestamp;
  };

  // What the client sees for an active session question
  public type SessionStateView = {
    sessionId : Nat;
    questionnaireId : Nat;
    status : SessionStatus;
    currentQuestionIndex : Nat;
    currentQuestionStartedAtMs : ?Int;
    totalQuestions : Nat;
    playerCount : Nat;
  };
};
