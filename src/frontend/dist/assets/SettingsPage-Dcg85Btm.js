import { c as createLucideIcon, d as useQueryClient, j as jsxRuntimeExports, n as AiProvider, u as ue, r as reactExports, C as Check, a as createActor } from "./index-mo7HCV2X.js";
import "./index-Cr6UPtGP.js";
import { u as useActor, a as useQuery } from "./useActor-n1qDWNDe.js";
import { u as useMutation } from "./useMutation-C3urlTxH.js";
import { B as Bot } from "./bot-BqmQJsKL.js";
import { L as LoaderCircle } from "./loader-circle-BK7_HlC7.js";
import { E as Eye } from "./eye-AosBasId.js";
import { T as Trash2 } from "./trash-2-BhCQKpnP.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  [
    "path",
    {
      d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
      key: "ct8e1f"
    }
  ],
  ["path", { d: "M14.084 14.158a3 3 0 0 1-4.242-4.242", key: "151rxh" }],
  [
    "path",
    {
      d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
      key: "13bj9a"
    }
  ],
  ["path", { d: "m2 2 20 20", key: "1ooewy" }]
];
const EyeOff = createLucideIcon("eye-off", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4", key: "g0fldk" }],
  ["path", { d: "m21 2-9.6 9.6", key: "1j0ho8" }],
  ["circle", { cx: "7.5", cy: "15.5", r: "5.5", key: "yqb3hr" }]
];
const Key = createLucideIcon("key", __iconNode);
function ProviderCard({
  name,
  provider,
  description,
  isActive,
  hasKey,
  isLoading,
  onSetActive,
  onSaveKey,
  onRemoveKey,
  isMutating
}) {
  const [apiKey, setApiKey] = reactExports.useState("");
  const [showKey, setShowKey] = reactExports.useState(false);
  const handleSave = () => {
    if (!apiKey.trim()) return;
    onSaveKey(apiKey.trim());
    setApiKey("");
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: `bg-card border rounded-2xl p-5 space-y-4 transition-all ${isActive ? "border-primary/50 shadow-md" : "border-border"}`,
      "data-ocid": `settings.provider_card.${provider}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: `w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isActive ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`,
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Bot, { size: 20 })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-bold text-foreground text-base", children: name }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: description })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-2 shrink-0", children: isActive ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "span",
            {
              className: "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30",
              "data-ocid": `settings.active_badge.${provider}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { size: 10 }),
                "Active"
              ]
            }
          ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onSetActive,
              disabled: isMutating || isLoading,
              className: "text-xs px-3 py-1.5 rounded-full border border-border text-muted-foreground hover:border-primary hover:text-primary transition-colors disabled:opacity-50",
              "data-ocid": `settings.set_active_button.${provider}`,
              children: "Set as Active"
            }
          ) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Key,
            {
              size: 13,
              className: hasKey ? "text-emerald-500" : "text-muted-foreground"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              className: `text-xs font-medium ${hasKey ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"}`,
              "data-ocid": `settings.key_status.${provider}`,
              children: isLoading ? "Loading…" : hasKey ? "API key is configured" : "No API key configured"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "label",
            {
              htmlFor: `api-key-${provider}`,
              className: "text-xs text-muted-foreground font-medium",
              children: hasKey ? "Replace API Key" : "Enter API Key"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  id: `api-key-${provider}`,
                  type: showKey ? "text" : "password",
                  value: apiKey,
                  onChange: (e) => setApiKey(e.target.value),
                  onKeyDown: (e) => e.key === "Enter" && handleSave(),
                  placeholder: hasKey ? "Enter new key to replace…" : "sk-…",
                  className: "w-full px-4 py-3 pr-10 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth text-sm font-mono",
                  "data-ocid": `settings.api_key_input.${provider}`
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setShowKey((v) => !v),
                  className: "absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors",
                  "aria-label": showKey ? "Hide API key" : "Show API key",
                  "data-ocid": `settings.toggle_key_visibility.${provider}`,
                  children: showKey ? /* @__PURE__ */ jsxRuntimeExports.jsx(EyeOff, { size: 15 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { size: 15 })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: handleSave,
                disabled: !apiKey.trim() || isMutating,
                className: "px-4 py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:opacity-90 disabled:opacity-50 transition-smooth whitespace-nowrap text-sm",
                "data-ocid": `settings.save_key_button.${provider}`,
                children: isMutating ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 15, className: "animate-spin" }) : "Save Key"
              }
            )
          ] })
        ] }),
        hasKey && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: onRemoveKey,
            disabled: isMutating,
            className: "flex items-center gap-1.5 text-xs text-destructive hover:text-destructive/80 transition-colors disabled:opacity-50",
            "data-ocid": `settings.remove_key_button.${provider}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { size: 12 }),
              "Remove API Key"
            ]
          }
        )
      ]
    }
  );
}
const PROVIDER_META = {
  [AiProvider.openai]: {
    name: "OpenAI",
    description: "GPT-4 for question generation · DALL·E for images"
  },
  [AiProvider.anthropic]: {
    name: "Anthropic",
    description: "Claude models for question generation"
  },
  [AiProvider.googleGemini]: {
    name: "Google Gemini",
    description: "Gemini Pro for question generation"
  }
};
const VISIBLE_PROVIDERS = [AiProvider.openai];
function SettingsPage() {
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();
  const { data: status, isLoading } = useQuery({
    queryKey: ["ai-provider-status"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getAiProviderStatus();
    },
    enabled: !!actor && !isFetching
  });
  const setActiveMutation = useMutation({
    mutationFn: async (provider) => {
      if (!actor) throw new Error("No actor");
      const result = await actor.setActiveAiProvider(provider);
      if (result.__kind__ === "err") throw new Error(result.err);
    },
    onSuccess: () => {
      ue.success("Active AI provider updated");
      queryClient.invalidateQueries({ queryKey: ["ai-provider-status"] });
    },
    onError: (err) => ue.error(err.message || "Failed to update active provider")
  });
  const saveKeyMutation = useMutation({
    mutationFn: async ({
      provider,
      apiKey
    }) => {
      if (!actor) throw new Error("No actor");
      const result = await actor.setAiProviderConfig(provider, apiKey);
      if (result.__kind__ === "err") throw new Error(result.err);
    },
    onSuccess: () => {
      ue.success("API key saved successfully");
      queryClient.invalidateQueries({ queryKey: ["ai-provider-status"] });
    },
    onError: (err) => ue.error(err.message || "Failed to save API key")
  });
  const removeKeyMutation = useMutation({
    mutationFn: async (provider) => {
      if (!actor) throw new Error("No actor");
      const result = await actor.removeAiProviderConfig(provider);
      if (result.__kind__ === "err") throw new Error(result.err);
    },
    onSuccess: () => {
      ue.success("API key removed");
      queryClient.invalidateQueries({ queryKey: ["ai-provider-status"] });
    },
    onError: (err) => ue.error(err.message || "Failed to remove API key")
  });
  const isMutating = setActiveMutation.isPending || saveKeyMutation.isPending || removeKeyMutation.isPending;
  const activeProvider = status == null ? void 0 : status.activeProvider;
  function getProviderInfo(provider) {
    const entry = status == null ? void 0 : status.providers.find((p) => p.provider === provider);
    return { hasKey: (entry == null ? void 0 : entry.hasKey) ?? false };
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "p-4 md:p-6 max-w-3xl mx-auto pb-24 md:pb-6 space-y-6",
      "data-ocid": "settings.page",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-display font-bold text-foreground", children: "Settings" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mt-0.5", children: "Configure AI providers for question and image generation" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { "data-ocid": "settings.ai_providers_section", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 mb-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Bot, { size: 16, className: "text-primary" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-bold text-foreground", children: "AI Providers" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mb-4", children: "Select an active provider and configure its API key. The active provider is used for all AI-powered quiz generation." }),
          isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "flex items-center justify-center py-16 text-muted-foreground gap-3",
              "data-ocid": "settings.loading_state",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 20, className: "animate-spin" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm", children: "Loading provider status…" })
              ]
            }
          ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-4", "data-ocid": "settings.providers_list", children: VISIBLE_PROVIDERS.map((provider) => {
            const meta = PROVIDER_META[provider];
            const { hasKey } = getProviderInfo(provider);
            const isActive = activeProvider === provider;
            return /* @__PURE__ */ jsxRuntimeExports.jsx(
              ProviderCard,
              {
                name: meta.name,
                provider,
                description: meta.description,
                isActive,
                hasKey,
                isLoading,
                isMutating,
                onSetActive: () => setActiveMutation.mutate(provider),
                onSaveKey: (key) => saveKeyMutation.mutate({ provider, apiKey: key }),
                onRemoveKey: () => removeKeyMutation.mutate(provider)
              },
              provider
            );
          }) })
        ] })
      ]
    }
  );
}
export {
  SettingsPage
};
