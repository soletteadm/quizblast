import List "mo:core/List";
import Array "mo:core/Array";
import Types "../types/session";
import CommonTypes "../types/common";

module {
  public func persistScore(
    scores : List.List<Types.ScoreEntry>,
    entry : Types.ScoreEntry,
  ) : () {
    scores.add(entry)
  };

  public func getScoresByPrincipal(
    scores : List.List<Types.ScoreEntry>,
    principal : Principal,
  ) : [Types.ScoreEntry] {
    scores.filter(func(s) {
      switch (s.principal) {
        case (?p) p == principal;
        case null false;
      }
    }).toArray()
  };

  public func getScoresBySession(
    scores : List.List<Types.ScoreEntry>,
    sessionId : Nat,
  ) : [Types.ScoreEntry] {
    scores.filter(func(s) { s.sessionId == sessionId }).toArray()
  };
};
