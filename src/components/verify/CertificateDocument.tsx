import { Emblem } from "@/components/brand/Emblem";
import { FrameCorners, OrnamentDivider } from "@/components/brand/Ornaments";
import { RubElHizb } from "@/components/brand/RubElHizb";
import { institute } from "@/config/institute";
import type { PublicCertificate } from "@/lib/lms-types";

interface CertificateDocumentProps {
  certificate: PublicCertificate;
  state: "valid" | "revoked" | "demo";
  verifyUrl: string;
}

/**
 * The certificate itself. In print it sits alone on one A4 landscape sheet
 * (see `.certificate-sheet` in globals.css); the print: spacing keeps it
 * within the 190 mm printable height.
 */
export function CertificateDocument({ certificate, state, verifyUrl }: CertificateDocumentProps) {
  const watermark = state === "demo" ? "Demonstration" : state === "revoked" ? "Revoked" : null;

  return (
    <article
      aria-label={`Certificate ${certificate.certId}`}
      className="certificate-sheet @container relative mx-auto w-full max-w-5xl overflow-hidden bg-[#FBF8F0] p-3 ring-1 ring-gold/50 shadow-[0_40px_90px_-50px_rgba(6,30,23,0.5)] sm:p-5 print:p-2 print:shadow-none print:ring-0"
    >
      <div className="relative border-4 border-double border-gold/70 px-6 py-10 text-center sm:px-14 sm:py-14 print:py-7">
        <FrameCorners className="text-gold/70" size={22} />
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 w-[70%] max-w-xl -translate-x-1/2 -translate-y-1/2 text-gold/15">
          <RubElHizb animate={false} strokeWidth={0.5} />
        </div>
        {watermark && (
          <p
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 whitespace-nowrap font-display text-[length:7cqw] font-semibold uppercase tracking-[0.2em] text-oxblood/15"
          >
            {watermark}
          </p>
        )}

        <div className="relative">
          <div className="flex justify-center">
            <Emblem size={96} variant="seal" className="print:size-16!" />
          </div>
          <p className="mt-5 font-display text-3xl font-semibold text-heritage sm:text-4xl">{institute.name}</p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-gold-ink">{institute.subtitle}</p>
          <p lang="ar" dir="rtl" className="mt-2 font-arabic text-lg text-gold-ink">
            {institute.arabicTitle}
          </p>

          <OrnamentDivider className="mt-8 print:mt-4" />

          <p className="mt-8 font-display text-lg italic text-ink-muted print:mt-4">This is to certify that</p>
          <p className="mt-3 font-display text-4xl font-semibold italic text-heritage sm:text-6xl print:text-5xl">{certificate.studentName}</p>
          <p className="mt-5 font-display text-lg italic text-ink-muted print:mt-3">has completed the requirements of</p>
          <p className="mt-3 font-display text-2xl font-semibold text-heritage sm:text-3xl">{certificate.trackTitle}</p>
          {certificate.syllabusTitle && (
            <p className="mt-1 font-display text-lg italic text-gold-ink">
              {certificate.syllabusTitle}
              {certificate.syllabusCode ? ` (${certificate.syllabusCode})` : ""}
            </p>
          )}
          <p className="mt-5 text-[0.95rem] text-ink print:mt-3">
            with the grade of <span className="font-semibold text-heritage">{certificate.grade}</span>
          </p>

          <div className="mt-12 grid grid-cols-1 gap-8 text-[12px] text-ink-muted sm:grid-cols-3 sm:items-end print:mt-6">
            <div>
              <p className="font-display text-base text-heritage">{certificate.completionLabel}</p>
              <p className="mt-1 border-t border-gold/50 pt-1 uppercase tracking-[0.16em]">Date of completion</p>
            </div>
            <div>
              <p className="font-display text-base italic text-heritage">{certificate.issuedBy}</p>
              <p className="mt-1 border-t border-gold/50 pt-1 uppercase tracking-[0.16em]">Issued by</p>
            </div>
            <div>
              <p className="font-mono text-base tracking-[0.08em] text-heritage">{certificate.certId}</p>
              <p className="mt-1 border-t border-gold/50 pt-1 uppercase tracking-[0.16em]">Certificate ID</p>
            </div>
          </div>
          <p className="mt-8 text-[11px] text-ink-muted print:mt-4">Verify this certificate at {verifyUrl}</p>
        </div>
      </div>
    </article>
  );
}
