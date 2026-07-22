import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface SessionStateView {
    status: SessionStatus;
    playerCount: bigint;
    currentQuestionStartedAtMs?: bigint;
    questionnaireId: bigint;
    totalQuestions: bigint;
    sessionId: bigint;
    currentQuestionIndex: bigint;
}
export interface LeaderboardEntry {
    nickname: string;
    rank: bigint;
    score: bigint;
}
export type Timestamp = bigint;
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface QuestionnaireShare {
    accessType: SharePermission;
    principalId: string;
}
export interface AiGenerateRequest {
    numChoices: bigint;
    topic: string;
    clarifications: Array<[string, string]>;
    timeLimitSeconds: bigint;
    presetSize: QuestionnaireSize;
    answerType: AnswerType;
}
export interface QuestionnaireMetadata {
    id: bigint;
    title: string;
    shares: Array<QuestionnaireShare>;
    createdAt: Timestamp;
    createdBy: Principal;
    description: string;
    creatorNickname: string;
    presetSize: QuestionnaireSize;
    adminShare: AdminShareType;
    editedByNickname?: string;
    editedAt?: Timestamp;
    editedBy?: Principal;
    questionCount: bigint;
}
export interface AiProviderStatus {
    activeProvider?: AiProvider;
    providers: Array<{
        provider: AiProvider;
        hasKey: boolean;
    }>;
}
export interface ImageMetaWithPreview {
    previewBytes: Uint8Array;
    createdAt: bigint;
    mimeType?: string;
    creatorNickname: string;
    questionIndex: bigint;
    questionText: string;
    questionnaireId: bigint;
    imageUrl?: string;
    storageKey?: string;
    questionnaireTitle: string;
    sizeBytes?: bigint;
    imageId: bigint;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface AnswerChoice {
    id: bigint;
    text: string;
}
export interface ScoreEntry {
    completedAt: Timestamp;
    principal?: Principal;
    nickname: string;
    rank: bigint;
    score: bigint;
    questionnaireId: bigint;
    sessionId: bigint;
}
export interface User {
    principal: Principal;
    nickname: string;
    email?: string;
}
export interface Questionnaire {
    id: bigint;
    title: string;
    shares: Array<QuestionnaireShare>;
    createdAt: Timestamp;
    createdBy: Principal;
    description: string;
    creatorNickname: string;
    presetSize: QuestionnaireSize;
    questions: Array<Question>;
    adminShare: AdminShareType;
    editedByNickname?: string;
    editedAt?: Timestamp;
    editedBy?: Principal;
}
export interface AiImageResponse {
    imageUrl: string;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface Admin {
    isFrozen: boolean;
    principal: Principal;
    name: string;
    addedAt: Timestamp;
}
export interface AiClarifyResponse {
    readyToGenerate: boolean;
    clarifyingQuestions: Array<string>;
}
export interface AiImageRequest {
    context: string;
    questionText: string;
}
export interface Question {
    id: bigint;
    correctChoiceIds: Array<bigint>;
    imageMimeType?: string;
    animationType?: string;
    text: string;
    imageStorageKey?: string;
    imageUrl?: string;
    imageSizeBytes?: bigint;
    timeLimitSeconds: bigint;
    answerType: AnswerType;
    pointMultiplier?: string;
    choices: Array<AnswerChoice>;
}
export interface ImageMeta {
    imageStorageKey?: string;
    fileSizeBytes?: bigint;
    questionIndex: bigint;
    questionText: string;
    imageUrl?: string;
    uploadedAt?: bigint;
}
export enum AdminShareType {
    none = "none",
    viewEdit = "viewEdit",
    viewOnly = "viewOnly"
}
export enum AiProvider {
    openai = "openai",
    anthropic = "anthropic",
    googleGemini = "googleGemini"
}
export enum AnswerType {
    multi = "multi",
    single = "single"
}
export enum QuestionnaireSize {
    s5 = "s5",
    s10 = "s10",
    s15 = "s15",
    s20 = "s20",
    s25 = "s25",
    s30 = "s30",
    s40 = "s40",
    s50 = "s50"
}
export enum SessionStatus {
    active = "active",
    ended = "ended",
    waiting = "waiting"
}
export enum SharePermission {
    viewEdit = "viewEdit",
    viewOnly = "viewOnly"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addAdmin(principal: Principal, name: string): Promise<void>;
    addUser(principal: Principal, nickname: string, email: string | null): Promise<void>;
    advanceQuestion(sessionId: bigint): Promise<boolean>;
    aiGenerateImage(req: AiImageRequest): Promise<AiImageResponse>;
    aiGenerateQuestionnaire(req: AiGenerateRequest): Promise<Questionnaire>;
    aiGetClarifyingQuestions(topic: string, priorClarifications: Array<[string, string]>): Promise<AiClarifyResponse>;
    createQuestionnaire(title: string, description: string, questions: Array<Question>, presetSize: QuestionnaireSize): Promise<bigint>;
    deleteQuestionImage(questionnaireId: bigint, questionIndex: bigint): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    deleteQuestionnaire(id: bigint): Promise<boolean>;
    deleteSession(sessionId: bigint): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    endSession(sessionId: bigint): Promise<boolean>;
    freezeAdmin(target: Principal): Promise<void>;
    getAiProviderStatus(): Promise<AiProviderStatus>;
    getFinalResults(sessionId: bigint): Promise<Array<LeaderboardEntry>>;
    getLeaderboard(sessionId: bigint): Promise<Array<LeaderboardEntry>>;
    getMyProfile(): Promise<User | null>;
    getMyRole(): Promise<UserRole>;
    getMyScores(): Promise<Array<ScoreEntry>>;
    getQuestionnaire(id: bigint): Promise<{
        __kind__: "ok";
        ok: Questionnaire;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getQuestionnaireAccessInfo(id: bigint): Promise<{
        __kind__: "ok";
        ok: {
            canEdit: boolean;
            canView: boolean;
        };
    } | {
        __kind__: "err";
        err: string;
    }>;
    getQuestionnaireShares(id: bigint): Promise<{
        __kind__: "ok";
        ok: Array<QuestionnaireShare>;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getSessionQuestionnaire(sessionId: bigint, questionnaireId: bigint): Promise<{
        __kind__: "ok";
        ok: Questionnaire;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getSessionState(sessionId: bigint): Promise<SessionStateView | null>;
    getSessions(): Promise<Array<SessionStateView>>;
    isAdmin(): Promise<boolean>;
    joinSession(sessionId: bigint, nickname: string): Promise<boolean>;
    joinSessionAsGuest(sessionId: bigint, guestId: string, nickname: string): Promise<boolean>;
    launchSession(questionnaireId: bigint): Promise<bigint>;
    linkImageToQuestion(questionnaireId: bigint, questionIndex: bigint, storageKey: string, sizeBytes: bigint, mimeType: string | null): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    listAdmins(): Promise<Array<Admin>>;
    listAllAccessibleImages(): Promise<Array<ImageMetaWithPreview>>;
    listAllAdmins(): Promise<Array<Admin>>;
    listQuestionnaireImages(questionnaireId: bigint): Promise<{
        __kind__: "ok";
        ok: Array<ImageMeta>;
    } | {
        __kind__: "err";
        err: string;
    }>;
    listQuestionnaires(): Promise<Array<Questionnaire>>;
    listQuestionnairesMetadata(): Promise<Array<QuestionnaireMetadata>>;
    listQuestionnairesWithAccess(): Promise<Array<{
        canEdit: boolean;
        canView: boolean;
        questionnaire: Questionnaire;
    }>>;
    persistScore(sessionId: bigint): Promise<boolean>;
    removeAdmin(principal: Principal): Promise<void>;
    removeAiProviderConfig(provider: AiProvider): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    revokeAdminShare(id: bigint): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    revokeQuestionnaireShare(id: bigint, principalId: string): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    searchUsers(term: string): Promise<Array<User>>;
    setActiveAiProvider(provider: AiProvider): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    setAiProviderConfig(provider: AiProvider, apiKey: string): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    setApiKey(key: string): Promise<void>;
    shareQuestionnaireWithAllAdmins(id: bigint, accessType: SharePermission): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    shareQuestionnaireWithPrincipal(id: bigint, principalId: string, accessType: SharePermission): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    submitAnswer(sessionId: bigint, questionId: bigint, choiceIds: Array<bigint>, answeredAtMs: bigint): Promise<boolean>;
    submitAnswerAsGuest(sessionId: bigint, guestId: string, questionId: bigint, choiceIds: Array<bigint>, answeredAtMs: bigint): Promise<boolean>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    unfreezeAdmin(target: Principal): Promise<void>;
    updateQuestionnaire(id: bigint, title: string, description: string, questions: Array<Question>, presetSize: QuestionnaireSize): Promise<boolean>;
    upsertMyProfile(nickname: string, email: string | null): Promise<void>;
}
