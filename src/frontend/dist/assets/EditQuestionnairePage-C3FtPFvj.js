import { c as createLucideIcon, b as useNavigate, i as useParams, k as useSearch, d as useQueryClient, r as reactExports, Q as QuestionnaireSize, j as jsxRuntimeExports, g as cn, h as AnswerType, C as Check, u as ue, a as createActor } from "./index-mo7HCV2X.js";
import { Q as QuestionImageUpload, S as Sparkles } from "./QuestionImageUpload-DA8QmKB1.js";
import { u as useObjectStorage } from "./useObjectStorage-CGRLbBus.js";
import { u as useActor, a as useQuery } from "./useActor-n1qDWNDe.js";
import { u as useMutation } from "./useMutation-C3urlTxH.js";
import { L as LoaderCircle } from "./loader-circle-BK7_HlC7.js";
import { A as ArrowLeft } from "./arrow-left-4y0e0XHn.js";
import { P as Plus } from "./plus-DfvWHmgL.js";
import { T as Trash2 } from "./trash-2-BhCQKpnP.js";
import { X } from "./x-DguUNA06.js";
import "./image-cJcDiIqf.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$3 = [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]];
const ChevronDown = createLucideIcon("chevron-down", __iconNode$3);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [["path", { d: "m18 15-6-6-6 6", key: "153udz" }]];
const ChevronUp = createLucideIcon("chevron-up", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["polyline", { points: "12 6 12 12 16 14", key: "68esgv" }]
];
const Clock = createLucideIcon("clock", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
  ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }]
];
const Lock = createLucideIcon("lock", __iconNode);
const SIZES = [
  QuestionnaireSize.s5,
  QuestionnaireSize.s10,
  QuestionnaireSize.s15,
  QuestionnaireSize.s20,
  QuestionnaireSize.s25,
  QuestionnaireSize.s30,
  QuestionnaireSize.s40,
  QuestionnaireSize.s50
];
const SIZE_LABELS = {
  [QuestionnaireSize.s5]: "5",
  [QuestionnaireSize.s10]: "10",
  [QuestionnaireSize.s15]: "15",
  [QuestionnaireSize.s20]: "20",
  [QuestionnaireSize.s25]: "25",
  [QuestionnaireSize.s30]: "30",
  [QuestionnaireSize.s40]: "40",
  [QuestionnaireSize.s50]: "50"
};
function toEditable(q) {
  return {
    id: q.id,
    text: q.text,
    choices: q.choices,
    correctChoiceIds: q.correctChoiceIds,
    answerType: q.answerType,
    imageUrl: q.imageUrl,
    imageStorageKey: q.imageStorageKey,
    timeLimitSeconds: Number(q.timeLimitSeconds),
    animationType: q.animationType ?? null,
    pointMultiplier: q.pointMultiplier ?? "normal"
  };
}
function fromEditable(q) {
  return {
    ...q,
    timeLimitSeconds: BigInt(q.timeLimitSeconds),
    animationType: q.animationType ?? void 0,
    pointMultiplier: q.pointMultiplier
  };
}
function QuestionImageSection({
  questionText,
  questionnaireTitle,
  imageUrl,
  imageStorageKey,
  index,
  questionnaireId,
  onImageChange,
  viewOnly = false
}) {
  const { actor } = useActor(createActor);
  const { uploadFile } = useObjectStorage();
  const [isGenerating, setIsGenerating] = reactExports.useState(false);
  const [isUploading, setIsUploading] = reactExports.useState(false);
  const handleUpload = async (file) => {
    setIsUploading(true);
    const localBlobUrl = URL.createObjectURL(file);
    onImageChange({ imageUrl: localBlobUrl, imageSizeBytes: file.size });
    try {
      const hashUint8Array = await uploadFile(file);
      const storageKey = JSON.stringify(Array.from(hashUint8Array));
      onImageChange({
        imageUrl: localBlobUrl,
        imageStorageKey: storageKey,
        imageSizeBytes: file.size
      });
      if (actor) {
        actor.linkImageToQuestion(
          BigInt(questionnaireId),
          BigInt(index),
          storageKey,
          BigInt(file.size),
          file.type
        ).catch(() => {
        });
      }
    } catch (err) {
      URL.revokeObjectURL(localBlobUrl);
      onImageChange({
        imageUrl: void 0,
        imageStorageKey: void 0,
        imageSizeBytes: void 0
      });
      const msg = err instanceof Error ? err.message : "Image upload failed";
      ue.error(msg);
    } finally {
      setIsUploading(false);
    }
  };
  const handleAiGenerate = async () => {
    if (!actor) {
      ue.error("Not connected");
      return;
    }
    if (!questionText.trim()) {
      ue.error("Add question text first");
      return;
    }
    setIsGenerating(true);
    try {
      const req = {
        questionText: questionText.trim(),
        context: questionnaireTitle.trim() || "quiz"
      };
      const res = await actor.aiGenerateImage(req);
      onImageChange({ imageUrl: res.imageUrl });
      ue.success("Image generated!");
    } catch {
      ue.error("Image generation failed");
    } finally {
      setIsGenerating(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "space-y-2",
      "data-ocid": `edit_questionnaire.image_section.${index + 1}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          QuestionImageUpload,
          {
            imageUrl,
            imageStorageKey,
            onUpload: handleUpload,
            onRemove: () => {
              onImageChange({
                imageUrl: void 0,
                imageStorageKey: void 0,
                imageSizeBytes: void 0
              });
            },
            disabled: viewOnly,
            isUploading,
            index,
            ocidPrefix: "edit_questionnaire"
          }
        ),
        !viewOnly && !imageUrl && !imageStorageKey && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: handleAiGenerate,
            disabled: isGenerating,
            className: cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-smooth border",
              isGenerating ? "bg-primary/10 border-primary/30 text-primary opacity-70 cursor-wait" : "bg-primary/10 hover:bg-primary/20 border-primary/30 text-primary"
            ),
            "data-ocid": `edit_questionnaire.ai_generate_image_button.${index + 1}`,
            children: [
              isGenerating ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 12, className: "animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { size: 12 }),
              isGenerating ? "Generating…" : "Generate with AI"
            ]
          }
        )
      ]
    }
  );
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
  viewOnly = false
}) {
  const toggleCorrect = (choiceId) => {
    const isCorrect = question.correctChoiceIds.includes(choiceId);
    if (question.answerType === AnswerType.single) {
      onChange({ ...question, correctChoiceIds: isCorrect ? [] : [choiceId] });
    } else {
      onChange({
        ...question,
        correctChoiceIds: isCorrect ? question.correctChoiceIds.filter((id) => id !== choiceId) : [...question.correctChoiceIds, choiceId]
      });
    }
  };
  const updateChoiceText = (choiceId, text) => {
    onChange({
      ...question,
      choices: question.choices.map(
        (c) => c.id === choiceId ? { ...c, text } : c
      )
    });
  };
  const addChoice = () => {
    const newId = BigInt(question.choices.length + 1);
    onChange({
      ...question,
      choices: [...question.choices, { id: newId, text: "" }]
    });
  };
  const removeChoice = (choiceId) => {
    onChange({
      ...question,
      choices: question.choices.filter((c) => c.id !== choiceId),
      correctChoiceIds: question.correctChoiceIds.filter(
        (id) => id !== choiceId
      )
    });
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "bg-card border border-border rounded-2xl overflow-hidden",
      "data-ocid": `edit_questionnaire.question.${index + 1}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 px-4 py-3 bg-muted/30 border-b border-border", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-muted-foreground w-6 text-center", children: index + 1 }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 min-w-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "text",
              value: question.text,
              onChange: viewOnly ? void 0 : (e) => onChange({ ...question, text: e.target.value }),
              readOnly: viewOnly,
              placeholder: "Question text…",
              className: cn(
                "w-full bg-transparent text-sm font-medium text-foreground placeholder:text-muted-foreground focus:outline-none",
                viewOnly && "cursor-default select-text"
              ),
              "data-ocid": `edit_questionnaire.question_text.${index + 1}`
            }
          ) }),
          !viewOnly && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1 shrink-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: onMoveUp,
                disabled: isFirst,
                className: "p-1 rounded text-muted-foreground hover:text-foreground disabled:opacity-30 transition-smooth",
                "aria-label": "Move up",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronUp, { size: 14 })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: onMoveDown,
                disabled: isLast,
                className: "p-1 rounded text-muted-foreground hover:text-foreground disabled:opacity-30 transition-smooth",
                "aria-label": "Move down",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronDown, { size: 14 })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: onDelete,
                className: "p-1 rounded text-muted-foreground hover:text-destructive transition-smooth",
                "aria-label": "Delete question",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { size: 14 })
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 space-y-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            QuestionImageSection,
            {
              questionText: question.text,
              questionnaireTitle,
              imageUrl: question.imageUrl,
              imageStorageKey: question.imageStorageKey,
              index,
              questionnaireId,
              onImageChange: (patch) => onChange({
                ...question,
                ..."imageUrl" in patch ? { imageUrl: patch.imageUrl } : {},
                ..."imageStorageKey" in patch ? { imageStorageKey: patch.imageStorageKey } : {},
                ..."imageSizeBytes" in patch && patch.imageSizeBytes !== void 0 ? { imageSizeBytes: BigInt(patch.imageSizeBytes) } : patch.imageSizeBytes === void 0 && "imageSizeBytes" in patch ? { imageSizeBytes: void 0 } : {}
              }),
              viewOnly
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-3 text-xs", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-muted-foreground", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { size: 12 }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: `time-${index}`, className: "sr-only", children: "Time limit" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  id: `time-${index}`,
                  type: "number",
                  min: 5,
                  max: 300,
                  value: question.timeLimitSeconds,
                  onChange: viewOnly ? void 0 : (e) => onChange({
                    ...question,
                    timeLimitSeconds: Number(e.target.value)
                  }),
                  readOnly: viewOnly,
                  className: cn(
                    "w-14 bg-background border border-border rounded px-1.5 py-0.5 text-foreground text-center focus:outline-none focus:ring-1 focus:ring-primary",
                    viewOnly && "cursor-default opacity-75"
                  ),
                  "data-ocid": `edit_questionnaire.time_limit.${index + 1}`
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "sec" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-1.5", children: [AnswerType.single, AnswerType.multi].map((t) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: viewOnly ? void 0 : () => onChange({
                  ...question,
                  answerType: t,
                  correctChoiceIds: []
                }),
                disabled: viewOnly,
                className: cn(
                  "px-2 py-0.5 rounded text-xs font-bold transition-smooth",
                  question.answerType === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80",
                  viewOnly && "pointer-events-none"
                ),
                children: t === AnswerType.single ? "Single" : "Multi"
              },
              t
            )) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2 text-xs", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground", children: "Points:" }),
            ["normal", "bonus", "booster"].map((m) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: viewOnly ? void 0 : () => onChange({ ...question, pointMultiplier: m }),
                disabled: viewOnly,
                className: cn(
                  "px-2 py-0.5 rounded text-xs font-bold transition-smooth",
                  question.pointMultiplier === m ? m === "booster" ? "bg-[oklch(0.65_0.22_40)] text-white" : m === "bonus" ? "bg-[oklch(0.72_0.21_60)] text-white" : "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80",
                  viewOnly && "pointer-events-none"
                ),
                "data-ocid": `edit_questionnaire.multiplier_${m}.${index + 1}`,
                children: m === "normal" ? "1× Normal" : m === "bonus" ? "⭐ 2× Bonus" : "🚀 3× Booster"
              },
              m
            ))
          ] }),
          question.imageUrl && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2 text-xs", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground", children: "Reveal:" }),
            [
              [null, "None"],
              ["fade", "Fade"],
              ["rollTopBottom", "Top→Bottom"],
              ["rollBottomTop", "Bottom→Top"],
              ["rollRightLeft", "Right→Left"],
              ["rollLeftRight", "Left→Right"],
              ["patchReveal", "Patches"]
            ].map(([val, label]) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: viewOnly ? void 0 : () => onChange({ ...question, animationType: val }),
                disabled: viewOnly,
                className: cn(
                  "px-2 py-0.5 rounded text-xs font-bold transition-smooth",
                  question.animationType === val ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80",
                  viewOnly && "pointer-events-none"
                ),
                "data-ocid": `edit_questionnaire.anim_${String(val) || "none"}.${index + 1}`,
                children: label
              },
              String(val)
            ))
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
            question.choices.map((choice, ci) => {
              const isCorrect = question.correctChoiceIds.includes(choice.id);
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "div",
                {
                  className: cn(
                    "flex items-center gap-2 rounded-xl border px-3 py-2 transition-smooth",
                    isCorrect ? "border-[oklch(0.55_0.22_145)]/50 bg-[oklch(0.55_0.22_145)]/10" : "border-border bg-background"
                  ),
                  "data-ocid": `edit_questionnaire.choice.${index + 1}.${ci + 1}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: viewOnly ? void 0 : () => toggleCorrect(choice.id),
                        disabled: viewOnly,
                        className: cn(
                          "w-5 h-5 rounded flex items-center justify-center shrink-0 border transition-smooth",
                          isCorrect ? "bg-[oklch(0.55_0.22_145)] border-[oklch(0.55_0.22_145)] text-white" : "border-border",
                          viewOnly && "pointer-events-none"
                        ),
                        "aria-label": isCorrect ? "Mark incorrect" : "Mark correct",
                        children: isCorrect && /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { size: 11 })
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "input",
                      {
                        type: "text",
                        value: choice.text,
                        onChange: viewOnly ? void 0 : (e) => updateChoiceText(choice.id, e.target.value),
                        readOnly: viewOnly,
                        placeholder: `Choice ${ci + 1}…`,
                        className: cn(
                          "flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none",
                          viewOnly && "cursor-default select-text"
                        )
                      }
                    ),
                    !viewOnly && /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => removeChoice(choice.id),
                        className: "p-1 rounded text-muted-foreground hover:text-destructive transition-smooth",
                        "aria-label": "Remove choice",
                        children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 12 })
                      }
                    )
                  ]
                },
                choice.id.toString()
              );
            }),
            question.choices.length < 6 && !viewOnly && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: addChoice,
                className: "w-full text-xs text-muted-foreground hover:text-foreground border border-dashed border-border rounded-xl py-2 flex items-center justify-center gap-1.5 hover:bg-muted/30 transition-smooth",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 12 }),
                  "Add choice"
                ]
              }
            )
          ] })
        ] })
      ]
    }
  );
}
function EditQuestionnairePage() {
  const navigate = useNavigate();
  const { id } = useParams({ from: "/admin/questionnaires/$id/edit" });
  const { viewOnly = false } = useSearch({
    from: "/admin/questionnaires/$id/edit"
  });
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();
  const [title, setTitle] = reactExports.useState("");
  const [description, setDescription] = reactExports.useState("");
  const [presetSize, setPresetSize] = reactExports.useState(
    QuestionnaireSize.s10
  );
  const [questions, setQuestions] = reactExports.useState([]);
  const [initialized, setInitialized] = reactExports.useState(false);
  const [creatorDisplay, setCreatorDisplay] = reactExports.useState("");
  const [editedByDisplay, setEditedByDisplay] = reactExports.useState(null);
  const [editedAtDisplay, setEditedAtDisplay] = reactExports.useState(null);
  const isViewOnly = viewOnly === true;
  function formatDateTime(ns) {
    return new Date(Number(ns / 1000000n)).toLocaleString();
  }
  function shortPrincipalLocal(p) {
    return p.length > 16 ? `${p.substring(0, 6)}…${p.substring(p.length - 4)}` : p;
  }
  const { isLoading } = useQuery({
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
      var _a, _b;
      if (data && !initialized) {
        setTitle(data.title);
        setDescription(data.description);
        setPresetSize(data.presetSize);
        setQuestions(data.questions.map(toEditable));
        const creator = ((_a = data.creatorNickname) == null ? void 0 : _a.trim()) ? data.creatorNickname : shortPrincipalLocal(data.createdBy.toText());
        setCreatorDisplay(creator);
        if (data.editedAt) {
          setEditedByDisplay(
            ((_b = data.editedByNickname) == null ? void 0 : _b.trim()) ? data.editedByNickname : data.editedBy ? shortPrincipalLocal(data.editedBy.toText()) : "unknown"
          );
          setEditedAtDisplay(formatDateTime(data.editedAt));
        }
        setInitialized(true);
      }
      return data;
    }
  });
  const updateMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.updateQuestionnaire(
        BigInt(id),
        title,
        description,
        questions.map(fromEditable),
        presetSize
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["questionnaires"] });
      ue.success("Questionnaire saved!");
      navigate({ to: "/admin/questionnaires" });
    },
    onError: (err) => ue.error(
      err instanceof Error ? err.message : "Failed to save questionnaire"
    )
  });
  const updateQuestion = (index, updated) => {
    setQuestions((prev) => prev.map((q, i) => i === index ? updated : q));
  };
  const deleteQuestion = (index) => {
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };
  const moveQuestion = (index, direction) => {
    setQuestions((prev) => {
      const arr = [...prev];
      const target = direction === "up" ? index - 1 : index + 1;
      if (target < 0 || target >= arr.length) return arr;
      [arr[index], arr[target]] = [arr[target], arr[index]];
      return arr;
    });
  };
  const addQuestion = () => {
    const newQ = {
      id: BigInt(Date.now()),
      text: "",
      answerType: AnswerType.single,
      timeLimitSeconds: 30,
      choices: [
        { id: 1n, text: "" },
        { id: 2n, text: "" },
        { id: 3n, text: "" },
        { id: 4n, text: "" }
      ],
      correctChoiceIds: [],
      imageUrl: void 0,
      animationType: null,
      pointMultiplier: "normal"
    };
    setQuestions((prev) => [...prev, newQ]);
  };
  if (isLoading || !initialized) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "p-6 flex items-center justify-center min-h-[60vh]",
        "data-ocid": "edit_questionnaire.loading_state",
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 32, className: "animate-spin text-primary" })
      }
    );
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 md:p-6 max-w-2xl mx-auto pb-32 md:pb-10", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 mb-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => navigate({ to: "/admin/questionnaires" }),
          className: "p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-smooth",
          "data-ocid": "edit_questionnaire.back_button",
          "aria-label": "Go back",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { size: 20 })
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-display font-bold text-foreground", children: "Edit Questionnaire" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground truncate", children: title })
      ] })
    ] }),
    isViewOnly && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "mb-4 flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-700 dark:text-amber-400",
        "data-ocid": "edit_questionnaire.view_only_banner",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { size: 16, className: "shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-bold leading-tight", children: "View only" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs opacity-80 mt-0.5", children: "You have view-only access to this questionnaire. Changes cannot be saved." })
          ] })
        ]
      }
    ),
    creatorDisplay && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "mb-4 px-4 py-2.5 rounded-xl bg-muted/50 border border-border flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground",
        "data-ocid": "edit_questionnaire.info_bar",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "Created by",
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium text-foreground", children: creatorDisplay })
          ] }),
          editedByDisplay && editedAtDisplay && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "Last edited by",
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium text-foreground", children: editedByDisplay }),
            " ",
            "at",
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium text-foreground", children: editedAtDisplay })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-2xl p-5 space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "label",
            {
              htmlFor: "title",
              className: "text-xs text-muted-foreground font-medium",
              children: "Title"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              id: "title",
              type: "text",
              value: title,
              onChange: isViewOnly ? void 0 : (e) => setTitle(e.target.value),
              readOnly: isViewOnly,
              className: cn(
                "w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth",
                isViewOnly && "cursor-default opacity-75 select-text"
              ),
              "data-ocid": "edit_questionnaire.title_input"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "label",
            {
              htmlFor: "description",
              className: "text-xs text-muted-foreground font-medium",
              children: "Description"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "textarea",
            {
              id: "description",
              value: description,
              onChange: isViewOnly ? void 0 : (e) => setDescription(e.target.value),
              readOnly: isViewOnly,
              rows: 2,
              className: cn(
                "w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth resize-none",
                isViewOnly && "cursor-default opacity-75 select-text"
              ),
              "data-ocid": "edit_questionnaire.description_input"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: "Preset size" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-1.5", children: SIZES.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: isViewOnly ? void 0 : () => setPresetSize(s),
              disabled: isViewOnly,
              className: cn(
                "px-2.5 py-1 rounded-lg text-sm font-bold transition-smooth",
                presetSize === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80",
                isViewOnly && "pointer-events-none"
              ),
              "data-ocid": `edit_questionnaire.size_${SIZE_LABELS[s]}_toggle`,
              children: SIZE_LABELS[s]
            },
            s
          )) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "font-display font-bold text-foreground", children: [
            "Questions",
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-muted-foreground font-normal text-sm", children: [
              "(",
              questions.length,
              ")"
            ] })
          ] }),
          !isViewOnly && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: addQuestion,
              className: "flex items-center gap-1.5 text-xs bg-muted hover:bg-muted/80 text-foreground px-3 py-1.5 rounded-lg font-medium transition-smooth",
              "data-ocid": "edit_questionnaire.add_question_button",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 13 }),
                "Add question"
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
          questions.map((q, idx) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            QuestionEditor,
            {
              question: q,
              index: idx,
              questionnaireId: id,
              questionnaireTitle: title,
              onChange: (updated) => isViewOnly ? void 0 : updateQuestion(idx, updated),
              onDelete: () => isViewOnly ? void 0 : deleteQuestion(idx),
              onMoveUp: () => isViewOnly ? void 0 : moveQuestion(idx, "up"),
              onMoveDown: () => isViewOnly ? void 0 : moveQuestion(idx, "down"),
              isFirst: idx === 0,
              isLast: idx === questions.length - 1,
              viewOnly: isViewOnly
            },
            q.id.toString()
          )),
          questions.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "text-center py-10 border border-dashed border-border rounded-2xl text-muted-foreground text-sm",
              "data-ocid": "edit_questionnaire.questions_empty_state",
              children: "No questions yet. Add one above."
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "fixed bottom-0 md:bottom-0 inset-x-0 md:inset-x-auto md:relative p-4 bg-background border-t border-border md:border-0 md:mt-6 flex gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => navigate({ to: "/admin/questionnaires" }),
          className: cn(
            "min-h-12 rounded-xl border border-border text-foreground font-medium hover:bg-muted transition-smooth",
            isViewOnly ? "flex-1" : "flex-1"
          ),
          "data-ocid": "edit_questionnaire.cancel_button",
          children: isViewOnly ? "Close" : "Cancel"
        }
      ),
      !isViewOnly && /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => updateMutation.mutate(),
          disabled: updateMutation.isPending || !title.trim(),
          className: "flex-1 min-h-12 rounded-xl bg-primary text-primary-foreground font-display font-bold hover:opacity-90 disabled:opacity-50 transition-smooth",
          "data-ocid": "edit_questionnaire.save_button",
          children: updateMutation.isPending ? "Saving…" : "Save Changes"
        }
      )
    ] })
  ] });
}
export {
  EditQuestionnairePage
};
