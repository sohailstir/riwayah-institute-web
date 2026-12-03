import { descendingOf, type Maqam } from "@/content/maqamat";
import type { SequenceStep } from "@/lib/audio/tone-engine";

/** The three classical tempi of recitation, used as playback speeds. */
export type TempoKey = "tahqiq" | "tadwir" | "hadr";

export const TEMPI: Record<TempoKey, { label: string; arabic: string; step: number; description: string }> = {
  tahqiq: { label: "Taḥqīq", arabic: "تحقيق", step: 0.92, description: "Measured and meticulous" },
  tadwir: { label: "Tadwīr", arabic: "تدوير", step: 0.62, description: "Moderate" },
  hadr: { label: "Ḥadr", arabic: "حدر", step: 0.4, description: "Swift" },
};

export const TEMPO_KEYS: TempoKey[] = ["tahqiq", "tadwir", "hadr"];

export type Register = "qarar" | "jawab";

export const REGISTERS: Record<Register, { label: string; arabic: string; description: string }> = {
  qarar: { label: "Qarār", arabic: "قرار", description: "Lower register (chest voice)" },
  jawab: { label: "Jawāb", arabic: "جواب", description: "Upper register, one octave higher" },
};

/** Sounding pitch of the Qarār after register and transposition. */
export function soundingRoot(maqam: Maqam, register: Register, transpose: number): number {
  return maqam.qarar.midi + transpose + (register === "jawab" ? 12 : 0);
}

/**
 * "Play Reference Root & Scale": the Qarār held, the full ascent, a pause
 * at the summit, then the descent (using the descending form where the
 * maqām has one) back to rest on the Qarār.
 */
export function buildReferenceSequence(maqam: Maqam, rootMidi: number, step: number): SequenceStep[] {
  const ascent = maqam.ascending;
  const descent = descendingOf(maqam);
  const top = ascent.length - 1;
  const steps: SequenceStep[] = [
    { midi: rootMidi, duration: step * 2.6, degree: 0, phase: "qarar", sustain: 0.96 },
  ];

  for (let i = 1; i <= top; i++) {
    const summit = i === top;
    steps.push({
      midi: rootMidi + ascent[i].offset,
      duration: summit ? step * 1.9 : step,
      degree: i,
      phase: "ascending",
      sustain: summit ? 0.96 : 1.08,
    });
  }

  for (let j = 1; j < descent.length; j++) {
    const home = j === descent.length - 1;
    steps.push({
      midi: rootMidi + descent[j].offset,
      duration: home ? step * 2.8 : step,
      degree: top - j,
      phase: "descending",
      sustain: home ? 1 : 1.08,
      velocity: home ? 1 : 0.92,
    });
  }
  return steps;
}

/** The lower jins, up and back down: the maqām's characteristic genus. */
export function buildJinsSequence(maqam: Maqam, rootMidi: number, step: number): SequenceStep[] {
  const [lower] = maqam.ajnas;
  const ascent = maqam.ascending;
  const steps: SequenceStep[] = [];
  for (let i = lower.from; i <= lower.to; i++) {
    steps.push({ midi: rootMidi + ascent[i].offset, duration: step, degree: i, phase: "jins" });
  }
  for (let i = lower.to - 1; i >= lower.from; i--) {
    const home = i === lower.from;
    steps.push({
      midi: rootMidi + ascent[i].offset,
      duration: home ? step * 2.4 : step,
      degree: i,
      phase: "jins",
      sustain: home ? 1 : 1.08,
    });
  }
  return steps;
}
