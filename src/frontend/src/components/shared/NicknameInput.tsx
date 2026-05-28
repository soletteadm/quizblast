import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { LogIn, User } from "lucide-react";
import { useState } from "react";

interface NicknameInputProps {
  onJoin: (nickname: string) => void;
  loading?: boolean;
  className?: string;
}

export function NicknameInput({
  onJoin,
  loading = false,
  className,
}: NicknameInputProps) {
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState("");
  const { isAuthenticated, login, isLoggingIn } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nickname.trim();
    if (!trimmed) {
      setError("Please enter a nickname");
      return;
    }
    if (trimmed.length < 2) {
      setError("Nickname must be at least 2 characters");
      return;
    }
    if (trimmed.length > 20) {
      setError("Nickname must be 20 characters or less");
      return;
    }
    setError("");
    onJoin(trimmed);
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-6 w-full max-w-sm md:max-w-md mx-auto",
        className,
      )}
    >
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4"
        data-ocid="nickname.form"
      >
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="nickname-input"
            className="text-sm font-medium text-muted-foreground"
          >
            Your nickname
          </label>
          <div className="relative">
            <User
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <input
              id="nickname-input"
              type="text"
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                setError("");
              }}
              placeholder="Enter your nickname..."
              maxLength={20}
              autoComplete="off"
              className={cn(
                "w-full pl-10 pr-4 py-3.5 rounded-xl bg-card border text-foreground",
                "placeholder:text-muted-foreground font-medium text-lg",
                "focus:outline-none focus:ring-2 focus:ring-primary transition-smooth",
                error
                  ? "border-destructive"
                  : "border-border focus:border-primary",
              )}
              data-ocid="nickname.input"
            />
          </div>
          {error && (
            <p
              className="text-sm text-destructive"
              data-ocid="nickname.field_error"
            >
              {error}
            </p>
          )}
        </div>

        {isAuthenticated ? (
          <button
            type="submit"
            disabled={loading || !nickname.trim()}
            className={cn(
              "w-full min-h-14 rounded-xl font-display font-bold text-lg",
              "bg-accent text-accent-foreground hover:opacity-90 transition-smooth",
              "disabled:opacity-50 disabled:cursor-not-allowed",
            )}
            data-ocid="nickname.ii_submit_button"
          >
            {loading ? "Joining..." : "Play & Save Score"}
          </button>
        ) : (
          <button
            type="submit"
            disabled={loading || !nickname.trim()}
            className={cn(
              "w-full min-h-14 rounded-xl font-display font-bold text-lg",
              "bg-primary text-primary-foreground hover:opacity-90 transition-smooth",
              "disabled:opacity-50 disabled:cursor-not-allowed",
            )}
            data-ocid="nickname.submit_button"
          >
            {loading ? "Joining..." : "Play as Guest"}
          </button>
        )}
      </form>

      {!isAuthenticated && (
        <>
          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider">
              or
            </span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Internet Identity login */}
          <button
            type="button"
            onClick={() => login()}
            disabled={isLoggingIn}
            className={cn(
              "w-full min-h-14 rounded-xl font-display font-bold text-lg",
              "border-2 border-primary/40 text-foreground hover:border-primary hover:bg-primary/10 transition-smooth",
              "flex items-center justify-center gap-3",
              "disabled:opacity-50 disabled:cursor-not-allowed",
            )}
            data-ocid="nickname.login_button"
          >
            <LogIn size={20} />
            {isLoggingIn ? "Connecting..." : "Sign in to Save Score"}
          </button>

          <p className="text-xs text-center text-muted-foreground">
            Guest scores are visible during session but not saved permanently.{" "}
            <br />
            Sign in with Internet Identity to save your results.
          </p>
        </>
      )}
    </div>
  );
}
