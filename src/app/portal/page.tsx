import Link from "next/link";
import { KeyRound } from "lucide-react";
import { NextSessionCard, RetainerTracker, RoadmapProgress, SnapshotCard } from "@/components/portal/OverviewCards";
import { StatusBadge } from "@/components/lms/StatusBadge";
import { loadStudentCanvas } from "@/lib/data/canvas";

export default async function PortalOverviewPage() {
  const load = await loadStudentCanvas();
  if (load.status !== "ok") return null;
  const { canvas } = load;
  const { enrollment } = canvas;

  const now = Date.now();
  const upcoming = canvas.sessions
    .filter((session) => session.status === "SCHEDULED" && new Date(session.startsAt).getTime() + session.durationMinutes * 60_000 > now)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const feedback = canvas.submissions.find((submission) => submission.facultyFeedback);
  const due = canvas.invoices.find((invoice) => invoice.status === "PENDING");
  const certificate = canvas.certificates[0];

  return (
    <div className="space-y-12">
      {canvas.student.mustChangePassword && canvas.mode === "live" && (
        <p className="flex flex-wrap items-center gap-3 bg-parchment p-4 text-[0.9rem] text-ink ring-1 ring-inset ring-hairline-gold">
          <KeyRound aria-hidden className="size-4 text-gold-ink" />
          You are using a temporary password.
          <Link href="/portal/account" className="font-semibold text-heritage underline decoration-gold underline-offset-4">
            Choose your own password
          </Link>
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <NextSessionCard session={upcoming[0]} timeZone={canvas.student.timezone} policyCode={enrollment?.policyCode ?? "RIW-POL-24A"} />
        {enrollment && <RetainerTracker retainer={enrollment.retainer} sessionMinutes={enrollment.sessionMinutes} />}
      </div>

      {enrollment ? (
        <RoadmapProgress weeks={enrollment.weeks} syllabusCode={enrollment.syllabusCode} syllabusTitle={enrollment.syllabusTitle} />
      ) : (
        <p className="bg-white p-6 text-ink-muted ring-1 ring-hairline-gold">Your six-week roadmap will appear here after your assessment.</p>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SnapshotCard eyebrow="Faculty feedback" title={feedback ? feedback.moduleTitle : "Awaiting your first recording"} href="/portal/studio" cta="Practice Studio">
          {feedback ? (
            <p className="line-clamp-4">“{feedback.facultyFeedback}”</p>
          ) : (
            <p>Record a practice exercise in the Studio for review by your instructor.</p>
          )}
        </SnapshotCard>
        <SnapshotCard eyebrow="Billing" title={due ? due.invoiceNumber : "All settled"} href="/portal/billing" cta="Billing & invoices">
          {due ? (
            <div className="space-y-2">
              <p>
                {due.amountLabel}
                {due.dueLabel ? ` · due ${due.dueLabel}` : ""}
              </p>
              <StatusBadge kind="invoice" status={due.status} />
            </div>
          ) : (
            <p>No invoices awaiting payment.</p>
          )}
        </SnapshotCard>
        <SnapshotCard eyebrow="Certificates" title={certificate ? certificate.trackTitle : "Certificates"} href="/portal/resources" cta="Resources & certificates">
          {certificate ? (
            <p>
              <span className="font-mono text-heritage">{certificate.certId}</span> · {certificate.grade} · {certificate.completionLabel}
            </p>
          ) : (
            <p>Certificates appear here on completion of a track, each verifiable online.</p>
          )}
        </SnapshotCard>
      </div>
    </div>
  );
}
