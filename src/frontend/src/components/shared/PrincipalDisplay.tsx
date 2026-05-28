import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { Check, Copy, KeyRound } from "lucide-react";
import { useState } from "react";

interface PrincipalDisplayProps {
  className?: string;
  /** compact: shows only the truncated ID inline with a copy button, no label */
  variant?: "default" | "compact";
}

export function PrincipalDisplay({
  className,
  variant = "default",
}: PrincipalDisplayProps) {
  const { isAuthenticated, principal } = useAuth();
  const [copied, setCopied] = useState(false);

  if (!isAuthenticated || !principal) return null;

  const principalStr = principal.toString();
  const principalShort = `${principalStr.slice(0, 8)}…${principalStr.slice(-6)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(principalStr);
    } catch {
      // execCommand fallback for browsers without clipboard API
      const el = document.createElement("textarea");
      el.value = principalStr;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (variant === "compact") {
    return (
      <div
        className={cn("flex items-center gap-1", className)}
        data-ocid="principal_display.panel"
      >
        <span
          className="font-mono text-[11px] text-muted-foreground"
          title={principalStr}
          data-ocid="principal_display.id_text"
        >
          {principalShort}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Copied!" : "Copy principal ID"}
          className="p-0.5 rounded text-muted-foreground hover:text-foreground transition-colors"
          data-ocid="principal_display.copy_button"
        >
          {copied ? (
            <Check size={12} className="text-green-500" />
          ) : (
            <Copy size={12} />
          )}
        </button>
      </div>
    );
  }

  return (
    <div className={className} data-ocid="principal_display.panel">
      <div className="flex items-center gap-1.5 mb-1">
        <KeyRound size={11} className="text-muted-foreground" />
        <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
          Your Principal ID
        </span>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? "Copied!" : "Copy principal ID"}
        className="w-full flex items-center gap-1.5 bg-muted/60 hover:bg-muted rounded-md px-2 py-1.5 group transition-colors cursor-pointer text-left"
        data-ocid="principal_display.copy_button"
      >
        <span
          className="font-mono text-[10px] text-foreground/80 flex-1 min-w-0 break-all leading-relaxed select-all"
          title={principalStr}
          data-ocid="principal_display.id_text"
        >
          {principalStr}
        </span>
        {copied ? (
          <Check size={13} className="text-green-500 shrink-0" />
        ) : (
          <Copy
            size={13}
            className="shrink-0 text-muted-foreground group-hover:text-foreground transition-colors"
          />
        )}
      </button>
      {copied && (
        <p
          className="text-[10px] text-green-500 mt-0.5 pl-1"
          data-ocid="principal_display.success_state"
        >
          Copied!
        </p>
      )}
    </div>
  );
}
