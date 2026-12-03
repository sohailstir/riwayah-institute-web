import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowLeft, CircleAlert, CircleCheck, CircleHelp, CircleSlash, Info } from "lucide-react";
import type { ReactNode } from "react";
import { StarLattice } from "@/components/brand/StarLattice";
import { CertificateDocument } from "@/components/verify/CertificateDocument";
import { LookupForm } from "@/components/verify/LookupForm";
import { PrintButton } from "@/components/verify/PrintButton";
import { institute } from "@/config/institute";
import { verifyCertificate } from "@/lib/data/certificates";
import { cn } from "@/lib/cn";
import { clientAddress } from "@/lib/server-utils";
import type { VerificationResult } from "@/lib/lms-types";

type Params = { params: Promise<{ certId: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { certId } = await params;
  let decoded = certId;
  try {
    decoded = decodeURIComponent(certId);
  } catch {
    decoded = certId;
  }
  const label = decoded.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 20);
  return {
    title: `Certificate ${label}`,
    description: "Riwayah Institute certificate verification.",
    robots: { index: false, follow: false },
  };
}

const PANELS: Record<VerificationResult["state"], { tone: string; icon: typeof CircleCheck; title: string; body: string }> = {
  valid: {
    tone: "bg-heritage text-ivory ring-gold/40",
    icon: CircleCheck,
    title: "Verified: this certificate is authentic and valid.",
    body: "This certificate was issued by Riwayah Institute and remains in good standing.",
  },
  demo: {
    tone: "bg-gold text-forest ring-gold",
    icon: Info,
    title: "Demonstration record: not a real credential.",
    body: "This sample illustrates what a verified certificate looks like. It was not issued to a real student.",
  },
  revoked: {
    tone: "bg-white text-oxblood ring-oxblood/40",
    icon: CircleSlash,
    title: "Revoked: this certificate is no longer valid.",
    body: "This certificate was issued by Riwayah Institute but has since been withdrawn.",
  },
  "not-found": {
    tone: "bg-white text-oxblood ring-oxblood/40",
    icon: CircleAlert,
    title: "No certificate matches this ID.",
    body: "Please check the identifier for typing errors. If you believe this is a mistake, contact the Admissions Desk.",
  },
  invalid: {
    tone: "bg-white text-oxblood ring-oxblood/40",
    icon: CircleAlert,
    title: "This is not a valid certificate ID.",
    body: "Riwayah Institute certificate IDs take the form RIW-CERT- followed by four letters or digits.",
  },
  unavailable: {
    tone: "bg-white text-heritage ring-hairline-gold",
    icon: CircleHelp,
    title: "The registry cannot confirm this certificate right now.",
    body: "The online registry is not available at present. This does not mean the certificate is invalid: please try again later, or write to the Admissions Desk for confirmation.",
  },
};

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="bg-white p-4">
      <dt className="text-[11px] uppercase tracking-[0.16em] text-ink-muted">{label}</dt>
      <dd className="mt-1 text-[0.95rem] font-medium text-heritage">{children}</dd>
    </div>
  );
}

export default async function CertificateVerificationPage({ params }: Params) {
  const { certId } = await params;
  const result = await verifyCertificate(certId, { client: clientAddress(await headers()) });
  const panel = PANELS[result.state];
  const verifyUrl = `${institute.siteUrl.replace(/^https?:\/\//, "")}/verify`;

  return (
    <>
      <section className="relative overflow-hidden bg-heritage text-ivory print:hidden">
        <StarLattice id="verify-result-lattice" opacity={0.07} />
        <div className="container-luxe relative py-12">
          <Link href="/verify" className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-ivory/60 hover:text-gold-soft">
            <ArrowLeft aria-hidden className="size-3.5" />
            Verify another certificate
          </Link>
          <p className="eyebrow mt-8 text-gold-soft">Public Credential Verification</p>
          <h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">
            Certificate <span className="font-mono text-3xl tracking-[0.06em] text-gold-soft sm:text-4xl">{result.certId}</span>
          </h1>
        </div>
      </section>

      <section className="surface-ivory py-12 sm:py-16 print:bg-white print:py-0">
        <div className="container-luxe space-y-10">
          <div role="status" className={cn("flex items-start gap-4 p-5 ring-1 sm:p-6 print:hidden", panel.tone)}>
            <panel.icon aria-hidden className="mt-0.5 size-6 shrink-0" />
            <div>
              <p className="font-display text-2xl font-semibold leading-tight">{panel.title}</p>
              <p className="mt-1 text-[0.92rem] leading-6 opacity-85">{panel.body}</p>
              {"certificate" in result && result.certificate.revokedReason && (
                <p className="mt-2 text-[0.9rem]">Reason recorded: {result.certificate.revokedReason}</p>
              )}
            </div>
          </div>

          {"certificate" in result ? (
            <>
              <dl className="grid grid-cols-1 gap-px overflow-hidden bg-hairline-gold ring-1 ring-hairline-gold sm:grid-cols-2 lg:grid-cols-4 print:hidden">
                <Detail label="Holder">{result.certificate.studentName}</Detail>
                <Detail label="Programme">{result.certificate.trackTitle}</Detail>
                <Detail label="Suite">
                  {result.certificate.syllabusTitle ?? "—"}
                  {result.certificate.syllabusCode ? <span className="block font-mono text-[12px] text-gold-ink">{result.certificate.syllabusCode}</span> : null}
                </Detail>
                <Detail label="Grade">{result.certificate.grade}</Detail>
                <Detail label="Completed">{result.certificate.completionLabel}</Detail>
                <Detail label="Issued">{result.certificate.issuedLabel}</Detail>
                <Detail label="Issued by">{result.certificate.issuedBy}</Detail>
                <Detail label="Certificate ID">
                  <span className="font-mono tracking-[0.06em]">{result.certificate.certId}</span>
                </Detail>
              </dl>

              <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                <p className="text-[12.5px] text-ink-muted">The certificate as issued:</p>
                {result.state !== "revoked" && <PrintButton />}
              </div>
              <CertificateDocument certificate={result.certificate} state={result.state} verifyUrl={verifyUrl} />
            </>
          ) : (
            <div className="max-w-2xl bg-white p-6 ring-1 ring-hairline-gold sm:p-8">
              <LookupForm defaultValue={result.state === "invalid" ? "" : result.certId} />
              <p className="mt-6 text-[0.9rem] leading-6 text-ink-muted">
                For confirmation by email, write to{" "}
                <a href={`mailto:${institute.emails.admissions}`} className="font-semibold text-heritage underline decoration-gold underline-offset-4">
                  {institute.emails.admissions}
                </a>{" "}
                quoting the certificate ID.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
