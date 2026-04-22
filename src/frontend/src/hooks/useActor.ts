import { useActor as useActorBase } from "@caffeineai/core-infrastructure";
import { createActor } from "../backend";
import type { backendInterface } from "../backend";

export function useActor(): {
  actor: backendInterface | null;
  isFetching: boolean;
} {
  return useActorBase(createActor as Parameters<typeof useActorBase>[0]) as {
    actor: backendInterface | null;
    isFetching: boolean;
  };
}
