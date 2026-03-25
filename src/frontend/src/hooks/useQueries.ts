import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ApiConfig,
  EmotionalState,
  MemoryEntry,
  Message,
} from "../backend";
import { useActor } from "./useActor";

export function useConversationHistory() {
  const { actor, isFetching } = useActor();
  return useQuery<Message[]>({
    queryKey: ["conversation"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getConversationHistory();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: false,
  });
}

export function useEmotionalState() {
  const { actor, isFetching } = useActor();
  return useQuery<EmotionalState>({
    queryKey: ["emotionalState"],
    queryFn: async () => {
      if (!actor)
        return {
          energy: 65n,
          tension: 20n,
          connection: 50n,
          focus: 70n,
          currentMood: "Neutral",
        };
      return actor.getEmotionalState();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 10000,
  });
}

export function useMemoryLog() {
  const { actor, isFetching } = useActor();
  return useQuery<MemoryEntry[]>({
    queryKey: ["memoryLog"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMemoryLog();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 15000,
  });
}

export function useAllMemory() {
  const { actor, isFetching } = useActor();
  return useQuery<Array<[string, string]>>({
    queryKey: ["allMemory"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllMemory();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 8000,
  });
}

export function useQueryMemory(key: string) {
  const { actor, isFetching } = useActor();
  return useQuery<string | null>({
    queryKey: ["memory", key],
    queryFn: async () => {
      if (!actor) return null;
      return actor.queryMemory(key);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useApiConfig() {
  const { actor, isFetching } = useActor();
  return useQuery<ApiConfig>({
    queryKey: ["apiConfig"],
    queryFn: async () => {
      if (!actor)
        return {
          userName: "",
          model: "nvidia/llama-3.1-nemotron-70b-instruct",
          baseUrl: "https://integrate.api.nvidia.com/v1/chat/completions",
          persona: "kira",
          apiKey: "",
        };
      return actor.getApiConfig();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveApiConfig() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (config: ApiConfig) => {
      if (!actor) throw new Error("No actor");
      await actor.setApiConfig(config);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["apiConfig"] });
    },
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (message: string) => {
      if (!actor) throw new Error("No actor");
      return actor.sendTextReturnReply(message);
    },
    onSuccess: () => {
      const poll = async (attempts: number) => {
        await queryClient.invalidateQueries({ queryKey: ["conversation"] });
        await queryClient.invalidateQueries({ queryKey: ["emotionalState"] });
        await queryClient.invalidateQueries({ queryKey: ["allMemory"] });
        await queryClient.invalidateQueries({ queryKey: ["memoryLog"] });
        if (attempts > 0) {
          setTimeout(() => poll(attempts - 1), 3000);
        }
      };
      poll(2);
    },
  });
}

export function useStoreMemory() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ key, value }: { key: string; value: string }) => {
      if (!actor) throw new Error("No actor");
      await actor.storeMemory(key, value);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allMemory"] });
      queryClient.invalidateQueries({ queryKey: ["memoryLog"] });
      queryClient.invalidateQueries({ queryKey: ["memory"] });
    },
  });
}

export function useUpdateMemory() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ key, value }: { key: string; value: string }) => {
      if (!actor) throw new Error("No actor");
      await actor.updateMemory(key, value);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allMemory"] });
      queryClient.invalidateQueries({ queryKey: ["memory"] });
    },
  });
}

export function useRemoveMemory() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (key: string) => {
      if (!actor) throw new Error("No actor");
      await actor.removeMemory(key);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allMemory"] });
      queryClient.invalidateQueries({ queryKey: ["memory"] });
    },
  });
}

export function useClearConversation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      await actor.clearConversation();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversation"] });
    },
  });
}

export function useStartNewConversation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      await actor.startNewConversation();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversation"] });
      queryClient.invalidateQueries({ queryKey: ["emotionalState"] });
    },
  });
}
