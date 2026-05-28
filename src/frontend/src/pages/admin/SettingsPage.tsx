import { createActor } from "@/backend";
import { AiProvider } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bot, Check, Eye, EyeOff, Key, Loader2, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface ProviderCardProps {
  name: string;
  provider: AiProvider;
  description: string;
  isActive: boolean;
  hasKey: boolean;
  isLoading: boolean;
  onSetActive: () => void;
  onSaveKey: (key: string) => void;
  onRemoveKey: () => void;
  isMutating: boolean;
}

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
  isMutating,
}: ProviderCardProps) {
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);

  const handleSave = () => {
    if (!apiKey.trim()) return;
    onSaveKey(apiKey.trim());
    setApiKey("");
  };

  return (
    <div
      className={`bg-card border rounded-2xl p-5 space-y-4 transition-all ${
        isActive ? "border-primary/50 shadow-md" : "border-border"
      }`}
      data-ocid={`settings.provider_card.${provider}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isActive
                ? "bg-primary/15 text-primary"
                : "bg-muted text-muted-foreground"
            }`}
          >
            <Bot size={20} />
          </div>
          <div>
            <h3 className="font-display font-bold text-foreground text-base">
              {name}
            </h3>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isActive ? (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
              data-ocid={`settings.active_badge.${provider}`}
            >
              <Check size={10} />
              Active
            </span>
          ) : (
            <button
              type="button"
              onClick={onSetActive}
              disabled={isMutating || isLoading}
              className="text-xs px-3 py-1.5 rounded-full border border-border text-muted-foreground hover:border-primary hover:text-primary transition-colors disabled:opacity-50"
              data-ocid={`settings.set_active_button.${provider}`}
            >
              Set as Active
            </button>
          )}
        </div>
      </div>

      {/* Key status */}
      <div className="flex items-center gap-2">
        <Key
          size={13}
          className={hasKey ? "text-emerald-500" : "text-muted-foreground"}
        />
        <span
          className={`text-xs font-medium ${hasKey ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"}`}
          data-ocid={`settings.key_status.${provider}`}
        >
          {isLoading
            ? "Loading…"
            : hasKey
              ? "API key is configured"
              : "No API key configured"}
        </span>
      </div>

      {/* API key input */}
      <div className="space-y-2">
        <label
          htmlFor={`api-key-${provider}`}
          className="text-xs text-muted-foreground font-medium"
        >
          {hasKey ? "Replace API Key" : "Enter API Key"}
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              id={`api-key-${provider}`}
              type={showKey ? "text" : "password"}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
              placeholder={hasKey ? "Enter new key to replace…" : "sk-…"}
              className="w-full px-4 py-3 pr-10 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth text-sm font-mono"
              data-ocid={`settings.api_key_input.${provider}`}
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              aria-label={showKey ? "Hide API key" : "Show API key"}
              data-ocid={`settings.toggle_key_visibility.${provider}`}
            >
              {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={!apiKey.trim() || isMutating}
            className="px-4 py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:opacity-90 disabled:opacity-50 transition-smooth whitespace-nowrap text-sm"
            data-ocid={`settings.save_key_button.${provider}`}
          >
            {isMutating ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              "Save Key"
            )}
          </button>
        </div>
      </div>

      {/* Remove key button */}
      {hasKey && (
        <button
          type="button"
          onClick={onRemoveKey}
          disabled={isMutating}
          className="flex items-center gap-1.5 text-xs text-destructive hover:text-destructive/80 transition-colors disabled:opacity-50"
          data-ocid={`settings.remove_key_button.${provider}`}
        >
          <Trash2 size={12} />
          Remove API Key
        </button>
      )}
    </div>
  );
}

const PROVIDER_META: Record<AiProvider, { name: string; description: string }> =
  {
    [AiProvider.openai]: {
      name: "OpenAI",
      description: "GPT-4 for question generation · DALL·E for images",
    },
    [AiProvider.anthropic]: {
      name: "Anthropic",
      description: "Claude models for question generation",
    },
    [AiProvider.googleGemini]: {
      name: "Google Gemini",
      description: "Gemini Pro for question generation",
    },
  };

// Only show OpenAI for now — others can be uncommented when ready
const VISIBLE_PROVIDERS: AiProvider[] = [AiProvider.openai];

export function SettingsPage() {
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();

  const { data: status, isLoading } = useQuery({
    queryKey: ["ai-provider-status"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getAiProviderStatus();
    },
    enabled: !!actor && !isFetching,
  });

  const setActiveMutation = useMutation({
    mutationFn: async (provider: AiProvider) => {
      if (!actor) throw new Error("No actor");
      const result = await actor.setActiveAiProvider(provider);
      if (result.__kind__ === "err") throw new Error(result.err);
    },
    onSuccess: () => {
      toast.success("Active AI provider updated");
      queryClient.invalidateQueries({ queryKey: ["ai-provider-status"] });
    },
    onError: (err: Error) =>
      toast.error(err.message || "Failed to update active provider"),
  });

  const saveKeyMutation = useMutation({
    mutationFn: async ({
      provider,
      apiKey,
    }: { provider: AiProvider; apiKey: string }) => {
      if (!actor) throw new Error("No actor");
      const result = await actor.setAiProviderConfig(provider, apiKey);
      if (result.__kind__ === "err") throw new Error(result.err);
    },
    onSuccess: () => {
      toast.success("API key saved successfully");
      queryClient.invalidateQueries({ queryKey: ["ai-provider-status"] });
    },
    onError: (err: Error) =>
      toast.error(err.message || "Failed to save API key"),
  });

  const removeKeyMutation = useMutation({
    mutationFn: async (provider: AiProvider) => {
      if (!actor) throw new Error("No actor");
      const result = await actor.removeAiProviderConfig(provider);
      if (result.__kind__ === "err") throw new Error(result.err);
    },
    onSuccess: () => {
      toast.success("API key removed");
      queryClient.invalidateQueries({ queryKey: ["ai-provider-status"] });
    },
    onError: (err: Error) =>
      toast.error(err.message || "Failed to remove API key"),
  });

  const isMutating =
    setActiveMutation.isPending ||
    saveKeyMutation.isPending ||
    removeKeyMutation.isPending;

  const activeProvider = status?.activeProvider;

  function getProviderInfo(provider: AiProvider) {
    const entry = status?.providers.find((p) => p.provider === provider);
    return { hasKey: entry?.hasKey ?? false };
  }

  return (
    <div
      className="p-4 md:p-6 max-w-3xl mx-auto pb-24 md:pb-6 space-y-6"
      data-ocid="settings.page"
    >
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">
          Settings
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Configure AI providers for question and image generation
        </p>
      </div>

      {/* AI Providers section */}
      <section data-ocid="settings.ai_providers_section">
        <div className="flex items-center gap-2 mb-3">
          <Bot size={16} className="text-primary" />
          <h2 className="font-display font-bold text-foreground">
            AI Providers
          </h2>
        </div>
        <p className="text-xs text-muted-foreground mb-4">
          Select an active provider and configure its API key. The active
          provider is used for all AI-powered quiz generation.
        </p>

        {isLoading ? (
          <div
            className="flex items-center justify-center py-16 text-muted-foreground gap-3"
            data-ocid="settings.loading_state"
          >
            <Loader2 size={20} className="animate-spin" />
            <span className="text-sm">Loading provider status…</span>
          </div>
        ) : (
          <div className="space-y-4" data-ocid="settings.providers_list">
            {VISIBLE_PROVIDERS.map((provider) => {
              const meta = PROVIDER_META[provider];
              const { hasKey } = getProviderInfo(provider);
              const isActive = activeProvider === provider;

              return (
                <ProviderCard
                  key={provider}
                  name={meta.name}
                  provider={provider}
                  description={meta.description}
                  isActive={isActive}
                  hasKey={hasKey}
                  isLoading={isLoading}
                  isMutating={isMutating}
                  onSetActive={() => setActiveMutation.mutate(provider)}
                  onSaveKey={(key) =>
                    saveKeyMutation.mutate({ provider, apiKey: key })
                  }
                  onRemoveKey={() => removeKeyMutation.mutate(provider)}
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
