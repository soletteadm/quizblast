import type { Principal } from "@icp-sdk/core/principal";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SessionStatus } from "../types";

export interface SessionStore {
  // Session identity
  sessionId: bigint | null;
  questionnaireId: bigint | null;
  playerType: "authenticated" | "guest" | null;
  principal: Principal | null;
  guestId: string | null;
  nickname: string | null;

  // Game state
  currentQuestionIndex: bigint;
  score: number;
  submittedAnswers: Record<string, bigint[]>; // questionId -> choiceIds

  // Session status cache
  sessionStatus: SessionStatus | null;
  totalQuestions: bigint;
  playerCount: bigint;

  // Actions
  setSessionId: (id: bigint) => void;
  setQuestionnaireId: (id: bigint) => void;
  setPlayerIdentity: (
    type: "authenticated" | "guest",
    nickname: string,
    principal?: Principal,
    guestId?: string,
  ) => void;
  setScore: (score: number) => void;
  setCurrentQuestionIndex: (idx: bigint) => void;
  submitAnswer: (questionId: bigint, choiceIds: bigint[]) => void;
  setSessionStatus: (
    status: SessionStatus,
    totalQuestions: bigint,
    playerCount: bigint,
  ) => void;
  reset: () => void;
  generateGuestId: () => string;
}

const defaultState = {
  sessionId: null,
  questionnaireId: null,
  playerType: null,
  principal: null,
  guestId: null,
  nickname: null,
  currentQuestionIndex: 0n,
  score: 0,
  submittedAnswers: {},
  sessionStatus: null,
  totalQuestions: 0n,
  playerCount: 0n,
};

// BigInt-safe JSON helpers for persist middleware
function replacer(_key: string, value: unknown): unknown {
  if (typeof value === "bigint") return { __bigint__: value.toString() };
  return value;
}

function reviver(_key: string, value: unknown): unknown {
  if (
    value !== null &&
    typeof value === "object" &&
    "__bigint__" in (value as Record<string, unknown>)
  ) {
    return BigInt((value as Record<string, string>).__bigint__);
  }
  return value;
}

// Custom BigInt-safe localStorage storage for Zustand persist
const bigintStorage = {
  getItem: (name: string): string | null => {
    const str = localStorage.getItem(name);
    return str ?? null;
  },
  setItem: (name: string, value: string) => {
    // value is already serialised by the default serializer — we re-serialize with BigInt support
    try {
      const parsed = JSON.parse(value) as unknown;
      localStorage.setItem(name, JSON.stringify(parsed, replacer));
    } catch {
      localStorage.setItem(name, value);
    }
  },
  removeItem: (name: string) => {
    localStorage.removeItem(name);
  },
};

// Parse stored JSON with BigInt revival
function parseStored(str: string): unknown {
  try {
    return JSON.parse(str, reviver);
  } catch {
    return null;
  }
}

export const useSessionStore = create<SessionStore>()(
  persist(
    (set, get) => ({
      ...defaultState,

      setSessionId: (id) => set({ sessionId: id }),

      setQuestionnaireId: (id) => set({ questionnaireId: id }),

      setPlayerIdentity: (type, nickname, principal, guestId) =>
        set({
          playerType: type,
          nickname,
          principal: principal ?? null,
          guestId: guestId ?? null,
        }),

      setScore: (score) => set({ score }),

      setCurrentQuestionIndex: (idx) => set({ currentQuestionIndex: idx }),

      submitAnswer: (questionId, choiceIds) =>
        set((state) => ({
          submittedAnswers: {
            ...state.submittedAnswers,
            [questionId.toString()]: choiceIds,
          },
        })),

      setSessionStatus: (status, totalQuestions, playerCount) =>
        set({ sessionStatus: status, totalQuestions, playerCount }),

      reset: () => set(defaultState),

      generateGuestId: () => {
        const existing = get().guestId;
        if (existing) return existing;
        const id = `guest_${Math.random().toString(36).slice(2, 10)}_${Date.now()}`;
        set({ guestId: id });
        return id;
      },
    }),
    {
      name: "quizblast_session",
      // Only persist the fields players need to survive a page refresh
      partialize: (state) => ({
        sessionId: state.sessionId,
        questionnaireId: state.questionnaireId,
        playerType: state.playerType,
        guestId: state.guestId,
        nickname: state.nickname,
        score: state.score,
        // Persist submitted answers so a refreshed player can't double-submit
        submittedAnswers: state.submittedAnswers,
      }),
      storage: {
        getItem: (name) => {
          const str = bigintStorage.getItem(name);
          if (!str) return null;
          return parseStored(str) as ReturnType<typeof JSON.parse>;
        },
        setItem: (name, value) => {
          bigintStorage.setItem(name, JSON.stringify(value, replacer));
        },
        removeItem: (name) => {
          bigintStorage.removeItem(name);
        },
      },
    },
  ),
);
