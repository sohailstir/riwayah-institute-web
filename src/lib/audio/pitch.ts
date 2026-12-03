/**
 * Monophonic pitch detection for the Calibration Mirror, using the YIN
 * algorithm (de Cheveigné & Kawahara, 2002): difference function,
 * cumulative-mean normalisation, absolute threshold, then refinement and
 * parabolic interpolation on the raw difference function. Runs entirely in
 * the browser; accurate to within a few cents across the vocal range.
 */

export interface PitchEstimate {
  hz: number;
  /** 0–1; how periodic (voiced) the frame is. */
  clarity: number;
  /** Root-mean-square level of the frame. */
  rms: number;
}

export interface PitchOptions {
  minHz?: number;
  maxHz?: number;
  threshold?: number;
  silenceRms?: number;
}

export function detectPitch(buffer: Float32Array, sampleRate: number, options: PitchOptions = {}): PitchEstimate | null {
  const { minHz = 70, maxHz = 1000, threshold = 0.15, silenceRms = 0.01 } = options;
  const size = buffer.length;

  let energy = 0;
  for (let i = 0; i < size; i++) energy += buffer[i] * buffer[i];
  const rms = Math.sqrt(energy / size);
  if (rms < silenceRms) return null;

  const tauMin = Math.max(2, Math.floor(sampleRate / maxHz));
  const tauMax = Math.min(Math.floor(sampleRate / minHz), Math.floor(size / 2));
  const windowSize = size - tauMax;
  if (windowSize <= 0 || tauMax <= tauMin) return null;

  // 1. Difference function.
  const difference = new Float32Array(tauMax + 1);
  for (let tau = 1; tau <= tauMax; tau++) {
    let sum = 0;
    for (let i = 0; i < windowSize; i++) {
      const delta = buffer[i] - buffer[i + tau];
      sum += delta * delta;
    }
    difference[tau] = sum;
  }

  // 2. Cumulative mean normalised difference.
  const normalised = new Float32Array(tauMax + 1);
  normalised[0] = 1;
  let running = 0;
  for (let tau = 1; tau <= tauMax; tau++) {
    running += difference[tau];
    normalised[tau] = running === 0 ? 1 : (difference[tau] * tau) / running;
  }

  // 3. Absolute threshold: first dip below the threshold, then walk to its minimum.
  let estimate = -1;
  for (let tau = tauMin; tau <= tauMax; tau++) {
    if (normalised[tau] < threshold) {
      while (tau + 1 <= tauMax && normalised[tau + 1] < normalised[tau]) tau++;
      estimate = tau;
      break;
    }
  }
  if (estimate === -1) return null;

  // 4. Refine on the raw difference function. The normalised function is
  //    only used to *choose* the dip (its τ-dependent scaling biases the
  //    location of the minimum, as the original paper notes). Search the
  //    raw d(τ) for its lowest point within ±6% of the candidate period:
  //    wide enough to escape noise ripple, far narrower than an octave.
  const lower = Math.max(tauMin, Math.floor(estimate * 0.94));
  const upper = Math.min(tauMax, Math.ceil(estimate * 1.06));
  let best = estimate;
  for (let tau = lower; tau <= upper; tau++) {
    if (difference[tau] < difference[best]) best = tau;
  }

  // 5. Sub-sample precision: least-squares parabola over a neighbourhood
  //    proportional to the period (averages out noise ripple), re-centred once.
  const halfWidth = Math.max(2, Math.round(best * 0.015));
  let refined = best;
  for (let pass = 0; pass < 2; pass++) {
    const centre = Math.round(refined);
    const vertex = fitParabolaVertex(difference, centre, halfWidth, tauMin, tauMax);
    if (vertex === null) break;
    refined = vertex;
  }

  return { hz: sampleRate / refined, clarity: 1 - normalised[estimate], rms };
}

/**
 * Least-squares fit of y = a·u² + b·u + c over u ∈ [−k, k] around `centre`.
 * Returns the abscissa of the vertex, or null when the fit is not a minimum.
 */
function fitParabolaVertex(values: Float32Array, centre: number, k: number, min: number, max: number): number | null {
  if (centre - k < min || centre + k > max) {
    k = Math.min(centre - min, max - centre);
    if (k < 1) return null;
  }
  let s0 = 0;
  let s2 = 0;
  let s4 = 0;
  let ty = 0;
  let tuy = 0;
  let tu2y = 0;
  for (let u = -k; u <= k; u++) {
    const y = values[centre + u];
    const u2 = u * u;
    s0 += 1;
    s2 += u2;
    s4 += u2 * u2;
    ty += y;
    tuy += u * y;
    tu2y += u2 * y;
  }
  const determinant = s0 * s4 - s2 * s2;
  if (determinant === 0 || s2 === 0) return null;
  const a = (s0 * tu2y - s2 * ty) / determinant;
  const b = tuy / s2;
  if (a <= 0) return null;
  const offset = -b / (2 * a);
  return Math.abs(offset) <= k ? centre + offset : null;
}
