import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RubElHizb } from "@/components/brand/RubElHizb";
import { StarLattice } from "@/components/brand/StarLattice";
import { MaqamShowcase } from "@/components/maqam/MaqamShowcase";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function ConservatorySection() {
  return (
    <section id="conservatory" className="relative overflow-hidden bg-forest py-24 text-ivory sm:py-32">
      <StarLattice id="home-conservatory-lattice" opacity={0.06} />
      <div aria-hidden className="pointer-events-none absolute -left-64 -top-24 w-[46rem] text-gold/25">
        <RubElHizb strokeWidth={0.3} />
      </div>

      <div className="container-luxe relative">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <SectionHeading
            tone="dark"
            eyebrow="The Acoustic Conservatory"
            arabic="المقامات الثمانية"
            title="The Eight Principal Maqāmāt"
            lede="Select a maqām to study its affect, its genus and its traditional place in Tilāwah and the Adhān, then hear its reference root and scale, synthesized live in your browser."
          />
          <Reveal delay={0.2}>
            <Link
              href="/conservatory"
              className="group inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-soft transition-colors hover:text-gold"
            >
              Enter the full Conservatory & Tone Lab
              <ArrowRight aria-hidden className="size-4 transition-transform duration-500 group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>

        <Reveal className="mt-14" delay={0.1}>
          <MaqamShowcase />
        </Reveal>
      </div>
    </section>
  );
}
