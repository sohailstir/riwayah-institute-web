import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, AudioLines, FileText, Link2, ShieldCheck } from "lucide-react";
import { StatusBadge } from "@/components/lms/StatusBadge";
import { loadStudentCanvas } from "@/lib/data/canvas";
import type { CanvasResource } from "@/lib/lms-types";

export const metadata: Metadata = { title: "Resources & Certificates", robots: { index: false, follow: false } };

const ICONS = { pdf: FileText, audio: AudioLines, link: Link2 } as const;

function ResourceAction({ resource }: { resource: CanvasResource }) {
  const label = resource.kind === "pdf" ? "Open document" : resource.kind === "audio" ? "Listen" : "Open";
  const classes =
    "group inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-heritage transition-colors hover:text-gold-ink";
  if (!resource.url) return <span className="text-[12px] italic text-ink-muted">Available to enrolled students</span>;
  if (resource.url.startsWith("/")) {
    return (
      <Link href={resource.url} className={classes}>
        {label}
        <ArrowUpRight aria-hidden className="size-3.5" />
      </Link>
    );
  }
  return (
    <a href={resource.url} target="_blank" rel="noopener noreferrer" className={classes}>
      {label}
      <ArrowUpRight aria-hidden className="size-3.5" />
    </a>
  );
}

export default async function ResourcesPage() {
  const load = await loadStudentCanvas();
  if (load.status !== "ok") return null;
  const { canvas } = load;
  const resources = canvas.enrollment?.resources ?? [];

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
      <section aria-labelledby="vault-title" className="min-w-0">
        <p className="eyebrow text-gold-ink">Resource vault</p>
        <h2 id="vault-title" className="mt-2 font-display text-3xl font-semibold text-heritage">
          Assigned materials
        </h2>
        <p className="mt-2 text-[0.9rem] leading-6 text-ink-muted">Documents, audio drills and tools assigned by your instructor.</p>
        {resources.length === 0 ? (
          <p className="mt-6 bg-white p-6 text-ink-muted ring-1 ring-hairline-gold">No materials have been assigned yet.</p>
        ) : (
          <ul className="mt-6 space-y-3">
            {resources.map((resource) => {
              const Icon = ICONS[resource.kind];
              return (
                <li key={resource.title} className="flex items-start gap-4 bg-white p-5 ring-1 ring-hairline-gold">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-parchment text-gold-ink ring-1 ring-inset ring-hairline-gold">
                    <Icon aria-hidden className="size-5" strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-lg font-semibold leading-snug text-heritage">{resource.title}</p>
                    {resource.note && <p className="mt-0.5 text-[12.5px] text-ink-muted">{resource.note}</p>}
                    <div className="mt-2">
                      <ResourceAction resource={resource} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="certificates-title" className="min-w-0">
        <p className="eyebrow text-gold-ink">Certificates</p>
        <h2 id="certificates-title" className="mt-2 font-display text-3xl font-semibold text-heritage">
          Your credentials
        </h2>
        <p className="mt-2 flex items-start gap-2 text-[0.9rem] leading-6 text-ink-muted">
          <ShieldCheck aria-hidden className="mt-1 size-4 shrink-0 text-gold-ink" />
          Every certificate carries a unique identifier that employers and institutions can verify publicly.
        </p>
        {canvas.certificates.length === 0 ? (
          <p className="mt-6 bg-white p-6 text-ink-muted ring-1 ring-hairline-gold">Certificates are issued on completion of a track.</p>
        ) : (
          <ul className="mt-6 space-y-4">
            {canvas.certificates.map((certificate) => (
              <li key={certificate.certId} className="relative overflow-hidden bg-white p-6 ring-1 ring-gold/40">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <p className="font-mono text-[13px] tracking-[0.08em] text-gold-ink">{certificate.certId}</p>
                  <StatusBadge kind="certificate" status={certificate.status} />
                </div>
                <p className="mt-3 font-display text-2xl font-semibold leading-snug text-heritage">{certificate.trackTitle}</p>
                <p className="mt-1 text-[13px] text-ink-muted">
                  {certificate.syllabusCode ? `${certificate.syllabusCode} · ` : ""}
                  {certificate.grade} · completed {certificate.completionLabel}
                </p>
                <Link
                  href={`/verify/${certificate.certId}`}
                  className="group mt-5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-heritage transition-colors hover:text-gold-ink"
                >
                  View, verify & print
                  <ArrowUpRight aria-hidden className="size-3.5" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
