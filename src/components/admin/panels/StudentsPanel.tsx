"use client";

import { CalendarPlus, Check, ChevronDown, Copy, ExternalLink, KeyRound, LoaderCircle, Search, UserPlus, X } from "lucide-react";
import { useId, useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import { useAdmin } from "@/components/admin/AdminContext";
import { compactField, compactSelect, EmptyState, Meta, miniButton, PanelHeading, smallLabel } from "@/components/admin/AdminUI";
import { StatusBadge } from "@/components/lms/StatusBadge";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { Field, inputClasses } from "@/components/ui/FormControls";
import { cn } from "@/lib/cn";
import type {
  AdminDataset,
  AdminSession,
  AdminStudent,
  CanvasRetainer,
  CanvasWeek,
  RescheduleStatus,
  SessionStatus,
  WeekStatus,
} from "@/lib/lms-types";

const WEEK_OPTIONS: Array<{ value: WeekStatus; label: string }> = [
  { value: "UPCOMING", label: "Upcoming" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "COMPLETED", label: "Completed" },
];

const SESSION_OPTIONS: Array<{ value: SessionStatus; label: string }> = [
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "COMPLETED", label: "Completed" },
  { value: "MISSED", label: "Missed (counted as delivered)" },
  { value: "CANCELLED", label: "Cancelled" },
];

const ZONES = [
  "Asia/Dubai",
  "Asia/Riyadh",
  "Asia/Qatar",
  "Asia/Kuwait",
  "Asia/Bahrain",
  "Asia/Muscat",
  "Asia/Karachi",
  "Asia/Kolkata",
  "Asia/Dhaka",
  "Asia/Kuala_Lumpur",
  "Asia/Singapore",
  "Asia/Jakarta",
  "Europe/London",
  "Europe/Dublin",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Istanbul",
  "Africa/Cairo",
  "Africa/Lagos",
  "Africa/Nairobi",
  "Africa/Johannesburg",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Toronto",
  "Australia/Sydney",
];

type SetData = Dispatch<SetStateAction<AdminDataset>>;

function updateStudent(setData: SetData, studentId: string, update: (student: AdminStudent) => AdminStudent) {
  setData((current) => ({
    ...current,
    students: current.students.map((student) => (student.studentId === studentId ? update(student) : student)),
  }));
}

const isDelivered = (status: SessionStatus) => status === "COMPLETED" || status === "MISSED";

/** Mirrors the server's retainer arithmetic when a session's outcome changes. */
function adjustRetainer(retainer: CanvasRetainer | null, before: SessionStatus, after: SessionStatus): CanvasRetainer | null {
  if (!retainer || isDelivered(before) === isDelivered(after)) return retainer;
  const used = (retainer.used + (isDelivered(after) ? 1 : -1) + retainer.size) % retainer.size;
  return { size: retainer.size, used, current: Math.min(retainer.size, used + 1) };
}

function mergeSession(session: AdminSession, patch: Partial<AdminSession>, decision: RescheduleStatus | null): AdminSession {
  const merged: AdminSession = { ...session, ...patch };
  if (patch.reschedule === undefined && decision && session.reschedule) merged.reschedule = { ...session.reschedule, status: decision };
  return merged;
}

/** A datetime-local value (device time) as an ISO instant. */
function toIso(local: string): string | null {
  if (!local) return null;
  const date = new Date(local);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** Students, their roadmaps and sessions, and onboarding. */
export function StudentsPanel() {
  const { data, isDirector, prefill } = useAdmin();
  const [showForm, setShowForm] = useState(Boolean(prefill));
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(
    () =>
      (data.students.find((student) => student.sessions.some((session) => session.reschedule?.status === "PENDING")) ?? data.students[0])
        ?.studentId ?? null,
  );

  const needle = query.trim().toLowerCase();
  const list = needle
    ? data.students.filter((student) =>
        [student.name, student.studentId, student.email, student.syllabusCode ?? ""].some((value) => value.toLowerCase().includes(needle)),
      )
    : data.students;

  return (
    <div className="space-y-8">
      <PanelHeading
        eyebrow="Students & Roadmaps"
        title="Enrolled students"
        description="Roadmap progress, sessions, outcomes and reschedule requests. Session times are shown in Institute time."
        actions={
          isDirector && !showForm ? (
            <button type="button" onClick={() => setShowForm(true)} className={buttonClasses("primary", "sm")}>
              <UserPlus aria-hidden className="size-4" />
              Onboard a student
            </button>
          ) : undefined
        }
      />

      {isDirector && showForm && <OnboardSection onClose={() => setShowForm(false)} />}

      <div className="relative max-w-md">
        <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
        <label htmlFor="student-search" className="sr-only">
          Search students
        </label>
        <input
          id="student-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name, student ID or suite"
          autoComplete="off"
          className="block w-full rounded-[2px] bg-white py-2.5 pl-9 pr-3 text-[13.5px] text-ink ring-1 ring-inset ring-hairline placeholder:text-ink-muted/50 focus:outline-none focus:ring-2 focus:ring-gold"
        />
      </div>

      {list.length === 0 ? (
        <EmptyState title={needle ? "No students match your search." : "No students yet."}>
          {needle
            ? "Try a name, a student ID such as RIW-ST-508, or a suite code."
            : "Onboard an admitted applicant to create their account and roadmap."}
        </EmptyState>
      ) : (
        <ul className="space-y-4">
          {list.map((student) => (
            <li key={student.studentId}>
              <StudentCard
                student={student}
                open={openId === student.studentId}
                onToggle={() => setOpenId((current) => (current === student.studentId ? null : student.studentId))}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ── Onboarding ─────────────────────────────────────────────────────── */

interface IssuedLogin {
  name: string;
  studentId: string;
  email: string;
  password: string;
  demo: boolean;
}

function OnboardSection({ onClose }: { onClose: () => void }) {
  const { act, busy, setData, syllabi, defaults, prefill, clearPrefill } = useAdmin();
  const [formKey, setFormKey] = useState(0);
  const [issued, setIssued] = useState<IssuedLogin | null>(null);
  const [copied, setCopied] = useState(false);
  const ids = useId();

  const groups = syllabi.reduce<Array<{ trackId: string; trackTitle: string; options: typeof syllabi }>>((all, option) => {
    const group = all.find((item) => item.trackId === option.trackId);
    if (group) group.options.push(option);
    else all.push({ trackId: option.trackId, trackTitle: option.trackTitle, options: [option] });
    return all;
  }, []);

  const startBlank = () => {
    clearPrefill();
    setFormKey((key) => key + 1);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    await act<{ student: AdminStudent; temporaryPassword: string; inquiryReference: string | null }>(
      {
        action: "student.create",
        fullName: text("fullName"),
        email: text("email"),
        timezone: text("timezone"),
        phone: text("phone"),
        syllabusCode: text("syllabusCode"),
        facultyName: text("facultyName"),
        inquiryReference: prefill?.inquiryReference ?? "",
      },
      (result) => `${result.student.name} enrolled as ${result.student.studentId}.`,
      (result) => {
        setData((current) => ({
          ...current,
          students: [result.student, ...current.students],
          inquiries: result.inquiryReference
            ? current.inquiries.map((inquiry) =>
                inquiry.referenceId === result.inquiryReference ? { ...inquiry, status: "ADMITTED" as const } : inquiry,
              )
            : current.inquiries,
        }));
        setIssued({
          name: result.student.name,
          studentId: result.student.studentId,
          email: result.student.email,
          password: result.temporaryPassword,
          demo: Boolean(result.demo),
        });
        setCopied(false);
        startBlank();
      },
    );
  };

  const copyPassword = () => {
    if (!issued) return;
    navigator.clipboard
      ?.writeText(issued.password)
      .then(() => setCopied(true))
      .catch(() => setCopied(false));
  };

  return (
    <section aria-labelledby={`${ids}-title`} className="bg-white p-5 ring-1 ring-gold/50 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <p className="eyebrow text-gold-ink">Onboarding</p>
          <h3 id={`${ids}-title`} className="mt-2 font-display text-3xl font-semibold text-heritage">
            Onboard a student
          </h3>
          <p className="mt-1 text-[13px] leading-6 text-ink-muted">
            Creates the student’s account and enrolment with the suite’s roadmap, and issues a temporary password to share privately.
          </p>
        </div>
        <button type="button" onClick={onClose} className={miniButton("outline")}>
          <X aria-hidden className="size-3.5" />
          Close
        </button>
      </div>

      {issued && (
        <div role="status" className="mt-6 bg-heritage p-5 text-ivory ring-1 ring-gold/40 sm:p-6">
          <p className="flex items-center gap-2 text-[13px] font-semibold text-gold-soft">
            <KeyRound aria-hidden className="size-4" />
            Sign-in details for {issued.name}
          </p>
          <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="min-w-0">
              <dt className="text-[10.5px] uppercase tracking-[0.16em] text-ivory/55">Student ID</dt>
              <dd className="mt-0.5 font-mono text-[14px]">{issued.studentId}</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[10.5px] uppercase tracking-[0.16em] text-ivory/55">Email</dt>
              <dd className="mt-0.5 break-all text-[14px]">{issued.email}</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[10.5px] uppercase tracking-[0.16em] text-ivory/55">Temporary password</dt>
              <dd className="mt-0.5 flex items-center gap-2">
                <code className="font-mono text-[14px] text-gold-soft">{issued.password}</code>
                <button
                  type="button"
                  onClick={copyPassword}
                  aria-label={copied ? "Temporary password copied" : "Copy the temporary password"}
                  className="grid size-8 place-items-center rounded-[2px] text-ivory/80 ring-1 ring-inset ring-ivory/25 transition-colors hover:text-gold-soft hover:ring-gold-soft"
                >
                  {copied ? <Check aria-hidden className="size-3.5" /> : <Copy aria-hidden className="size-3.5" />}
                </button>
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-[12px] leading-5 text-ivory/65">
            {issued.demo
              ? "Demonstration: no account was created, so these details will not sign in."
              : "Shown once only. Share it privately; the student is asked to choose a new password after signing in."}
          </p>
        </div>
      )}

      {prefill && (
        <p className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 bg-parchment px-4 py-3 text-[12.5px] leading-5 text-ink ring-1 ring-inset ring-hairline-gold">
          <span>
            From application <span className="font-mono text-gold-ink">{prefill.inquiryReference}</span>, which will be marked Admitted.
          </span>
          <button type="button" onClick={startBlank} className="font-semibold text-heritage underline decoration-gold underline-offset-4 sm:ml-auto">
            Start blank
          </button>
        </p>
      )}

      <form key={formKey} onSubmit={submit} className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        <Field id={`${ids}-name`} label="Full name" required>
          <input
            id={`${ids}-name`}
            name="fullName"
            required
            minLength={2}
            maxLength={120}
            autoComplete="off"
            defaultValue={prefill?.fullName ?? ""}
            className={inputClasses()}
          />
        </Field>
        <Field id={`${ids}-email`} label="Email" required>
          <input
            id={`${ids}-email`}
            name="email"
            type="email"
            required
            maxLength={160}
            autoComplete="off"
            defaultValue={prefill?.email ?? ""}
            className={inputClasses()}
          />
        </Field>
        <Field id={`${ids}-suite`} label="Suite (syllabus)" required>
          <select id={`${ids}-suite`} name="syllabusCode" required defaultValue={prefill?.syllabusCode ?? ""} className={inputClasses()}>
            <option value="" disabled>
              Choose a suite
            </option>
            {groups.map((group) => (
              <optgroup key={group.trackId} label={group.trackTitle}>
                {group.options.map((option) => (
                  <option key={option.code} value={option.code}>
                    {option.code} · {option.title}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>
        <Field id={`${ids}-zone`} label="Time zone" hint="IANA name, e.g. Europe/London" required>
          <input
            id={`${ids}-zone`}
            name="timezone"
            list={`${ids}-zones`}
            required
            maxLength={64}
            autoComplete="off"
            spellCheck={false}
            defaultValue={prefill?.timezone || defaults.timezone}
            className={inputClasses()}
          />
          <datalist id={`${ids}-zones`}>
            {ZONES.map((zone) => (
              <option key={zone} value={zone} />
            ))}
          </datalist>
        </Field>
        <Field id={`${ids}-phone`} label="WhatsApp or phone" hint="Optional">
          <input
            id={`${ids}-phone`}
            name="phone"
            type="tel"
            maxLength={24}
            autoComplete="off"
            defaultValue={prefill?.phone ?? ""}
            className={inputClasses()}
          />
        </Field>
        <Field id={`${ids}-faculty`} label="Faculty" required>
          <input
            id={`${ids}-faculty`}
            name="facultyName"
            required
            maxLength={160}
            autoComplete="off"
            defaultValue={defaults.facultyName}
            className={inputClasses()}
          />
        </Field>
        <div className="md:col-span-2">
          <button type="submit" disabled={busy} className={buttonClasses("primary", "md")}>
            {busy && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
            Create account &amp; enrolment
          </button>
        </div>
      </form>
    </section>
  );
}

/* ── Student card ───────────────────────────────────────────────────── */

function StudentCard({ student, open, onToggle }: { student: AdminStudent; open: boolean; onToggle: () => void }) {
  const pending = student.sessions.filter((session) => session.reschedule?.status === "PENDING").length;
  const panelId = `student-${student.studentId}`;

  return (
    <article className="bg-white ring-1 ring-hairline-gold">
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex w-full flex-col gap-4 p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold sm:flex-row sm:items-center sm:p-6"
        >
          <span className="min-w-0 flex-1">
            <span className="block font-mono text-[12px] tracking-[0.08em] text-gold-ink">{student.studentId}</span>
            <span className="mt-1 block font-display text-2xl font-semibold text-heritage">{student.name}</span>
            <span className="mt-0.5 block text-[12.5px] leading-5 text-ink-muted">
              {student.syllabusCode ? `${student.syllabusTitle ?? student.syllabusCode} · ${student.syllabusCode}` : "No active enrolment"}
            </span>
          </span>
          <span className="flex flex-wrap items-center gap-4">
            {pending > 0 && <StatusBadge kind="reschedule" status="PENDING" />}
            {student.retainer && <RetainerMeter retainer={student.retainer} />}
            <ChevronDown aria-hidden className={cn("size-5 shrink-0 text-gold-ink transition-transform duration-300", open && "rotate-180")} />
          </span>
        </button>
      </h3>

      {open && (
        <div id={panelId} className="border-t border-hairline px-5 pb-6 pt-5 sm:px-6">
          <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-3">
            <Meta label="Email">
              <a href={`mailto:${student.email}`} className="break-all underline decoration-gold/60 underline-offset-4 hover:decoration-gold">
                {student.email}
              </a>
            </Meta>
            <Meta label="Time zone">{student.timezone.replace(/_/g, " ")}</Meta>
            <Meta label="Faculty">{student.facultyName ?? "—"}</Meta>
          </dl>
          <div className="mt-6 grid grid-cols-1 gap-8 xl:grid-cols-2">
            <RoadmapEditor student={student} />
            <SessionsEditor student={student} />
          </div>
        </div>
      )}
    </article>
  );
}

function RetainerMeter({ retainer }: { retainer: CanvasRetainer }) {
  return (
    <span className="flex w-44 flex-col gap-1.5">
      <span className="text-[11.5px] text-ink-muted">
        Session <span className="font-semibold tabular-nums text-heritage">{retainer.current}</span> of {retainer.size} in retainer
      </span>
      <span aria-hidden className="flex gap-0.5">
        {Array.from({ length: retainer.size }, (_, index) => (
          <span
            key={index}
            className={cn(
              "h-1.5 flex-1 rounded-full",
              index < retainer.used ? "bg-heritage" : index === retainer.used ? "bg-gold" : "bg-hairline",
            )}
          />
        ))}
      </span>
    </span>
  );
}

function RoadmapEditor({ student }: { student: AdminStudent }) {
  const { act, busy, setData } = useAdmin();
  const headingId = `roadmap-${student.studentId}`;

  const setWeek = (week: CanvasWeek, status: WeekStatus) =>
    act<{ studentId: string; week: number; status: WeekStatus }>(
      { action: "enrollment.week", studentId: student.studentId, week: week.week, status },
      `Week ${week.week} marked ${(WEEK_OPTIONS.find((option) => option.value === status)?.label ?? status).toLowerCase()}.`,
      (result) =>
        updateStudent(setData, result.studentId, (current) => ({
          ...current,
          weeks: current.weeks.map((item) => (item.week === result.week ? { ...item, status: result.status } : item)),
        })),
    );

  return (
    <section aria-labelledby={headingId} className="min-w-0">
      <h4 id={headingId} className="font-display text-xl font-semibold text-heritage">
        {student.weeks.length ? `${student.weeks.length}-week roadmap` : "Roadmap"}
      </h4>
      {student.weeks.length === 0 ? (
        <p className="mt-2 text-[13px] text-ink-muted">No roadmap yet. It is created with the student’s enrolment.</p>
      ) : (
        <ol className="mt-3 space-y-2">
          {student.weeks.map((week) => {
            const selectId = `${headingId}-week-${week.week}`;
            return (
              <li key={week.week} className="flex flex-wrap items-center gap-x-3 gap-y-2 bg-ivory px-3 py-2.5 ring-1 ring-inset ring-hairline">
                <label htmlFor={selectId} className="flex min-w-0 flex-1 items-baseline gap-3">
                  <span className="w-16 shrink-0 font-display text-[0.95rem] font-semibold text-gold-ink">Week {week.week}</span>
                  <span className="min-w-0 text-[13px] leading-snug text-heritage">{week.title}</span>
                </label>
                <select
                  id={selectId}
                  value={week.status}
                  disabled={busy}
                  onChange={(event) => void setWeek(week, event.target.value as WeekStatus)}
                  className={compactSelect}
                >
                  {WEEK_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

/* ── Sessions ───────────────────────────────────────────────────────── */

function SessionsEditor({ student }: { student: AdminStudent }) {
  const { act, busy, setData } = useAdmin();
  const headingId = `sessions-${student.studentId}`;
  const inputId = `${headingId}-new`;
  const sessions = [...student.sessions].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const nextNumber = student.sessions.reduce((max, session) => Math.max(max, session.number), 0) + 1;

  const schedule = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const startsAt = toIso(String(new FormData(form).get("startsAt") ?? ""));
    if (!startsAt) return;
    const ok = await act<{ studentId: string; session: AdminSession }>(
      { action: "session.create", studentId: student.studentId, startsAt, number: nextNumber },
      (result) => `Session ${result.session.number} scheduled for ${result.session.startsLabel}.`,
      (result) =>
        updateStudent(setData, result.studentId, (current) => ({ ...current, sessions: [...current.sessions, result.session] })),
    );
    if (ok) form.reset();
  };

  return (
    <section aria-labelledby={headingId} className="min-w-0">
      <h4 id={headingId} className="font-display text-xl font-semibold text-heritage">
        Sessions
      </h4>
      {sessions.length === 0 ? (
        <p className="mt-2 text-[13px] text-ink-muted">No sessions yet.</p>
      ) : (
        <ol className="mt-3 space-y-3">
          {sessions.map((session) => (
            <SessionRow key={session.id} student={student} session={session} />
          ))}
        </ol>
      )}

      {student.retainer && (
        <form onSubmit={schedule} className="mt-5 bg-ivory p-4 ring-1 ring-inset ring-hairline-gold">
          <label htmlFor={inputId} className="text-[12.5px] font-semibold text-heritage">
            Schedule session {nextNumber}
          </label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input id={inputId} name="startsAt" type="datetime-local" required className={compactField} />
            <button type="submit" disabled={busy} className={miniButton("solid", "shrink-0")}>
              <CalendarPlus aria-hidden className="size-3.5" />
              Schedule
            </button>
          </div>
          <p className="mt-2 text-[11.5px] leading-5 text-ink-muted">
            Enter the time as it reads on this device. The student sees it in their own time zone.
          </p>
        </form>
      )}
    </section>
  );
}

function SessionRow({ student, session }: { student: AdminStudent; session: AdminSession }) {
  const { act, busy, setData } = useAdmin();
  const [newTime, setNewTime] = useState("");
  const ids = useId();

  const update = (fields: Record<string, unknown>, success: string, decision: RescheduleStatus | null) =>
    act<{ sessionId: string; patch: Partial<AdminSession> }>(
      { action: "session.update", sessionId: session.id, ...fields },
      success,
      (result) =>
        updateStudent(setData, student.studentId, (current) => {
          const before = current.sessions.find((item) => item.id === result.sessionId);
          if (!before) return current;
          const after = mergeSession(before, result.patch, decision);
          return {
            ...current,
            sessions: current.sessions.map((item) => (item.id === result.sessionId ? after : item)),
            retainer: adjustRetainer(current.retainer, before.status, after.status),
          };
        }),
    );

  const decide = (decision: "APPROVED" | "DECLINED") => {
    const newStartsAt = decision === "APPROVED" ? toIso(newTime) : null;
    void update(
      { reschedule: decision, ...(newStartsAt ? { newStartsAt } : {}) },
      decision === "APPROVED" ? `Reschedule approved for session ${session.number}.` : `Reschedule declined for session ${session.number}.`,
      decision,
    );
  };

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void update(
      {
        status: String(form.get("status") ?? session.status),
        directorNotes: String(form.get("directorNotes") ?? ""),
        recordingUrl: String(form.get("recordingUrl") ?? ""),
      },
      `Session ${session.number} saved.`,
      null,
    );
  };

  return (
    <li className="bg-white p-4 ring-1 ring-inset ring-hairline">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-display text-lg font-semibold text-heritage">Session {session.number}</span>
        <StatusBadge kind="session" status={session.status} />
        {session.reschedule && session.reschedule.status !== "PENDING" && <StatusBadge kind="reschedule" status={session.reschedule.status} />}
      </div>
      <p className="mt-1 text-[12.5px] text-ink-muted">{session.startsLabel}</p>
      {session.recordingUrl && (
        <a
          href={session.recordingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-heritage underline decoration-gold/60 underline-offset-4"
        >
          <ExternalLink aria-hidden className="size-3.5" />
          Session recording
        </a>
      )}

      {session.reschedule?.status === "PENDING" && (
        <div className="mt-3 bg-parchment p-3.5 ring-1 ring-inset ring-hairline-gold">
          <p className="text-[12.5px] font-semibold text-heritage">Reschedule requested</p>
          <p className="mt-1 text-[12.5px] leading-5 text-ink">
            <span className="text-ink-muted">Preferred times: </span>
            {session.reschedule.preferredTimes}
          </p>
          {session.reschedule.reason && (
            <p className="mt-1 text-[12.5px] leading-5 text-ink">
              <span className="text-ink-muted">Reason: </span>
              {session.reschedule.reason}
            </p>
          )}
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <label htmlFor={`${ids}-time`} className={smallLabel}>
                New date and time (optional, this device’s time)
              </label>
              <input
                id={`${ids}-time`}
                type="datetime-local"
                value={newTime}
                onChange={(event) => setNewTime(event.target.value)}
                className={cn(compactField, "mt-1")}
              />
            </div>
            <div className="flex shrink-0 gap-2">
              <button type="button" disabled={busy} onClick={() => decide("APPROVED")} className={miniButton("solid")}>
                <Check aria-hidden className="size-3.5" />
                Approve
              </button>
              <button type="button" disabled={busy} onClick={() => decide("DECLINED")} className={miniButton("danger")}>
                <X aria-hidden className="size-3.5" />
                Decline
              </button>
            </div>
          </div>
        </div>
      )}

      <details className="group mt-3">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 text-[12px] font-semibold text-heritage [&::-webkit-details-marker]:hidden">
          <ChevronDown aria-hidden className="size-3.5 text-gold-ink transition-transform group-open:rotate-180" />
          Outcome, notes and recording
        </summary>
        <form onSubmit={save} className="mt-3 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor={`${ids}-status`} className={smallLabel}>
                Outcome
              </label>
              <select id={`${ids}-status`} name="status" defaultValue={session.status} className={cn(compactSelect, "mt-1 w-full")}>
                {SESSION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-0">
              <label htmlFor={`${ids}-recording`} className={smallLabel}>
                Recording link (https)
              </label>
              <input
                id={`${ids}-recording`}
                name="recordingUrl"
                type="url"
                inputMode="url"
                placeholder="https://"
                defaultValue={session.recordingUrl ?? ""}
                className={cn(compactField, "mt-1")}
              />
            </div>
          </div>
          <div>
            <label htmlFor={`${ids}-notes`} className={smallLabel}>
              Director’s notes (shared with the student)
            </label>
            <textarea
              id={`${ids}-notes`}
              name="directorNotes"
              rows={3}
              maxLength={4000}
              defaultValue={session.directorNotes ?? ""}
              className={cn(compactField, "mt-1 resize-y")}
            />
          </div>
          <button type="submit" disabled={busy} className={miniButton("solid")}>
            Save session
          </button>
        </form>
      </details>
    </li>
  );
}
