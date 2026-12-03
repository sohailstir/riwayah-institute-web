import type { Metadata } from "next";
import { Clock, Compass, ShieldCheck } from "lucide-react";
import { DiagnosticEngine } from "@/components/diagnostic/DiagnosticEngine";
import { PageHero } from "@/components/layout/PageHero";
import { institute } from "@/config/institute";
import { getContactLinks } from "@/lib/site";

export const metadata: Metadata = {
  title: "Self-Diagnostic & Placement",
  description:
    "A five-step, ten-minute self-diagnostic of your reading, grammar, voice and schedule, giving an instant Preliminary Institutional Placement Profile: your tier, suite and batch code.",
  alternates: { canonical: "/diagnostic" },
};

const assurances = [
  { icon: Clock, title: "About ten minutes", body: "Five short steps. No account required." },
  { icon: Compass, title: "Instant placement", body: "Your tier, suite and batch code, with a six-week roadmap." },
  { icon: ShieldCheck, title: "Private by design", body: "Your answers stay in your browser until you choose to apply." },
];

export default function DiagnosticPage() {
  const contact = getContactLinks();
  const { retainerSessions, sessionMinutes } = institute.academics;

  return (
    <>
      <PageHero
        id="diagnostic"
        breadcrumb="Diagnostic"
        eyebrow="Self-Diagnostic & Placement"
        arabic="التشخيص الذاتي"
        title={
          <>
            Begin where you <span className="italic text-gold-soft">truly are.</span>
          </>
        }
        lede="Five steps on your track, reading, grammar, voice and schedule. At the end you receive a Preliminary Institutional Placement Profile, which travels with your application to the live Virtual Diagnostic Assessment."
      >
        <ul className="mt-14 grid grid-cols-1 gap-px overflow-hidden bg-gold/20 ring-1 ring-gold/20 md:grid-cols-3">
          {assurances.map((item) => (
            <li key={item.title} className="flex gap-4 bg-heritage/95 p-6">
              <item.icon aria-hidden className="mt-0.5 size-5 shrink-0 text-gold" strokeWidth={1.5} />
              <div>
                <p className="font-display text-xl">{item.title}</p>
                <p className="mt-1 text-[0.86rem] leading-6 text-ivory/65">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </PageHero>

      <section className="surface-ivory py-16 sm:py-24">
        <div className="container-luxe max-w-5xl">
          <DiagnosticEngine
            retainerSessions={retainerSessions}
            sessionMinutes={sessionMinutes}
            whatsappDigits={contact.whatsappDigits}
          />
        </div>
      </section>
    </>
  );
}
