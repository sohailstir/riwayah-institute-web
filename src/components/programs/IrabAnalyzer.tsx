"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState, type KeyboardEvent } from "react";
import { StarLattice } from "@/components/brand/StarLattice";
import { EASE_LUXE } from "@/components/motion/Reveal";
import { Segmented } from "@/components/ui/Segmented";
import { irabAyat, type CaseLabel } from "@/content/irab";
import { cn } from "@/lib/cn";

const CASE_STYLES: Record<CaseLabel, { badge: string; underline: string; gloss: string }> = {
  Marfūʿ: { badge: "bg-heritage text-ivory", underline: "decoration-ivory/70", gloss: "Nominative" },
  Manṣūb: { badge: "bg-gold text-forest", underline: "decoration-gold", gloss: "Accusative" },
  Majrūr: { badge: "bg-parchment text-heritage ring-1 ring-inset ring-hairline-gold", underline: "decoration-gold-soft/70", gloss: "Genitive" },
  Mabnī: { badge: "bg-white text-ink-muted ring-1 ring-inset ring-hairline", underline: "decoration-ivory/35", gloss: "Indeclinable" },
};

/** Click any word of the verse to see its root, pattern, iʿrāb, ṣarf and balāghah. */
export function IrabAnalyzer() {
  const [ayahIndex, setAyahIndex] = useState(0);
  const [wordIndex, setWordIndex] = useState(0);
  const wordRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const ayah = irabAyat[ayahIndex];
  const word = ayah.words[wordIndex] ?? ayah.words[0];
  const style = CASE_STYLES[word.irab.caseLabel];

  const selectAyah = (id: string) => {
    const index = irabAyat.findIndex((item) => item.id === id);
    if (index >= 0) {
      setAyahIndex(index);
      setWordIndex(0);
    }
  };

  // Arabic reads right to left, so ← moves to the next word and → to the previous one.
  const onWordKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = ayah.words.length - 1;
    const keyMap: Record<string, number> = {
      ArrowLeft: Math.min(last, index + 1),
      ArrowRight: Math.max(0, index - 1),
      Home: 0,
      End: last,
    };
    if (!(event.key in keyMap)) return;
    event.preventDefault();
    const next = keyMap[event.key];
    setWordIndex(next);
    wordRefs.current[next]?.focus();
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8">
      {/* The verse */}
      <div className="relative flex min-w-0 flex-col overflow-hidden bg-heritage p-6 text-ivory ring-1 ring-gold/30 sm:p-10">
        <StarLattice id="irab-lattice" opacity={0.07} />
        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="eyebrow text-gold-soft">
              {ayah.surah} · Verse {ayah.verse}
            </p>
            <Segmented
              label="Choose a verse"
              value={ayah.id}
              onChange={selectAyah}
              className="max-w-[15rem]"
              options={irabAyat.map((item) => ({ value: item.id, label: `1:${item.verse}` }))}
            />
          </div>

          <div
            dir="rtl"
            lang="ar"
            role="group"
            aria-label="Words of the verse: select one to analyse it"
            className="mt-12 flex flex-wrap items-center justify-center gap-x-4 gap-y-6 sm:gap-x-6"
          >
            {ayah.words.map((item, index) => {
              const selected = index === wordIndex;
              return (
                <button
                  key={`${ayah.id}-${index}`}
                  ref={(element) => {
                    wordRefs.current[index] = element;
                  }}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`${item.transliteration}: ${item.gloss}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setWordIndex(index)}
                  onKeyDown={(event) => onWordKeyDown(event, index)}
                  className={cn(
                    "rounded-[3px] px-2 pb-3 pt-1 font-arabic text-[2.4rem] leading-[1.9] underline decoration-1 underline-offset-[14px] transition-colors duration-300 sm:text-[3rem]",
                    CASE_STYLES[item.irab.caseLabel].underline,
                    selected ? "bg-white/10 text-gold-soft ring-1 ring-gold/50" : "text-ivory hover:bg-white/5 hover:text-gold-soft",
                  )}
                >
                  {item.arabic}
                </button>
              );
            })}
            <span
              aria-hidden
              className="grid size-10 place-items-center rounded-full font-arabic text-lg text-gold-soft ring-1 ring-gold/50"
            >
              {ayah.verseArabic}
            </span>
          </div>

          <p className="mt-10 text-center font-display text-xl italic text-ivory/80">“{ayah.translation}”</p>
        </div>

        <div className="relative mt-auto pt-10">
          <ul className="flex flex-wrap gap-x-5 gap-y-2 border-t border-gold/20 pt-5 text-[11.5px] text-ivory/60">
            {(Object.keys(CASE_STYLES) as CaseLabel[]).map((label) => (
              <li key={label} className="flex items-center gap-2">
                <span aria-hidden className={cn("inline-block h-px w-5 bg-current", label === "Manṣūb" ? "text-gold" : "text-ivory/60")} />
                {label} ({CASE_STYLES[label].gloss})
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11.5px] text-ivory/45">Select a word, or use the arrow keys to move through the verse.</p>
        </div>
      </div>

      {/* The analysis */}
      <div className="min-w-0 bg-white ring-1 ring-hairline-gold" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.article
            key={`${ayah.id}-${wordIndex}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: EASE_LUXE }}
            className="p-6 sm:p-9"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-gold-ink">Word analysis</p>
                <p className="mt-3 font-display text-3xl font-semibold text-heritage">{word.transliteration}</p>
                <p className="mt-1 text-sm text-ink-muted">“{word.gloss}”</p>
              </div>
              <p lang="ar" dir="rtl" className="font-arabic text-5xl leading-tight text-heritage">
                {word.arabic}
              </p>
            </div>

            <dl className="mt-7 grid grid-cols-1 gap-px overflow-hidden bg-hairline-gold ring-1 ring-hairline-gold sm:grid-cols-2">
              <div className="bg-ivory p-4">
                <dt className="eyebrow text-[10px] text-gold-ink">Jidhr · Root</dt>
                <dd className="mt-2">
                  {word.root ? (
                    <>
                      <span lang="ar" dir="rtl" className="flex justify-end gap-1.5">
                        {word.root.letters.map((letter, index) => (
                          <span
                            key={`${letter}-${index}`}
                            className="grid size-9 place-items-center bg-white font-arabic text-xl text-heritage ring-1 ring-inset ring-hairline-gold"
                          >
                            {letter}
                          </span>
                        ))}
                      </span>
                      <span className="mt-1.5 block text-[12px] text-ink-muted">{word.root.latin}</span>
                    </>
                  ) : (
                    <span className="text-[13px] text-ink-muted">No root: a fixed (mabnī) form</span>
                  )}
                </dd>
              </div>
              <div className="bg-ivory p-4">
                <dt className="eyebrow text-[10px] text-gold-ink">Wazn · Pattern</dt>
                <dd className="mt-2">
                  {word.pattern ? (
                    <>
                      <span lang="ar" className="font-arabic text-2xl text-heritage">
                        {word.pattern.arabic}
                      </span>
                      <span className="mt-1 block text-[12px] text-ink-muted">{word.pattern.latin}</span>
                    </>
                  ) : (
                    <span className="text-[13px] text-ink-muted">Not applicable</span>
                  )}
                </dd>
              </div>
            </dl>
            {word.rootNote && <p className="mt-2 text-[12px] italic leading-5 text-ink-muted">{word.rootNote}</p>}

            <section className="mt-7">
              <div className="flex flex-wrap items-center gap-3">
                <h4 className="eyebrow text-gold-ink">Iʿrāb · Grammatical role</h4>
                <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-semibold", style.badge)}>
                  {word.irab.caseLabel} · {style.gloss}
                </span>
              </div>
              <p className="mt-3 text-[0.95rem] leading-7 text-ink">{word.irab.role}.</p>
              <p className="text-[13px] text-ink-muted">Sign: {word.irab.sign}.</p>
              <p lang="ar" dir="rtl" className="mt-3 border-r-2 border-gold/70 pr-4 font-arabic text-[1.2rem] leading-loose text-heritage">
                {word.irab.arabic}
              </p>
            </section>

            <section className="mt-7">
              <h4 className="eyebrow text-gold-ink">Ṣarf · Morphology</h4>
              <p className="mt-1 text-[12px] text-ink-muted">{word.category}</p>
              <p className="mt-2 text-[0.95rem] leading-7 text-ink">{word.sarf}</p>
              {word.paradigm && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {word.paradigm.map((form) => (
                    <li key={form.label} className="flex items-center gap-2 rounded-full bg-parchment px-3 py-1 ring-1 ring-inset ring-hairline-gold">
                      <span className="text-[11px] text-ink-muted">{form.label}</span>
                      <span lang="ar" className="font-arabic text-lg leading-none text-heritage">
                        {form.arabic}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="mt-7 border-t border-hairline pt-6">
              <h4 className="eyebrow text-gold-ink">Balāghah · Rhetorical nuance</h4>
              <p className="mt-2 font-display text-[1.15rem] leading-8 text-heritage">{word.balaghah}</p>
            </section>
          </motion.article>
        </AnimatePresence>
      </div>
    </div>
  );
}
