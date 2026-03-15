import { useMutation, useQuery } from "@tanstack/react-query";
import type { Response } from "../backend.d";
import { useActor } from "./useActor";

export function useGetResponses() {
  const { actor, isFetching } = useActor();
  return useQuery<Response[]>({
    queryKey: ["responses"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getResponses();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubmitResponse() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      name,
      game,
      voiceChat,
      time,
    }: {
      name: string;
      game: string;
      voiceChat: string;
      time: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.submitResponse(name, game, voiceChat, time);
    },
  });
}
