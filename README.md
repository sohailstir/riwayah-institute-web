# Riwayah Institute: School of Islamic Sciences & Arabic

Digital academy and Learning Management System for Riwayah Institute (Ras Al Khaimah, UAE).
Next.js 15 (App Router) · TypeScript (strict) · Tailwind CSS v4 · framer-motion.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script              | Purpose                                         |
| ------------------- | ----------------------------------------------- |
| `npm run dev`       | Development server (Turbopack)                  |
| `npm run build`     | Production build (includes type check and lint) |
| `npm run start`     | Serve the production build                      |
| `npm run lint`      | ESLint (`next/core-web-vitals`, `next/typescript`) |
| `npm run typecheck` | TypeScript, no emit                             |

Requires Node.js 20 or newer. Copy `.env.example` to `.env.local` when integrations are
connected. Every integration falls back gracefully while its keys are empty.

## Editing institutional details

All contact points, links, the virtual-classroom link and remittance details live in
**`src/config/institute.ts`**. Change the values there and restart or redeploy; no component
code needs to change. Values in `[BRACKETS]` or containing `X` are placeholders.

## Optional media (drop-in, detected automatically)

| File                                | Effect                                    |
| ----------------------------------- | ----------------------------------------- |
| `public/logo.png`                   | Replaces the SVG monogram in the emblem   |
| `public/audio/<maqam>-tilawah.mp3`  | Tilāwah master sample in the Conservatory |
| `public/audio/<maqam>-adhan.mp3`    | Adhān master sample in the Conservatory   |

`<maqam>` is one of `bayati`, `rast`, `nahawand`, `hijaz`, `saba`, `sikah`, `ajam`, `kurd`
(lower-case). Files are detected when the dev server starts or the build runs, so restart
`npm run dev` (or redeploy) after adding them. Until then the site shows the monogram and an
"in preparation" state, and the Tone Lab synthesizes every reference tone live.

## Structure

```
src/
  app/                 Routes: / (home), /conservatory, not-found, layout, fonts, globals.css
  config/              institute.ts (master configuration), navigation.ts
  content/             maqamat.ts (theory data), tracks.ts, faculty.ts
  components/
    brand/             Emblem, Rub el Hizb line-art, lattice, ornaments
    layout/            Header, mobile drawer, footer, Concierge Dock, page hero
    home/              Home page sections
    maqam/             Maqām showcase and interval ribbon (shared)
    conservatory/      Folio, Tone Lab, master-sample player, Calibration Mirror, tables
    motion/ ui/ icons/ Animation primitives, buttons, headings, segmented control, brand glyphs
  hooks/               useToneEngine (React binding for the audio engine)
  lib/
    audio/             Web Audio tone engine, sequences, YIN pitch detection, audio focus
    site.ts            Server-side selectors that pass public config to client components
```

## Build stages

- **Stage 1 (complete):** project setup, master configuration, design system, global layout
  (header, mobile drawer, footer, Concierge Dock), Home page, and the 8 Maqāmāt Conservatory
  & Tone Lab.
- **Stage 2:** `/programs` (with the Iʿrāb & Ṣarf analyzer), `/diagnostic`, `/faculty`,
  `/admissions`, `/policies`.
- **Stage 3:** MongoDB models, Auth.js, API routes, Student Canvas (`/portal`), Director
  Command Center (`/admin`), certificate verification (`/verify/[certId]`).

Navigation already links to the Stage 2–3 routes; until they exist they show the branded
404 page.
