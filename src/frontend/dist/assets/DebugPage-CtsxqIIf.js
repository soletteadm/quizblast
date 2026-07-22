import { c as createLucideIcon, r as reactExports, j as jsxRuntimeExports, q as Bug, a as createActor } from "./index-mo7HCV2X.js";
import { u as useActor } from "./useActor-n1qDWNDe.js";
import { T as Trash2 } from "./trash-2-BhCQKpnP.js";
import { I as Image } from "./image-cJcDiIqf.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["ellipse", { cx: "12", cy: "5", rx: "9", ry: "3", key: "msslwz" }],
  ["path", { d: "M3 5V19A9 3 0 0 0 21 19V5", key: "1wlel7" }],
  ["path", { d: "M3 12A9 3 0 0 0 21 12", key: "mv7ke4" }]
];
const Database = createLucideIcon("database", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [["polygon", { points: "6 3 20 12 6 21 6 3", key: "1oa8hb" }]];
const Play = createLucideIcon("play", __iconNode);
const MODULE_FUNCTIONS = {
  "questionnaire-api": [
    "listQuestionnairesMetadata",
    "listQuestionnairesWithAccess",
    "listAllAccessibleImages"
  ],
  "session-api": ["getSessions"],
  "user-api": ["getMyProfile", "getMyScores"],
  "admin-api": ["listAdmins", "isAdmin", "getMyRole"],
  "ai-config-api": ["getAiProviderStatus"]
};
const MODULE_LABELS = {
  "questionnaire-api": "questionnaire-api",
  "session-api": "session-api",
  "user-api": "user-api",
  "admin-api": "admin-api",
  "ai-config-api": "ai-config-api"
};
function DebugPage() {
  const { actor, isFetching } = useActor(createActor);
  const [selectedModule, setSelectedModule] = reactExports.useState("questionnaire-api");
  const [selectedFn, setSelectedFn] = reactExports.useState(
    MODULE_FUNCTIONS["questionnaire-api"][0]
  );
  const [arg, setArg] = reactExports.useState("");
  const [result, setResult] = reactExports.useState({ status: "idle" });
  const handleModuleChange = (mod) => {
    setSelectedModule(mod);
    setSelectedFn(MODULE_FUNCTIONS[mod][0]);
    setResult({ status: "idle" });
  };
  const handleRun = async () => {
    if (!actor) return;
    setResult({ status: "loading" });
    try {
      let callResult;
      if (arg.trim() === "") {
        callResult = await actor[selectedFn]();
      } else {
        const parsed = Number.isNaN(Number(arg.trim())) ? arg.trim() : Number(arg.trim());
        callResult = await actor[selectedFn](parsed);
      }
      console.log(`[DebugPage] ${selectedFn}() result:`, callResult);
      setResult({ status: "success", data: callResult });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`[DebugPage] ${selectedFn}() error:`, err);
      setResult({ status: "error", message: msg });
    }
  };
  const handleClear = () => {
    setResult({ status: "idle" });
    setArg("");
  };
  const [imageIdArg, setImageIdArg] = reactExports.useState("");
  const [imageIdResult, setImageIdResult] = reactExports.useState({
    status: "idle"
  });
  const isImageIdRunning = imageIdResult.status === "loading";
  const handleListImageIds = async () => {
    if (!actor) return;
    setImageIdResult({ status: "loading" });
    try {
      const actorAny = actor;
      const data = await actorAny.listAllAccessibleImages();
      console.log("[DEBUG] listAllAccessibleImages result:", data);
      setImageIdResult({ status: "success", data });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[DEBUG] listAllAccessibleImages error:", err);
      setImageIdResult({ status: "error", message: msg });
    }
  };
  const handleGetImageById = async () => {
    if (!actor) return;
    const imageId = Number(imageIdArg.trim());
    if (Number.isNaN(imageId) || imageId < 0) {
      setImageIdResult({
        status: "error",
        message: "Invalid image ID — enter a non-negative number"
      });
      return;
    }
    setImageIdResult({ status: "loading" });
    try {
      const actorAny = actor;
      if (typeof actorAny.getImageById !== "function") {
        throw new Error(
          "getImageById is not yet available on this actor version. Run pnpm bindgen to update."
        );
      }
      const res = await actorAny.getImageById(BigInt(imageId));
      console.log(`[DEBUG] getImageById(${imageId}) result:`, res);
      setImageIdResult({ status: "success", data: res });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`[DEBUG] getImageById(${imageIdArg}) error:`, err);
      setImageIdResult({ status: "error", message: msg });
    }
  };
  const isRunning = result.status === "loading" || isFetching;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 md:p-6 max-w-3xl mx-auto pb-24 md:pb-6 space-y-5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Bug, { size: 20, className: "text-primary" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-display font-bold text-foreground", children: "Debug Console" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mt-0.5", children: "Root admin only — call backend functions and inspect results" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-2xl p-5 space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-sm font-display font-semibold text-foreground uppercase tracking-wide", children: "Function Selector" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "label",
            {
              htmlFor: "debug-module",
              className: "text-xs text-muted-foreground font-medium",
              children: "Module / File"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "select",
            {
              id: "debug-module",
              value: selectedModule,
              onChange: (e) => handleModuleChange(e.target.value),
              className: "w-full px-3 py-2.5 rounded-xl bg-background border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-colors",
              "data-ocid": "debug.module_select",
              children: Object.keys(MODULE_LABELS).map((m) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: m, children: MODULE_LABELS[m] }, m))
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "label",
            {
              htmlFor: "debug-fn",
              className: "text-xs text-muted-foreground font-medium",
              children: "Function Name"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "select",
            {
              id: "debug-fn",
              value: selectedFn,
              onChange: (e) => setSelectedFn(e.target.value),
              className: "w-full px-3 py-2.5 rounded-xl bg-background border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-colors",
              "data-ocid": "debug.function_select",
              children: MODULE_FUNCTIONS[selectedModule].map((fn) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: fn, children: fn }, fn))
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "label",
          {
            htmlFor: "debug-arg",
            className: "text-xs text-muted-foreground font-medium",
            children: [
              "Argument",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground/60 font-normal", children: "(optional — leave empty for no arguments)" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            id: "debug-arg",
            type: "text",
            value: arg,
            onChange: (e) => setArg(e.target.value),
            placeholder: "e.g. 42 or some-text",
            className: "w-full px-3 py-2.5 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary transition-colors",
            "data-ocid": "debug.arg_input"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 pt-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: handleRun,
            disabled: isRunning || !actor,
            className: "flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 disabled:opacity-50 transition-smooth",
            "data-ocid": "debug.run_button",
            children: [
              isRunning ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-4 h-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { size: 14 }),
              isRunning ? "Running…" : "Run"
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: handleClear,
            disabled: result.status === "idle",
            className: "flex items-center gap-2 px-4 py-2.5 rounded-xl bg-muted text-muted-foreground font-medium text-sm hover:bg-muted/80 disabled:opacity-40 transition-smooth",
            "data-ocid": "debug.clear_button",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { size: 14 }),
              "Clear"
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-2xl p-5 space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-sm font-display font-semibold text-foreground uppercase tracking-wide", children: "Image Debug" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: handleListImageIds,
            disabled: isImageIdRunning || !actor,
            className: "flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary text-secondary-foreground font-medium text-sm hover:opacity-90 disabled:opacity-50 transition-smooth",
            "data-ocid": "debug.list_image_ids_button",
            children: [
              isImageIdRunning ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Database, { size: 14 }),
              "List Image IDs"
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "number",
              value: imageIdArg,
              onChange: (e) => setImageIdArg(e.target.value),
              placeholder: "Image ID (Nat)",
              className: "w-36 px-3 py-2.5 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary transition-colors",
              "data-ocid": "debug.image_id_input"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: handleGetImageById,
              disabled: isImageIdRunning || !actor || !imageIdArg.trim(),
              className: "flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary text-secondary-foreground font-medium text-sm hover:opacity-90 disabled:opacity-50 transition-smooth",
              "data-ocid": "debug.get_image_by_id_button",
              children: [
                isImageIdRunning ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Image, { size: 14 }),
                "Get Image by ID"
              ]
            }
          )
        ] })
      ] }),
      imageIdResult.status !== "idle" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
        imageIdResult.status === "success" && /* @__PURE__ */ jsxRuntimeExports.jsx("pre", { className: "bg-background border border-border rounded-xl p-4 text-xs font-mono text-foreground overflow-x-auto whitespace-pre-wrap break-all max-h-80 overflow-y-auto", children: JSON.stringify(
          imageIdResult.data,
          (_key, value) => typeof value === "bigint" ? value.toString() : value,
          2
        ) }),
        imageIdResult.status === "error" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-destructive/10 border border-destructive/30 rounded-xl p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-destructive font-mono break-all", children: imageIdResult.message }) }),
        imageIdResult.status === "loading" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 py-4 text-sm text-muted-foreground", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-5 h-5 rounded-full border-2 border-primary border-t-transparent animate-spin" }),
          "Fetching…"
        ] })
      ] })
    ] }),
    result.status !== "idle" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "bg-card border border-border rounded-2xl p-5 space-y-3",
        "data-ocid": "debug.result_panel",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-sm font-display font-semibold text-foreground uppercase tracking-wide", children: "Result" }),
            result.status === "success" && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30",
                "data-ocid": "debug.success_state",
                children: "✓ Success"
              }
            ),
            result.status === "error" && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-destructive/15 text-destructive border border-destructive/30",
                "data-ocid": "debug.error_state",
                children: "✗ Error"
              }
            ),
            result.status === "loading" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "span",
              {
                className: "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-muted text-muted-foreground border border-border",
                "data-ocid": "debug.loading_state",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-3 h-3 rounded-full border-2 border-muted-foreground border-t-transparent animate-spin" }),
                  "Running"
                ]
              }
            )
          ] }),
          result.status === "success" && /* @__PURE__ */ jsxRuntimeExports.jsx("pre", { className: "bg-background border border-border rounded-xl p-4 text-xs font-mono text-foreground overflow-x-auto whitespace-pre-wrap break-all max-h-[500px] overflow-y-auto", children: JSON.stringify(
            result.data,
            (_key, value) => typeof value === "bigint" ? value.toString() : value,
            2
          ) }),
          result.status === "error" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-destructive/10 border border-destructive/30 rounded-xl p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-destructive font-mono break-all", children: result.message }) }),
          result.status === "loading" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-center py-8", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" }) })
        ]
      }
    )
  ] });
}
export {
  DebugPage
};
