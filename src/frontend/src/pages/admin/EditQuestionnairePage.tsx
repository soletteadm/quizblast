import { createActor } from "@/backend";
import { AnswerType, QuestionnaireSize } from "@/backend";
import { QuestionImageUpload } from "@/components/shared/QuestionImageUpload";
import { isValidImageUrl, useObjectStorage } from "@/hooks/useObjectStorage";
import { cn } from "@/lib/utils";
import type { AnimationType, PointMultiplier } from "@/types";
import type { AiImageRequest, Question, Questionnaire } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Loader2,
  Lock,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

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

type EditableQuestion = Omit<
  Question,
  "id" | "timeLimitSeconds" | "animationType" | "pointMultiplier"
> & {
  id: bigint;
  timeLimitSeconds: number;
  animationType: AnimationType;
  pointMultiplier: PointMultiplier;
};

function toEditable(q: Question): EditableQuestion {
  return {
    id: q.id,
    text: q.text,
    choices: q.choices,
    correctChoiceIds: q.correctChoiceIds,
    answerType: q.answerType,
    imageUrl: q.imageUrl,
    imageStorageKey: q.imageStorageKey,
    timeLimitSeconds: Number(q.timeLimitSeconds),
    animationType: (q.animationType as AnimationType | undefined) ?? null,
    pointMultiplier:
      (q.pointMultiplier as PointMultiplier | undefined) ?? "normal",
  };
}

function fromEditable(q: EditableQuestion): Question {
  return {
    ...q,
    timeLimitSeconds: BigInt(q.timeLimitSeconds),
    animationType: q.animationType ?? undefined,
    pointMultiplier: q.pointMultiplier,
  };
}

// ── Image section ─────────────────────────────────────────────────────────────

interface QuestionImageSectionProps {
  questionText: string;
  questionnaireTitle: string;
  imageUrl: string | undefined;
  imageStorageKey?: string;
  index: number;
  questionnaireId: string;
  /** Single batched callback so that clearing all image fields is one atomic state update. */
  onImageChange: (patch: {
    imageUrl?: string;
    imageStorageKey?: string;
    imageSizeBytes?: number;
  }) => void;
  viewOnly?: boolean;
}

function QuestionImageSection({
  questionText,
  questionnaireTitle,
  imageUrl,
  imageStorageKey,
  index,
  questionnaireId,
  onImageChange,
  viewOnly = false,
}: QuestionImageSectionProps) {
  const { actor } = useActor(createActor);
  const { uploadFile } = useObjectStorage();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async (file: File) => {
    setIsUploading(true);
    // Show a local blob preview immediately so the user sees the image right away.
    const localBlobUrl = URL.createObjectURL(file);
    onImageChange({ imageUrl: localBlobUrl, imageSizeBytes: file.size });
    try {
      const hashUint8Array = await uploadFile(file);
      const storageKey = JSON.stringify(Array.from(hashUint8Array));

      // Persist the storage key immediately so the question carries it on save.
      // Keep localBlobUrl as the visible image — QuestionImageUpload will
      // resolve the permanent storage URL via its own retry loop once
      // isUploading becomes false (below).
      onImageChange({
        imageUrl: localBlobUrl,
        imageStorageKey: storageKey,
        imageSizeBytes: file.size,
      });

      // Link the uploaded image to this question in the backend (fire-and-forget).
      if (actor) {
        (
          actor as unknown as {
            linkImageToQuestion: (
              questionnaireId: bigint,
              questionIndex: bigint,
              storageKey: string,
              sizeBytes: bigint,
              mimeType: string,
            ) => Promise<{ __kind__: string; err?: string }>;
          }
        )
          .linkImageToQuestion(
            BigInt(questionnaireId),
            BigInt(index),
            storageKey,
            BigInt(file.size),
            file.type,
          )
          .catch(() => {
            // Silently ignore — image is saved; key persisted on questionnaire save.
          });
      }
    } catch (err) {
      // Actual upload failure — clear the optimistic local preview.
      URL.revokeObjectURL(localBlobUrl);
      onImageChange({
        imageUrl: undefined,
        imageStorageKey: undefined,
        imageSizeBytes: undefined,
      });
      const msg = err instanceof Error ? err.message : "Image upload failed";
      toast.error(msg);
    } finally {
      // Clear the uploading flag — QuestionImageUpload's useEffect will now
      // run its own cancellable retry loop to resolve the permanent URL.
      setIsUploading(false);
    }
  };

  const handleAiGenerate = async () => {
    if (!actor) {
      toast.error("Not connected");
      return;
    }
    if (!questionText.trim()) {
      toast.error("Add question text first");
      return;
    }
    setIsGenerating(true);
    try {
      const req: AiImageRequest = {
        questionText: questionText.trim(),
        context: questionnaireTitle.trim() || "quiz",
      };
      const res = await actor.aiGenerateImage(req);
      onImageChange({ imageUrl: res.imageUrl });
      toast.success("Image generated!");
    } catch {
      toast.error("Image generation failed");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      className="space-y-2"
      data-ocid={`edit_questionnaire.image_section.${index + 1}`}
    >
      <QuestionImageUpload
        imageUrl={imageUrl}
        imageStorageKey={imageStorageKey}
        onUpload={handleUpload}
        onRemove={() => {
          onImageChange({
            imageUrl: undefined,
            imageStorageKey: undefined,
            imageSizeBytes: undefined,
          });
        }}
        disabled={viewOnly}
        isUploading={isUploading}
        index={index}
        ocidPrefix="edit_questionnaire"
      />
      {!viewOnly && !imageUrl && !imageStorageKey && (
        <button
          type="button"
          onClick={handleAiGenerate}
          disabled={isGenerating}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-smooth border",
            isGenerating
              ? "bg-primary/10 border-primary/30 text-primary opacity-70 cursor-wait"
              : "bg-primary/10 hover:bg-primary/20 border-primary/30 text-primary",
          )}
          data-ocid={`edit_questionnaire.ai_generate_image_button.${index + 1}`}
        >
          {isGenerating ? (
            <Loader2 size={12} className="animate-spin" />
          ) : (
            <Sparkles size={12} />
          )}
          {isGenerating ? "Generating\u2026" : "Generate with AI"}
        </button>
      )}
    </div>
  );
}

// ── Question editor ───────────────────────────────────────────────────────────

interface QuestionEditorProps {
  question: EditableQuestion;
  index: number;
  questionnaireId: string;
  questionnaireTitle: string;
  onChange: (q: EditableQuestion) => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  isFirst: boolean;
  isLast: boolean;
  viewOnly?: boolean;
}

function QuestionEditor({
  question,
  index,
  questionnaireId,
  questionnaireTitle,
  onChange,
  onDelete,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
  viewOnly = false,
}: QuestionEditorProps) {
  const toggleCorrect = (choiceId: bigint) => {
    const isCorrect = question.correctChoiceIds.includes(choiceId);
    if (question.answerType === AnswerType.single) {
      onChange({ ...question, correctChoiceIds: isCorrect ? [] : [choiceId] });
    } else {
      onChange({
        ...question,
        correctChoiceIds: isCorrect
          ? question.correctChoiceIds.filter((id) => id !== choiceId)
          : [...question.correctChoiceIds, choiceId],
      });
    }
  };

  const updateChoiceText = (choiceId: bigint, text: string) => {
    onChange({
      ...question,
      choices: question.choices.map((c) =>
        c.id === choiceId ? { ...c, text } : c,
      ),
    });
  };

  const addChoice = () => {
    const newId = BigInt(question.choices.length + 1);
    onChange({
      ...question,
      choices: [...question.choices, { id: newId, text: "" }],
    });
  };

  const removeChoice = (choiceId: bigint) => {
    onChange({
      ...question,
      choices: question.choices.filter((c) => c.id !== choiceId),
      correctChoiceIds: question.correctChoiceIds.filter(
        (id) => id !== choiceId,
      ),
    });
  };

  return (
    <div
      className="bg-card border border-border rounded-2xl overflow-hidden"
      data-ocid={`edit_questionnaire.question.${index + 1}`}
    >
      {/* Question header */}
      <div className="flex items-center gap-2 px-4 py-3 bg-muted/30 border-b border-border">
        <span className="text-xs font-bold text-muted-foreground w-6 text-center">
          {index + 1}
        </span>
        <div className="flex-1 min-w-0">
          <input
            type="text"
            value={question.text}
            onChange={
              viewOnly
                ? undefined
                : (e) => onChange({ ...question, text: e.target.value })
            }
            readOnly={viewOnly}
            placeholder="Question text…"
            className={cn(
              "w-full bg-transparent text-sm font-medium text-foreground placeholder:text-muted-foreground focus:outline-none",
              viewOnly && "cursor-default select-text",
            )}
            data-ocid={`edit_questionnaire.question_text.${index + 1}`}
          />
        </div>
        {!viewOnly && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onMoveUp}
              disabled={isFirst}
              className="p-1 rounded text-muted-foreground hover:text-foreground disabled:opacity-30 transition-smooth"
              aria-label="Move up"
            >
              <ChevronUp size={14} />
            </button>
            <button
              type="button"
              onClick={onMoveDown}
              disabled={isLast}
              className="p-1 rounded text-muted-foreground hover:text-foreground disabled:opacity-30 transition-smooth"
              aria-label="Move down"
            >
              <ChevronDown size={14} />
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="p-1 rounded text-muted-foreground hover:text-destructive transition-smooth"
              aria-label="Delete question"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>

      <div className="p-4 space-y-3">
        {/* Image section */}
        <QuestionImageSection
          questionText={question.text}
          questionnaireTitle={questionnaireTitle}
          imageUrl={question.imageUrl}
          imageStorageKey={question.imageStorageKey}
          index={index}
          questionnaireId={questionnaireId}
          onImageChange={(patch) =>
            onChange({
              ...question,
              ...("imageUrl" in patch ? { imageUrl: patch.imageUrl } : {}),
              ...("imageStorageKey" in patch
                ? { imageStorageKey: patch.imageStorageKey }
                : {}),
              ...("imageSizeBytes" in patch &&
              patch.imageSizeBytes !== undefined
                ? { imageSizeBytes: BigInt(patch.imageSizeBytes) }
                : patch.imageSizeBytes === undefined &&
                    "imageSizeBytes" in patch
                  ? { imageSizeBytes: undefined }
                  : {}),
            })
          }
          viewOnly={viewOnly}
        />

        {/* Settings row */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Clock size={12} />
            <label htmlFor={`time-${index}`} className="sr-only">
              Time limit
            </label>
            <input
              id={`time-${index}`}
              type="number"
              min={5}
              max={300}
              value={question.timeLimitSeconds}
              onChange={
                viewOnly
                  ? undefined
                  : (e) =>
                      onChange({
                        ...question,
                        timeLimitSeconds: Number(e.target.value),
                      })
              }
              readOnly={viewOnly}
              className={cn(
                "w-14 bg-background border border-border rounded px-1.5 py-0.5 text-foreground text-center focus:outline-none focus:ring-1 focus:ring-primary",
                viewOnly && "cursor-default opacity-75",
              )}
              data-ocid={`edit_questionnaire.time_limit.${index + 1}`}
            />
            <span>sec</span>
          </div>
          <div className="flex gap-1.5">
            {[AnswerType.single, AnswerType.multi].map((t) => (
              <button
                type="button"
                key={t}
                onClick={
                  viewOnly
                    ? undefined
                    : () =>
                        onChange({
                          ...question,
                          answerType: t,
                          correctChoiceIds: [],
                        })
                }
                disabled={viewOnly}
                className={cn(
                  "px-2 py-0.5 rounded text-xs font-bold transition-smooth",
                  question.answerType === t
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80",
                  viewOnly && "pointer-events-none",
                )}
              >
                {t === AnswerType.single ? "Single" : "Multi"}
              </button>
            ))}
          </div>
        </div>

        {/* Point multiplier row */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted-foreground">Points:</span>
          {(["normal", "bonus", "booster"] as PointMultiplier[]).map((m) => (
            <button
              type="button"
              key={m}
              onClick={
                viewOnly
                  ? undefined
                  : () => onChange({ ...question, pointMultiplier: m })
              }
              disabled={viewOnly}
              className={cn(
                "px-2 py-0.5 rounded text-xs font-bold transition-smooth",
                question.pointMultiplier === m
                  ? m === "booster"
                    ? "bg-[oklch(0.65_0.22_40)] text-white"
                    : m === "bonus"
                      ? "bg-[oklch(0.72_0.21_60)] text-white"
                      : "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80",
                viewOnly && "pointer-events-none",
              )}
              data-ocid={`edit_questionnaire.multiplier_${m}.${index + 1}`}
            >
              {m === "normal"
                ? "1× Normal"
                : m === "bonus"
                  ? "⭐ 2× Bonus"
                  : "🚀 3× Booster"}
            </button>
          ))}
        </div>

        {/* Animation type row — only when image is set */}
        {question.imageUrl && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-muted-foreground">Reveal:</span>
            {(
              [
                [null, "None"],
                ["fade", "Fade"],
                ["rollTopBottom", "Top→Bottom"],
                ["rollBottomTop", "Bottom→Top"],
                ["rollRightLeft", "Right→Left"],
                ["rollLeftRight", "Left→Right"],
                ["patchReveal", "Patches"],
              ] as [AnimationType, string][]
            ).map(([val, label]) => (
              <button
                type="button"
                key={String(val)}
                onClick={
                  viewOnly
                    ? undefined
                    : () => onChange({ ...question, animationType: val })
                }
                disabled={viewOnly}
                className={cn(
                  "px-2 py-0.5 rounded text-xs font-bold transition-smooth",
                  question.animationType === val
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80",
                  viewOnly && "pointer-events-none",
                )}
                data-ocid={`edit_questionnaire.anim_${String(val) || "none"}.${index + 1}`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {/* Choices */}
        <div className="space-y-2">
          {question.choices.map((choice, ci) => {
            const isCorrect = question.correctChoiceIds.includes(choice.id);
            return (
              <div
                key={choice.id.toString()}
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-3 py-2 transition-smooth",
                  isCorrect
                    ? "border-[oklch(0.55_0.22_145)]/50 bg-[oklch(0.55_0.22_145)]/10"
                    : "border-border bg-background",
                )}
                data-ocid={`edit_questionnaire.choice.${index + 1}.${ci + 1}`}
              >
                <button
                  type="button"
                  onClick={
                    viewOnly ? undefined : () => toggleCorrect(choice.id)
                  }
                  disabled={viewOnly}
                  className={cn(
                    "w-5 h-5 rounded flex items-center justify-center shrink-0 border transition-smooth",
                    isCorrect
                      ? "bg-[oklch(0.55_0.22_145)] border-[oklch(0.55_0.22_145)] text-white"
                      : "border-border",
                    viewOnly && "pointer-events-none",
                  )}
                  aria-label={isCorrect ? "Mark incorrect" : "Mark correct"}
                >
                  {isCorrect && <Check size={11} />}
                </button>
                <input
                  type="text"
                  value={choice.text}
                  onChange={
                    viewOnly
                      ? undefined
                      : (e) => updateChoiceText(choice.id, e.target.value)
                  }
                  readOnly={viewOnly}
                  placeholder={`Choice ${ci + 1}…`}
                  className={cn(
                    "flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none",
                    viewOnly && "cursor-default select-text",
                  )}
                />
                {!viewOnly && (
                  <button
                    type="button"
                    onClick={() => removeChoice(choice.id)}
                    className="p-1 rounded text-muted-foreground hover:text-destructive transition-smooth"
                    aria-label="Remove choice"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            );
          })}
          {question.choices.length < 6 && !viewOnly && (
            <button
              type="button"
              onClick={addChoice}
              className="w-full text-xs text-muted-foreground hover:text-foreground border border-dashed border-border rounded-xl py-2 flex items-center justify-center gap-1.5 hover:bg-muted/30 transition-smooth"
            >
              <Plus size={12} />
              Add choice
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export function EditQuestionnairePage() {
  const navigate = useNavigate();
  const { id } = useParams({ from: "/admin/questionnaires/$id/edit" });
  const { viewOnly = false } = useSearch({
    from: "/admin/questionnaires/$id/edit",
  });
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [presetSize, setPresetSize] = useState<QuestionnaireSize>(
    QuestionnaireSize.s10,
  );
  const [questions, setQuestions] = useState<EditableQuestion[]>([]);
  const [initialized, setInitialized] = useState(false);
  const [creatorDisplay, setCreatorDisplay] = useState("");
  const [editedByDisplay, setEditedByDisplay] = useState<string | null>(null);
  const [editedAtDisplay, setEditedAtDisplay] = useState<string | null>(null);

  // View-only guard: prevents any mutation when true
  const isViewOnly = viewOnly === true;

  function formatDateTime(ns: bigint): string {
    return new Date(Number(ns / 1_000_000n)).toLocaleString();
  }

  function shortPrincipalLocal(p: string): string {
    return p.length > 16
      ? `${p.substring(0, 6)}\u2026${p.substring(p.length - 4)}`
      : p;
  }

  const { isLoading } = useQuery<Questionnaire | null>({
    queryKey: ["questionnaire", id],
    queryFn: async () => {
      if (!actor) return null;
      const result = await actor.getQuestionnaire(BigInt(id));
      if (result.__kind__ === "err") {
        throw new Error(result.err);
      }
      return result.ok;
    },
    enabled: !!actor && !isFetching && !!id,
    select: (data) => {
      if (data && !initialized) {
        setTitle(data.title);
        setDescription(data.description);
        setPresetSize(data.presetSize);
        setQuestions(data.questions.map(toEditable));
        // Creator display
        const creator = data.creatorNickname?.trim()
          ? data.creatorNickname
          : shortPrincipalLocal(data.createdBy.toText());
        setCreatorDisplay(creator);
        // Edited-by display
        if (data.editedAt) {
          setEditedByDisplay(
            data.editedByNickname?.trim()
              ? data.editedByNickname
              : data.editedBy
                ? shortPrincipalLocal(data.editedBy.toText())
                : "unknown",
          );
          setEditedAtDisplay(formatDateTime(data.editedAt));
        }
        setInitialized(true);
      }
      return data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.updateQuestionnaire(
        BigInt(id),
        title,
        description,
        questions.map(fromEditable),
        presetSize,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["questionnaires"] });
      toast.success("Questionnaire saved!");
      navigate({ to: "/admin/questionnaires" });
    },
    onError: (err: unknown) =>
      toast.error(
        err instanceof Error ? err.message : "Failed to save questionnaire",
      ),
  });

  const updateQuestion = (index: number, updated: EditableQuestion) => {
    setQuestions((prev) => prev.map((q, i) => (i === index ? updated : q)));
  };

  const deleteQuestion = (index: number) => {
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const moveQuestion = (index: number, direction: "up" | "down") => {
    setQuestions((prev) => {
      const arr = [...prev];
      const target = direction === "up" ? index - 1 : index + 1;
      if (target < 0 || target >= arr.length) return arr;
      [arr[index], arr[target]] = [arr[target], arr[index]];
      return arr;
    });
  };

  const addQuestion = () => {
    const newQ: EditableQuestion = {
      id: BigInt(Date.now()),
      text: "",
      answerType: AnswerType.single,
      timeLimitSeconds: 30,
      choices: [
        { id: 1n, text: "" },
        { id: 2n, text: "" },
        { id: 3n, text: "" },
        { id: 4n, text: "" },
      ],
      correctChoiceIds: [],
      imageUrl: undefined,
      animationType: null,
      pointMultiplier: "normal",
    };
    setQuestions((prev) => [...prev, newQ]);
  };

  if (isLoading || !initialized) {
    return (
      <div
        className="p-6 flex items-center justify-center min-h-[60vh]"
        data-ocid="edit_questionnaire.loading_state"
      >
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto pb-32 md:pb-10">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          type="button"
          onClick={() => navigate({ to: "/admin/questionnaires" })}
          className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-smooth"
          data-ocid="edit_questionnaire.back_button"
          aria-label="Go back"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Edit Questionnaire
          </h1>
          <p className="text-sm text-muted-foreground truncate">{title}</p>
        </div>
      </div>

      {/* View-only banner */}
      {isViewOnly && (
        <div
          className="mb-4 flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-700 dark:text-amber-400"
          data-ocid="edit_questionnaire.view_only_banner"
        >
          <Lock size={16} className="shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-bold leading-tight">View only</p>
            <p className="text-xs opacity-80 mt-0.5">
              You have view-only access to this questionnaire. Changes cannot be
              saved.
            </p>
          </div>
        </div>
      )}

      {/* Creator / edited-by info bar */}
      {creatorDisplay && (
        <div
          className="mb-4 px-4 py-2.5 rounded-xl bg-muted/50 border border-border flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"
          data-ocid="edit_questionnaire.info_bar"
        >
          <span>
            Created by{" "}
            <span className="font-medium text-foreground">
              {creatorDisplay}
            </span>
          </span>
          {editedByDisplay && editedAtDisplay && (
            <span>
              Last edited by{" "}
              <span className="font-medium text-foreground">
                {editedByDisplay}
              </span>{" "}
              at{" "}
              <span className="font-medium text-foreground">
                {editedAtDisplay}
              </span>
            </span>
          )}
        </div>
      )}

      <div className="space-y-5">
        {/* Metadata */}
        <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
          <div className="space-y-2">
            <label
              htmlFor="title"
              className="text-xs text-muted-foreground font-medium"
            >
              Title
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={
                isViewOnly ? undefined : (e) => setTitle(e.target.value)
              }
              readOnly={isViewOnly}
              className={cn(
                "w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth",
                isViewOnly && "cursor-default opacity-75 select-text",
              )}
              data-ocid="edit_questionnaire.title_input"
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="description"
              className="text-xs text-muted-foreground font-medium"
            >
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={
                isViewOnly ? undefined : (e) => setDescription(e.target.value)
              }
              readOnly={isViewOnly}
              rows={2}
              className={cn(
                "w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth resize-none",
                isViewOnly && "cursor-default opacity-75 select-text",
              )}
              data-ocid="edit_questionnaire.description_input"
            />
          </div>
          <div className="space-y-1.5">
            <span className="text-xs text-muted-foreground">Preset size</span>
            <div className="flex flex-wrap gap-1.5">
              {SIZES.map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={isViewOnly ? undefined : () => setPresetSize(s)}
                  disabled={isViewOnly}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-sm font-bold transition-smooth",
                    presetSize === s
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80",
                    isViewOnly && "pointer-events-none",
                  )}
                  data-ocid={`edit_questionnaire.size_${SIZE_LABELS[s]}_toggle`}
                >
                  {SIZE_LABELS[s]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Questions */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-bold text-foreground">
              Questions{" "}
              <span className="text-muted-foreground font-normal text-sm">
                ({questions.length})
              </span>
            </h2>
            {!isViewOnly && (
              <button
                type="button"
                onClick={addQuestion}
                className="flex items-center gap-1.5 text-xs bg-muted hover:bg-muted/80 text-foreground px-3 py-1.5 rounded-lg font-medium transition-smooth"
                data-ocid="edit_questionnaire.add_question_button"
              >
                <Plus size={13} />
                Add question
              </button>
            )}
          </div>

          <div className="space-y-3">
            {questions.map((q, idx) => (
              <QuestionEditor
                key={q.id.toString()}
                question={q}
                index={idx}
                questionnaireId={id}
                questionnaireTitle={title}
                onChange={(updated) =>
                  isViewOnly ? undefined : updateQuestion(idx, updated)
                }
                onDelete={() => (isViewOnly ? undefined : deleteQuestion(idx))}
                onMoveUp={() =>
                  isViewOnly ? undefined : moveQuestion(idx, "up")
                }
                onMoveDown={() =>
                  isViewOnly ? undefined : moveQuestion(idx, "down")
                }
                isFirst={idx === 0}
                isLast={idx === questions.length - 1}
                viewOnly={isViewOnly}
              />
            ))}

            {questions.length === 0 && (
              <div
                className="text-center py-10 border border-dashed border-border rounded-2xl text-muted-foreground text-sm"
                data-ocid="edit_questionnaire.questions_empty_state"
              >
                No questions yet. Add one above.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sticky footer */}
      <div className="fixed bottom-0 md:bottom-0 inset-x-0 md:inset-x-auto md:relative p-4 bg-background border-t border-border md:border-0 md:mt-6 flex gap-3">
        <button
          type="button"
          onClick={() => navigate({ to: "/admin/questionnaires" })}
          className={cn(
            "min-h-12 rounded-xl border border-border text-foreground font-medium hover:bg-muted transition-smooth",
            isViewOnly ? "flex-1" : "flex-1",
          )}
          data-ocid="edit_questionnaire.cancel_button"
        >
          {isViewOnly ? "Close" : "Cancel"}
        </button>
        {!isViewOnly && (
          <button
            type="button"
            onClick={() => updateMutation.mutate()}
            disabled={updateMutation.isPending || !title.trim()}
            className="flex-1 min-h-12 rounded-xl bg-primary text-primary-foreground font-display font-bold hover:opacity-90 disabled:opacity-50 transition-smooth"
            data-ocid="edit_questionnaire.save_button"
          >
            {updateMutation.isPending ? "Saving…" : "Save Changes"}
          </button>
        )}
      </div>
    </div>
  );
}
