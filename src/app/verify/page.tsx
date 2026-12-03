import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, FileCheck2, ScrollText, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { LookupForm } from "@/components/verify/LookupForm";
import { institute } from "@/config/institute";
import { CERT_ID_PATTERN } from "@/lib/data/certificates";
import { isDatabaseConfigured } from "@/lib/db";
import { DEMO_CERT_ID } from "@/lib/demo/fixtures";

export const metadata: Metadata = {
  title: "Verify a Certificate",
  description: "Verify the authenticity of a Riwayah Institute certificate by its certificate ID.",
  alternates: { canonical: "/verify" },
};

const steps = [
  { icon: ScrollText, title: "Find the ID", body: "Every certificate carries a unique identifier of the form RIW-CERT-XXXX at its foot." },
  { icon: FileCheck2, title: "Enter it here", body: "The registry confirms whether the certificate was issued by the Institute, and whether it remains valid." },
  { icon: ShieldCheck, title: "Read the record", body: "You will see the holder’s name, the programme completed, the grade and the dates of completion and issue." },
];

export default async function VerifyPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const raw = typeof params.id === "string" ? params.id.trim().toUpperCase().replace(/\s+/g, "") : "";
  let error: string | null = null;
  if (raw) {
    const certId = raw.startsWith("RIW-CERT-") ? raw : `RIW-CERT-${raw}`;
    if (CERT_ID_PATTERN.test(certId)) redirect(`/verify/${certId}`);
    error = "Certificate IDs look like RIW-CERT-9QX4. Please check the ID and try again.";
  }

  return (
    <>
      <PageHero
        id="verify"
        breadcrumb="Verify"
        eyebrow="Public Credential Verification"
        arabic="التحقق من الشهادات"
        title={
          <>
            Verify a <span className="italic text-gold-soft">Riwayah certificate.</span>
          </>
        }
        lede="Employers, universities and institutions can confirm the authenticity of any certificate issued by Riwayah Institute, at any time and free of charge."
      />

      <section className="surface-ivory py-16 sm:py-24">
        <div className="container-luxe grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
          <div className="min-w-0 self-start bg-white p-6 ring-1 ring-hairline-gold sm:p-10">
            <p className="eyebrow text-gold-ink">Registry lookup</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-heritage">Enter a certificate ID</h2>
            <LookupForm defaultValue={raw} error={error} className="mt-6" />
            {!isDatabaseConfigured() && (
              <p className="mt-6 bg-parchment p-4 text-[0.88rem] leading-6 text-ink-muted ring-1 ring-inset ring-hairline-gold">
                The online registry is being connected. Until then, certificates can be confirmed by writing to{" "}
                <a href={`mailto:${institute.emails.admissions}`} className="font-semibold text-heritage underline decoration-gold underline-offset-4">
                  {institute.emails.admissions}
                </a>
                .
              </p>
            )}
            <div className="mt-8 border-t border-hairline pt-6">
              <p className="text-[0.9rem] text-ink-muted">See what a verified record looks like:</p>
              <Link
                href={`/verify/${DEMO_CERT_ID}`}
                className="group mt-2 inline-flex items-center gap-2 font-mono text-[13px] tracking-[0.08em] text-heritage underline decoration-gold underline-offset-4"
              >
                {DEMO_CERT_ID} (demonstration record)
                <ArrowRight aria-hidden className="size-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          <ol className="min-w-0 space-y-8">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-5">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-heritage text-gold-soft ring-1 ring-gold/40">
                  <step.icon aria-hidden className="size-5" strokeWidth={1.5} />
                </span>
                <div>
                  <p className="font-display text-sm text-gold-ink">Step {index + 1}</p>
                  <p className="font-display text-2xl font-semibold text-heritage">{step.title}</p>
                  <p className="mt-1 text-[0.93rem] leading-7 text-ink-muted">{step.body}</p>
                </div>
              </li>
            ))}
            <li className="border-t border-hairline-gold pt-6 text-[12.5px] leading-6 text-ink-muted">
              Verification pages show only what is printed on the certificate itself. They are not listed by search engines.
            </li>
          </ol>
        </div>
      </section>
    </>
  );
}
