import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

interface TimerBarProps {
  totalSeconds: number;
  startedAtMs: number;
  onExpire?: () => void;
  className?: string;
}

export function TimerBar({
  totalSeconds,
  startedAtMs,
  onExpire,
  className,
}: TimerBarProps) {
  const [timeLeft, setTimeLeft] = useState(totalSeconds);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    const tick = () => {
      const elapsed = (Date.now() - startedAtMs) / 1000;
      const remaining = Math.max(0, totalSeconds - elapsed);
      setTimeLeft(remaining);
      if (remaining === 0) {
        onExpireRef.current?.();
      }
    };

    tick();
    const id = setInterval(tick, 100);
    return () => clearInterval(id);
  }, [totalSeconds, startedAtMs]);

  const progress = timeLeft / totalSeconds;
  const isUrgent = timeLeft <= 5;
  const isCritical = timeLeft <= 3;

  const displaySeconds = Math.ceil(timeLeft);

  return (
    <div className={cn("flex items-center gap-3 w-full", className)}>
      {/* Countdown number */}
      <div
        className={cn(
          "relative flex items-center justify-center w-12 h-12 rounded-full border-2 shrink-0 font-display font-bold text-xl transition-smooth",
          isCritical
            ? "border-destructive text-destructive animate-pulse shadow-timer"
            : isUrgent
              ? "border-accent text-accent animate-pulse"
              : "border-primary text-foreground",
        )}
        data-ocid="timer.countdown_display"
        key={displaySeconds}
        style={{
          animation: displaySeconds > 0 ? undefined : undefined,
        }}
      >
        <span className="animate-countdown-pop">{displaySeconds}</span>
      </div>

      {/* Progress bar */}
      <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-100",
            isCritical
              ? "bg-destructive"
              : isUrgent
                ? "bg-accent"
                : "bg-primary",
          )}
          style={{ width: `${progress * 100}%` }}
          data-ocid="timer.progress_bar"
        />
      </div>
    </div>
  );
}
