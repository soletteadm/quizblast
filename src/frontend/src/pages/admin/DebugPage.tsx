import { createActor } from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";
import { Bug, Database, Image, Play, Trash2 } from "lucide-react";
import { useState } from "react";

type ModuleKey =
  | "questionnaire-api"
  | "session-api"
  | "user-api"
  | "admin-api"
  | "ai-config-api";

const MODULE_FUNCTIONS: Record<ModuleKey, string[]> = {
  "questionnaire-api": [
    "listQuestionnairesMetadata",
    "listQuestionnairesWithAccess",
    "listAllAccessibleImages",
  ],
  "session-api": ["getSessions"],
  "user-api": ["getMyProfile", "getMyScores"],
  "admin-api": ["listAdmins", "isAdmin", "getMyRole"],
  "ai-config-api": ["getAiProviderStatus"],
};

const MODULE_LABELS: Record<ModuleKey, string> = {
  "questionnaire-api": "questionnaire-api",
  "session-api": "session-api",
  "user-api": "user-api",
  "admin-api": "admin-api",
  "ai-config-api": "ai-config-api",
};

type ResultState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: unknown }
  | { status: "error"; message: string };

export function DebugPage() {
  const { actor, isFetching } = useActor(createActor);

  const [selectedModule, setSelectedModule] =
    useState<ModuleKey>("questionnaire-api");
  const [selectedFn, setSelectedFn] = useState<string>(
    MODULE_FUNCTIONS["questionnaire-api"][0],
  );
  const [arg, setArg] = useState("");
  const [result, setResult] = useState<ResultState>({ status: "idle" });

  const handleModuleChange = (mod: ModuleKey) => {
    setSelectedModule(mod);
    setSelectedFn(MODULE_FUNCTIONS[mod][0]);
    setResult({ status: "idle" });
  };

  const handleRun = async () => {
    if (!actor) return;
    setResult({ status: "loading" });
    try {
      // Build the argument list — parse arg if provided
      let callResult: unknown;
      if (arg.trim() === "") {
        callResult = await (
          actor as unknown as Record<
            string,
            (...a: unknown[]) => Promise<unknown>
          >
        )[selectedFn]();
      } else {
        const parsed = Number.isNaN(Number(arg.trim()))
          ? arg.trim()
          : Number(arg.trim());
        callResult = await (
          actor as unknown as Record<
            string,
            (...a: unknown[]) => Promise<unknown>
          >
        )[selectedFn](parsed);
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

  const [imageIdArg, setImageIdArg] = useState("");
  const [imageIdResult, setImageIdResult] = useState<ResultState>({
    status: "idle",
  });
  const isImageIdRunning = imageIdResult.status === "loading";

  const handleListImageIds = async () => {
    if (!actor) return;
    setImageIdResult({ status: "loading" });
    try {
      // listAllAccessibleImages now returns ImageMetaWithPreview[] — flat list,
      // max 100 items, metadata only (no full blob data).
      const actorAny = actor as unknown as {
        listAllAccessibleImages: () => Promise<unknown>;
      };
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
        message: "Invalid image ID — enter a non-negative number",
      });
      return;
    }
    setImageIdResult({ status: "loading" });
    try {
      // getImageById(imageId: Nat) returns full image metadata + data for a single image.
      const actorAny = actor as unknown as {
        getImageById?: (id: bigint) => Promise<unknown>;
      };
      if (typeof actorAny.getImageById !== "function") {
        throw new Error(
          "getImageById is not yet available on this actor version. Run pnpm bindgen to update.",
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

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto pb-24 md:pb-6 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center">
          <Bug size={20} className="text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Debug Console
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Root admin only — call backend functions and inspect results
          </p>
        </div>
      </div>

      {/* Controls panel */}
      <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
        <h2 className="text-sm font-display font-semibold text-foreground uppercase tracking-wide">
          Function Selector
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Module selector */}
          <div className="space-y-1.5">
            <label
              htmlFor="debug-module"
              className="text-xs text-muted-foreground font-medium"
            >
              Module / File
            </label>
            <select
              id="debug-module"
              value={selectedModule}
              onChange={(e) => handleModuleChange(e.target.value as ModuleKey)}
              className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
              data-ocid="debug.module_select"
            >
              {(Object.keys(MODULE_LABELS) as ModuleKey[]).map((m) => (
                <option key={m} value={m}>
                  {MODULE_LABELS[m]}
                </option>
              ))}
            </select>
          </div>

          {/* Function selector */}
          <div className="space-y-1.5">
            <label
              htmlFor="debug-fn"
              className="text-xs text-muted-foreground font-medium"
            >
              Function Name
            </label>
            <select
              id="debug-fn"
              value={selectedFn}
              onChange={(e) => setSelectedFn(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
              data-ocid="debug.function_select"
            >
              {MODULE_FUNCTIONS[selectedModule].map((fn) => (
                <option key={fn} value={fn}>
                  {fn}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Argument input */}
        <div className="space-y-1.5">
          <label
            htmlFor="debug-arg"
            className="text-xs text-muted-foreground font-medium"
          >
            Argument{" "}
            <span className="text-muted-foreground/60 font-normal">
              (optional — leave empty for no arguments)
            </span>
          </label>
          <input
            id="debug-arg"
            type="text"
            value={arg}
            onChange={(e) => setArg(e.target.value)}
            placeholder="e.g. 42 or some-text"
            className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
            data-ocid="debug.arg_input"
          />
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={handleRun}
            disabled={isRunning || !actor}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 disabled:opacity-50 transition-smooth"
            data-ocid="debug.run_button"
          >
            {isRunning ? (
              <div className="w-4 h-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
            ) : (
              <Play size={14} />
            )}
            {isRunning ? "Running…" : "Run"}
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={result.status === "idle"}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-muted text-muted-foreground font-medium text-sm hover:bg-muted/80 disabled:opacity-40 transition-smooth"
            data-ocid="debug.clear_button"
          >
            <Trash2 size={14} />
            Clear
          </button>
        </div>
      </div>

      {/* Image Debug Panel */}
      <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
        <h2 className="text-sm font-display font-semibold text-foreground uppercase tracking-wide">
          Image Debug
        </h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleListImageIds}
            disabled={isImageIdRunning || !actor}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary text-secondary-foreground font-medium text-sm hover:opacity-90 disabled:opacity-50 transition-smooth"
            data-ocid="debug.list_image_ids_button"
          >
            {isImageIdRunning ? (
              <div className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
            ) : (
              <Database size={14} />
            )}
            List Image IDs
          </button>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={imageIdArg}
              onChange={(e) => setImageIdArg(e.target.value)}
              placeholder="Image ID (Nat)"
              className="w-36 px-3 py-2.5 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
              data-ocid="debug.image_id_input"
            />
            <button
              type="button"
              onClick={handleGetImageById}
              disabled={isImageIdRunning || !actor || !imageIdArg.trim()}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary text-secondary-foreground font-medium text-sm hover:opacity-90 disabled:opacity-50 transition-smooth"
              data-ocid="debug.get_image_by_id_button"
            >
              {isImageIdRunning ? (
                <div className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
              ) : (
                <Image size={14} />
              )}
              Get Image by ID
            </button>
          </div>
        </div>

        {imageIdResult.status !== "idle" && (
          <div className="space-y-2">
            {imageIdResult.status === "success" && (
              <pre className="bg-background border border-border rounded-xl p-4 text-xs font-mono text-foreground overflow-x-auto whitespace-pre-wrap break-all max-h-80 overflow-y-auto">
                {JSON.stringify(
                  imageIdResult.data,
                  (_key, value) =>
                    typeof value === "bigint" ? value.toString() : value,
                  2,
                )}
              </pre>
            )}
            {imageIdResult.status === "error" && (
              <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4">
                <p className="text-sm text-destructive font-mono break-all">
                  {imageIdResult.message}
                </p>
              </div>
            )}
            {imageIdResult.status === "loading" && (
              <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
                <div className="w-5 h-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                Fetching…
              </div>
            )}
          </div>
        )}
      </div>

      {/* Result panel */}
      {result.status !== "idle" && (
        <div
          className="bg-card border border-border rounded-2xl p-5 space-y-3"
          data-ocid="debug.result_panel"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-display font-semibold text-foreground uppercase tracking-wide">
              Result
            </h2>
            {result.status === "success" && (
              <span
                className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                data-ocid="debug.success_state"
              >
                ✓ Success
              </span>
            )}
            {result.status === "error" && (
              <span
                className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-destructive/15 text-destructive border border-destructive/30"
                data-ocid="debug.error_state"
              >
                ✗ Error
              </span>
            )}
            {result.status === "loading" && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-muted text-muted-foreground border border-border"
                data-ocid="debug.loading_state"
              >
                <div className="w-3 h-3 rounded-full border-2 border-muted-foreground border-t-transparent animate-spin" />
                Running
              </span>
            )}
          </div>

          {result.status === "success" && (
            <pre className="bg-background border border-border rounded-xl p-4 text-xs font-mono text-foreground overflow-x-auto whitespace-pre-wrap break-all max-h-[500px] overflow-y-auto">
              {JSON.stringify(
                result.data,
                (_key, value) =>
                  typeof value === "bigint" ? value.toString() : value,
                2,
              )}
            </pre>
          )}

          {result.status === "error" && (
            <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4">
              <p className="text-sm text-destructive font-mono break-all">
                {result.message}
              </p>
            </div>
          )}

          {result.status === "loading" && (
            <div className="flex items-center justify-center py-8">
              <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
