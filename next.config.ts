import type { NextConfig } from "next";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * Build-time media discovery
 * ──────────────────────────
 * The crest image and the Conservatory's master recordings are optional files
 * that the Academic Director can drop into /public at any time:
 *
 *   public/logo.png                    → replaces the SVG monogram in the emblem
 *   public/audio/<maqam>-tilawah.mp3   → Tilāwah master sample   (e.g. bayati-tilawah.mp3)
 *   public/audio/<maqam>-adhan.mp3     → Adhān master sample     (e.g. hijaz-adhan.mp3)
 *
 *   <maqam> is one of: bayati, rast, nahawand, hijaz, saba, sikah, ajam, kurd
 *   (lower-case, exactly as written).
 *
 * The files are detected once, when `npm run dev` starts or `npm run build`
 * runs, and the result is exposed to the browser bundle. Pages never request
 * files that are not there, and every component falls back gracefully.
 * After adding files, restart the dev server or redeploy.
 */
const publicDir = join(process.cwd(), "public");
const hasLogo = existsSync(join(publicDir, "logo.png"));
const audioDir = join(publicDir, "audio");
const audioFiles = existsSync(audioDir)
  ? readdirSync(audioDir).filter((file) => file.toLowerCase().endsWith(".mp3"))
  : [];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_BRAND_LOGO: hasLogo ? "/logo.png" : "",
    NEXT_PUBLIC_AUDIO_MANIFEST: audioFiles.join(","),
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // The microphone is used on our own origin only (Calibration Mirror, Practice Studio).
          { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(self)" },
        ],
      },
    ];
  },
};

export default nextConfig;
