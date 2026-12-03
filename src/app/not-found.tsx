import type { Metadata } from "next";
import { RubElHizb } from "@/components/brand/RubElHizb";
import { OrnamentDivider } from "@/components/brand/Ornaments";
import { ButtonLink } from "@/components/ui/ButtonLink";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <section className="surface-ivory relative overflow-hidden py-28 sm:py-36">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 w-[40rem] -translate-x-1/2 -translate-y-1/2 text-gold/25">
        <RubElHizb strokeWidth={0.35} />
      </div>
      <div className="container-luxe relative flex flex-col items-center text-center">
        <p className="eyebrow text-gold-ink">Error 404</p>
        <p lang="ar" className="mt-8 font-arabic text-4xl text-gold-ink">
          الصفحة غير موجودة
        </p>
        <h1 className="mt-4 max-w-2xl font-display text-5xl font-semibold leading-tight text-heritage sm:text-6xl">
          This folio is not in our library.
        </h1>
        <OrnamentDivider className="mt-8" />
        <p className="mt-8 max-w-lg text-[1.02rem] leading-8 text-ink-muted">
          The page you sought may have moved, or may still be in preparation. Return to the Institute, or continue
          to the Conservatory or the Admissions Desk.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <ButtonLink href="/" arrow>
            Return Home
          </ButtonLink>
          <ButtonLink href="/conservatory" variant="outline">
            The Conservatory
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
