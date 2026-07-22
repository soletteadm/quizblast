import { createActor } from "@/backend";
import { AnswerType, QuestionnaireSize } from "@/backend";
import { QuestionImageUpload } from "@/components/shared/QuestionImageUpload";
import { isValidImageUrl, useObjectStorage } from "@/hooks/useObjectStorage";
import { cn } from "@/lib/utils";
import type { AnimationType, PointMultiplier } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Bot,
  ChevronRight,
  Loader2,
  Plus,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

// ─── Types ───────────────────────────────────────────────────────────────────

type EntryMode = "ai" | "manual";
type WizardStep = "topic" | "clarify" | "generating";

interface ManualChoice {
  id: number;
  text: string;
  isCorrect: boolean;
}

interface ManualQuestion {
  id: number;
  text: string;
  imageUrl: string;
  imageStorageKey?: string;
  imageSizeBytes?: number;
  imageMimeType?: string;
  timeLimitSeconds: number;
  answerType: AnswerType;
  choices: ManualChoice[];
  animationType: AnimationType | null;
  pointMultiplier: PointMultiplier;
}

interface ConversationMessage {
  role: "ai" | "user";
  content: string;
}

interface ValidationErrors {
  title?: string;
  questions?: Record<
    number,
    { text?: string; choices?: string; correct?: string }
  >;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function friendlyAiError(err: unknown): string {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === "string"
        ? err
        : String(err);
  const msg = raw.toLowerCase();
  if (
    msg.includes("no content field found") ||
    msg.includes("no choices array found") ||
    msg.includes("failed to parse ai response")
  ) {
    return "Could not get a response from OpenAI. Please check your API key in Settings — it may be invalid, expired, or missing.";
  }
  if (msg.includes("api key") || msg.includes("invalid_api_key")) {
    return "Your OpenAI API key is invalid or not set. Go to Settings to update it.";
  }
  if (msg.includes("quota") || msg.includes("insufficient_quota")) {
    return "Your OpenAI quota is exhausted. Check your OpenAI billing page.";
  }
  if (msg.includes("rate_limit")) {
    return "OpenAI rate limit hit. Please wait a moment and try again.";
  }
  return `AI error: ${raw}`;
}

function presetSizeFromCount(count: number): QuestionnaireSize {
  if (count <= 5) return QuestionnaireSize.s5;
  if (count <= 10) return QuestionnaireSize.s10;
  if (count <= 15) return QuestionnaireSize.s15;
  if (count <= 20) return QuestionnaireSize.s20;
  if (count <= 25) return QuestionnaireSize.s25;
  if (count <= 30) return QuestionnaireSize.s30;
  if (count <= 40) return QuestionnaireSize.s40;
  return QuestionnaireSize.s50;
}

function makeBlankChoice(id: number): ManualChoice {
  return { id, text: "", isCorrect: false };
}

function makeBlankQuestion(id: number): ManualQuestion {
  return {
    id,
    text: "",
    imageUrl: "",
    timeLimitSeconds: 30,
    answerType: AnswerType.single,
    choices: [makeBlankChoice(1), makeBlankChoice(2)],
    animationType: null,
    pointMultiplier: "normal",
  };
}

const SIZES: QuestionnaireSize[] = [
  QuestionnaireSize.s5,
  QuestionnaireSize.s10,
  QuestionnaireSize.s15,
  QuestionnaireSize.s20,
  QuestionnaireSize.s25,
  QuestionnaireSize.s30,
  QuestionnaireSize.s40,
  QuestionnaireSize.s50,
];

const SIZE_LABELS: Record<QuestionnaireSize, string> = {
  [QuestionnaireSize.s5]: "5",
  [QuestionnaireSize.s10]: "10",
  [QuestionnaireSize.s15]: "15",
  [QuestionnaireSize.s20]: "20",
  [QuestionnaireSize.s25]: "25",
  [QuestionnaireSize.s30]: "30",
  [QuestionnaireSize.s40]: "40",
  [QuestionnaireSize.s50]: "50",
};

// ─── Manual Question Card ─────────────────────────────────────────────────────

interface QuestionCardProps {
  question: ManualQuestion;
  index: number;
  errors?: { text?: string; choices?: string; correct?: string };
  onChange: (q: ManualQuestion) => void;
  onDelete: () => void;
}

function QuestionCard({
  question,
  index,
  errors,
  onChange,
  onDelete,
}: QuestionCardProps) {
  const { uploadFile, getImageUrl: _getImageUrl } = useObjectStorage();
  const [isUploading, setIsUploading] = useState(false);
  // _getImageUrl kept to ensure single hook instance; child component resolves URL itself.
  let nextChoiceId = Math.max(...question.choices.map((c) => c.id), 0) + 1;

  const updateChoice = (choiceId: number, patch: Partial<ManualChoice>) => {
    onChange({
      ...question,
      choices: question.choices.map((c) =>
        c.id === choiceId ? { ...c, ...patch } : c,
      ),
    });
  };

  const addChoice = () => {
    onChange({
      ...question,
      choices: [...question.choices, makeBlankChoice(nextChoiceId++)],
    });
  };

  const removeChoice = (choiceId: number) => {
    if (question.choices.length <= 2) return;
    onChange({
      ...question,
      choices: question.choices.filter((c) => c.id !== choiceId),
    });
  };

  const handleCorrectToggle = (choiceId: number) => {
    if (question.answerType === AnswerType.single) {
      onChange({
        ...question,
        choices: question.choices.map((c) => ({
          ...c,
          isCorrect: c.id === choiceId,
        })),
      });
    } else {
      updateChoice(choiceId, {
        isCorrect: !question.choices.find((c) => c.id === choiceId)?.isCorrect,
      });
    }
  };

  const handleAnswerTypeChange = (t: AnswerType) => {
    onChange({
      ...question,
      answerType: t,
      choices:
        t === AnswerType.single
          ? question.choices.map((c, i) => ({ ...c, isCorrect: i === 0 }))
          : question.choices.map((c) => ({ ...c, isCorrect: false })),
    });
  };

  const handleImageUpload = async (file: File) => {
    setIsUploading(true);
    // Show a local blob preview immediately.
    const localBlobUrl = URL.createObjectURL(file);
    onChange({
      ...question,
      imageUrl: localBlobUrl,
      imageSizeBytes: file.size,
      imageMimeType: file.type,
    });
    try {
      const hashUint8Array = await uploadFile(file);
      const storageKey = JSON.stringify(Array.from(hashUint8Array));

      // Persist the storage key immediately — keep the blob as visible URL.
      // QuestionImageUpload will resolve the permanent URL via its own
      // cancellable retry loop once isUploading becomes false.
      onChange({
        ...question,
        imageStorageKey: storageKey,
        imageUrl: localBlobUrl,
        imageSizeBytes: file.size,
        imageMimeType: file.type,
      });
    } catch (err) {
      URL.revokeObjectURL(localBlobUrl);
      onChange({ ...question, imageUrl: "", imageStorageKey: undefined });
      toast.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      // Clear uploading flag — child component handles URL resolution.
      setIsUploading(false);
    }
  };

  return (
    <div
      className="bg-card border border-border rounded-2xl overflow-hidden"
      data-ocid={`manual.question_card.${index + 1}`}
    >
      {/* Card Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
        <span className="text-sm font-bold text-primary">
          Question {index + 1}
        </span>
        <button
          type="button"
          onClick={onDelete}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-smooth"
          aria-label={`Delete question ${index + 1}`}
          data-ocid={`manual.delete_button.${index + 1}`}
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Question text */}
        <div className="space-y-1.5">
          <label
            htmlFor={`question-text-${index}`}
            className="text-xs font-medium text-muted-foreground"
          >
            Question Text
          </label>
          <textarea
            id={`question-text-${index}`}
            value={question.text}
            onChange={(e) => onChange({ ...question, text: e.target.value })}
            placeholder="Enter your question"
            rows={2}
            className={cn(
              "w-full px-3 py-2.5 rounded-xl bg-background border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth resize-none text-sm",
              errors?.text ? "border-destructive" : "border-border",
            )}
            data-ocid={`manual.question_text.${index + 1}`}
          />
          {errors?.text && (
            <p
              className="text-xs text-destructive"
              data-ocid={`manual.question_text.${index + 1}.field_error`}
            >
              {errors.text}
            </p>
          )}
        </div>

        {/* Answer Type Toggle */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Answer Type
          </span>
          <div className="flex gap-2">
            {([AnswerType.single, AnswerType.multi] as AnswerType[]).map(
              (t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleAnswerTypeChange(t)}
                  className={cn(
                    "flex-1 py-1.5 rounded-lg text-xs font-bold transition-smooth",
                    question.answerType === t
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80",
                  )}
                  data-ocid={`manual.answer_type_${t}.${index + 1}`}
                >
                  {t === AnswerType.single
                    ? "Single Answer"
                    : "Multiple Answers"}
                </button>
              ),
            )}
          </div>
        </div>

        {/* Answer Choices */}
        <div className="space-y-2">
          <span className="text-xs font-medium text-muted-foreground">
            Answer Choices{" "}
            <span className="text-muted-foreground/60">
              (
              {question.answerType === AnswerType.single
                ? "select the correct one"
                : "check all correct ones"}
              )
            </span>
          </span>
          <div className="space-y-2">
            {question.choices.map((choice, ci) => (
              <div key={choice.id} className="flex items-center gap-2">
                {/* Correct toggle */}
                <button
                  type="button"
                  onClick={() => handleCorrectToggle(choice.id)}
                  aria-label={`Mark choice ${ci + 1} as ${choice.isCorrect ? "incorrect" : "correct"}`}
                  className={cn(
                    "shrink-0 w-5 h-5 rounded transition-smooth border-2",
                    question.answerType === AnswerType.single
                      ? "rounded-full"
                      : "rounded",
                    choice.isCorrect
                      ? "bg-primary border-primary"
                      : "bg-background border-border hover:border-primary/60",
                  )}
                  data-ocid={`manual.choice_correct.${index + 1}.${ci + 1}`}
                >
                  {choice.isCorrect && (
                    <svg
                      viewBox="0 0 10 10"
                      className="w-full h-full p-0.5 text-primary-foreground"
                      fill="currentColor"
                      aria-hidden="true"
                      role="presentation"
                    >
                      {question.answerType === AnswerType.single ? (
                        <circle cx="5" cy="5" r="3" />
                      ) : (
                        <path
                          d="M1.5 5l2.5 2.5 4.5-4.5"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          fill="none"
                          strokeLinecap="round"
                        />
                      )}
                    </svg>
                  )}
                </button>

                {/* Text input */}
                <input
                  type="text"
                  value={choice.text}
                  onChange={(e) =>
                    updateChoice(choice.id, { text: e.target.value })
                  }
                  placeholder={`Choice ${ci + 1}`}
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-smooth"
                  data-ocid={`manual.choice_text.${index + 1}.${ci + 1}`}
                />

                {/* Remove choice */}
                <button
                  type="button"
                  onClick={() => removeChoice(choice.id)}
                  disabled={question.choices.length <= 2}
                  className="shrink-0 p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 disabled:opacity-30 disabled:cursor-not-allowed transition-smooth"
                  aria-label={`Remove choice ${ci + 1}`}
                  data-ocid={`manual.remove_choice.${index + 1}.${ci + 1}`}
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
          {errors?.choices && (
            <p
              className="text-xs text-destructive"
              data-ocid={`manual.choices.${index + 1}.field_error`}
            >
              {errors.choices}
            </p>
          )}
          {errors?.correct && (
            <p
              className="text-xs text-destructive"
              data-ocid={`manual.correct.${index + 1}.field_error`}
            >
              {errors.correct}
            </p>
          )}
          <button
            type="button"
            onClick={addChoice}
            className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 font-medium transition-smooth"
            data-ocid={`manual.add_choice.${index + 1}`}
          >
            <Plus size={13} />
            Add Choice
          </button>
        </div>

        {/* Image Upload */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Question Image (optional)
          </span>
          <QuestionImageUpload
            imageUrl={question.imageUrl || undefined}
            imageStorageKey={question.imageStorageKey}
            onUpload={handleImageUpload}
            onRemove={() => {
              onChange({
                ...question,
                imageUrl: "",
                imageStorageKey: undefined,
                imageSizeBytes: undefined,
                imageMimeType: undefined,
              });
            }}
            isUploading={isUploading}
            index={index}
            ocidPrefix="manual"
          />
        </div>

        {/* Timer */}
        <div className="space-y-1.5">
          <label
            htmlFor={`timer-q-${index}`}
            className="text-xs font-medium text-muted-foreground"
          >
            Time limit (seconds):{" "}
            <strong className="text-foreground">
              {question.timeLimitSeconds}s
            </strong>
          </label>
          <input
            id={`timer-q-${index}`}
            type="range"
            min={5}
            max={120}
            step={5}
            value={question.timeLimitSeconds}
            onChange={(e) =>
              onChange({
                ...question,
                timeLimitSeconds: Number(e.target.value),
              })
            }
            className="w-full accent-primary"
            data-ocid={`manual.timer.${index + 1}`}
          />
          <div className="flex justify-between text-xs text-muted-foreground/60">
            <span>5s</span>
            <span>120s</span>
          </div>
        </div>

        {/* Animation Type */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Image Reveal Animation
          </span>
          {!question.imageUrl && (
            <p className="text-xs text-muted-foreground/60 italic">
              Add an image to enable animations
            </p>
          )}
          <select
            value={question.animationType ?? ""}
            disabled={!question.imageUrl}
            onChange={(e) =>
              onChange({
                ...question,
                animationType: (e.target.value as AnimationType) || null,
              })
            }
            className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-smooth disabled:opacity-40 disabled:cursor-not-allowed"
            data-ocid={`manual.animation_type.${index + 1}`}
          >
            <option value="">None</option>
            <option value="fade">Fade In</option>
            <option value="rollTopBottom">Roll Top → Bottom</option>
            <option value="rollBottomTop">Roll Bottom → Top</option>
            <option value="rollRightLeft">Roll Right → Left</option>
            <option value="rollLeftRight">Roll Left → Right</option>
            <option value="patchReveal">Patch Reveal</option>
          </select>
        </div>

        {/* Point Multiplier */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Point Multiplier
          </span>
          <div className="flex gap-2">
            {(
              [
                { value: "normal", label: "Normal", sub: "1×", cls: "" },
                { value: "bonus", label: "Bonus", sub: "2×", cls: "bonus" },
                {
                  value: "booster",
                  label: "Booster",
                  sub: "3×",
                  cls: "booster",
                },
              ] as Array<{
                value: PointMultiplier;
                label: string;
                sub: string;
                cls: string;
              }>
            ).map(({ value, label, sub, cls }) => (
              <button
                key={value}
                type="button"
                onClick={() =>
                  onChange({ ...question, pointMultiplier: value })
                }
                className={cn(
                  "flex-1 flex flex-col items-center py-2 px-1 rounded-xl text-xs font-bold border-2 transition-smooth",
                  question.pointMultiplier === value
                    ? cls === "bonus"
                      ? "bg-amber-500/20 border-amber-500 text-amber-600 dark:text-amber-400"
                      : cls === "booster"
                        ? "bg-orange-500/20 border-orange-500 text-orange-600 dark:text-orange-400"
                        : "bg-primary/15 border-primary text-primary"
                    : "bg-background border-border text-muted-foreground hover:border-border/80",
                )}
                data-ocid={`manual.point_multiplier_${value}.${index + 1}`}
              >
                <span>{label}</span>
                <span className="text-[10px] opacity-70">{sub}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function NewQuestionnairePage() {
  const navigate = useNavigate();
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  // ── Shared state ──
  const [mode, setMode] = useState<EntryMode>("ai");

  // ── AI wizard state ──
  const [step, setStep] = useState<WizardStep>("topic");
  const [topic, setTopic] = useState("");
  const [clarifications, setClarifications] = useState<Array<[string, string]>>(
    [],
  );
  const [pendingAnswers, setPendingAnswers] = useState<Record<string, string>>(
    {},
  );
  const [clarifyQuestions, setClarifyQuestions] = useState<string[]>([]);
  const [conversation, setConversation] = useState<ConversationMessage[]>([]);
  const [presetSize, setPresetSize] = useState<QuestionnaireSize>(
    QuestionnaireSize.s10,
  );
  const [answerType, setAnswerType] = useState<AnswerType>(AnswerType.single);
  const [numChoices, setNumChoices] = useState(4);
  const [timeLimit, setTimeLimit] = useState(30);
  const [aiError, setAiError] = useState<string | null>(null);

  // ── Manual builder state ──
  const [manualTitle, setManualTitle] = useState("");
  const [manualDescription, setManualDescription] = useState("");
  const [manualQuestions, setManualQuestions] = useState<ManualQuestion[]>([
    makeBlankQuestion(1),
  ]);
  const [manualError, setManualError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>(
    {},
  );
  let nextQId = Math.max(...manualQuestions.map((q) => q.id), 0) + 1;

  // ── Mode switch ──
  const handleModeSwitch = (newMode: EntryMode) => {
    if (newMode === mode) return;
    setMode(newMode);
    // Reset AI state
    setStep("topic");
    setTopic("");
    setClarifications([]);
    setPendingAnswers({});
    setClarifyQuestions([]);
    setConversation([]);
    setAiError(null);
    // Reset manual state
    setManualTitle("");
    setManualDescription("");
    setManualQuestions([makeBlankQuestion(1)]);
    setManualError(null);
    setValidationErrors({});
  };

  // ── AI mutations ──
  const clarifyMutation = useMutation({
    mutationFn: async (priorClarifications: Array<[string, string]>) => {
      if (!actor) throw new Error("No actor");
      try {
        const result = await actor.aiGetClarifyingQuestions(
          topic,
          priorClarifications,
        );
        console.log(
          "[QuizBlast AI] aiGetClarifyingQuestions raw response:",
          JSON.stringify(result, null, 2),
        );
        return result;
      } catch (err) {
        console.error("[QuizBlast AI] aiGetClarifyingQuestions error:", err);
        throw err;
      }
    },
    onSuccess: (res) => {
      setAiError(null);
      if (res.readyToGenerate) {
        setStep("generating");
        generateMutation.mutate();
      } else {
        setClarifyQuestions(res.clarifyingQuestions);
        setConversation((prev) => [
          ...prev,
          {
            role: "ai" as const,
            content: res.clarifyingQuestions.join("\n\n"),
          },
        ]);
        setStep("clarify");
      }
    },
    onError: (err: unknown) => {
      const raw =
        err instanceof Error
          ? err.message
          : typeof err === "string"
            ? err
            : String(err);
      console.error("[QuizBlast AI] Error details:", err);
      console.error("[QuizBlast AI] Raw error message:", raw);
      setAiError(friendlyAiError(err));
      if (step === "generating") setStep("topic");
    },
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      try {
        const payload = {
          topic,
          clarifications,
          presetSize,
          answerType,
          numChoices: BigInt(numChoices),
          timeLimitSeconds: BigInt(timeLimit),
        };
        console.log(
          "[QuizBlast AI] Sending aiGenerateQuestionnaire request:",
          JSON.stringify({
            topic,
            clarifications,
            presetSize,
            answerType,
            numChoices,
            timeLimit,
          }),
        );
        const q = await actor.aiGenerateQuestionnaire(payload);
        console.log(
          "[QuizBlast AI] aiGenerateQuestionnaire raw response:",
          JSON.stringify(q, null, 2),
        );
        const id = await actor.createQuestionnaire(
          q.title,
          q.description,
          q.questions,
          q.presetSize,
        );
        return id;
      } catch (err) {
        console.error("[QuizBlast AI] aiGenerateQuestionnaire error:", err);
        throw err;
      }
    },
    onSuccess: () => {
      setAiError(null);
      queryClient.invalidateQueries({ queryKey: ["questionnaires"] });
      navigate({ to: "/admin/questionnaires" });
    },
    onError: (err: unknown) => {
      console.error("[QuizBlast AI] Error details:", err);
      setAiError(friendlyAiError(err));
      setStep("topic");
    },
  });

  const handleTopicSubmit = () => {
    if (!topic.trim()) return;
    console.log("[QuizBlast AI] Starting clarification with topic:", topic, {
      presetSize,
      answerType,
      numChoices,
      timeLimit,
    });
    setAiError(null);
    setConversation([{ role: "user", content: `Topic: ${topic}` }]);
    clarifyMutation.mutate([]);
  };

  const handleClarifySubmit = () => {
    setAiError(null);
    const newClarifications: Array<[string, string]> = clarifyQuestions.map(
      (q) => [q, pendingAnswers[q] ?? ""],
    );
    const userSummary = clarifyQuestions
      .map((q) => `${q}\n→ ${pendingAnswers[q] ?? ""}`)
      .join("\n\n");
    setConversation((prev) => [
      ...prev,
      { role: "user", content: userSummary },
    ]);
    const allClarifications = [...clarifications, ...newClarifications];
    console.log("[QuizBlast AI] Submitting clarifications:", allClarifications);
    setClarifications(allClarifications);
    setPendingAnswers({});
    clarifyMutation.mutate(allClarifications);
  };

  // ── Manual save ──
  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      const questions = manualQuestions.map((q, qi) => ({
        id: BigInt(qi + 1),
        text: q.text,
        imageUrl: q.imageUrl || undefined,
        timeLimitSeconds: BigInt(q.timeLimitSeconds),
        answerType: q.answerType,
        choices: q.choices.map((c, ci) => ({
          id: BigInt(ci + 1),
          text: c.text,
        })),
        correctChoiceIds: q.choices
          .map((c, ci) => (c.isCorrect ? BigInt(ci + 1) : null))
          .filter((id): id is bigint => id !== null),
        animationType: q.animationType ?? undefined,
        pointMultiplier: q.pointMultiplier,
        imageSizeBytes: q.imageSizeBytes ? BigInt(q.imageSizeBytes) : undefined,
        imageStorageKey: q.imageStorageKey,
      }));
      const size = presetSizeFromCount(manualQuestions.length);
      const newId = await actor.createQuestionnaire(
        manualTitle.trim(),
        manualDescription.trim(),
        questions,
        size,
      );
      // Link uploaded images to the new questionnaire
      const linkActor = actor as unknown as {
        linkImageToQuestion: (
          questionnaireId: bigint,
          questionIndex: bigint,
          storageKey: string,
          sizeBytes: bigint,
          mimeType: string,
        ) => Promise<{ __kind__: string; err?: string }>;
      };
      for (let i = 0; i < manualQuestions.length; i++) {
        const q = manualQuestions[i];
        if (q.imageStorageKey && q.imageSizeBytes && q.imageMimeType) {
          try {
            const linkResult = await linkActor.linkImageToQuestion(
              newId,
              BigInt(i),
              q.imageStorageKey,
              BigInt(q.imageSizeBytes),
              q.imageMimeType,
            );
            if (linkResult && linkResult.__kind__ === "err") {
              toast.error(
                `Question ${i + 1} image could not be saved: ${linkResult.err}`,
              );
            }
          } catch (linkErr) {
            toast.error(
              `Question ${i + 1} image link failed: ${linkErr instanceof Error ? linkErr.message : String(linkErr)}`,
            );
          }
        }
      }
      return newId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["questionnaires"] });
      navigate({ to: "/admin/questionnaires" });
    },
    onError: (err: unknown) => {
      const raw = err instanceof Error ? err.message : String(err);
      setManualError(`Failed to save: ${raw}`);
    },
  });

  const validateManual = (): boolean => {
    const errors: ValidationErrors = {};
    if (!manualTitle.trim()) {
      errors.title = "Title is required.";
    }
    const qErrors: ValidationErrors["questions"] = {};
    manualQuestions.forEach((q, i) => {
      const qErr: { text?: string; choices?: string; correct?: string } = {};
      if (!q.text.trim()) qErr.text = "Question text is required.";
      const filledChoices = q.choices.filter((c) => c.text.trim());
      if (filledChoices.length < 2)
        qErr.choices = "At least 2 choices are required.";
      const hasCorrect = q.choices.some((c) => c.isCorrect);
      if (!hasCorrect) qErr.correct = "Mark at least one correct answer.";
      if (Object.keys(qErr).length > 0) qErrors[i] = qErr;
    });
    if (Object.keys(qErrors).length > 0) errors.questions = qErrors;
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleManualSave = () => {
    setManualError(null);
    if (!validateManual()) return;
    saveMutation.mutate();
  };

  const updateQuestion = (index: number, q: ManualQuestion) => {
    setManualQuestions((prev) =>
      prev.map((item, i) => (i === index ? q : item)),
    );
  };

  const deleteQuestion = (index: number) => {
    if (manualQuestions.length <= 1) return;
    setManualQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const addQuestion = () => {
    setManualQuestions((prev) => [...prev, makeBlankQuestion(nextQId++)]);
  };

  // ─────────────────────────────────────────────────────────────────────────────

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto pb-24 md:pb-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          type="button"
          onClick={() => navigate({ to: "/admin/questionnaires" })}
          className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-smooth"
          data-ocid="new_questionnaire.back_button"
          aria-label="Go back"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            New Questionnaire
          </h1>
          <p className="text-sm text-muted-foreground">
            {mode === "ai"
              ? "AI-assisted quiz creation"
              : "Build your quiz manually"}
          </p>
        </div>
      </div>

      {/* Mode Toggle */}
      <div
        className="flex gap-1 p-1 bg-muted rounded-xl mb-6"
        role="tablist"
        aria-label="Creation mode"
        data-ocid="new_questionnaire.mode_toggle"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "ai"}
          onClick={() => handleModeSwitch("ai")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-bold transition-smooth",
            mode === "ai"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
          data-ocid="new_questionnaire.ai_mode_tab"
        >
          <Sparkles size={15} />
          AI-Powered
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "manual"}
          onClick={() => handleModeSwitch("manual")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-bold transition-smooth",
            mode === "manual"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
          data-ocid="new_questionnaire.manual_mode_tab"
        >
          <Plus size={15} />
          Manual Entry
        </button>
      </div>

      {/* ── AI MODE ── */}
      {mode === "ai" && (
        <>
          {/* Topic step */}
          {step === "topic" && (
            <div className="space-y-5" data-ocid="new_questionnaire.topic_step">
              <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2 text-primary font-medium">
                  <Bot size={18} />
                  <span>What topic would you like to quiz on?</span>
                </div>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" &&
                    !clarifyMutation.isPending &&
                    topic.trim() &&
                    handleTopicSubmit()
                  }
                  placeholder="e.g. European History, Space Exploration, JavaScript..."
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth"
                  data-ocid="new_questionnaire.topic_input"
                />
              </div>

              <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
                <p className="text-sm font-medium text-foreground">
                  Quiz Settings
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5 col-span-2">
                    <span className="text-xs text-muted-foreground">
                      Number of Questions
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {SIZES.map((s) => (
                        <button
                          type="button"
                          key={s}
                          onClick={() => setPresetSize(s)}
                          className={cn(
                            "px-2.5 py-1 rounded-lg text-sm font-bold transition-smooth",
                            presetSize === s
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground hover:bg-muted/80",
                          )}
                          data-ocid={`new_questionnaire.size_${SIZE_LABELS[s]}_toggle`}
                        >
                          {SIZE_LABELS[s]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-xs text-muted-foreground">
                      Answer Type
                    </span>
                    <div className="flex gap-2">
                      {[AnswerType.single, AnswerType.multi].map((t) => (
                        <button
                          type="button"
                          key={t}
                          onClick={() => setAnswerType(t)}
                          className={cn(
                            "flex-1 px-3 py-1.5 rounded-lg text-sm font-bold transition-smooth",
                            answerType === t
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground hover:bg-muted/80",
                          )}
                          data-ocid={`new_questionnaire.answer_type_${t}_toggle`}
                        >
                          {t === AnswerType.single ? "Single" : "Multi"}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="num-choices-range"
                      className="text-xs text-muted-foreground block"
                    >
                      Choices per question:{" "}
                      <strong className="text-foreground">{numChoices}</strong>
                    </label>
                    <input
                      id="num-choices-range"
                      type="range"
                      min={2}
                      max={6}
                      value={numChoices}
                      onChange={(e) => setNumChoices(Number(e.target.value))}
                      className="w-full accent-primary"
                      data-ocid="new_questionnaire.num_choices_input"
                    />
                  </div>
                  <div className="space-y-1.5 col-span-2">
                    <label
                      htmlFor="time-limit-range"
                      className="text-xs text-muted-foreground block"
                    >
                      Time per question:{" "}
                      <strong className="text-foreground">{timeLimit}s</strong>
                    </label>
                    <input
                      id="time-limit-range"
                      type="range"
                      min={10}
                      max={120}
                      step={5}
                      value={timeLimit}
                      onChange={(e) => setTimeLimit(Number(e.target.value))}
                      className="w-full accent-primary"
                      data-ocid="new_questionnaire.time_limit_input"
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleTopicSubmit}
                disabled={!topic.trim() || clarifyMutation.isPending}
                className="w-full min-h-14 flex items-center justify-center gap-3 bg-primary text-primary-foreground rounded-xl font-display font-bold text-lg hover:opacity-90 disabled:opacity-50 transition-smooth"
                data-ocid="new_questionnaire.start_button"
              >
                {clarifyMutation.isPending ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <ChevronRight size={20} />
                )}
                {clarifyMutation.isPending ? "Thinking…" : "Continue"}
              </button>

              {aiError && (
                <div
                  className="flex items-start gap-3 bg-destructive/10 border border-destructive/40 rounded-xl p-4 text-sm text-destructive"
                  data-ocid="new_questionnaire.error_state"
                >
                  <span className="font-bold shrink-0">Error:</span>
                  <span className="break-words min-w-0">{aiError}</span>
                </div>
              )}
            </div>
          )}

          {/* Clarify step */}
          {step === "clarify" && (
            <div
              className="space-y-4"
              data-ocid="new_questionnaire.clarify_step"
            >
              <div className="space-y-3">
                {conversation.map((msg, idx) => (
                  <div
                    key={`msg-${msg.role}-${msg.content.slice(0, 20)}-${idx}`}
                    className={cn(
                      "rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-line",
                      msg.role === "ai"
                        ? "bg-primary/10 border border-primary/30 text-foreground"
                        : "bg-muted text-muted-foreground ml-6",
                    )}
                    data-ocid={`new_questionnaire.conversation.${idx + 1}`}
                  >
                    {msg.role === "ai" && (
                      <div className="flex items-center gap-1.5 text-primary text-xs font-bold mb-2">
                        <Bot size={13} />
                        AI Assistant
                      </div>
                    )}
                    {msg.content}
                  </div>
                ))}
              </div>

              <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
                {clarifyQuestions.map((q, idx) => (
                  <div
                    key={`clarify-${q.slice(0, 20)}`}
                    className="space-y-1.5"
                  >
                    <label
                      htmlFor={`clarify-q-${idx}`}
                      className="text-sm font-medium text-foreground"
                    >
                      {q}
                    </label>
                    <input
                      id={`clarify-q-${idx}`}
                      type="text"
                      value={pendingAnswers[q] ?? ""}
                      onChange={(e) =>
                        setPendingAnswers((prev) => ({
                          ...prev,
                          [q]: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth"
                      placeholder="Your answer…"
                      data-ocid={`new_questionnaire.clarify_input.${idx + 1}`}
                    />
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleClarifySubmit}
                disabled={clarifyMutation.isPending}
                className="w-full min-h-14 flex items-center justify-center gap-3 bg-primary text-primary-foreground rounded-xl font-display font-bold text-lg hover:opacity-90 disabled:opacity-50 transition-smooth"
                data-ocid="new_questionnaire.clarify_submit_button"
              >
                {clarifyMutation.isPending ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <Send size={20} />
                )}
                {clarifyMutation.isPending ? "Processing…" : "Submit Answers"}
              </button>

              {aiError && (
                <div
                  className="flex items-start gap-3 bg-destructive/10 border border-destructive/40 rounded-xl p-4 text-sm text-destructive"
                  data-ocid="new_questionnaire.error_state"
                >
                  <span className="font-bold shrink-0">Error:</span>
                  <span className="break-words min-w-0">{aiError}</span>
                </div>
              )}
            </div>
          )}

          {/* Generating step */}
          {step === "generating" && (
            <div
              className="flex flex-col items-center justify-center py-20 text-center"
              data-ocid="new_questionnaire.generating_state"
            >
              <div className="relative w-20 h-20 mb-6">
                <div className="w-20 h-20 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles size={24} className="text-primary" />
                </div>
              </div>
              <h3 className="font-display font-bold text-xl text-foreground mb-2">
                Generating your quiz…
              </h3>
              <p className="text-muted-foreground text-sm max-w-xs">
                AI is crafting your questionnaire. This may take a moment.
              </p>
              {generateMutation.isError && (
                <div className="mt-6 space-y-3">
                  <p
                    className="text-destructive text-sm"
                    data-ocid="new_questionnaire.error_state"
                  >
                    Something went wrong. Please try again.
                  </p>
                  <button
                    type="button"
                    onClick={() => generateMutation.mutate()}
                    className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-smooth"
                  >
                    Retry
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ── MANUAL MODE ── */}
      {mode === "manual" && (
        <div className="space-y-5" data-ocid="new_questionnaire.manual_section">
          {/* Metadata */}
          <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
            <p className="text-sm font-bold text-foreground">
              Questionnaire Details
            </p>
            <div className="space-y-1.5">
              <label
                htmlFor="manual-title"
                className="text-xs font-medium text-muted-foreground"
              >
                Title <span className="text-destructive">*</span>
              </label>
              <input
                id="manual-title"
                type="text"
                value={manualTitle}
                onChange={(e) => setManualTitle(e.target.value)}
                placeholder="Questionnaire title"
                className={cn(
                  "w-full px-4 py-3 rounded-xl bg-background border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth",
                  validationErrors.title
                    ? "border-destructive"
                    : "border-border",
                )}
                data-ocid="manual.title_input"
              />
              {validationErrors.title && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="manual.title_input.field_error"
                >
                  {validationErrors.title}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="manual-desc"
                className="text-xs font-medium text-muted-foreground"
              >
                Description{" "}
                <span className="text-muted-foreground/60">(optional)</span>
              </label>
              <textarea
                id="manual-desc"
                value={manualDescription}
                onChange={(e) => setManualDescription(e.target.value)}
                placeholder="Optional description"
                rows={2}
                className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth resize-none text-sm"
                data-ocid="manual.description_input"
              />
            </div>
          </div>

          {/* Question Cards */}
          <div className="space-y-4" data-ocid="manual.questions_list">
            {manualQuestions.map((q, i) => (
              <QuestionCard
                key={q.id}
                question={q}
                index={i}
                errors={validationErrors.questions?.[i]}
                onChange={(updated) => updateQuestion(i, updated)}
                onDelete={() => deleteQuestion(i)}
              />
            ))}
          </div>

          {/* Add Question */}
          <button
            type="button"
            onClick={addQuestion}
            className="w-full flex items-center justify-center gap-2 py-3.5 border-2 border-dashed border-border rounded-2xl text-sm font-bold text-muted-foreground hover:border-primary/50 hover:text-primary hover:bg-primary/5 transition-smooth"
            data-ocid="manual.add_question_button"
          >
            <Plus size={16} />
            Add Question
          </button>

          {/* Error */}
          {manualError && (
            <div
              className="flex items-start gap-3 bg-destructive/10 border border-destructive/40 rounded-xl p-4 text-sm text-destructive"
              data-ocid="manual.error_state"
            >
              <span className="font-bold shrink-0">Error:</span>
              <span className="break-words min-w-0">{manualError}</span>
            </div>
          )}

          {/* Save */}
          <button
            type="button"
            onClick={handleManualSave}
            disabled={saveMutation.isPending}
            className="w-full min-h-14 flex items-center justify-center gap-3 bg-primary text-primary-foreground rounded-xl font-display font-bold text-lg hover:opacity-90 disabled:opacity-50 transition-smooth"
            data-ocid="manual.save_button"
          >
            {saveMutation.isPending ? (
              <Loader2 size={20} className="animate-spin" />
            ) : null}
            {saveMutation.isPending ? "Saving…" : "Save Questionnaire"}
          </button>
        </div>
      )}
    </div>
  );
}
