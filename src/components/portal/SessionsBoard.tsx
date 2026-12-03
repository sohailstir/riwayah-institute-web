"use client";

import { CircleAlert, LoaderCircle, Video, X } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { LocalTime } from "@/components/lms/LocalTime";
import { StatusBadge } from "@/components/lms/StatusBadge";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { Field, inputClasses } from "@/components/ui/FormControls";
import { postJson } from "@/lib/client-api";
import type { CanvasSession } from "@/lib/lms-types";

interface SessionsBoardProps {
  sessions: CanvasSession[];
  timeZone: string;
  noticeHours: number;
  policyCode: string;
  directorEmail: string;
  demo: boolean;
  /** Server render time, so server and client classify sessions identically. */
  renderedAt: number;
}

type RescheduleResponse = { reschedule: NonNullable<CanvasSession["reschedule"]>; demo?: boolean };

/** Upcoming and past sessions, with reschedule requests under the notice policy. */
export function SessionsBoard({ sessions: initial, timeZone, noticeHours, policyCode, directorEmail, demo, renderedAt }: SessionsBoardProps) {
  const [sessions, setSessions] = useState(initial);
  const [active, setActive] = useState<CanvasSession | null>(null);
  const [insideWindow, setInsideWindow] = useState(false);
  const [preferredTimes, setPreferredTimes] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const upcoming = sessions
    .filter((session) => session.status === "SCHEDULED" && new Date(session.startsAt).getTime() + session.durationMinutes * 60_000 > renderedAt)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const past = sessions.filter((session) => !upcoming.includes(session)).sort((a, b) => b.startsAt.localeCompare(a.startsAt));

  const open = (session: CanvasSession) => {
    setActive(session);
    setInsideWindow((new Date(session.startsAt).getTime() - Date.now()) / 3_600_000 < noticeHours);
    setPreferredTimes("");
    setReason("");
    setError(null);
    dialogRef.current?.showModal();
  };

  const close = () => dialogRef.current?.close();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!active) return;
    setPending(true);
    setError(null);
    const result = await postJson<RescheduleResponse>("/api/portal/reschedule", { sessionId: active.id, preferredTimes, reason });
    setPending(false);
    if (!result.ok) {
      if (result.error === "inside-notice-window") setInsideWindow(true);
      setError(result.message);
      return;
    }
    setSessions((previous) => previous.map((session) => (session.id === active.id ? { ...session, reschedule: result.data.reschedule } : session)));
    setConfirmation(
      result.data.demo
        ? `Session ${active.number}: request simulated (demonstration). Nothing has been sent.`
        : `Session ${active.number}: your request has been sent to the Admissions Desk.`,
    );
    close();
  };

  const mailto = active
    ? `mailto:${directorEmail}?subject=${encodeURIComponent(`Session ${active.number}: request under ${policyCode}`)}`
    : `mailto:${directorEmail}`;

  return (
    <div className="space-y-12">
      {confirmation && (
        <p role="status" className="bg-white p-4 text-[0.9rem] text-heritage ring-1 ring-gold/50">
          {confirmation}
        </p>
      )}

      <section aria-labelledby="upcoming-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-gold-ink">Executive schedule</p>
            <h2 id="upcoming-title" className="mt-2 font-display text-3xl font-semibold text-heritage">
              Upcoming sessions
            </h2>
          </div>
          <p className="max-w-md text-[12.5px] leading-5 text-ink-muted">
            Times shown in {timeZone.replace(/_/g, " ")}. Sessions may be moved with at least {noticeHours} hours’ notice ({policyCode}).
          </p>
        </div>

        {upcoming.length === 0 ? (
          <p className="mt-6 bg-white p-6 text-ink-muted ring-1 ring-hairline-gold">No sessions are scheduled yet.</p>
        ) : (
          <ol className="mt-6 space-y-3">
            {upcoming.map((session) => (
              <li key={session.id} className="flex flex-col gap-4 bg-white p-5 ring-1 ring-hairline-gold sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="flex items-start gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-parchment font-display text-xl text-heritage ring-1 ring-inset ring-hairline-gold">
                    {session.number}
                  </span>
                  <div>
                    <LocalTime iso={session.startsAt} label={session.startsLabel} timeZone={timeZone} className="block font-display text-xl text-heritage" />
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-[12px] text-ink-muted">
                      {session.durationMinutes} minutes · Session {session.number}
                      {session.reschedule && <StatusBadge kind="reschedule" status={session.reschedule.status} />}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a href={session.meetingLink} target="_blank" rel="noopener noreferrer" className={buttonClasses("primary", "sm")}>
                    <Video aria-hidden className="size-3.5" />
                    Classroom
                  </a>
                  <button
                    type="button"
                    onClick={() => open(session)}
                    disabled={session.reschedule?.status === "PENDING"}
                    className={buttonClasses("outline", "sm")}
                  >
                    {session.reschedule?.status === "PENDING" ? "Requested" : "Reschedule"}
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section aria-labelledby="history-title">
        <h2 id="history-title" className="font-display text-3xl font-semibold text-heritage">
          Session history
        </h2>
        {past.length === 0 ? (
          <p className="mt-4 text-ink-muted">Completed sessions and the Director’s notes will appear here.</p>
        ) : (
          <ol className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {past.map((session) => (
              <li key={session.id} className="bg-white p-5 ring-1 ring-hairline-gold sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-xl font-semibold text-heritage">Session {session.number}</p>
                    <p className="text-[12px] text-ink-muted">{session.startsLabel}</p>
                  </div>
                  <StatusBadge kind="session" status={session.status} />
                </div>
                {session.directorNotes && (
                  <div className="mt-4 border-l-2 border-gold pl-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-ink">Notes from faculty</p>
                    <p className="mt-1 text-[0.92rem] leading-6 text-ink">{session.directorNotes}</p>
                  </div>
                )}
                {session.recordingUrl ? (
                  <a
                    href={session.recordingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-block text-[12px] font-semibold uppercase tracking-[0.16em] text-heritage underline decoration-gold underline-offset-4"
                  >
                    Watch the recording
                  </a>
                ) : (
                  <p className="mt-4 text-[12px] italic text-ink-muted">
                    {demo ? "Session recordings are not included in the demonstration." : "No recording for this session."}
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>

      <dialog
        ref={dialogRef}
        aria-labelledby="reschedule-title"
        className="m-auto w-[min(34rem,calc(100vw-2rem))] bg-ivory p-0 text-ink shadow-2xl ring-1 ring-gold/40 backdrop:bg-forest/60 backdrop:backdrop-blur-sm"
      >
        {active && (
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-gold-ink">{policyCode}</p>
                <h2 id="reschedule-title" className="mt-2 font-display text-3xl font-semibold text-heritage">
                  Reschedule session {active.number}
                </h2>
                <p className="mt-1 text-[13px] text-ink-muted">Currently {active.startsLabel}</p>
              </div>
              <button type="button" onClick={close} aria-label="Close" className="grid size-9 place-items-center rounded-full text-ink-muted ring-1 ring-inset ring-hairline hover:text-heritage">
                <X aria-hidden className="size-4" />
              </button>
            </div>

            {insideWindow ? (
              <div className="mt-6 space-y-4">
                <p className="flex items-start gap-3 bg-white p-4 text-[0.92rem] leading-6 text-ink ring-1 ring-inset ring-oxblood/30">
                  <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-oxblood" />
                  This session begins in less than {noticeHours} hours. Under {policyCode}, changes within this window are counted as
                  delivered and cannot be made online.
                </p>
                <p className="text-[0.9rem] leading-6 text-ink-muted">
                  In cases of illness, bereavement or genuine emergency, the Office of the Director may grant an exception.
                </p>
                <div className="flex flex-wrap gap-3">
                  <a href={mailto} className={buttonClasses("primary", "sm")}>
                    Write to the Office of the Director
                  </a>
                  <button type="button" onClick={close} className={buttonClasses("outline", "sm")}>
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-6 space-y-5">
                <Field id="reschedule-times" label="Preferred alternative times" hint="In your time zone" required>
                  <textarea
                    id="reschedule-times"
                    rows={3}
                    maxLength={300}
                    required
                    value={preferredTimes}
                    onChange={(event) => setPreferredTimes(event.target.value)}
                    placeholder="e.g. Thursday after 18:00, or Saturday morning"
                    className={inputClasses()}
                  />
                </Field>
                <Field id="reschedule-reason" label="Reason" hint="Optional">
                  <textarea
                    id="reschedule-reason"
                    rows={2}
                    maxLength={600}
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    className={inputClasses()}
                  />
                </Field>
                {error && (
                  <p role="alert" className="text-[13px] text-oxblood">
                    {error}
                  </p>
                )}
                <div className="flex flex-wrap gap-3">
                  <button type="submit" disabled={pending} className={buttonClasses("primary", "sm")}>
                    {pending && <LoaderCircle aria-hidden className="size-3.5 animate-spin" />}
                    Send request
                  </button>
                  <button type="button" onClick={close} className={buttonClasses("outline", "sm")}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
