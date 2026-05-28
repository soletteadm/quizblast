import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { SessionStateView } from "../types";

export function useSessionState(sessionId: bigint | null) {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<SessionStateView | null>({
    queryKey: ["sessionState", sessionId?.toString()],
    queryFn: async () => {
      if (!actor || sessionId === null) return null;
      return actor.getSessionState(sessionId);
    },
    enabled: !!actor && !isFetching && sessionId !== null,
    refetchInterval: 1000,
    staleTime: 0,
  });
}

export function useFinalResults(sessionId: bigint | null) {
  const { actor, isFetching } = useActor(createActor);

  return useQuery({
    queryKey: ["finalResults", sessionId?.toString()],
    queryFn: async () => {
      if (!actor || sessionId === null) return [];
      return actor.getFinalResults(sessionId);
    },
    enabled: !!actor && !isFetching && sessionId !== null,
    staleTime: 5000,
  });
}
