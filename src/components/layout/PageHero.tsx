import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { RubElHizb } from "@/components/brand/RubElHizb";
import { StarGlyph } from "@/components/brand/Ornaments";
import { StarLattice } from "@/components/brand/StarLattice";
import { GoldRule } from "@/components/motion/GoldRule";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";

interface PageHeroProps {
  /** Unique id used for the background lattice pattern. */
  id: string;
  eyebrow: string;
  title: ReactNode;
  arabic?: string;
  lede?: ReactNode;
  breadcrumb: string;
  children?: ReactNode;
}

/** Deep emerald masthead for inner pages, framed by architectural line-art. */
export function PageHero({ id, eyebrow, title, arabic, lede, breadcrumb, children }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-heritage text-ivory">
      <StarLattice id={`${id}-lattice`} opacity={0.07} />
      <div aria-hidden className="pointer-events-none absolute -right-48 -top-40 hidden w-[44rem] text-gold/45 md:block">
        <RubElHizb strokeWidth={0.32} />
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-gold/60 to-transparent" />

      <div className="container-luxe relative pb-20 pt-10 sm:pb-24 sm:pt-12">
        <nav aria-label="Breadcrumb" className="text-[11px] tracking-[0.14em] text-ivory/50 uppercase">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/" className="transition-colors hover:text-gold-soft">
                Home
              </Link>
            </li>
            <li aria-hidden>
              <ChevronRight className="size-3 text-gold/60" />
            </li>
            <li aria-current="page" className="text-gold-soft/90">
              {breadcrumb}
            </li>
          </ol>
        </nav>

        <Stagger trigger="mount" className="mt-14 max-w-3xl">
          <StaggerItem>
            <p className="eyebrow flex items-center gap-3 text-gold-soft">
              <StarGlyph className="size-3" filled />
              {eyebrow}
            </p>
          </StaggerItem>
          {arabic && (
            <StaggerItem>
              <p lang="ar" dir="rtl" className="mt-7 text-left font-arabic text-2xl leading-relaxed text-gold-soft/90 sm:text-3xl">
                {arabic}
              </p>
            </StaggerItem>
          )}
          <StaggerItem>
            <h1 className="mt-3 font-display text-5xl font-semibold leading-[1.02] tracking-[-0.01em] sm:text-6xl lg:text-7xl">
              {title}
            </h1>
          </StaggerItem>
          <StaggerItem>
            <GoldRule trigger="mount" delay={0.5} className="mt-8 w-24" />
          </StaggerItem>
          {lede && (
            <StaggerItem>
              <p className="mt-8 max-w-2xl text-[1.05rem] leading-8 text-ivory/75 text-pretty">{lede}</p>
            </StaggerItem>
          )}
        </Stagger>
        {children}
      </div>
    </section>
  );
}
