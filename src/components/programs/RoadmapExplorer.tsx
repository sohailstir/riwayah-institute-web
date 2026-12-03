"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { EASE_LUXE } from "@/components/motion/Reveal";
import { RoadmapTimeline } from "@/components/programs/RoadmapTimeline";
import { getSyllabus, sampleRoadmapCodes, tiers, type Syllabus } from "@/content/syllabi";
import { tracks } from "@/content/tracks";
import { cn } from "@/lib/cn";

const samples = sampleRoadmapCodes.map((code) => getSyllabus(code)).filter((item): item is Syllabus => Boolean(item));

/** Sample six-week roadmaps, one per track. */
export function RoadmapExplorer() {
  const [code, setCode] = useState(samples[0]?.code ?? "");
  const syllabus = samples.find((item) => item.code === code) ?? samples[0];
  if (!syllabus) return null;
  const track = tracks.find((item) => item.id === syllabus.track);
  const tier = tiers[syllabus.tier];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
      <div role="tablist" aria-label="Sample roadmaps" aria-orientation="vertical" className="flex min-w-0 flex-col gap-3 self-start">
        {samples.map((item) => {
          const selected = item.code === syllabus.code;
          const itemTrack = tracks.find((entry) => entry.id === item.track);
          return (
            <button
              key={item.code}
              type="button"
              role="tab"
              id={`roadmap-tab-${item.code}`}
              aria-selected={selected}
              aria-controls="roadmap-panel"
              onClick={() => setCode(item.code)}
              className={cn(
                "text-left ring-1 ring-inset transition-colors duration-500",
                selected ? "bg-heritage p-5 text-ivory ring-heritage" : "bg-white p-5 text-heritage ring-hairline-gold hover:ring-gold",
              )}
            >
              <span className={cn("eyebrow text-[10px]", selected ? "text-gold-soft" : "text-gold-ink")}>
                Track {itemTrack?.numeral} · {item.code}
              </span>
              <span className="mt-2 block font-display text-xl font-semibold leading-snug">{item.title}</span>
              <span className={cn("mt-1 block text-[12px]", selected ? "text-ivory/60" : "text-ink-muted")}>
                Tier {tiers[item.tier].numeral} · {tiers[item.tier].name}
              </span>
            </button>
          );
        })}
      </div>

      <div id="roadmap-panel" role="tabpanel" aria-labelledby={`roadmap-tab-${syllabus.code}`} className="min-w-0 bg-white p-6 ring-1 ring-hairline-gold sm:p-9">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={syllabus.code}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: EASE_LUXE }}
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-6">
              <div className="max-w-xl">
                <p className="eyebrow text-gold-ink">
                  {syllabus.code} · Track {track?.numeral}
                </p>
                <h3 className="mt-3 font-display text-3xl font-semibold leading-tight text-heritage">{syllabus.title}</h3>
                <p className="mt-3 text-[0.93rem] leading-7 text-ink-muted">{syllabus.summary}</p>
              </div>
              <div className="text-right">
                <p className="eyebrow text-[10px] text-ink-muted">Tier {tier.numeral}</p>
                <p className="font-display text-xl text-heritage">{tier.name}</p>
                <p lang="ar" className="font-arabic text-lg text-gold-ink">
                  {tier.arabic}
                </p>
              </div>
            </div>
            {syllabus.texts && (
              <p className="mt-5 text-[12.5px] text-ink-muted">
                <span className="font-semibold text-heritage">Set texts: </span>
                {syllabus.texts.join(" · ")}
              </p>
            )}
            <RoadmapTimeline weeks={syllabus.weeks} className="mt-8" />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
