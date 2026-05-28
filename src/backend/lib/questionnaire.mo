import Map "mo:core/Map";
import Types "../types/questionnaire";
import CommonTypes "../types/common";
import Array "mo:core/Array";

module {
  public func createQuestionnaire(
    questionnaires : Map.Map<Nat, Types.Questionnaire>,
    nextId : Nat,
    title : Text,
    description : Text,
    createdBy : Principal,
    questions : [Types.Question],
    presetSize : CommonTypes.QuestionnaireSize,
    now : CommonTypes.Timestamp,
  ) : Nat {
    let q : Types.Questionnaire = {
      id = nextId;
      title;
      description;
      createdBy;
      createdAt = now;
      questions;
      presetSize;
      creatorNickname = "";
      shares = [];
      adminShare = #none;
      editedBy = null;
      editedByNickname = null;
      editedAt = null;
    };
    questionnaires.add(nextId, q);
    nextId
  };

  public func updateQuestionnaire(
    questionnaires : Map.Map<Nat, Types.Questionnaire>,
    id : Nat,
    title : Text,
    description : Text,
    questions : [Types.Question],
    presetSize : CommonTypes.QuestionnaireSize,
    editedBy : Principal,
    editedByNickname : Text,
    now : CommonTypes.Timestamp,
  ) : Bool {
    switch (questionnaires.get(id)) {
      case (?existing) {
        questionnaires.add(id, {
          existing with
          title;
          description;
          questions;
          presetSize;
          editedBy = ?editedBy;
          editedByNickname = ?editedByNickname;
          editedAt = ?now;
          // Always preserved (not in `with` overrides):
          // createdBy, createdAt, creatorNickname, shares, adminShare
        });
        true
      };
      case null false;
    }
  };

  public func deleteQuestionnaire(
    questionnaires : Map.Map<Nat, Types.Questionnaire>,
    id : Nat,
  ) : Bool {
    switch (questionnaires.get(id)) {
      case (?_) {
        questionnaires.remove(id);
        true
      };
      case null false;
    }
  };

  public func getQuestionnaire(
    questionnaires : Map.Map<Nat, Types.Questionnaire>,
    id : Nat,
  ) : ?Types.Questionnaire {
    questionnaires.get(id)
  };

  public func listQuestionnaires(
    questionnaires : Map.Map<Nat, Types.Questionnaire>,
    createdBy : ?Principal,
  ) : [Types.Questionnaire] {
    let all = questionnaires.values();
    switch (createdBy) {
      case (?p) {
        all.filter(func(q : Types.Questionnaire) : Bool { q.createdBy == p }).toArray()
      };
      case null {
        all.toArray()
      };
    }
  };

  /// Returns a new questions array where questions[questionIndex] has all image
  /// fields cleared. If questionIndex is out of bounds, returns original unchanged.
  public func clearQuestionImage(questions : [Types.Question], questionIndex : Nat) : [Types.Question] {
    if (questionIndex >= questions.size()) return questions;
    Array.tabulate<Types.Question>(questions.size(), func(i) {
      if (i == questionIndex) {
        { questions[i] with imageUrl = null; imageStorageKey = null; imageSizeBytes = null }
      } else {
        questions[i]
      }
    })
  };

  /// Returns ImageMeta for each question that has an imageStorageKey or imageUrl.
  public func getImagesFromQuestions(questions : [Types.Question]) : [Types.ImageMeta] {
    var result : [Types.ImageMeta] = [];
    var i = 0;
    for (q in questions.vals()) {
      let hasImage = switch (q.imageStorageKey) {
        case (?_) true;
        case null {
          switch (q.imageUrl) {
            case (?_) true;
            case null false;
          }
        };
      };
      if (hasImage) {
        let meta : Types.ImageMeta = {
          questionIndex = i;
          questionText = q.text;
          imageUrl = q.imageUrl;
          imageStorageKey = q.imageStorageKey;
          fileSizeBytes = q.imageSizeBytes;
          uploadedAt = null;
        };
        result := Array.tabulate<Types.ImageMeta>(result.size() + 1, func(j) {
          if (j < result.size()) result[j] else meta
        });
      };
      i += 1;
    };
    result
  };
};

