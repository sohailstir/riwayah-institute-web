"use client";

import { Mail, UserPlus } from "lucide-react";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminContext";
import { compactSelect, EmptyState, FilterBar, Meta, miniButton, PanelHeading, smallLabel } from "@/components/admin/AdminUI";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import { StatusBadge } from "@/components/lms/StatusBadge";
import { FACULTY_OPTIONS, LEVEL_OPTIONS, TRACK_OPTIONS } from "@/lib/admissions";
import type { AdminInquiry, InquiryStatus } from "@/lib/lms-types";

const STATUS_OPTIONS: Array<{ value: InquiryStatus; label: string }> = [
  { value: "NEW", label: "New" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "ADMITTED", label: "Admitted" },
];

type Filter = "ALL" | InquiryStatus;

const labelOf = (options: ReadonlyArray<{ value: string; label: string }>, value: string) =>
  options.find((option) => option.value === value)?.label ?? value;

/** Admissions inquiries: status tracking and one-step onboarding. */
export function ApplicationsPanel() {
  const { data, setData, act, busy, isDirector, onboardFrom, syllabi } = useAdmin();
  const [filter, setFilter] = useState<Filter>("ALL");
  const list = filter === "ALL" ? data.inquiries : data.inquiries.filter((inquiry) => inquiry.status === filter);
  const enrolledEmails = new Set(data.students.map((student) => student.email.toLowerCase()));

  const setStatus = (inquiry: AdminInquiry, status: InquiryStatus) =>
    act<{ referenceId: string; status: InquiryStatus }>(
      { action: "inquiry.status", referenceId: inquiry.referenceId, status },
      `${inquiry.referenceId} marked ${labelOf(STATUS_OPTIONS, status).toLowerCase()}.`,
      (result) =>
        setData((current) => ({
          ...current,
          inquiries: current.inquiries.map((item) => (item.referenceId === result.referenceId ? { ...item, status: result.status } : item)),
        })),
    );

  const onboard = (inquiry: AdminInquiry) => {
    const placed = inquiry.placement?.match(/RIW-SYL-\d{3}/)?.[0];
    const syllabusCode =
      placed && syllabi.some((option) => option.code === placed) ? placed : (syllabi.find((option) => option.trackId === inquiry.track)?.code ?? "");
    onboardFrom({
      fullName: inquiry.fullName,
      email: inquiry.email,
      timezone: inquiry.timezone,
      phone: inquiry.whatsapp,
      syllabusCode,
      inquiryReference: inquiry.referenceId,
    });
  };

  return (
    <div className="space-y-8">
      <PanelHeading
        eyebrow="Applications"
        title="Admissions inquiries"
        description="Applications from the admissions form, with each applicant’s diagnostic placement. Move them through assessment, then onboard admitted students."
      />

      <FilterBar
        label="Filter applications"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "ALL", label: "All", count: data.inquiries.length },
          ...STATUS_OPTIONS.map((option) => ({
            value: option.value,
            label: option.label,
            count: data.inquiries.filter((inquiry) => inquiry.status === option.value).length,
          })),
        ]}
      />

      {list.length === 0 ? (
        <EmptyState title="No applications here.">New applications from the admissions form appear in this list.</EmptyState>
      ) : (
        <ul className="space-y-4">
          {list.map((inquiry) => {
            const digits = inquiry.whatsapp.replace(/\D/g, "");
            const enrolled = enrolledEmails.has(inquiry.email.toLowerCase());
            const statusId = `inquiry-status-${inquiry.referenceId}`;
            return (
              <li key={inquiry.referenceId}>
                <article className="bg-white p-5 ring-1 ring-hairline-gold sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[12px] tracking-[0.08em] text-gold-ink">{inquiry.referenceId}</p>
                      <h3 className="mt-1 font-display text-2xl font-semibold text-heritage">{inquiry.fullName}</h3>
                      <p className="mt-0.5 text-[12.5px] leading-5 text-ink-muted">
                        Received {inquiry.createdLabel} · {inquiry.country} · {inquiry.timezone.replace(/_/g, " ")}
                      </p>
                    </div>
                    <StatusBadge kind="inquiry" status={inquiry.status} />
                  </div>

                  <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Meta label="Track">{labelOf(TRACK_OPTIONS, inquiry.track)}</Meta>
                    <Meta label="Current level">{labelOf(LEVEL_OPTIONS, inquiry.currentLevel)}</Meta>
                    <Meta label="Faculty preference">{labelOf(FACULTY_OPTIONS, inquiry.facultyPreference)}</Meta>
                    <Meta label="Diagnostic placement">{inquiry.placement ?? "Diagnostic not taken"}</Meta>
                  </dl>

                  {inquiry.notes && (
                    <p className="mt-5 border-l-2 border-gold/60 bg-ivory px-4 py-3 text-[13px] italic leading-6 text-ink">{inquiry.notes}</p>
                  )}

                  <div className="mt-5 flex flex-col gap-4 border-t border-hairline pt-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex min-w-0 flex-wrap gap-x-5 gap-y-2 text-[13px]">
                      <a
                        href={`mailto:${inquiry.email}`}
                        className="inline-flex min-w-0 items-center gap-2 break-all text-heritage underline decoration-gold/60 underline-offset-4 hover:decoration-gold"
                      >
                        <Mail aria-hidden className="size-3.5 shrink-0 text-gold-ink" />
                        {inquiry.email}
                      </a>
                      {digits && (
                        <a
                          href={`https://wa.me/${digits}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-heritage underline decoration-gold/60 underline-offset-4 hover:decoration-gold"
                        >
                          <WhatsAppIcon size={14} className="shrink-0 text-gold-ink" />
                          {inquiry.whatsapp}
                        </a>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label htmlFor={statusId} className={smallLabel}>
                        Status
                      </label>
                      <select
                        id={statusId}
                        value={inquiry.status}
                        disabled={busy}
                        onChange={(event) => void setStatus(inquiry, event.target.value as InquiryStatus)}
                        className={compactSelect}
                      >
                        {STATUS_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      {enrolled ? (
                        <span className="text-[12px] font-semibold text-heritage">Enrolled</span>
                      ) : (
                        isDirector && (
                          <button type="button" onClick={() => onboard(inquiry)} className={miniButton("solid")}>
                            <UserPlus aria-hidden className="size-3.5" />
                            Onboard as student
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
