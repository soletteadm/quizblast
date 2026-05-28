import CommonTypes "common";
import PermTypes "questionnaire-permissions";

module {
  public type AnswerType = { #single; #multi };

  public type AnswerChoice = {
    id : Nat;
    text : Text;
  };

  public type Question = {
    id : Nat;
    text : Text;
    answerType : AnswerType;
    choices : [AnswerChoice];   // 2-5 choices
    correctChoiceIds : [Nat];
    timeLimitSeconds : Nat;
    imageUrl : ?Text;
    // Reveal animation type: "fade" | "rollTopBottom" | "rollBottomTop" | "rollRightLeft" | "rollLeftRight" | "patchReveal" | null
    animationType : ?Text;
    // Point multiplier: "normal" (1x), "bonus" (2x), "booster" (3x). null = normal.
    pointMultiplier : ?Text;
    // Object-storage key (blob hash as hex text) for user-uploaded images.
    // null = no uploaded image (imageUrl may still have an AI-generated URL).
    imageStorageKey : ?Text;
    // File size in bytes for uploaded images (null if unknown or AI-generated).
    imageSizeBytes : ?Nat;
  };

  // Image metadata returned by listQuestionnaireImages / listAllAccessibleImages
  public type ImageMeta = {
    questionIndex : Nat;
    questionText : Text;
    imageUrl : ?Text;
    imageStorageKey : ?Text;
    fileSizeBytes : ?Nat;
    uploadedAt : ?Int; // null — not tracked separately; reserved for future use
  };

  // Grouped image list for listAllAccessibleImages
  public type QuestionnaireImageGroup = {
    questionnaireId : Nat;
    questionnaireTitle : Text;
    creatorNickname : Text;
    images : [ImageMeta];
  };

  public type Questionnaire = {
    id : Nat;
    title : Text;
    description : Text;
    createdBy : Principal;
    createdAt : CommonTypes.Timestamp;
    questions : [Question];
    presetSize : CommonTypes.QuestionnaireSize;
    // Access control fields (added in questionnaire-permissions domain)
    creatorNickname : Text;                              // display name of creator; empty string if unknown
    shares : [PermTypes.QuestionnaireShare];             // per-principal share list; default []
    adminShare : PermTypes.AdminShareType;               // admin-wide share setting; default #none
    // Edit tracking — null if the questionnaire has never been edited
    editedBy : ?Principal;
    editedByNickname : ?Text;
    editedAt : ?CommonTypes.Timestamp;
  };

  // Lightweight metadata type — no questions, no image data
  public type QuestionnaireMetadata = {
    id : Nat;
    title : Text;
    description : Text;
    createdBy : Principal;
    creatorNickname : Text;
    createdAt : CommonTypes.Timestamp;
    editedAt : ?CommonTypes.Timestamp;
    editedBy : ?Principal;
    editedByNickname : ?Text;
    questionCount : Nat;
    presetSize : CommonTypes.QuestionnaireSize;
    shares : [PermTypes.QuestionnaireShare];
    adminShare : PermTypes.AdminShareType;
  };

  // AI generation types
  public type AiGenerateRequest = {
    topic : Text;
    clarifications : [(Text, Text)]; // (question, answer) pairs
    presetSize : CommonTypes.QuestionnaireSize;
    answerType : AnswerType;
    numChoices : Nat; // 2-5
    timeLimitSeconds : Nat;
  };

  public type AiClarifyResponse = {
    clarifyingQuestions : [Text];
    readyToGenerate : Bool;
  };

  public type AiGenerateResponse = {
    questionnaire : Questionnaire;
  };

  public type AiImageRequest = {
    questionText : Text;
    context : Text;
  };

  public type AiImageResponse = {
    imageUrl : Text;
  };
};
