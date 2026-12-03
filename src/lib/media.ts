/**
 * Optional media detected at build time (see next.config.ts).
 * Safe to import from both server and client components.
 */

export type SampleKind = "tilawah" | "adhan";

const audioManifest = new Set(
  (process.env.NEXT_PUBLIC_AUDIO_MANIFEST ?? "")
    .split(",")
    .map((file) => file.trim())
    .filter(Boolean),
);

/** Public URL of the emblem image, or "" when /public/logo.png is absent. */
export const brandLogoSrc: string = process.env.NEXT_PUBLIC_BRAND_LOGO ?? "";

export function audioSampleFile(slug: string, kind: SampleKind): string {
  return `${slug}-${kind}.mp3`;
}

export function audioSamplePath(slug: string, kind: SampleKind): string {
  return `/audio/${audioSampleFile(slug, kind)}`;
}

export function hasAudioSample(slug: string, kind: SampleKind): boolean {
  return audioManifest.has(audioSampleFile(slug, kind));
}
