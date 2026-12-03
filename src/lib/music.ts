/**
 * Pitch arithmetic for the Conservatory.
 * MIDI numbers may carry .5 to express quarter-tones (24-tone equal temperament).
 */

export const A4_HZ = 440;

export function midiToHz(midi: number): number {
  return A4_HZ * Math.pow(2, (midi - 69) / 12);
}

export function hzToMidi(hz: number): number {
  return 69 + 12 * Math.log2(hz / A4_HZ);
}

const PITCH_NAMES = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"] as const;
const NATURAL_PITCH_CLASSES = new Set([0, 2, 4, 5, 7, 9, 11]);

const mod12 = (value: number) => ((value % 12) + 12) % 12;
const octaveOf = (midi: number) => Math.floor(midi / 12) - 1;

/**
 * Names a (possibly quarter-tone) MIDI pitch, e.g. 50 → "D3", 51.5 → "E½♭3".
 * Quarter-tones are written as a half-flat of the natural above, or a
 * half-sharp of the natural below, following maqām notation conventions.
 */
export function midiToNoteName(midi: number, withOctave = true): string {
  const rounded = Math.round(midi * 2) / 2;
  const isQuarter = Math.abs(rounded - Math.trunc(rounded)) === 0.5;

  if (!isQuarter) {
    const m = Math.round(rounded);
    return `${PITCH_NAMES[mod12(m)]}${withOctave ? octaveOf(m) : ""}`;
  }

  const upper = Math.ceil(rounded);
  if (NATURAL_PITCH_CLASSES.has(mod12(upper))) {
    return `${PITCH_NAMES[mod12(upper)]}½♭${withOctave ? octaveOf(upper) : ""}`;
  }
  const lower = Math.floor(rounded);
  return `${PITCH_NAMES[mod12(lower)]}½♯${withOctave ? octaveOf(lower) : ""}`;
}

export function formatHz(hz: number): string {
  return `${hz.toFixed(hz < 100 ? 2 : 1)} Hz`;
}

/** Describes an interval given in cents, e.g. 150 → "¾ tone". */
export function describeInterval(cents: number): string {
  const rounded = Math.round(cents / 50) * 50;
  switch (rounded) {
    case 50:
      return "¼ tone";
    case 100:
      return "½ tone";
    case 150:
      return "¾ tone";
    case 200:
      return "1 tone";
    case 250:
      return "1¼ tones";
    case 300:
      return "1½ tones";
    default:
      return `${(rounded / 200).toFixed(2)} tones`;
  }
}

const ROMAN_TABLE: Array<[number, string]> = [
  [1000, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

export function toRoman(value: number): string {
  let remaining = Math.floor(value);
  let out = "";
  for (const [amount, symbol] of ROMAN_TABLE) {
    while (remaining >= amount) {
      out += symbol;
      remaining -= amount;
    }
  }
  return out;
}

export function median(values: number[]): number {
  if (values.length === 0) return Number.NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}
