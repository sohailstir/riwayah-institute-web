"use client";

import { ArrowRight, CalendarClock, CircleAlert, CircleCheck } from "lucide-react";
import { useAdmin, type TabKey } from "@/components/admin/AdminContext";
import { compactNumber, PanelHeading, plural } from "@/components/admin/AdminUI";
import { StatusBadge } from "@/components/lms/StatusBadge";

const HOUR = 60 * 60 * 1000;

interface Tile {
  label: string;
  value: number;
  detail: string;
  tab: TabKey;
  /** null: the metric has no attention state. */
  attention: boolean | null;
}

interface WaitingItem {
  key: string;
  label: string;
  detail: string;
  tab: TabKey;
}

/** KPI tiles and the lists of what needs the Director's attention. */
export function OverviewPanel() {
  const { data, renderedAt, navigate, defaults } = useAdmin();

  const sessions = data.students.flatMap((student) => student.sessions.map((session) => ({ student, session })));
  const upcoming = sessions
    .filter(({ session }) => session.status === "SCHEDULED" && Date.parse(session.startsAt) >= renderedAt)
    .sort((a, b) => Date.parse(a.session.startsAt) - Date.parse(b.session.startsAt));
  const awaitingOutcome = sessions.filter(
    ({ session }) => session.status === "SCHEDULED" && Date.parse(session.startsAt) < renderedAt - HOUR,
  );
  const reschedules = sessions.filter(({ session }) => session.reschedule?.status === "PENDING");
  const newApplications = data.inquiries.filter((inquiry) => inquiry.status === "NEW");
  const toReview = data.submissions.filter((submission) => !submission.facultyFeedback);
  const transfers = data.invoices.filter((invoice) => invoice.status === "PROOF_UPLOADED");
  const outstanding = data.invoices.filter((invoice) => invoice.status !== "PAID");
  const valid = data.certificates.filter((certificate) => certificate.status === "ISSUED");

  const tiles: Tile[] = [
    {
      label: "New applications",
      value: newApplications.length,
      detail: `${data.inquiries.length} received in all`,
      tab: "applications",
      attention: newApplications.length > 0,
    },
    {
      label: "Active students",
      value: data.students.length,
      detail: `${plural(upcoming.length, "session")} booked ahead`,
      tab: "students",
      attention: null,
    },
    {
      label: "Reschedule requests",
      value: reschedules.length,
      detail: `Under ${defaults.policyCode}`,
      tab: "students",
      attention: reschedules.length > 0,
    },
    {
      label: "Recordings to review",
      value: toReview.length,
      detail: `${data.submissions.length - toReview.length} reviewed`,
      tab: "recordings",
      attention: toReview.length > 0,
    },
    {
      label: "Transfers to confirm",
      value: transfers.length,
      detail: `${plural(outstanding.length, "invoice")} outstanding`,
      tab: "billing",
      attention: transfers.length > 0,
    },
    {
      label: "Valid certificates",
      value: valid.length,
      detail: `${data.certificates.length - valid.length} revoked`,
      tab: "certificates",
      attention: null,
    },
  ];

  const waiting: WaitingItem[] = [
    ...reschedules.map(({ student, session }) => ({
      key: `reschedule-${session.id}`,
      label: "Reschedule request",
      detail: `${student.name} · Session ${session.number}, ${session.startsLabel}`,
      tab: "students" as const,
    })),
    ...awaitingOutcome.map(({ student, session }) => ({
      key: `outcome-${session.id}`,
      label: "Record the session outcome",
      detail: `${student.name} · Session ${session.number}, ${session.startsLabel}`,
      tab: "students" as const,
    })),
    ...transfers.map((invoice) => ({
      key: `transfer-${invoice.invoiceNumber}`,
      label: "Confirm a bank transfer",
      detail: `${invoice.studentName} · ${invoice.invoiceNumber} · ${invoice.amountLabel}`,
      tab: "billing" as const,
    })),
    ...toReview.map((submission) => ({
      key: `recording-${submission.id}`,
      label: "Review a practice recording",
      detail: `${submission.studentName} · ${submission.moduleTitle}`,
      tab: "recordings" as const,
    })),
    ...newApplications.map((inquiry) => ({
      key: `application-${inquiry.referenceId}`,
      label: "New application",
      detail: `${inquiry.fullName} · ${inquiry.referenceId}`,
      tab: "applications" as const,
    })),
  ];

  const listCard = "min-w-0 bg-white p-5 ring-1 ring-hairline-gold sm:p-6";
  const rowButton = "group flex w-full items-start gap-3 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold";

  return (
    <div className="space-y-10">
      <PanelHeading
        eyebrow="Overview"
        title="Today at the Institute"
        description="Applications, students, recordings and billing at a glance. Select any figure or item to open it."
      />

      <ul className="grid grid-cols-2 gap-px overflow-hidden bg-hairline-gold ring-1 ring-hairline-gold md:grid-cols-3 xl:grid-cols-6">
        {tiles.map((tile) => (
          <li key={tile.label} className="flex min-w-0">
            <button
              type="button"
              onClick={() => navigate(tile.tab)}
              className="flex w-full flex-col items-start bg-white p-4 text-left transition-colors hover:bg-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold sm:p-5"
            >
              <span className="text-[12.5px] font-medium leading-snug text-ink-muted">{tile.label}</span>
              <span className="mt-3 text-[2rem] font-semibold leading-none tabular-nums text-heritage">{compactNumber(tile.value)}</span>
              <span className="mt-2 text-[12px] leading-snug text-ink-muted">{tile.detail}</span>
              {tile.attention !== null && (
                <span className="mt-auto flex items-center gap-1.5 pt-4 text-[11.5px]">
                  {tile.attention ? (
                    <>
                      <CircleAlert aria-hidden className="size-3.5 text-gold-ink" />
                      <span className="font-semibold text-gold-ink">Needs attention</span>
                    </>
                  ) : (
                    <>
                      <CircleCheck aria-hidden className="size-3.5 text-ink-muted" />
                      <span className="text-ink-muted">All clear</span>
                    </>
                  )}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section aria-labelledby="overview-waiting" className={listCard}>
          <h3 id="overview-waiting" className="font-display text-2xl font-semibold text-heritage">
            Waiting on you
          </h3>
          {waiting.length === 0 ? (
            <p className="mt-4 flex items-center gap-2 text-[13px] text-ink-muted">
              <CircleCheck aria-hidden className="size-4 text-gold-ink" />
              Nothing is waiting. Everything is up to date.
            </p>
          ) : (
            <>
              <ul className="mt-3 divide-y divide-hairline">
                {waiting.slice(0, 8).map((item) => (
                  <li key={item.key}>
                    <button type="button" onClick={() => navigate(item.tab)} className={rowButton}>
                      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-gold-ink" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-semibold text-heritage">{item.label}</span>
                        <span className="block text-[12.5px] leading-5 text-ink-muted">{item.detail}</span>
                      </span>
                      <ArrowRight aria-hidden className="mt-0.5 size-4 shrink-0 text-gold-ink transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </li>
                ))}
              </ul>
              {waiting.length > 8 && <p className="mt-2 text-[12px] text-ink-muted">and {waiting.length - 8} more</p>}
            </>
          )}
        </section>

        <section aria-labelledby="overview-sessions" className={listCard}>
          <h3 id="overview-sessions" className="font-display text-2xl font-semibold text-heritage">
            Next sessions
          </h3>
          {upcoming.length === 0 ? (
            <p className="mt-4 text-[13px] text-ink-muted">No sessions are booked ahead.</p>
          ) : (
            <ul className="mt-3 divide-y divide-hairline">
              {upcoming.slice(0, 5).map(({ student, session }) => (
                <li key={session.id}>
                  <button type="button" onClick={() => navigate("students")} className={rowButton}>
                    <CalendarClock aria-hidden className="mt-0.5 size-4 shrink-0 text-gold-ink" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-semibold text-heritage">{student.name}</span>
                      <span className="block text-[12.5px] leading-5 text-ink-muted">
                        Session {session.number} · {session.startsLabel}
                      </span>
                      {session.reschedule?.status === "PENDING" && (
                        <StatusBadge kind="reschedule" status="PENDING" className="mt-1.5" />
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="overview-applications" className={listCard}>
          <h3 id="overview-applications" className="font-display text-2xl font-semibold text-heritage">
            Latest applications
          </h3>
          {data.inquiries.length === 0 ? (
            <p className="mt-4 text-[13px] text-ink-muted">No applications yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-hairline">
              {data.inquiries.slice(0, 5).map((inquiry) => (
                <li key={inquiry.referenceId}>
                  <button type="button" onClick={() => navigate("applications")} className={rowButton}>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-semibold text-heritage">{inquiry.fullName}</span>
                      <span className="block text-[12.5px] leading-5 text-ink-muted">
                        <span className="font-mono">{inquiry.referenceId}</span> · {inquiry.createdLabel}
                      </span>
                    </span>
                    <StatusBadge kind="inquiry" status={inquiry.status} className="mt-0.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
