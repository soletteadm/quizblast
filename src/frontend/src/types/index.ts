import type { Principal } from "@icp-sdk/core/principal";
import {
  AdminShareType,
  AiProvider,
  AnswerType,
  QuestionnaireSize,
  SessionStatus,
  SharePermission,
} from "../backend";

export type { Principal };

// Re-export backend enums
export {
  AdminShareType,
  AiProvider,
  AnswerType,
  QuestionnaireSize,
  SessionStatus,
  SharePermission,
};

// Re-export backend interfaces
export type {
  AnswerChoice,
  AiClarifyResponse,
  AiGenerateRequest,
  AiImageRequest,
  AiImageResponse,
  AiProviderStatus,
  Admin,
  LeaderboardEntry,
  Question,
  Questionnaire,
  QuestionnaireShare,
  ScoreEntry,
  SessionStateView,
  Timestamp,
  User,
} from "../backend";

// Frontend-only types
export type AnimationType =
  | "fade"
  | "rollTopBottom"
  | "rollBottomTop"
  | "rollRightLeft"
  | "rollLeftRight"
  | "patchReveal"
  | null;

export type PointMultiplier = "normal" | "bonus" | "booster";

export interface PlayerIdentity {
  type: "authenticated" | "guest";
  principal?: Principal;
  guestId?: string;
  nickname: string;
}

export type AnswerShapeVariant = "triangle" | "diamond" | "circle" | "square";

export interface AnswerButtonConfig {
  color: string;
  shape: AnswerShapeVariant;
}

export const ANSWER_BUTTON_CONFIGS: AnswerButtonConfig[] = [
  { color: "bg-[oklch(0.55_0.22_305)]", shape: "triangle" },
  { color: "bg-[oklch(0.55_0.22_230)]", shape: "diamond" },
  { color: "bg-[oklch(0.65_0.20_60)]", shape: "circle" },
  { color: "bg-[oklch(0.55_0.22_15)]", shape: "square" },
];

export const QUESTIONNAIRE_SIZE_LABELS: Record<QuestionnaireSize, number> = {
  [QuestionnaireSize.s5]: 5,
  [QuestionnaireSize.s10]: 10,
  [QuestionnaireSize.s15]: 15,
  [QuestionnaireSize.s20]: 20,
  [QuestionnaireSize.s25]: 25,
  [QuestionnaireSize.s30]: 30,
  [QuestionnaireSize.s40]: 40,
  [QuestionnaireSize.s50]: 50,
};
