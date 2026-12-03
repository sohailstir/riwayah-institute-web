"use client";

import { Headphones, PencilLine } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { useAdmin } from "@/components/admin/AdminContext";
import { compactField, EmptyState, FilterBar, miniButton, PanelHeading } from "@/components/admin/AdminUI";
import { StatusBadge } from "@/components/lms/StatusBadge";
import { cn } from "@/lib/cn";
import type { AdminSubmission } from "@/lib/lms-types";

type Filter = "AWAITING" | "REVIEWED" | "ALL";

/** Practice recordings from students' Practice Studios, with faculty feedback. */
export function RecordingsPanel() {
  const { data } = useAdmin();
  const awaiting = data.submissions.filter((submission) => !submission.facultyFeedback);
  const reviewed = data.submissions.filter((submission) => submission.facultyFeedback);
  const [filter, setFilter] = useState<Filter>(() => (awaiting.length ? "AWAITING" : "ALL"));
  const list = filter === "AWAITING" ? awaiting : filter === "REVIEWED" ? reviewed : data.submissions;

  return (
    <div className="space-y-8">
      <PanelHeading
        eyebrow="Practice recordings"
        title="Recordings for review"
        description="Recordings submitted from students’ Practice Studios. Your feedback appears in the student’s Canvas as soon as it is saved."
      />

      <FilterBar
        label="Filter recordings"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "AWAITING", label: "Awaiting review", count: awaiting.length },
          { value: "REVIEWED", label: "Reviewed", count: reviewed.length },
          { value: "ALL", label: "All", count: data.submissions.length },
        ]}
      />

      {list.length === 0 ? (
        <EmptyState title={filter === "AWAITING" ? "Every recording has been reviewed." : "No recordings here."}>
          New recordings from the Practice Studio appear in this list.
        </EmptyState>
      ) : (
        <ul className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {list.map((submission) => (
            <li key={submission.id} className="min-w-0">
              <SubmissionCard submission={submission} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SubmissionCard({ submission }: { submission: AdminSubmission }) {
  const { act, busy, setData, demo } = useAdmin();
  const [editing, setEditing] = useState(!submission.facultyFeedback);
  const [draft, setDraft] = useState(submission.facultyFeedback ?? "");
  const id = useId();

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = await act<{ submissionId: string; facultyFeedback: string }>(
      { action: "submission.feedback", submissionId: submission.id, feedback: draft },
      `Feedback saved for ${submission.studentName}.`,
      (result) =>
        setData((current) => ({
          ...current,
          submissions: current.submissions.map((item) =>
            item.id === result.submissionId ? { ...item, facultyFeedback: result.facultyFeedback } : item,
          ),
        })),
    );
    if (ok) setEditing(false);
  };

  return (
    <article className="flex h-full flex-col bg-white p-5 ring-1 ring-hairline-gold sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] text-ink-muted">
            <span className="font-semibold text-heritage">{submission.studentName}</span> ·{" "}
            <span className="font-mono">{submission.studentId}</span>
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold leading-snug text-heritage">{submission.moduleTitle}</h3>
          <p className="mt-0.5 text-[12px] text-ink-muted">Submitted {submission.submittedLabel}</p>
        </div>
        <StatusBadge kind="submission" status={submission.facultyFeedback ? "REVIEWED" : "AWAITING"} />
      </div>

      {submission.studentNote && (
        <p className="mt-4 border-l-2 border-gold/60 bg-ivory px-4 py-3 text-[13px] italic leading-6 text-ink">{submission.studentNote}</p>
      )}

      <div className="mt-4">
        {submission.audioUrl ? (
          <audio controls preload="none" src={submission.audioUrl} className="w-full">
            Your browser cannot play this recording.
          </audio>
        ) : (
          <p className="flex items-center gap-2 bg-parchment px-4 py-3 text-[12.5px] text-ink-muted ring-1 ring-inset ring-hairline">
            <Headphones aria-hidden className="size-4 shrink-0 text-gold-ink" />
            {demo ? "Sample recordings are not included in the demonstration." : "This recording is not available."}
          </p>
        )}
      </div>

      <div className="mt-5 border-t border-hairline pt-4">
        {!editing && submission.facultyFeedback ? (
          <>
            <p className="text-[10.5px] uppercase tracking-[0.16em] text-ink-muted">Faculty feedback</p>
            <p className="mt-1 whitespace-pre-line text-[13.5px] leading-6 text-ink">{submission.facultyFeedback}</p>
            <button
              type="button"
              onClick={() => {
                setDraft(submission.facultyFeedback ?? "");
                setEditing(true);
              }}
              className={miniButton("outline", "mt-3")}
            >
              <PencilLine aria-hidden className="size-3.5" />
              Edit feedback
            </button>
          </>
        ) : (
          <form onSubmit={save}>
            <label htmlFor={id} className="text-[12.5px] font-semibold text-heritage">
              Feedback for the student
            </label>
            <textarea
              id={id}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              rows={4}
              required
              minLength={2}
              maxLength={4000}
              placeholder="What went well, what to refine, and what to practise before the next session."
              className={cn(compactField, "mt-2 resize-y")}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="submit" disabled={busy || draft.trim().length < 2} className={miniButton("solid")}>
                Save feedback
              </button>
              {submission.facultyFeedback && (
                <button type="button" onClick={() => setEditing(false)} className={miniButton("outline")}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </article>
  );
}
