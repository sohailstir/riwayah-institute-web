"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getToneEngine, type ToneEngineSnapshot } from "@/lib/audio/tone-engine";

const SERVER_SNAPSHOT: ToneEngineSnapshot = {
  supported: true,
  playing: false,
  droneOn: false,
  activeDegree: null,
  activePhase: null,
};

/** Subscribes a component to the shared tone engine and silences it on unmount. */
export function useToneEngine() {
  const engine = getToneEngine();
  const state = useSyncExternalStore(engine.subscribe, engine.getSnapshot, () => SERVER_SNAPSHOT);

  useEffect(() => () => engine.stopAll(), [engine]);

  return { engine, ...state };
}
