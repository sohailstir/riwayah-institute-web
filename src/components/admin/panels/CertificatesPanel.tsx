"use client";

import Link from "next/link";
import { Award, ExternalLink, LoaderCircle, ShieldOff, X } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { useAdmin } from "@/components/admin/AdminContext";
import { compactField, EmptyState, FilterBar, Meta, miniButton, PanelHeading } from "@/components/admin/AdminUI";
import { StatusBadge } from "@/components/lms/StatusBadge";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { Field, inputClasses } from "@/components/ui/FormControls";
import { cn } from "@/lib/cn";
import type { AdminCertificate } from "@/lib/lms-types";

type Filter = "ISSUED" | "REVOKED" | "ALL";

const GRADES = ["Distinction", "Merit", "Pass"];

/** Certificates: issuing, revocation and links to the public verification record. */
export function CertificatesPanel() {
  const { data, isDirector } = useAdmin();
  const [filter, setFilter] = useState<Filter>("ALL");
  const [showForm, setShowForm] = useState(false);
  const count = (status: AdminCertificate["status"]) => data.certificates.filter((certificate) => certificate.status === status).length;
  const list = filter === "ALL" ? data.certificates : data.certificates.filter((certificate) => certificate.status === filter);

  return (
    <div className="space-y-8">
      <PanelHeading
        eyebrow="Certificates"
        title="Issued certificates"
        description="Each certificate has a public verification record at /verify, showing what is printed on the certificate and whether it remains valid."
        actions={
          isDirector && !showForm ? (
            <button type="button" onClick={() => setShowForm(true)} className={buttonClasses("primary", "sm")}>
              <Award aria-hidden className="size-4" />
              Issue a certificate
            </button>
          ) : undefined
        }
      />

      {isDirector && showForm && <IssueForm onClose={() => setShowForm(false)} />}

      <FilterBar
        label="Filter certificates"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "ALL", label: "All", count: data.certificates.length },
          { value: "ISSUED", label: "Valid", count: count("ISSUED") },
          { value: "REVOKED", label: "Revoked", count: count("REVOKED") },
        ]}
      />

      {list.length === 0 ? (
        <EmptyState title="No certificates here.">Certificates you issue appear here and in the student’s Canvas.</EmptyState>
      ) : (
        <ul className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {list.map((certificate) => (
            <li key={certificate.certId} className="min-w-0">
              <CertificateCard certificate={certificate} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PublicRecordLink({ certificate }: { certificate: AdminCertificate }) {
  if (certificate.unsaved) {
    return <p className="text-[12px] leading-5 text-ink-muted">Demonstration certificate: not saved, so it has no public record.</p>;
  }
  return (
    <Link href={`/verify/${certificate.certId}`} target="_blank" rel="noopener noreferrer" className={miniButton("outline")}>
      <ExternalLink aria-hidden className="size-3.5" />
      Public record
    </Link>
  );
}

function CertificateCard({ certificate }: { certificate: AdminCertificate }) {
  const { act, busy, setData, isDirector } = useAdmin();
  const [revoking, setRevoking] = useState(false);
  const [reason, setReason] = useState("");
  const id = useId();

  const revoke = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = await act<{ certId: string }>(
      { action: "certificate.revoke", certId: certificate.certId, reason },
      `${certificate.certId} revoked.`,
      (result) =>
        setData((current) => ({
          ...current,
          certificates: current.certificates.map((item) => (item.certId === result.certId ? { ...item, status: "REVOKED" as const } : item)),
        })),
    );
    if (ok) {
      setRevoking(false);
      setReason("");
    }
  };

  return (
    <article className="flex h-full flex-col bg-white p-5 ring-1 ring-hairline-gold sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[13px] tracking-[0.08em] text-gold-ink">{certificate.certId}</p>
          <h3 className="mt-1 font-display text-2xl font-semibold text-heritage">{certificate.studentName}</h3>
          <p className="mt-0.5 text-[13px] leading-5 text-ink-muted">
            {certificate.trackTitle}
            {certificate.syllabusCode ? ` · ${certificate.syllabusCode}` : ""}
          </p>
        </div>
        <StatusBadge kind="certificate" status={certificate.status} />
      </div>

      <dl className="mb-4 mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
        <Meta label="Grade">{certificate.grade}</Meta>
        <Meta label="Completed">{certificate.completionLabel}</Meta>
        <Meta label="Issued by" className="col-span-2 sm:col-span-1">
          {certificate.issuedBy}
        </Meta>
      </dl>

      <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-hairline pt-4">
        <PublicRecordLink certificate={certificate} />
        {isDirector && certificate.status === "ISSUED" && !revoking && (
          <button type="button" onClick={() => setRevoking(true)} className={miniButton("danger")}>
            <ShieldOff aria-hidden className="size-3.5" />
            Revoke
          </button>
        )}
      </div>

      {revoking && (
        <form onSubmit={revoke} className="mt-4 bg-parchment p-4 ring-1 ring-inset ring-oxblood/30">
          <label htmlFor={id} className="text-[12.5px] font-semibold text-oxblood">
            Reason for revocation (shown on the public record)
          </label>
          <textarea
            id={id}
            required
            minLength={3}
            maxLength={300}
            rows={2}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            className={cn(compactField, "mt-2 resize-y")}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="submit" disabled={busy || reason.trim().length < 3} className={miniButton("danger")}>
              Confirm revocation
            </button>
            <button type="button" onClick={() => setRevoking(false)} className={miniButton("outline")}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </article>
  );
}

function IssueForm({ onClose }: { onClose: () => void }) {
  const { data, setData, act, busy, syllabi } = useAdmin();
  const [studentId, setStudentId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [trackTitle, setTrackTitle] = useState("");
  const [syllabusCode, setSyllabusCode] = useState("");
  const [issued, setIssued] = useState<AdminCertificate | null>(null);
  const ids = useId();

  const chooseStudent = (value: string) => {
    setStudentId(value);
    const student = data.students.find((item) => item.studentId === value);
    if (!student) return;
    setStudentName(student.name);
    setTrackTitle(student.trackTitle ?? "");
    setSyllabusCode(student.syllabusCode ?? "");
  };

  const chooseSyllabus = (value: string) => {
    setSyllabusCode(value);
    const option = syllabi.find((item) => item.code === value);
    if (option && !trackTitle) setTrackTitle(option.trackTitle);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const ok = await act<{ certificate: AdminCertificate }>(
      {
        action: "certificate.issue",
        studentId,
        studentName,
        trackTitle,
        syllabusCode,
        grade: String(form.get("grade") ?? ""),
        completionDate: String(form.get("completionDate") ?? ""),
      },
      (result) => `Certificate ${result.certificate.certId} issued to ${result.certificate.studentName}.`,
      (result) => {
        const certificate: AdminCertificate = result.demo ? { ...result.certificate, unsaved: true } : result.certificate;
        setData((current) => ({ ...current, certificates: [certificate, ...current.certificates] }));
        setIssued(certificate);
      },
    );
    if (ok) {
      formElement.reset();
      setStudentId("");
      setStudentName("");
      setTrackTitle("");
      setSyllabusCode("");
    }
  };

  return (
    <section aria-labelledby={`${ids}-title`} className="bg-white p-5 ring-1 ring-gold/50 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <p className="eyebrow text-gold-ink">New certificate</p>
          <h3 id={`${ids}-title`} className="mt-2 font-display text-3xl font-semibold text-heritage">
            Issue a certificate
          </h3>
          <p className="mt-1 text-[13px] leading-6 text-ink-muted">
            Issued in the name of the Academic Director, with a unique certificate ID for public verification.
          </p>
        </div>
        <button type="button" onClick={onClose} className={miniButton("outline")}>
          <X aria-hidden className="size-3.5" />
          Close
        </button>
      </div>

      {issued && (
        <div role="status" className="mt-6 flex flex-col gap-3 bg-heritage p-5 text-ivory ring-1 ring-gold/40 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] leading-6">
            Certificate <span className="font-mono text-gold-soft">{issued.certId}</span> issued to {issued.studentName}.
          </p>
          {!issued.unsaved && (
            <Link
              href={`/verify/${issued.certId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-gold-soft underline decoration-gold/50 underline-offset-4"
            >
              <ExternalLink aria-hidden className="size-3.5" />
              View the public record
            </Link>
          )}
        </div>
      )}

      <form onSubmit={submit} className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        <Field id={`${ids}-student`} label="Student" hint="Optional: fills the fields below">
          <select id={`${ids}-student`} value={studentId} onChange={(event) => chooseStudent(event.target.value)} className={inputClasses()}>
            <option value="">Not in the student register</option>
            {data.students.map((student) => (
              <option key={student.studentId} value={student.studentId}>
                {student.name} · {student.studentId}
              </option>
            ))}
          </select>
        </Field>
        <Field id={`${ids}-name`} label="Name as printed" required>
          <input
            id={`${ids}-name`}
            required
            minLength={2}
            maxLength={120}
            autoComplete="off"
            value={studentName}
            onChange={(event) => setStudentName(event.target.value)}
            className={inputClasses()}
          />
        </Field>
        <Field id={`${ids}-track`} label="Programme completed" required>
          <input
            id={`${ids}-track`}
            required
            minLength={3}
            maxLength={200}
            autoComplete="off"
            value={trackTitle}
            onChange={(event) => setTrackTitle(event.target.value)}
            className={inputClasses()}
          />
        </Field>
        <Field id={`${ids}-suite`} label="Suite" hint="Optional">
          <select id={`${ids}-suite`} value={syllabusCode} onChange={(event) => chooseSyllabus(event.target.value)} className={inputClasses()}>
            <option value="">No suite code</option>
            {syllabi.map((option) => (
              <option key={option.code} value={option.code}>
                {option.code} · {option.title}
              </option>
            ))}
          </select>
        </Field>
        <Field id={`${ids}-grade`} label="Grade" required>
          <input id={`${ids}-grade`} name="grade" required maxLength={60} list={`${ids}-grades`} autoComplete="off" className={inputClasses()} />
          <datalist id={`${ids}-grades`}>
            {GRADES.map((grade) => (
              <option key={grade} value={grade} />
            ))}
          </datalist>
        </Field>
        <Field id={`${ids}-completed`} label="Completion date" required>
          <input id={`${ids}-completed`} name="completionDate" type="date" required className={inputClasses()} />
        </Field>
        <div className="md:col-span-2">
          <button type="submit" disabled={busy} className={buttonClasses("primary", "md")}>
            {busy && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
            Issue certificate
          </button>
        </div>
      </form>
    </section>
  );
}
