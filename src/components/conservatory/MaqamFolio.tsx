"use client";

import { motion } from "framer-motion";
import { RubElHizb } from "@/components/brand/RubElHizb";
import { EASE_LUXE } from "@/components/motion/Reveal";
import { maqamat, type Maqam } from "@/content/maqamat";
import { formatHz, midiToHz, midiToNoteName, toRoman } from "@/lib/music";

interface MaqamFolioProps {
  maqam: Maqam;
  rootMidi: number;
}

/** The scholarly "folio" for the selected maqām: affect, genera, tonic, dominant and contexts. */
export function MaqamFolio({ maqam, rootMidi }: MaqamFolioProps) {
  const index = maqamat.findIndex((item) => item.slug === maqam.slug);

  const facts = [
    {
      term: "Taʾthīr · Affect",
      value: (
        <>
          {maqam.taathir.term}{" "}
          <span lang="ar" className="font-arabic text-gold-ink">
            {maqam.taathir.arabic}
          </span>
        </>
      ),
      note: maqam.taathir.gloss,
    },
    {
      term: "Qarār · Tonic",
      value: (
        <>
          {maqam.qarar.note}{" "}
          <span className="text-base text-ink-muted">
            ({maqam.qarar.arabicName}{" "}
            <span lang="ar" className="font-arabic">
              {maqam.qarar.arabicScript}
            </span>
            )
          </span>
        </>
      ),
      note: `Now sounding at ${midiToNoteName(rootMidi)} · ${formatHz(midiToHz(rootMidi))}`,
    },
    {
      term: "Ghammāz · Dominant",
      value: maqam.ghammaz.note,
      note: `Degree ${toRoman(maqam.ghammaz.degree)}, where the upper genus begins`,
    },
    {
      term: "Ajnās · Genera",
      value: `${maqam.ajnas[0].name} on ${maqam.ajnas[0].root}`,
      note: `Upper: ${maqam.ajnas[1].name} on ${maqam.ajnas[1].root}`,
    },
  ];

  return (
    <motion.article
      key={maqam.slug}
      id="maqam-panel"
      role="tabpanel"
      aria-labelledby={`maqam-tab-${maqam.slug}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_LUXE }}
      className="relative overflow-hidden bg-white ring-1 ring-hairline-gold"
    >
      <div className="grid md:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="p-7 sm:p-10">
          <p className="eyebrow text-gold-ink">
            Maqām {toRoman(index + 1)} of VIII · {maqam.epithet}
          </p>
          <h2 className="mt-5 font-display text-5xl font-semibold leading-none text-heritage sm:text-6xl">{maqam.name}</h2>
          <p className="mt-6 text-[0.97rem] leading-7 text-ink-muted">{maqam.description}</p>
          <p className="mt-4 border-l border-gold/60 pl-4 font-display text-lg italic leading-7 text-ink-muted">
            {maqam.etymology}
          </p>
        </div>
        <div className="surface-parchment relative flex min-h-56 items-center justify-center overflow-hidden md:border-l md:border-hairline-gold">
          <RubElHizb variant="simple" animate={false} strokeWidth={0.8} className="absolute size-60 text-gold/35" />
          <p lang="ar" className="relative font-arabic text-7xl leading-none text-heritage">
            {maqam.arabic}
          </p>
        </div>
      </div>

      <dl className="grid gap-px border-t border-hairline-gold bg-hairline-gold sm:grid-cols-2 xl:grid-cols-4">
        {facts.map((fact) => (
          <div key={fact.term} className="bg-white p-6">
            <dt className="eyebrow text-[10px] text-gold-ink">{fact.term}</dt>
            <dd className="mt-3 font-display text-2xl leading-tight text-heritage">{fact.value}</dd>
            <dd className="mt-1.5 text-[0.8rem] leading-5 text-ink-muted">{fact.note}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-8 border-t border-hairline-gold p-7 sm:grid-cols-2 sm:p-10">
        <div>
          <p className="eyebrow text-gold-ink">Recommended in Tilāwah</p>
          <ul className="mt-4 space-y-3 text-[0.93rem] leading-6 text-ink">
            {maqam.contexts.tilawah.map((context) => (
              <li key={context} className="flex gap-3">
                <span aria-hidden className="mt-3 h-px w-3 shrink-0 bg-gold" />
                {context}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow text-gold-ink">In the Adhān</p>
          <p className="mt-4 text-[0.93rem] leading-6 text-ink">{maqam.contexts.adhan}</p>
          <p className="eyebrow mt-8 text-gold-ink">Signature Interval</p>
          <p className="mt-4 text-[0.93rem] leading-6 text-ink">{maqam.signature}</p>
        </div>
      </div>
    </motion.article>
  );
}
