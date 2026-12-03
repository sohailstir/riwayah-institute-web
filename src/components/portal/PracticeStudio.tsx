"use client";

import { CircleAlert, CircleCheck, LoaderCircle, Mic, Square, Upload } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { Field, inputClasses } from "@/components/ui/FormControls";
import { cn } from "@/lib/cn";
import type { CanvasSubmission } from "@/lib/lms-types";

interface PracticeStudioProps {
  initialSubmissions: CanvasSubmission[];
  modules: string[];
  defaultModule: string;
  demo: boolean;
}

type RecorderState = "idle" | "requesting" | "recording" | "ready";
type Notice = { tone: "success" | "error"; text: string } | null;

const MAX_SECONDS = 240;
const MAX_BYTES = 4 * 1024 * 1024;
const MIME_CANDIDATES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];

const extensionFor = (type: string) => (type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm");
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** Record or upload a practice recording, and review faculty feedback. */
export function PracticeStudio({ initialSubmissions, modules, defaultModule, demo }: PracticeStudioProps) {
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [moduleTitle, setModuleTitle] = useState(defaultModule);
  const [note, setNote] = useState("");
  const [state, setState] = useState<RecorderState>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [clip, setClip] = useState<{ blob: Blob; url: string; name: string } | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [uploading, setUploading] = useState(false);
  const [localAudio, setLocalAudio] = useState<Record<string, string>>({});

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number>(0);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = urlsRef.current;
    return () => {
      window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const acceptClip = (blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob);
    urlsRef.current.push(url);
    setClip({ blob, url, name });
    setState("ready");
  };

  const stopRecording = () => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  };

  const startRecording = async () => {
    setNotice(null);
    if (typeof window === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setNotice({ tone: "error", text: "Recording is not supported in this browser. Please upload a recording instead." });
      return;
    }
    setState("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      streamRef.current = stream;
      const mimeType = MIME_CANDIDATES.find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        window.clearInterval(timerRef.current);
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        const type = recorder.mimeType || mimeType || "audio/webm";
        acceptClip(new Blob(chunksRef.current, { type }), `practice-recording.${extensionFor(type)}`);
      };
      recorder.start(250);
      recorderRef.current = recorder;
      const started = Date.now();
      setElapsed(0);
      timerRef.current = window.setInterval(() => {
        const seconds = Math.floor((Date.now() - started) / 1000);
        setElapsed(seconds);
        if (seconds >= MAX_SECONDS) stopRecording();
      }, 250);
      setState("recording");
    } catch (error) {
      setState("idle");
      const denied = error instanceof DOMException && (error.name === "NotAllowedError" || error.name === "SecurityError");
      setNotice({
        tone: "error",
        text: denied
          ? "Microphone access was declined. Allow it in your browser’s site settings, or upload a recording."
          : "No microphone could be opened. Please check your device, or upload a recording.",
      });
    }
  };

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setNotice(null);
    if (!file.type.startsWith("audio/")) return setNotice({ tone: "error", text: "Please choose an audio file." });
    if (file.size > MAX_BYTES) return setNotice({ tone: "error", text: "Recordings must be under 4 MB (about four minutes)." });
    acceptClip(file, file.name);
  };

  const submit = async () => {
    if (!clip) return;
    if (clip.blob.size > MAX_BYTES) {
      setNotice({ tone: "error", text: "This recording is over 4 MB. Please record a shorter take." });
      return;
    }
    if (demo) {
      // In the demonstration a visitor's voice never leaves the browser.
      const id = `demo-local-${Date.now()}`;
      setLocalAudio((previous) => ({ ...previous, [id]: clip.url }));
      setSubmissions((previous) => [
        {
          id,
          moduleTitle,
          submittedLabel: "Just now",
          studentNote: note.trim(),
          facultyFeedback: null,
          reviewedBy: null,
          reviewedLabel: null,
          audioUrl: null,
        },
        ...previous,
      ]);
      setClip(null);
      setNote("");
      setState("idle");
      setNotice({
        tone: "success",
        text: "Submitted (demonstration): you can play it back below. It stays in this browser and has not been sent or saved.",
      });
      return;
    }
    setUploading(true);
    setNotice(null);
    const form = new FormData();
    form.append("audio", clip.blob, clip.name);
    form.append("moduleTitle", moduleTitle);
    form.append("note", note);
    try {
      const response = await fetch("/api/portal/submissions", { method: "POST", body: form });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; demo?: boolean; message?: string; submission?: CanvasSubmission };
      if (response.ok && data.ok && data.submission) {
        const submission = data.submission;
        if (!submission.audioUrl) setLocalAudio((previous) => ({ ...previous, [submission.id]: clip.url }));
        setSubmissions((previous) => [submission, ...previous]);
        setClip(null);
        setNote("");
        setState("idle");
        setNotice({
          tone: "success",
          text: data.demo
            ? "Submitted (demonstration): you can play it back below, but it has not been saved."
            : "Submitted. Your instructor will review it before your next session.",
        });
      } else {
        setNotice({ tone: "error", text: data.message ?? "The recording could not be submitted. Please try again." });
      }
    } catch {
      setNotice({ tone: "error", text: "We could not reach the server. Please check your connection and try again." });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <section aria-labelledby="studio-record" className="min-w-0 self-start bg-white p-6 ring-1 ring-hairline-gold sm:p-8">
        <p className="eyebrow text-gold-ink">Acoustic & Recitation Practice Studio</p>
        <h2 id="studio-record" className="mt-3 font-display text-3xl font-semibold text-heritage">
          Record a practice take
        </h2>
        <p className="mt-2 text-[0.9rem] leading-6 text-ink-muted">
          Use headphones, sit upright and record in a quiet room. Recordings up to four minutes are reviewed by your instructor.
        </p>

        <Field id="studio-module" label="Module" className="mt-6">
          <select id="studio-module" value={moduleTitle} onChange={(event) => setModuleTitle(event.target.value)} className={inputClasses()}>
            {modules.map((module) => (
              <option key={module} value={module}>
                {module}
              </option>
            ))}
          </select>
        </Field>

        <div className="mt-6 flex flex-col items-center bg-parchment/70 p-6 ring-1 ring-inset ring-hairline-gold">
          <button
            type="button"
            onClick={state === "recording" ? stopRecording : startRecording}
            disabled={state === "requesting" || uploading}
            aria-label={state === "recording" ? "Stop recording" : "Start recording"}
            className={cn(
              "grid size-20 place-items-center rounded-full text-ivory shadow-[0_18px_40px_-18px_rgba(6,30,23,0.7)] ring-4 transition-colors",
              state === "recording" ? "bg-oxblood ring-oxblood/20" : "bg-heritage ring-gold/30 hover:bg-forest",
            )}
          >
            {state === "recording" ? <Square aria-hidden className="size-7" /> : <Mic aria-hidden className="size-8" />}
          </button>
          <p className="mt-4 font-mono text-xl tabular-nums text-heritage" aria-live="polite">
            {state === "recording" ? `● ${clock(elapsed)}` : state === "requesting" ? "Waiting for the microphone…" : clock(elapsed)}
          </p>
          <p className="mt-1 text-[12px] text-ink-muted">Maximum {clock(MAX_SECONDS)}</p>
          <label className="mt-5 inline-flex cursor-pointer items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-heritage hover:text-gold-ink">
            <Upload aria-hidden className="size-3.5" />
            Or upload a recording
            <input type="file" accept="audio/*" onChange={onFile} className="sr-only" />
          </label>
        </div>

        {clip && (
          <div className="mt-6">
            <p className="text-[13px] font-semibold text-heritage">Preview</p>
            <audio controls src={clip.url} className="mt-2 w-full" />
          </div>
        )}

        <Field id="studio-note" label="Note for your instructor" hint="Optional" className="mt-6">
          <textarea
            id="studio-note"
            rows={3}
            maxLength={1000}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="What would you like feedback on?"
            className={inputClasses()}
          />
        </Field>

        {notice && (
          <p
            role={notice.tone === "error" ? "alert" : "status"}
            className={cn(
              "mt-5 flex items-start gap-2 text-[13px] leading-5",
              notice.tone === "error" ? "text-oxblood" : "text-heritage",
            )}
          >
            {notice.tone === "error" ? (
              <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            ) : (
              <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-gold-ink" />
            )}
            {notice.text}
          </p>
        )}

        <button type="button" onClick={submit} disabled={!clip || uploading || state === "recording"} className={buttonClasses("primary", "md", "mt-6 w-full")}>
          {uploading && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
          {uploading ? "Submitting…" : "Submit for review"}
        </button>
        {demo && <p className="mt-3 text-center text-[12px] text-ink-muted">Demonstration: recordings stay in this browser and are never uploaded.</p>}
      </section>

      <section aria-labelledby="studio-history" className="min-w-0">
        <h2 id="studio-history" className="font-display text-3xl font-semibold text-heritage">
          Submissions & feedback
        </h2>
        {submissions.length === 0 ? (
          <p className="mt-4 text-ink-muted">No recordings yet. Your first submission will appear here.</p>
        ) : (
          <ol className="mt-6 space-y-4">
            {submissions.map((submission) => {
              const audio = submission.audioUrl ?? localAudio[submission.id] ?? null;
              return (
                <li key={submission.id} className="bg-white p-5 ring-1 ring-hairline-gold sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-xl font-semibold leading-snug text-heritage">{submission.moduleTitle}</p>
                      <p className="mt-0.5 text-[12px] text-ink-muted">Submitted {submission.submittedLabel}</p>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        submission.facultyFeedback ? "bg-heritage text-ivory" : "bg-gold text-forest",
                      )}
                    >
                      {submission.facultyFeedback ? "Reviewed" : "Awaiting review"}
                    </span>
                  </div>
                  {audio ? (
                    <audio controls preload="none" src={audio} className="mt-4 w-full" />
                  ) : (
                    <p className="mt-3 text-[12px] italic text-ink-muted">Sample submission: audio is not included in the demonstration.</p>
                  )}
                  {submission.studentNote && <p className="mt-3 text-[0.9rem] text-ink-muted">“{submission.studentNote}”</p>}
                  {submission.facultyFeedback && (
                    <div className="mt-4 border-l-2 border-gold pl-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-ink">Faculty feedback</p>
                      <p className="mt-1.5 font-display text-[1.08rem] leading-7 text-heritage">{submission.facultyFeedback}</p>
                      {submission.reviewedBy && (
                        <p className="mt-1.5 text-[12px] text-ink-muted">
                          {submission.reviewedBy}
                          {submission.reviewedLabel ? ` · ${submission.reviewedLabel}` : ""}
                        </p>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
