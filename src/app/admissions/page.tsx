import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AdmissionsForm } from "@/components/admissions/AdmissionsForm";
import { ContactDesk } from "@/components/admissions/ContactDesk";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { institute } from "@/config/institute";
import { getContactLinks, getPublicBrand } from "@/lib/site";

export const metadata: Metadata = {
  title: "Admissions & Diagnostic Booking",
  description:
    "Apply for a live Virtual Diagnostic Assessment with Riwayah Institute faculty, or contact the Admissions Desk in Ras Al Khaimah by WhatsApp, telephone or email.",
  alternates: { canonical: "/admissions" },
};

const nextSteps = [
  { numeral: "I", title: "Confirmation", body: "You receive your reference number at once, then a confirmation from the Admissions Desk." },
  { numeral: "II", title: "Scheduling", body: "The Admissions Desk proposes assessment times in your time zone." },
  { numeral: "III", title: "Assessment", body: "You meet a faculty member by video, matched to your track and preference." },
  { numeral: "IV", title: "Your roadmap", body: "You receive your placement, syllabus code and six-week roadmap." },
];

export default function AdmissionsPage() {
  const brand = getPublicBrand();
  const contact = getContactLinks();
  const { sessionMinutes, retainerSessions } = institute.academics;

  return (
    <>
      <PageHero
        id="admissions"
        breadcrumb="Admissions"
        eyebrow="Admissions & Diagnostic Booking"
        arabic="القبول والتقييم التشخيصي"
        title={
          <>
            Apply for your <span className="italic text-gold-soft">Diagnostic Assessment.</span>
          </>
        }
        lede={`Admission begins with a live Virtual Diagnostic Assessment with a member of faculty. Tell us about yourself and your availability; the Admissions Desk will arrange the rest. Instruction follows in ${sessionMinutes}-minute one-to-one sessions, in retainers of ${retainerSessions}.`}
      />

      <section className="surface-ivory py-16 sm:py-24">
        <div className="container-luxe">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:gap-12">
            <div id="diagnostic-booking" className="min-w-0 scroll-mt-12">
              <p className="eyebrow text-gold-ink">Virtual Diagnostic Assessment</p>
              <h2 className="mt-3 font-display text-4xl font-semibold leading-tight text-heritage">Application</h2>
              <div className="mt-8">
                <AdmissionsForm whatsappDigits={contact.whatsappDigits} admissionsEmail={contact.admissionsEmail} />
              </div>
            </div>

            <aside className="min-w-0 space-y-8 lg:sticky lg:top-28 lg:self-start">
              <ContactDesk brand={brand} contact={contact} />

              <Reveal className="bg-white p-6 ring-1 ring-hairline-gold sm:p-8">
                <p className="eyebrow text-gold-ink">What happens next</p>
                <ol className="mt-5 space-y-5">
                  {nextSteps.map((step) => (
                    <li key={step.numeral} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3">
                      <span className="font-display text-xl text-gold-ink">{step.numeral}</span>
                      <div>
                        <p className="font-semibold text-heritage">{step.title}</p>
                        <p className="mt-0.5 text-[0.86rem] leading-6 text-ink-muted">{step.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </Reveal>

              <Reveal className="bg-parchment p-6 ring-1 ring-hairline-gold sm:p-8">
                <p className="font-display text-2xl font-semibold leading-tight text-heritage">Not sure of your level?</p>
                <p className="mt-2 text-[0.9rem] leading-6 text-ink-muted">
                  The ten-minute Self-Diagnostic suggests your tier and suite, and attaches its profile to this application.
                </p>
                <Link
                  href="/diagnostic"
                  className="group mt-5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-heritage transition-colors hover:text-gold-ink"
                >
                  Take the Self-Diagnostic
                  <ArrowRight aria-hidden className="size-3.5 transition-transform duration-500 group-hover:translate-x-1" />
                </Link>
              </Reveal>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
