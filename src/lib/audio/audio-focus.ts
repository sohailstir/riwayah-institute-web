/**
 * A tiny "audio focus" bus so only one sound source plays at a time:
 * starting a master sample silences the Tone Lab, and vice versa.
 */

const EVENT_NAME = "riwayah:audio-focus";

export function claimAudioFocus(sourceId: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<string>(EVENT_NAME, { detail: sourceId }));
}

/** Calls `onLost` whenever another source claims focus. Returns an unsubscribe function. */
export function onAudioFocusLost(sourceId: string, onLost: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  const handler = (event: Event) => {
    const claimant = (event as CustomEvent<string>).detail;
    if (claimant !== sourceId) onLost();
  };
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
}
