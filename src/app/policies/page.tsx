import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { SectionNav } from "@/components/ui/SectionNav";
import { institute } from "@/config/institute";
import { buildPolicies } from "@/content/policies";
import { toRoman } from "@/lib/music";

export const metadata: Metadata = {
  title: "Institutional Policies",
  description:
    "Riwayah Institute’s regulations: 24-hour executive rescheduling, advance retainer terms, academic integrity, safeguarding and the privacy policy.",
  alternates: { canonical: "/policies" },
};

export default function PoliciesPage() {
  const policies = buildPolicies(institute);
  const navItems = policies.map((policy, index) => ({ id: policy.id, label: policy.title, numeral: toRoman(index + 1) }));

  return (
    <>
      <PageHero
        id="policies"
        breadcrumb="Policies"
        eyebrow="Institutional Regulations"
        arabic="اللوائح والسياسات"
        title={
          <>
            Clear terms, <span className="italic text-gold-soft">kept faithfully.</span>
          </>
        }
        lede={`The regulations that govern study at ${institute.name}: scheduling, payment, integrity, safeguarding and privacy. Last updated ${institute.academics.policiesLastUpdated}.`}
      />

      <section className="surface-ivory py-16 sm:py-24">
        <div className="container-luxe">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16">
            <aside className="hidden lg:block">
              <SectionNav items={navItems} label="Contents" variant="rail" className="sticky top-28" />
            </aside>

            <div className="min-w-0 space-y-16">
              {policies.map((policy, index) => (
                <Reveal key={policy.id} as="section" id={policy.id} className="scroll-mt-4">
                  <article aria-labelledby={`${policy.id}-title`}>
                    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline-gold pb-6">
                      <div>
                        <p className="eyebrow text-gold-ink">
                          {toRoman(index + 1)} · {policy.code}
                        </p>
                        <h2 id={`${policy.id}-title`} className="mt-3 font-display text-4xl font-semibold leading-tight text-heritage">
                          {policy.title}
                        </h2>
                        <p className="mt-2 text-[0.95rem] text-ink-muted">{policy.summary}</p>
                      </div>
                      <p lang="ar" className="font-arabic text-2xl text-gold-ink">
                        {policy.arabic}
                      </p>
                    </div>
                    <ol className="mt-6 divide-y divide-hairline">
                      {policy.clauses.map((clause, clauseIndex) => (
                        <li key={clause.heading} className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-[3rem_minmax(0,14rem)_minmax(0,1fr)] sm:gap-6">
                          <span className="font-display text-lg text-gold-ink">
                            {index + 1}.{clauseIndex + 1}
                          </span>
                          <h3 className="font-semibold text-heritage">{clause.heading}</h3>
                          <p className="text-[0.95rem] leading-7 text-ink-muted">{clause.text}</p>
                        </li>
                      ))}
                    </ol>
                  </article>
                </Reveal>
              ))}

              <p className="border-t border-hairline-gold pt-8 text-[12.5px] leading-6 text-ink-muted">
                Questions about these policies may be addressed to the Office of the Director at{" "}
                <a href={`mailto:${institute.emails.director}`} className="font-semibold text-heritage underline decoration-gold underline-offset-4">
                  {institute.emails.director}
                </a>
                . {institute.name} · {institute.location}.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
