import List "mo:core/List";
import Map "mo:core/Map";

import AdminTypes "types/admin";
import UserTypes "types/user";
import QTypes "types/questionnaire";
import SessionTypes "types/session";
import CommonTypes "types/common";

import AdminApi "mixins/admin-api";
import UserApi "mixins/user-api";
import QuestionnaireApi "mixins/questionnaire-api";
import SessionApi "mixins/session-api";
import AiConfigApi "mixins/ai-config-api";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";















actor {
  // --- Stable state ---
  let admins = List.empty<AdminTypes.Admin>();
  let users = List.empty<UserTypes.User>();
  let questionnaires = Map.empty<Nat, QTypes.Questionnaire>();
  // Mutable counter cells (single-element List used as a mutable Nat)
  let nextQuestionnaireIdCell = List.singleton<Nat>(1);
  let sessions = Map.empty<Nat, SessionTypes.Session>();
  let nextSessionIdCell = List.singleton<Nat>(1);
  let scores = List.empty<SessionTypes.ScoreEntry>();
  // OpenAI API key stored as a single-element List cell (empty = not configured)
  // Kept for backward compatibility — setAiProviderConfig also updates this cell.
  let openAiApiKeyCell = List.singleton("");

  // AI provider configs keyed by provider text key (e.g. "openai")
  let aiProviderConfigs = Map.empty<Text, CommonTypes.AiProviderConfig>();
  // Active provider key cell: empty = none selected, one element = active provider key
  let activeAiProviderCell = List.empty<Text>();

  // --- Mixin inclusions ---
  include AdminApi(admins);
  include UserApi(users, admins);
  include QuestionnaireApi(questionnaires, nextQuestionnaireIdCell, admins, openAiApiKeyCell, users);
  include SessionApi(sessions, nextSessionIdCell, questionnaires, scores, admins);
  include AiConfigApi(admins, aiProviderConfigs, activeAiProviderCell, openAiApiKeyCell);
  include MixinObjectStorage();
};
