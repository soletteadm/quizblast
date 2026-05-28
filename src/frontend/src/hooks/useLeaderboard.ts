import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { LeaderboardEntry } from "../types";

export function useLeaderboard(sessionId: bigint | null, enabled = true) {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<LeaderboardEntry[]>({
    queryKey: ["leaderboard", sessionId?.toString()],
    queryFn: async () => {
      if (!actor || sessionId === null) return [];
      return actor.getLeaderboard(sessionId);
    },
    enabled: !!actor && !isFetching && sessionId !== null && enabled,
    refetchInterval: 1000,
    staleTime: 0,
  });
}
