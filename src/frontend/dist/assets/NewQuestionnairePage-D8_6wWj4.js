import { c as createLucideIcon, b as useNavigate, d as useQueryClient, r as reactExports, Q as QuestionnaireSize, h as AnswerType, j as jsxRuntimeExports, g as cn, u as ue, a as createActor } from "./index-mo7HCV2X.js";
import { S as Sparkles, Q as QuestionImageUpload } from "./QuestionImageUpload-DA8QmKB1.js";
import { u as useObjectStorage } from "./useObjectStorage-CGRLbBus.js";
import { u as useActor } from "./useActor-n1qDWNDe.js";
import { u as useMutation } from "./useMutation-C3urlTxH.js";
import { A as ArrowLeft } from "./arrow-left-4y0e0XHn.js";
import { P as Plus } from "./plus-DfvWHmgL.js";
import { B as Bot } from "./bot-BqmQJsKL.js";
import { L as LoaderCircle } from "./loader-circle-BK7_HlC7.js";
import { C as ChevronRight } from "./chevron-right-BiNUdltf.js";
import { T as Trash2 } from "./trash-2-BhCQKpnP.js";
import { X } from "./x-DguUNA06.js";
import "./image-cJcDiIqf.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  [
    "path",
    {
      d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",
      key: "1ffxy3"
    }
  ],
  ["path", { d: "m21.854 2.147-10.94 10.939", key: "12cjpa" }]
];
const Send = createLucideIcon("send", __iconNode);
function friendlyAiError(err) {
  const raw = err instanceof Error ? err.message : typeof err === "string" ? err : String(err);
  const msg = raw.toLowerCase();
  if (msg.includes("no content field found") || msg.includes("no choices array found") || msg.includes("failed to parse ai response")) {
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
function presetSizeFromCount(count) {
  if (count <= 5) return QuestionnaireSize.s5;
  if (count <= 10) return QuestionnaireSize.s10;
  if (count <= 15) return QuestionnaireSize.s15;
  if (count <= 20) return QuestionnaireSize.s20;
  if (count <= 25) return QuestionnaireSize.s25;
  if (count <= 30) return QuestionnaireSize.s30;
  if (count <= 40) return QuestionnaireSize.s40;
  return QuestionnaireSize.s50;
}
function makeBlankChoice(id) {
  return { id, text: "", isCorrect: false };
}
function makeBlankQuestion(id) {
  return {
    id,
    text: "",
    imageUrl: "",
    timeLimitSeconds: 30,
    answerType: AnswerType.single,
    choices: [makeBlankChoice(1), makeBlankChoice(2)],
    animationType: null,
    pointMultiplier: "normal"
  };
}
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
function QuestionCard({
  question,
  index,
  errors,
  onChange,
  onDelete
}) {
  const { uploadFile } = useObjectStorage();
  const [isUploading, setIsUploading] = reactExports.useState(false);
  let nextChoiceId = Math.max(...question.choices.map((c) => c.id), 0) + 1;
  const updateChoice = (choiceId, patch) => {
    onChange({
      ...question,
      choices: question.choices.map(
        (c) => c.id === choiceId ? { ...c, ...patch } : c
      )
    });
  };
  const addChoice = () => {
    onChange({
      ...question,
      choices: [...question.choices, makeBlankChoice(nextChoiceId++)]
    });
  };
  const removeChoice = (choiceId) => {
    if (question.choices.length <= 2) return;
    onChange({
      ...question,
      choices: question.choices.filter((c) => c.id !== choiceId)
    });
  };
  const handleCorrectToggle = (choiceId) => {
    var _a;
    if (question.answerType === AnswerType.single) {
      onChange({
        ...question,
        choices: question.choices.map((c) => ({
          ...c,
          isCorrect: c.id === choiceId
        }))
      });
    } else {
      updateChoice(choiceId, {
        isCorrect: !((_a = question.choices.find((c) => c.id === choiceId)) == null ? void 0 : _a.isCorrect)
      });
    }
  };
  const handleAnswerTypeChange = (t) => {
    onChange({
      ...question,
      answerType: t,
      choices: t === AnswerType.single ? question.choices.map((c, i) => ({ ...c, isCorrect: i === 0 })) : question.choices.map((c) => ({ ...c, isCorrect: false }))
    });
  };
  const handleImageUpload = async (file) => {
    setIsUploading(true);
    const localBlobUrl = URL.createObjectURL(file);
    onChange({
      ...question,
      imageUrl: localBlobUrl,
      imageSizeBytes: file.size,
      imageMimeType: file.type
    });
    try {
      const hashUint8Array = await uploadFile(file);
      const storageKey = JSON.stringify(Array.from(hashUint8Array));
      onChange({
        ...question,
        imageStorageKey: storageKey,
        imageUrl: localBlobUrl,
        imageSizeBytes: file.size,
        imageMimeType: file.type
      });
    } catch (err) {
      URL.revokeObjectURL(localBlobUrl);
      onChange({ ...question, imageUrl: "", imageStorageKey: void 0 });
      ue.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setIsUploading(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "bg-card border border-border rounded-2xl overflow-hidden",
      "data-ocid": `manual.question_card.${index + 1}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm font-bold text-primary", children: [
            "Question ",
            index + 1
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onDelete,
              className: "p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-smooth",
              "aria-label": `Delete question ${index + 1}`,
              "data-ocid": `manual.delete_button.${index + 1}`,
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { size: 16 })
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "label",
              {
                htmlFor: `question-text-${index}`,
                className: "text-xs font-medium text-muted-foreground",
                children: "Question Text"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "textarea",
              {
                id: `question-text-${index}`,
                value: question.text,
                onChange: (e) => onChange({ ...question, text: e.target.value }),
                placeholder: "Enter your question",
                rows: 2,
                className: cn(
                  "w-full px-3 py-2.5 rounded-xl bg-background border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth resize-none text-sm",
                  (errors == null ? void 0 : errors.text) ? "border-destructive" : "border-border"
                ),
                "data-ocid": `manual.question_text.${index + 1}`
              }
            ),
            (errors == null ? void 0 : errors.text) && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "p",
              {
                className: "text-xs text-destructive",
                "data-ocid": `manual.question_text.${index + 1}.field_error`,
                children: errors.text
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-medium text-muted-foreground", children: "Answer Type" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-2", children: [AnswerType.single, AnswerType.multi].map(
              (t) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => handleAnswerTypeChange(t),
                  className: cn(
                    "flex-1 py-1.5 rounded-lg text-xs font-bold transition-smooth",
                    question.answerType === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
                  ),
                  "data-ocid": `manual.answer_type_${t}.${index + 1}`,
                  children: t === AnswerType.single ? "Single Answer" : "Multiple Answers"
                },
                t
              )
            ) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-medium text-muted-foreground", children: [
              "Answer Choices",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-muted-foreground/60", children: [
                "(",
                question.answerType === AnswerType.single ? "select the correct one" : "check all correct ones",
                ")"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: question.choices.map((choice, ci) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => handleCorrectToggle(choice.id),
                  "aria-label": `Mark choice ${ci + 1} as ${choice.isCorrect ? "incorrect" : "correct"}`,
                  className: cn(
                    "shrink-0 w-5 h-5 rounded transition-smooth border-2",
                    question.answerType === AnswerType.single ? "rounded-full" : "rounded",
                    choice.isCorrect ? "bg-primary border-primary" : "bg-background border-border hover:border-primary/60"
                  ),
                  "data-ocid": `manual.choice_correct.${index + 1}.${ci + 1}`,
                  children: choice.isCorrect && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "svg",
                    {
                      viewBox: "0 0 10 10",
                      className: "w-full h-full p-0.5 text-primary-foreground",
                      fill: "currentColor",
                      "aria-hidden": "true",
                      role: "presentation",
                      children: question.answerType === AnswerType.single ? /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "5", cy: "5", r: "3" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "path",
                        {
                          d: "M1.5 5l2.5 2.5 4.5-4.5",
                          stroke: "currentColor",
                          strokeWidth: "1.5",
                          fill: "none",
                          strokeLinecap: "round"
                        }
                      )
                    }
                  )
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "text",
                  value: choice.text,
                  onChange: (e) => updateChoice(choice.id, { text: e.target.value }),
                  placeholder: `Choice ${ci + 1}`,
                  className: "flex-1 min-w-0 px-3 py-2 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-smooth",
                  "data-ocid": `manual.choice_text.${index + 1}.${ci + 1}`
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => removeChoice(choice.id),
                  disabled: question.choices.length <= 2,
                  className: "shrink-0 p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 disabled:opacity-30 disabled:cursor-not-allowed transition-smooth",
                  "aria-label": `Remove choice ${ci + 1}`,
                  "data-ocid": `manual.remove_choice.${index + 1}.${ci + 1}`,
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 14 })
                }
              )
            ] }, choice.id)) }),
            (errors == null ? void 0 : errors.choices) && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "p",
              {
                className: "text-xs text-destructive",
                "data-ocid": `manual.choices.${index + 1}.field_error`,
                children: errors.choices
              }
            ),
            (errors == null ? void 0 : errors.correct) && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "p",
              {
                className: "text-xs text-destructive",
                "data-ocid": `manual.correct.${index + 1}.field_error`,
                children: errors.correct
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: addChoice,
                className: "flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 font-medium transition-smooth",
                "data-ocid": `manual.add_choice.${index + 1}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 13 }),
                  "Add Choice"
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-medium text-muted-foreground", children: "Question Image (optional)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              QuestionImageUpload,
              {
                imageUrl: question.imageUrl || void 0,
                imageStorageKey: question.imageStorageKey,
                onUpload: handleImageUpload,
                onRemove: () => {
                  onChange({
                    ...question,
                    imageUrl: "",
                    imageStorageKey: void 0,
                    imageSizeBytes: void 0,
                    imageMimeType: void 0
                  });
                },
                isUploading,
                index,
                ocidPrefix: "manual"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "label",
              {
                htmlFor: `timer-q-${index}`,
                className: "text-xs font-medium text-muted-foreground",
                children: [
                  "Time limit (seconds):",
                  " ",
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { className: "text-foreground", children: [
                    question.timeLimitSeconds,
                    "s"
                  ] })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                id: `timer-q-${index}`,
                type: "range",
                min: 5,
                max: 120,
                step: 5,
                value: question.timeLimitSeconds,
                onChange: (e) => onChange({
                  ...question,
                  timeLimitSeconds: Number(e.target.value)
                }),
                className: "w-full accent-primary",
                "data-ocid": `manual.timer.${index + 1}`
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between text-xs text-muted-foreground/60", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "5s" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "120s" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-medium text-muted-foreground", children: "Image Reveal Animation" }),
            !question.imageUrl && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground/60 italic", children: "Add an image to enable animations" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "select",
              {
                value: question.animationType ?? "",
                disabled: !question.imageUrl,
                onChange: (e) => onChange({
                  ...question,
                  animationType: e.target.value || null
                }),
                className: "w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-smooth disabled:opacity-40 disabled:cursor-not-allowed",
                "data-ocid": `manual.animation_type.${index + 1}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "None" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "fade", children: "Fade In" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "rollTopBottom", children: "Roll Top → Bottom" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "rollBottomTop", children: "Roll Bottom → Top" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "rollRightLeft", children: "Roll Right → Left" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "rollLeftRight", children: "Roll Left → Right" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "patchReveal", children: "Patch Reveal" })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-medium text-muted-foreground", children: "Point Multiplier" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-2", children: [
              { value: "normal", label: "Normal", sub: "1×", cls: "" },
              { value: "bonus", label: "Bonus", sub: "2×", cls: "bonus" },
              {
                value: "booster",
                label: "Booster",
                sub: "3×",
                cls: "booster"
              }
            ].map(({ value, label, sub, cls }) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => onChange({ ...question, pointMultiplier: value }),
                className: cn(
                  "flex-1 flex flex-col items-center py-2 px-1 rounded-xl text-xs font-bold border-2 transition-smooth",
                  question.pointMultiplier === value ? cls === "bonus" ? "bg-amber-500/20 border-amber-500 text-amber-600 dark:text-amber-400" : cls === "booster" ? "bg-orange-500/20 border-orange-500 text-orange-600 dark:text-orange-400" : "bg-primary/15 border-primary text-primary" : "bg-background border-border text-muted-foreground hover:border-border/80"
                ),
                "data-ocid": `manual.point_multiplier_${value}.${index + 1}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: label }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] opacity-70", children: sub })
                ]
              },
              value
            )) })
          ] })
        ] })
      ]
    }
  );
}
function NewQuestionnairePage() {
  const navigate = useNavigate();
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  const [mode, setMode] = reactExports.useState("ai");
  const [step, setStep] = reactExports.useState("topic");
  const [topic, setTopic] = reactExports.useState("");
  const [clarifications, setClarifications] = reactExports.useState(
    []
  );
  const [pendingAnswers, setPendingAnswers] = reactExports.useState(
    {}
  );
  const [clarifyQuestions, setClarifyQuestions] = reactExports.useState([]);
  const [conversation, setConversation] = reactExports.useState([]);
  const [presetSize, setPresetSize] = reactExports.useState(
    QuestionnaireSize.s10
  );
  const [answerType, setAnswerType] = reactExports.useState(AnswerType.single);
  const [numChoices, setNumChoices] = reactExports.useState(4);
  const [timeLimit, setTimeLimit] = reactExports.useState(30);
  const [aiError, setAiError] = reactExports.useState(null);
  const [manualTitle, setManualTitle] = reactExports.useState("");
  const [manualDescription, setManualDescription] = reactExports.useState("");
  const [manualQuestions, setManualQuestions] = reactExports.useState([
    makeBlankQuestion(1)
  ]);
  const [manualError, setManualError] = reactExports.useState(null);
  const [validationErrors, setValidationErrors] = reactExports.useState(
    {}
  );
  let nextQId = Math.max(...manualQuestions.map((q) => q.id), 0) + 1;
  const handleModeSwitch = (newMode) => {
    if (newMode === mode) return;
    setMode(newMode);
    setStep("topic");
    setTopic("");
    setClarifications([]);
    setPendingAnswers({});
    setClarifyQuestions([]);
    setConversation([]);
    setAiError(null);
    setManualTitle("");
    setManualDescription("");
    setManualQuestions([makeBlankQuestion(1)]);
    setManualError(null);
    setValidationErrors({});
  };
  const clarifyMutation = useMutation({
    mutationFn: async (priorClarifications) => {
      if (!actor) throw new Error("No actor");
      try {
        const result = await actor.aiGetClarifyingQuestions(
          topic,
          priorClarifications
        );
        console.log(
          "[QuizBlast AI] aiGetClarifyingQuestions raw response:",
          JSON.stringify(result, null, 2)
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
            role: "ai",
            content: res.clarifyingQuestions.join("\n\n")
          }
        ]);
        setStep("clarify");
      }
    },
    onError: (err) => {
      const raw = err instanceof Error ? err.message : typeof err === "string" ? err : String(err);
      console.error("[QuizBlast AI] Error details:", err);
      console.error("[QuizBlast AI] Raw error message:", raw);
      setAiError(friendlyAiError(err));
      if (step === "generating") setStep("topic");
    }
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
          timeLimitSeconds: BigInt(timeLimit)
        };
        console.log(
          "[QuizBlast AI] Sending aiGenerateQuestionnaire request:",
          JSON.stringify({
            topic,
            clarifications,
            presetSize,
            answerType,
            numChoices,
            timeLimit
          })
        );
        const q = await actor.aiGenerateQuestionnaire(payload);
        console.log(
          "[QuizBlast AI] aiGenerateQuestionnaire raw response:",
          JSON.stringify(q, null, 2)
        );
        const id = await actor.createQuestionnaire(
          q.title,
          q.description,
          q.questions,
          q.presetSize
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
    onError: (err) => {
      console.error("[QuizBlast AI] Error details:", err);
      setAiError(friendlyAiError(err));
      setStep("topic");
    }
  });
  const handleTopicSubmit = () => {
    if (!topic.trim()) return;
    console.log("[QuizBlast AI] Starting clarification with topic:", topic, {
      presetSize,
      answerType,
      numChoices,
      timeLimit
    });
    setAiError(null);
    setConversation([{ role: "user", content: `Topic: ${topic}` }]);
    clarifyMutation.mutate([]);
  };
  const handleClarifySubmit = () => {
    setAiError(null);
    const newClarifications = clarifyQuestions.map(
      (q) => [q, pendingAnswers[q] ?? ""]
    );
    const userSummary = clarifyQuestions.map((q) => `${q}
→ ${pendingAnswers[q] ?? ""}`).join("\n\n");
    setConversation((prev) => [
      ...prev,
      { role: "user", content: userSummary }
    ]);
    const allClarifications = [...clarifications, ...newClarifications];
    console.log("[QuizBlast AI] Submitting clarifications:", allClarifications);
    setClarifications(allClarifications);
    setPendingAnswers({});
    clarifyMutation.mutate(allClarifications);
  };
  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      const questions = manualQuestions.map((q, qi) => ({
        id: BigInt(qi + 1),
        text: q.text,
        imageUrl: q.imageUrl || void 0,
        timeLimitSeconds: BigInt(q.timeLimitSeconds),
        answerType: q.answerType,
        choices: q.choices.map((c, ci) => ({
          id: BigInt(ci + 1),
          text: c.text
        })),
        correctChoiceIds: q.choices.map((c, ci) => c.isCorrect ? BigInt(ci + 1) : null).filter((id) => id !== null),
        animationType: q.animationType ?? void 0,
        pointMultiplier: q.pointMultiplier,
        imageSizeBytes: q.imageSizeBytes ? BigInt(q.imageSizeBytes) : void 0,
        imageStorageKey: q.imageStorageKey
      }));
      const size = presetSizeFromCount(manualQuestions.length);
      const newId = await actor.createQuestionnaire(
        manualTitle.trim(),
        manualDescription.trim(),
        questions,
        size
      );
      const linkActor = actor;
      for (let i = 0; i < manualQuestions.length; i++) {
        const q = manualQuestions[i];
        if (q.imageStorageKey && q.imageSizeBytes && q.imageMimeType) {
          try {
            const linkResult = await linkActor.linkImageToQuestion(
              newId,
              BigInt(i),
              q.imageStorageKey,
              BigInt(q.imageSizeBytes),
              q.imageMimeType
            );
            if (linkResult && linkResult.__kind__ === "err") {
              ue.error(
                `Question ${i + 1} image could not be saved: ${linkResult.err}`
              );
            }
          } catch (linkErr) {
            ue.error(
              `Question ${i + 1} image link failed: ${linkErr instanceof Error ? linkErr.message : String(linkErr)}`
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
    onError: (err) => {
      const raw = err instanceof Error ? err.message : String(err);
      setManualError(`Failed to save: ${raw}`);
    }
  });
  const validateManual = () => {
    const errors = {};
    if (!manualTitle.trim()) {
      errors.title = "Title is required.";
    }
    const qErrors = {};
    manualQuestions.forEach((q, i) => {
      const qErr = {};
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
  const updateQuestion = (index, q) => {
    setManualQuestions(
      (prev) => prev.map((item, i) => i === index ? q : item)
    );
  };
  const deleteQuestion = (index) => {
    if (manualQuestions.length <= 1) return;
    setManualQuestions((prev) => prev.filter((_, i) => i !== index));
  };
  const addQuestion = () => {
    setManualQuestions((prev) => [...prev, makeBlankQuestion(nextQId++)]);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 md:p-6 max-w-2xl mx-auto pb-24 md:pb-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 mb-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => navigate({ to: "/admin/questionnaires" }),
          className: "p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-smooth",
          "data-ocid": "new_questionnaire.back_button",
          "aria-label": "Go back",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { size: 20 })
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-display font-bold text-foreground", children: "New Questionnaire" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: mode === "ai" ? "AI-assisted quiz creation" : "Build your quiz manually" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "flex gap-1 p-1 bg-muted rounded-xl mb-6",
        role: "tablist",
        "aria-label": "Creation mode",
        "data-ocid": "new_questionnaire.mode_toggle",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": mode === "ai",
              onClick: () => handleModeSwitch("ai"),
              className: cn(
                "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-bold transition-smooth",
                mode === "ai" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              ),
              "data-ocid": "new_questionnaire.ai_mode_tab",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { size: 15 }),
                "AI-Powered"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": mode === "manual",
              onClick: () => handleModeSwitch("manual"),
              className: cn(
                "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-bold transition-smooth",
                mode === "manual" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              ),
              "data-ocid": "new_questionnaire.manual_mode_tab",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 15 }),
                "Manual Entry"
              ]
            }
          )
        ]
      }
    ),
    mode === "ai" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      step === "topic" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", "data-ocid": "new_questionnaire.topic_step", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-2xl p-5 space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-primary font-medium", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Bot, { size: 18 }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "What topic would you like to quiz on?" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "text",
              value: topic,
              onChange: (e) => setTopic(e.target.value),
              onKeyDown: (e) => e.key === "Enter" && !clarifyMutation.isPending && topic.trim() && handleTopicSubmit(),
              placeholder: "e.g. European History, Space Exploration, JavaScript...",
              className: "w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth",
              "data-ocid": "new_questionnaire.topic_input"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-2xl p-5 space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-foreground", children: "Quiz Settings" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5 col-span-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: "Number of Questions" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-1.5", children: SIZES.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setPresetSize(s),
                  className: cn(
                    "px-2.5 py-1 rounded-lg text-sm font-bold transition-smooth",
                    presetSize === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
                  ),
                  "data-ocid": `new_questionnaire.size_${SIZE_LABELS[s]}_toggle`,
                  children: SIZE_LABELS[s]
                },
                s
              )) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: "Answer Type" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-2", children: [AnswerType.single, AnswerType.multi].map((t) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setAnswerType(t),
                  className: cn(
                    "flex-1 px-3 py-1.5 rounded-lg text-sm font-bold transition-smooth",
                    answerType === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
                  ),
                  "data-ocid": `new_questionnaire.answer_type_${t}_toggle`,
                  children: t === AnswerType.single ? "Single" : "Multi"
                },
                t
              )) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "label",
                {
                  htmlFor: "num-choices-range",
                  className: "text-xs text-muted-foreground block",
                  children: [
                    "Choices per question:",
                    " ",
                    /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-foreground", children: numChoices })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  id: "num-choices-range",
                  type: "range",
                  min: 2,
                  max: 6,
                  value: numChoices,
                  onChange: (e) => setNumChoices(Number(e.target.value)),
                  className: "w-full accent-primary",
                  "data-ocid": "new_questionnaire.num_choices_input"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5 col-span-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "label",
                {
                  htmlFor: "time-limit-range",
                  className: "text-xs text-muted-foreground block",
                  children: [
                    "Time per question:",
                    " ",
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { className: "text-foreground", children: [
                      timeLimit,
                      "s"
                    ] })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  id: "time-limit-range",
                  type: "range",
                  min: 10,
                  max: 120,
                  step: 5,
                  value: timeLimit,
                  onChange: (e) => setTimeLimit(Number(e.target.value)),
                  className: "w-full accent-primary",
                  "data-ocid": "new_questionnaire.time_limit_input"
                }
              )
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: handleTopicSubmit,
            disabled: !topic.trim() || clarifyMutation.isPending,
            className: "w-full min-h-14 flex items-center justify-center gap-3 bg-primary text-primary-foreground rounded-xl font-display font-bold text-lg hover:opacity-90 disabled:opacity-50 transition-smooth",
            "data-ocid": "new_questionnaire.start_button",
            children: [
              clarifyMutation.isPending ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 20, className: "animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { size: 20 }),
              clarifyMutation.isPending ? "Thinking…" : "Continue"
            ]
          }
        ),
        aiError && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "flex items-start gap-3 bg-destructive/10 border border-destructive/40 rounded-xl p-4 text-sm text-destructive",
            "data-ocid": "new_questionnaire.error_state",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold shrink-0", children: "Error:" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words min-w-0", children: aiError })
            ]
          }
        )
      ] }),
      step === "clarify" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "space-y-4",
          "data-ocid": "new_questionnaire.clarify_step",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: conversation.map((msg, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: cn(
                  "rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-line",
                  msg.role === "ai" ? "bg-primary/10 border border-primary/30 text-foreground" : "bg-muted text-muted-foreground ml-6"
                ),
                "data-ocid": `new_questionnaire.conversation.${idx + 1}`,
                children: [
                  msg.role === "ai" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-primary text-xs font-bold mb-2", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Bot, { size: 13 }),
                    "AI Assistant"
                  ] }),
                  msg.content
                ]
              },
              `msg-${msg.role}-${msg.content.slice(0, 20)}-${idx}`
            )) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-card border border-border rounded-2xl p-5 space-y-4", children: clarifyQuestions.map((q, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "space-y-1.5",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "label",
                    {
                      htmlFor: `clarify-q-${idx}`,
                      className: "text-sm font-medium text-foreground",
                      children: q
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      id: `clarify-q-${idx}`,
                      type: "text",
                      value: pendingAnswers[q] ?? "",
                      onChange: (e) => setPendingAnswers((prev) => ({
                        ...prev,
                        [q]: e.target.value
                      })),
                      className: "w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth",
                      placeholder: "Your answer…",
                      "data-ocid": `new_questionnaire.clarify_input.${idx + 1}`
                    }
                  )
                ]
              },
              `clarify-${q.slice(0, 20)}`
            )) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: handleClarifySubmit,
                disabled: clarifyMutation.isPending,
                className: "w-full min-h-14 flex items-center justify-center gap-3 bg-primary text-primary-foreground rounded-xl font-display font-bold text-lg hover:opacity-90 disabled:opacity-50 transition-smooth",
                "data-ocid": "new_questionnaire.clarify_submit_button",
                children: [
                  clarifyMutation.isPending ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 20, className: "animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Send, { size: 20 }),
                  clarifyMutation.isPending ? "Processing…" : "Submit Answers"
                ]
              }
            ),
            aiError && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "flex items-start gap-3 bg-destructive/10 border border-destructive/40 rounded-xl p-4 text-sm text-destructive",
                "data-ocid": "new_questionnaire.error_state",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold shrink-0", children: "Error:" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words min-w-0", children: aiError })
                ]
              }
            )
          ]
        }
      ),
      step === "generating" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "flex flex-col items-center justify-center py-20 text-center",
          "data-ocid": "new_questionnaire.generating_state",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative w-20 h-20 mb-6", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-20 h-20 rounded-full border-4 border-primary border-t-transparent animate-spin" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-0 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { size: 24, className: "text-primary" }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-bold text-xl text-foreground mb-2", children: "Generating your quiz…" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm max-w-xs", children: "AI is crafting your questionnaire. This may take a moment." }),
            generateMutation.isError && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-6 space-y-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "p",
                {
                  className: "text-destructive text-sm",
                  "data-ocid": "new_questionnaire.error_state",
                  children: "Something went wrong. Please try again."
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => generateMutation.mutate(),
                  className: "px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-smooth",
                  children: "Retry"
                }
              )
            ] })
          ]
        }
      )
    ] }),
    mode === "manual" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", "data-ocid": "new_questionnaire.manual_section", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-2xl p-5 space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-bold text-foreground", children: "Questionnaire Details" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "label",
            {
              htmlFor: "manual-title",
              className: "text-xs font-medium text-muted-foreground",
              children: [
                "Title ",
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-destructive", children: "*" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              id: "manual-title",
              type: "text",
              value: manualTitle,
              onChange: (e) => setManualTitle(e.target.value),
              placeholder: "Questionnaire title",
              className: cn(
                "w-full px-4 py-3 rounded-xl bg-background border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth",
                validationErrors.title ? "border-destructive" : "border-border"
              ),
              "data-ocid": "manual.title_input"
            }
          ),
          validationErrors.title && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "p",
            {
              className: "text-xs text-destructive",
              "data-ocid": "manual.title_input.field_error",
              children: validationErrors.title
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "label",
            {
              htmlFor: "manual-desc",
              className: "text-xs font-medium text-muted-foreground",
              children: [
                "Description",
                " ",
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground/60", children: "(optional)" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "textarea",
            {
              id: "manual-desc",
              value: manualDescription,
              onChange: (e) => setManualDescription(e.target.value),
              placeholder: "Optional description",
              rows: 2,
              className: "w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth resize-none text-sm",
              "data-ocid": "manual.description_input"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-4", "data-ocid": "manual.questions_list", children: manualQuestions.map((q, i) => {
        var _a;
        return /* @__PURE__ */ jsxRuntimeExports.jsx(
          QuestionCard,
          {
            question: q,
            index: i,
            errors: (_a = validationErrors.questions) == null ? void 0 : _a[i],
            onChange: (updated) => updateQuestion(i, updated),
            onDelete: () => deleteQuestion(i)
          },
          q.id
        );
      }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: addQuestion,
          className: "w-full flex items-center justify-center gap-2 py-3.5 border-2 border-dashed border-border rounded-2xl text-sm font-bold text-muted-foreground hover:border-primary/50 hover:text-primary hover:bg-primary/5 transition-smooth",
          "data-ocid": "manual.add_question_button",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 16 }),
            "Add Question"
          ]
        }
      ),
      manualError && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "flex items-start gap-3 bg-destructive/10 border border-destructive/40 rounded-xl p-4 text-sm text-destructive",
          "data-ocid": "manual.error_state",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold shrink-0", children: "Error:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words min-w-0", children: manualError })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: handleManualSave,
          disabled: saveMutation.isPending,
          className: "w-full min-h-14 flex items-center justify-center gap-3 bg-primary text-primary-foreground rounded-xl font-display font-bold text-lg hover:opacity-90 disabled:opacity-50 transition-smooth",
          "data-ocid": "manual.save_button",
          children: [
            saveMutation.isPending ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 20, className: "animate-spin" }) : null,
            saveMutation.isPending ? "Saving…" : "Save Questionnaire"
          ]
        }
      )
    ] })
  ] });
}
export {
  NewQuestionnairePage
};
