"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Play, Square } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { FrameCorners } from "@/components/brand/Ornaments";
import { IntervalRibbon } from "@/components/maqam/IntervalRibbon";
import { EASE_LUXE } from "@/components/motion/Reveal";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { Segmented } from "@/components/ui/Segmented";
import { getMaqam, maqamat, type MaqamSlug } from "@/content/maqamat";
import { useToneEngine } from "@/hooks/useToneEngine";
import { buildReferenceSequence, TEMPI, TEMPO_KEYS, type TempoKey } from "@/lib/audio/sequences";
import { cn } from "@/lib/cn";
import { formatHz, midiToHz, midiToNoteName, toRoman } from "@/lib/music";

const PHASE_LABEL = {
  qarar: "Qarār",
  ascending: "Ascending",
  descending: "Descending",
  jins: "Jins",
  degree: "Degree",
} as const;

/** Home-page showcase: choose a maqām, read its affect and genus, hear its reference scale. */
export function MaqamShowcase() {
  const [slug, setSlug] = useState<MaqamSlug>("bayati");
  const [tempo, setTempo] = useState<TempoKey>("tadwir");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const { engine, supported, playing, activeDegree, activePhase } = useToneEngine();

  const maqam = getMaqam(slug);
  const root = maqam.qarar.midi;

  const select = (index: number, focus = false) => {
    const next = maqamat[index];
    if (next.slug !== slug) engine.stopAll();
    setSlug(next.slug);
    if (focus) tabRefs.current[index]?.focus();
  };

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = maqamat.length;
    const keyMap: Record<string, number> = {
      ArrowRight: (index + 1) % count,
      ArrowDown: (index + 1) % count,
      ArrowLeft: (index - 1 + count) % count,
      ArrowUp: (index - 1 + count) % count,
      Home: 0,
      End: count - 1,
    };
    if (event.key in keyMap) {
      event.preventDefault();
      select(keyMap[event.key], true);
    }
  };

  const togglePlayback = () => {
    if (playing) engine.stopAll();
    else engine.playSequence(buildReferenceSequence(maqam, root, TEMPI[tempo].step));
  };

  const nowSounding =
    activeDegree !== null && activePhase
      ? `${PHASE_LABEL[activePhase]} · ${toRoman(activeDegree + 1)} · ${maqam.ascending[activeDegree].note}`
      : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-8">
      {/* Selector */}
      <div
        role="tablist"
        aria-label="The eight principal maqāmāt"
        className="grid grid-cols-2 gap-px self-start overflow-hidden bg-gold/25 ring-1 ring-gold/25 sm:grid-cols-4 lg:grid-cols-2"
      >
        {maqamat.map((item, index) => {
          const selected = item.slug === slug;
          return (
            <button
              key={item.slug}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`showcase-tab-${item.slug}`}
              aria-selected={selected}
              aria-controls="showcase-panel"
              aria-label={`${item.name}, ${item.taathir.term}: ${item.taathir.gloss}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(index)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
              className={cn(
                "group relative flex flex-col items-start px-5 py-5 text-left transition-colors duration-500",
                selected ? "bg-heritage" : "bg-forest hover:bg-heritage/60",
              )}
            >
              <span className="flex w-full items-center justify-between">
                <span className="font-display text-xs tracking-[0.1em] text-gold/70">{toRoman(index + 1)}</span>
                {selected && <motion.span layoutId="showcase-active-rule" className="h-px w-8 bg-gold" />}
              </span>
              <span
                lang="ar"
                className={cn(
                  "mt-3 font-arabic text-[1.9rem] leading-none transition-colors",
                  selected ? "text-gold-soft" : "text-ivory/80 group-hover:text-ivory",
                )}
              >
                {item.arabic}
              </span>
              <span className="mt-3 font-display text-xl leading-none text-ivory">{item.name}</span>
              <span className="mt-1.5 text-[11px] tracking-[0.06em] text-ivory/50">{item.taathir.term}</span>
            </button>
          );
        })}
      </div>

      {/* Panel */}
      <div
        role="tabpanel"
        id="showcase-panel"
        aria-labelledby={`showcase-tab-${slug}`}
        className="relative overflow-hidden bg-heritage/50 p-6 ring-1 ring-gold/25 sm:p-9"
      >
        <FrameCorners className="text-gold/50" />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slug}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease: EASE_LUXE }}
          >
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="eyebrow text-gold-soft/80">{maqam.epithet}</p>
                <h3 className="mt-3 font-display text-5xl font-semibold leading-none text-ivory">{maqam.name}</h3>
              </div>
              <p lang="ar" className="font-arabic text-6xl leading-none text-gold-soft sm:text-7xl">
                {maqam.arabic}
              </p>
            </div>

            <dl className="mt-8 grid gap-px overflow-hidden bg-gold/15 ring-1 ring-gold/15 sm:grid-cols-2">
              <div className="bg-forest/70 p-4">
                <dt className="eyebrow text-[10px] text-gold-soft/70">Taʾthīr · Affect</dt>
                <dd className="mt-2 text-sm text-ivory">
                  <span className="font-display text-lg">{maqam.taathir.term}</span>{" "}
                  <span lang="ar" className="font-arabic text-gold-soft">
                    {maqam.taathir.arabic}
                  </span>
                  <span className="mt-0.5 block text-ivory/60">{maqam.taathir.gloss}</span>
                </dd>
              </div>
              <div className="bg-forest/70 p-4">
                <dt className="eyebrow text-[10px] text-gold-soft/70">Jins · Genus</dt>
                <dd className="mt-2 text-sm text-ivory">
                  <span className="font-display text-lg">
                    {maqam.ajnas[0].name} on {maqam.ajnas[0].root}
                  </span>
                  <span className="mt-0.5 block text-ivory/60">
                    Upper: {maqam.ajnas[1].name} on {maqam.ajnas[1].root}
                  </span>
                </dd>
              </div>
              <div className="bg-forest/70 p-4">
                <dt className="eyebrow text-[10px] text-gold-soft/70">Qarār · Tonic</dt>
                <dd className="mt-2 text-sm text-ivory">
                  <span className="font-display text-lg">
                    {maqam.qarar.note} ({maqam.qarar.arabicName})
                  </span>
                  <span className="mt-0.5 block text-ivory/60">
                    Reference {midiToNoteName(root)} · {formatHz(midiToHz(root))}
                  </span>
                </dd>
              </div>
              <div className="bg-forest/70 p-4">
                <dt className="eyebrow text-[10px] text-gold-soft/70">Signature</dt>
                <dd className="mt-2 text-sm leading-6 text-ivory/80">{maqam.signature}</dd>
              </div>
            </dl>

            <p className="mt-6 text-[0.95rem] leading-7 text-ivory/70">{maqam.description}</p>
          </motion.div>
        </AnimatePresence>

        <IntervalRibbon
          className="mt-8"
          maqam={maqam}
          activeDegree={activeDegree}
          onDegreeSelect={(index) => engine.playNote(root + maqam.ascending[index].offset, 1.3, index)}
        />

        <div className="mt-6 flex flex-col gap-4 border-t border-gold/15 pt-6 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={togglePlayback}
            disabled={!supported}
            className={buttonClasses("gold", "md", "sm:min-w-[19rem]")}
          >
            {playing ? <Square aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
            {playing ? "Stop" : "Play Reference Root & Scale"}
          </button>
          <Segmented
            label="Tempo"
            value={tempo}
            onChange={setTempo}
            options={TEMPO_KEYS.map((key) => ({ value: key, label: TEMPI[key].label, hint: TEMPI[key].description }))}
            className="sm:max-w-[17rem]"
          />
        </div>
        <p className="mt-3 min-h-5 text-[12px] text-gold-soft/80" aria-live="polite">
          {supported
            ? playing
              ? (nowSounding ?? "Preparing the reference…")
              : "Select any degree on the ribbon to hear it alone. Headphones recommended."
            : "Your browser does not support the Web Audio API required for live reference tones."}
        </p>

        <div className="mt-8 grid gap-6 border-t border-gold/15 pt-6 sm:grid-cols-2">
          <div>
            <p className="eyebrow text-[10px] text-gold-soft/70">In Tilāwah</p>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-ivory/75">
              {maqam.contexts.tilawah.map((context) => (
                <li key={context} className="flex gap-2.5">
                  <span aria-hidden className="mt-2.5 h-px w-3 shrink-0 bg-gold" />
                  {context}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow text-[10px] text-gold-soft/70">In the Adhān</p>
            <p className="mt-3 text-sm leading-6 text-ivory/75">{maqam.contexts.adhan}</p>
            <Link
              href={`/conservatory#${maqam.slug}`}
              className="group mt-6 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-soft transition-colors hover:text-gold"
            >
              Study {maqam.name} in the Conservatory
              <ArrowRight aria-hidden className="size-3.5 transition-transform duration-500 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
