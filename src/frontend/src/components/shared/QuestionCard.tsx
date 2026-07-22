import { useObjectStorage } from "@/hooks/useObjectStorage";
import { cn } from "@/lib/utils";
import { type AnimationType, AnswerType, type PointMultiplier } from "@/types";
import type { AnswerChoice, Question } from "@/types";
import { useEffect, useMemo, useRef, useState } from "react";

const ANSWER_COLORS = [
  "bg-[oklch(0.50_0.22_305)] hover:bg-[oklch(0.55_0.22_305)] active:scale-[0.98]",
  "bg-[oklch(0.50_0.22_230)] hover:bg-[oklch(0.55_0.22_230)] active:scale-[0.98]",
  "bg-[oklch(0.58_0.20_60)] hover:bg-[oklch(0.63_0.20_60)] active:scale-[0.98]",
  "bg-[oklch(0.50_0.22_15)] hover:bg-[oklch(0.55_0.22_15)] active:scale-[0.98]",
];

const ANSWER_SHAPES = ["▲", "◆", "●", "■"];

/** Seeded deterministic shuffle — same order every render for the same question id */
function seededShuffle(length: number, seed: number): number[] {
  const arr = Array.from({ length }, (_, i) => i);
  let s = seed;
  for (let i = arr.length - 1; i > 0; i--) {
    s = ((s * 1664525 + 1013904223) | 0) >>> 0;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface PatchRevealProps {
  visibleCount: number;
  tileOrder: number[];
  cols: number;
  rows: number;
}

function PatchRevealOverlay({
  visibleCount,
  tileOrder,
  cols,
  rows,
}: PatchRevealProps) {
  const total = cols * rows;
  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`,
      }}
    >
      {Array.from({ length: total }, (_, i) => {
        const position = tileOrder.indexOf(i);
        const revealed = position < visibleCount;
        return (
          <div
            key={`tile-${tileOrder[i] ?? i}`}
            style={{
              backgroundColor: "oklch(0.14 0.018 15)",
              opacity: revealed ? 0 : 1,
              transition: "opacity 0.25s ease",
            }}
          />
        );
      })}
    </div>
  );
}

interface QuestionCardProps {
  question: Question;
  selectedIds: bigint[];
  onSelect: (choiceId: bigint) => void;
  submitted?: boolean;
  correctIds?: bigint[];
  className?: string;
  /** Animation type for image reveal. null = no animation */
  animationType?: AnimationType;
  /** Point multiplier for this question */
  pointMultiplier?: PointMultiplier;
  /** Total time limit in seconds */
  timeLimitSeconds?: number;
  /** How many ms have elapsed since question started */
  elapsedMs?: number;
}

export function QuestionCard({
  question,
  selectedIds,
  onSelect,
  submitted = false,
  correctIds,
  className,
  animationType = null,
  pointMultiplier = "normal",
  timeLimitSeconds,
  elapsedMs = 0,
}: QuestionCardProps) {
  const isMulti = question.answerType === AnswerType.multi;
  const tileLimit =
    Number(timeLimitSeconds ?? question.timeLimitSeconds) * 1000;
  // progress: 0→1 over the full timer duration
  const progress = tileLimit > 0 ? Math.min(1, elapsedMs / tileLimit) : 1;

  const COLS = 6;
  const ROWS = 4;
  const TOTAL_TILES = COLS * ROWS;

  // Stable tile shuffle — same order per question id
  // biome-ignore lint/correctness/useExhaustiveDependencies: TOTAL_TILES is a local constant
  const tileOrder = useMemo(
    () => seededShuffle(TOTAL_TILES, Number(question.id) || 1),
    [question.id],
  );

  const visibleTileCount = Math.round(TOTAL_TILES * progress);

  // Ref to prevent stale tile state on question change
  const questionIdRef = useRef(question.id);
  if (questionIdRef.current !== question.id) {
    questionIdRef.current = question.id;
  }

  const { getImageUrl } = useObjectStorage();
  const [resolvedImageUrl, setResolvedImageUrl] = useState<string | undefined>(
    undefined,
  );

  // Resolve imageStorageKey → fresh blob URL whenever question or its storage key changes
  useEffect(() => {
    if (!question.imageStorageKey) {
      setResolvedImageUrl(undefined);
      return;
    }
    let cancelled = false;
    getImageUrl(question.imageStorageKey).then((url) => {
      if (!cancelled) setResolvedImageUrl(url ?? undefined);
    });
    return () => {
      cancelled = true;
    };
  }, [question.imageStorageKey, getImageUrl]);

  // Use resolved storage URL first, fall back to plain imageUrl
  const displayImageUrl = resolvedImageUrl ?? question.imageUrl;

  const handleSelect = (choiceId: bigint) => {
    if (submitted) return;
    onSelect(choiceId);
  };

  const getChoiceState = (choice: AnswerChoice) => {
    const isSelected = selectedIds.some((id) => id === choice.id);
    if (!submitted) return isSelected ? "selected" : "idle";
    const isCorrect = correctIds?.some((id) => id === choice.id);
    if (isCorrect) return "correct";
    if (isSelected && !isCorrect) return "wrong";
    return "idle";
  };

  // Compute cover overlay style for roll animations
  const getCoverStyle = (): React.CSSProperties => {
    const coverOpacity = progress >= 1 ? 0 : 1;
    const scaleValue = 1 - progress;
    const base: React.CSSProperties = {
      position: "absolute",
      inset: 0,
      backgroundColor: "oklch(0.14 0.018 15)",
      opacity: coverOpacity,
      transition: "transform 0.1s linear",
      pointerEvents: "none",
    };
    switch (animationType) {
      case "rollTopBottom":
        return {
          ...base,
          transformOrigin: "bottom",
          transform: `scaleY(${scaleValue})`,
        };
      case "rollBottomTop":
        return {
          ...base,
          transformOrigin: "top",
          transform: `scaleY(${scaleValue})`,
        };
      case "rollRightLeft":
        return {
          ...base,
          transformOrigin: "left",
          transform: `scaleX(${scaleValue})`,
        };
      case "rollLeftRight":
        return {
          ...base,
          transformOrigin: "right",
          transform: `scaleX(${scaleValue})`,
        };
      default:
        return base;
    }
  };

  const hasImage = Boolean(displayImageUrl);
  const isRollAnim =
    animationType === "rollTopBottom" ||
    animationType === "rollBottomTop" ||
    animationType === "rollRightLeft" ||
    animationType === "rollLeftRight";

  return (
    <div
      className={cn("flex flex-col gap-4 md:gap-6 w-full", className)}
      data-ocid="question.card"
    >
      {/* Question text */}
      <div className="text-center px-2 md:px-6 lg:px-12">
        <h2
          className="font-display font-bold text-2xl md:text-3xl lg:text-4xl text-foreground leading-tight"
          data-ocid="question.text"
        >
          {question.text}
        </h2>
        {isMulti && (
          <p className="text-sm md:text-base text-muted-foreground mt-1">
            Select all that apply
          </p>
        )}
      </div>

      {/* Multiplier badge */}
      {pointMultiplier !== "normal" && (
        <div className="flex justify-center">
          {pointMultiplier === "bonus" ? (
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold"
              style={{
                background: "oklch(0.72 0.21 60 / 0.18)",
                color: "oklch(0.85 0.20 60)",
                border: "1px solid oklch(0.72 0.21 60 / 0.40)",
              }}
              data-ocid="question.multiplier_badge"
            >
              ⭐ 2× Bonus
            </span>
          ) : (
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold"
              style={{
                background: "oklch(0.65 0.22 40 / 0.18)",
                color: "oklch(0.82 0.22 40)",
                border: "1px solid oklch(0.65 0.22 40 / 0.40)",
              }}
              data-ocid="question.multiplier_badge"
            >
              🚀 3× Booster
            </span>
          )}
        </div>
      )}

      {/* Question image with reveal animations */}
      {hasImage && (
        <div className="rounded-2xl overflow-hidden w-full bg-muted mx-auto max-w-2xl flex items-center justify-center relative">
          {/* Fade animation */}
          {animationType === "fade" ? (
            <img
              src={displayImageUrl}
              alt="Question visual"
              style={{ opacity: progress }}
              className="max-w-full object-contain max-h-64 md:max-h-80 lg:max-h-96 transition-none"
              data-ocid="question.image"
            />
          ) : (
            <img
              src={displayImageUrl}
              alt="Question visual"
              className="max-w-full object-contain max-h-64 md:max-h-80 lg:max-h-96"
              data-ocid="question.image"
            />
          )}

          {/* Roll cover overlay */}
          {isRollAnim && <div style={getCoverStyle()} />}

          {/* Patch reveal overlay */}
          {animationType === "patchReveal" && (
            <PatchRevealOverlay
              visibleCount={visibleTileCount}
              tileOrder={tileOrder}
              cols={COLS}
              rows={ROWS}
            />
          )}
        </div>
      )}

      {/* Answer choices — 1 col mobile, 2 col tablet+ */}
      <div
        className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 w-full"
        data-ocid="question.choices_list"
      >
        {question.choices.map((choice, idx) => {
          const state = getChoiceState(choice);
          const colorClass = ANSWER_COLORS[idx % ANSWER_COLORS.length];
          const shape = ANSWER_SHAPES[idx % ANSWER_SHAPES.length];

          return (
            <button
              key={choice.id.toString()}
              type="button"
              onClick={() => handleSelect(choice.id)}
              disabled={submitted}
              className={cn(
                "w-full min-h-14 md:min-h-16 flex items-center gap-4 px-5 py-4 md:px-6 md:py-5 rounded-2xl",
                "text-left font-bold text-lg md:text-xl text-white transition-all duration-150",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                submitted ? "cursor-default" : "cursor-pointer",
                state === "idle" ? colorClass : "",
                state === "selected"
                  ? cn(colorClass, "ring-4 ring-white/60 scale-[1.02]")
                  : "",
                state === "correct"
                  ? "bg-[oklch(0.55_0.22_145)] ring-4 ring-[oklch(0.70_0.22_145)/60]"
                  : "",
                state === "wrong" ? "bg-[oklch(0.45_0.15_258)] opacity-70" : "",
              )}
              data-ocid={`question.choice.${idx + 1}`}
            >
              <span className="text-xl opacity-80 shrink-0">{shape}</span>
              <span className="flex-1 min-w-0 break-words">{choice.text}</span>
              {state === "correct" && (
                <span className="shrink-0 text-xl">✓</span>
              )}
              {state === "wrong" && <span className="shrink-0 text-xl">✗</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
