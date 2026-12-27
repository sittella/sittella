import type { DaemonEvent } from "../services/sittella/daemon";
import { useBusProjection } from "../services/sittella/eventBus/store";

export function useDaemonEventsStream() {
  return useBusProjection<DaemonEvent[]>({ topic: "daemon.events" });
}
