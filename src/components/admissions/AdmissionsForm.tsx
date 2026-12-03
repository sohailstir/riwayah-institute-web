"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { CircleAlert, CircleCheck, LoaderCircle, Mail, Send, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import { EASE_LUXE } from "@/components/motion/Reveal";
import { ButtonLink, buttonClasses } from "@/components/ui/ButtonLink";
import { ChipGroup, ChoiceGroup, Field, inputClasses } from "@/components/ui/FormControls";
import {
  DAY_OPTIONS,
  FACULTY_OPTIONS,
  LEVEL_OPTIONS,
  PLACEMENT_STORAGE_KEY,
  SESSIONS_OPTIONS,
  TRACK_OPTIONS,
  WINDOW_OPTIONS,
  sanitiseDiagnostic,
  summariseApplication,
  validateAdmissions,
  type AdmissionsField,
  type AdmissionsInput,
  type AdmissionsResponse,
  type DayChoice,
  type DiagnosticSummary,
  type FacultyChoice,
  type FieldErrors,
  type LevelChoice,
  type SessionsChoice,
  type TrackChoice,
  type WindowChoice,
} from "@/lib/admissions";
import { toRoman } from "@/lib/music";

interface AdmissionsFormProps {
  whatsappDigits: string;
  admissionsEmail: string;
}

interface FormState {
  fullName: string;
  email: string;
  whatsapp: string;
  country: string;
  timezone: string;
  track: TrackChoice | null;
  facultyPreference: FacultyChoice | null;
  currentLevel: LevelChoice | null;
  days: DayChoice[];
  windows: WindowChoice[];
  sessionsPerWeek: SessionsChoice | null;
  notes: string;
  consent: boolean;
  website: string;
}

const INITIAL: FormState = {
  fullName: "",
  email: "",
  whatsapp: "",
  country: "",
  timezone: "",
  track: null,
  facultyPreference: null,
  currentLevel: null,
  days: [],
  windows: [],
  sessionsPerWeek: null,
  notes: "",
  consent: false,
  website: "",
};

/** Field order, for moving focus to the first problem. */
const FIELD_ORDER: AdmissionsField[] = [
  "fullName",
  "email",
  "whatsapp",
  "country",
  "timezone",
  "track",
  "facultyPreference",
  "currentLevel",
  "days",
  "windows",
  "consent",
];

const COUNTRIES = [
  "United Arab Emirates",
  "Saudi Arabia",
  "Qatar",
  "Kuwait",
  "Bahrain",
  "Oman",
  "United Kingdom",
  "Ireland",
  "United States",
  "Canada",
  "Australia",
  "Pakistan",
  "India",
  "Bangladesh",
  "Malaysia",
  "Indonesia",
  "Singapore",
  "Egypt",
  "Jordan",
  "Türkiye",
  "Germany",
  "France",
  "Netherlands",
  "South Africa",
  "Nigeria",
];

const pick = <T extends string>(options: readonly { value: T }[], value: string | null): T | null =>
  options.find((option) => option.value === value)?.value ?? null;

type Status = "idle" | "submitting" | "done" | "error";

export function AdmissionsForm({ whatsappDigits, admissionsEmail }: AdmissionsFormProps) {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [response, setResponse] = useState<AdmissionsResponse | null>(null);
  const [submitted, setSubmitted] = useState<AdmissionsInput | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [diagnostic, setDiagnostic] = useState<DiagnosticSummary | null>(null);
  const [timezones, setTimezones] = useState<string[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);

  // Detect the time zone and pick up anything handed over by the Self-Diagnostic.
  useEffect(() => {
    let detected = "";
    try {
      detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      detected = "";
    }
    try {
      setTimezones(Intl.supportedValuesOf("timeZone"));
    } catch {
      setTimezones([]);
    }

    const params = new URLSearchParams(window.location.search);
    const sessions = Number(params.get("sessions"));
    const windows = (params.get("windows") ?? "")
      .split(",")
      .map((value) => pick(WINDOW_OPTIONS, value))
      .filter((value): value is WindowChoice => value !== null);

    setForm((previous) => ({
      ...previous,
      timezone: previous.timezone || detected,
      track: pick(TRACK_OPTIONS, params.get("track")) ?? previous.track,
      currentLevel: pick(LEVEL_OPTIONS, params.get("level")) ?? previous.currentLevel,
      facultyPreference: pick(FACULTY_OPTIONS, params.get("faculty")) ?? previous.facultyPreference,
      sessionsPerWeek: (SESSIONS_OPTIONS as readonly number[]).includes(sessions) ? (sessions as SessionsChoice) : previous.sessionsPerWeek,
      windows: windows.length > 0 ? windows : previous.windows,
    }));

    if (params.get("from") === "diagnostic") {
      try {
        const raw = window.sessionStorage.getItem(PLACEMENT_STORAGE_KEY);
        if (raw) setDiagnostic(sanitiseDiagnostic(JSON.parse(raw)));
      } catch {
        setDiagnostic(null);
      }
    }
  }, []);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    if (key in errors) setErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  const focusField = (field: AdmissionsField) => {
    const target =
      document.getElementById(`field-${field}`) ?? document.querySelector<HTMLInputElement>(`input[name="${field}"]`);
    target?.focus();
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = { ...form, diagnostic };
    const check = validateAdmissions(payload);
    if (!check.ok) {
      setErrors(check.errors);
      const first = FIELD_ORDER.find((field) => check.errors[field]);
      if (first) focusField(first);
      return;
    }

    setErrors({});
    setProblem(null);
    setStatus("submitting");
    setSubmitted(check.data);

    try {
      const res = await fetch("/api/admissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({ ok: false }))) as AdmissionsResponse;
      if (res.ok && data.ok) {
        setResponse(data);
        setStatus("done");
        try {
          window.sessionStorage.removeItem(PLACEMENT_STORAGE_KEY);
        } catch {
          /* ignore */
        }
      } else if (data.error === "validation" && data.errors) {
        setErrors(data.errors);
        setStatus("idle");
      } else {
        setProblem(data.message ?? "Our admissions system could not accept the application just now.");
        setStatus("error");
      }
    } catch {
      setProblem("We could not reach our admissions system. Please check your connection.");
      setStatus("error");
    }
    window.requestAnimationFrame(() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const fallbackLinks = (referenceId?: string) => {
    const summary = submitted ? summariseApplication(submitted, referenceId) : "";
    const subject = referenceId ? `Diagnostic Assessment application · ${referenceId}` : "Diagnostic Assessment application";
    const whatsappText = `As-salamu alaykum Riwayah Institute. I would like to apply for the Academic Diagnostic Assessment.\n\n${summary}`;
    return {
      whatsapp: `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(whatsappText)}`,
      email: `mailto:${admissionsEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summary)}`,
    };
  };

  /* ── After submission ──────────────────────────────────────────────── */
  if (status === "done" && response?.referenceId && submitted) {
    const delivered = response.delivered === true;
    const links = fallbackLinks(response.referenceId);
    const confirmText = `As-salamu alaykum Riwayah Institute. I have applied for the Academic Diagnostic Assessment. My reference is ${response.referenceId}.`;
    const confirmWhatsapp = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(confirmText)}`;

    return (
      <motion.div
        ref={panelRef}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE_LUXE }}
        className="scroll-mt-28 bg-white p-6 ring-1 ring-gold/40 sm:p-10"
        role="status"
      >
        <div className="flex items-start gap-4">
          <span
            className={
              delivered
                ? "grid size-12 shrink-0 place-items-center rounded-full bg-heritage text-gold-soft"
                : "grid size-12 shrink-0 place-items-center rounded-full bg-gold text-forest"
            }
          >
            {delivered ? <CircleCheck aria-hidden className="size-6" /> : <Send aria-hidden className="size-5" />}
          </span>
          <div>
            <p className="eyebrow text-gold-ink">{delivered ? "Application received" : "One final step"}</p>
            <h3 className="mt-2 font-display text-3xl font-semibold leading-tight text-heritage">
              {delivered ? "Jazākum Allāhu khayran." : "Please send your application to the Admissions Desk."}
            </h3>
          </div>
        </div>

        <div className="mt-8 border border-gold/60 bg-ivory p-5 text-center">
          <p className="eyebrow text-[10px] text-gold-ink">Your reference</p>
          <p className="mt-1 font-mono text-2xl tracking-[0.14em] text-heritage">{response.referenceId}</p>
        </div>

        {delivered ? (
          <div className="mt-6 space-y-3 text-[0.95rem] leading-7 text-ink-muted">
            <p>
              The Admissions Desk has received your application and will propose assessment times in your time zone (
              {submitted.timezone}).
            </p>
            <p>
              {response.emailed
                ? `A confirmation has been sent to ${submitted.email}.`
                : "Please keep your reference; a member of the Admissions Desk will be in touch."}{" "}
              For a faster reply, confirm on WhatsApp.
            </p>
          </div>
        ) : (
          <p className="mt-6 text-[0.95rem] leading-7 text-ink-muted">
            Our online admissions system is being connected, so your details have not yet reached the Institute. Send them
            in one tap below: your message is already written, reference included.
          </p>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <ButtonLink href={delivered ? confirmWhatsapp : links.whatsapp} variant="gold" icon={<WhatsAppIcon size={16} />}>
            {delivered ? "Confirm on WhatsApp" : "Send by WhatsApp"}
          </ButtonLink>
          <ButtonLink href={links.email} variant="outline" icon={<Mail aria-hidden className="size-4" />}>
            {delivered ? "Email the Admissions Desk" : "Send by email"}
          </ButtonLink>
        </div>
        <p className="mt-8 text-[12.5px] text-ink-muted">
          In the meantime, explore the{" "}
          <Link href="/conservatory" className="font-semibold text-heritage underline decoration-gold underline-offset-4">
            Acoustic Conservatory
          </Link>{" "}
          or read the{" "}
          <Link href="/policies" className="font-semibold text-heritage underline decoration-gold underline-offset-4">
            Institutional Policies
          </Link>
          .
        </p>
      </motion.div>
    );
  }

  /* ── The form ──────────────────────────────────────────────────────── */
  const describedBy = (field: AdmissionsField) => (errors[field] ? `field-${field}-error` : undefined);
  const links = fallbackLinks();

  return (
    <div ref={panelRef} className="scroll-mt-28">
      <AnimatePresence>
        {status === "error" && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="alert"
            className="mb-6 bg-white p-5 ring-1 ring-oxblood/40"
          >
            <p className="flex items-center gap-2 font-semibold text-oxblood">
              <CircleAlert aria-hidden className="size-4" />
              {problem}
            </p>
            <p className="mt-2 text-[0.9rem] leading-6 text-ink-muted">
              Your details are safe in the form below. You can try again, or send them to the Admissions Desk directly:
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <ButtonLink href={links.whatsapp} variant="gold" size="sm" icon={<WhatsAppIcon size={14} />}>
                Send by WhatsApp
              </ButtonLink>
              <ButtonLink href={links.email} variant="outline" size="sm" icon={<Mail aria-hidden className="size-3.5" />}>
                Send by email
              </ButtonLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <form noValidate onSubmit={onSubmit} className="bg-white p-6 ring-1 ring-hairline-gold sm:p-10" aria-describedby="form-intro">
        <p id="form-intro" className="text-[0.9rem] leading-6 text-ink-muted">
          Fields marked <span className="text-gold-ink">*</span> are required. It takes about three minutes.
        </p>

        {diagnostic && (
          <div className="mt-6 flex items-start justify-between gap-4 bg-heritage p-5 text-ivory">
            <div>
              <p className="eyebrow text-[10px] text-gold-soft">Placement profile attached</p>
              <p className="mt-2 font-display text-xl">
                Tier {toRoman(diagnostic.tier)} · {diagnostic.tierName}: {diagnostic.suite}
              </p>
              <p className="mt-1 font-mono text-[12.5px] tracking-[0.08em] text-gold-soft">{diagnostic.syllabusCode}</p>
            </div>
            <button
              type="button"
              onClick={() => setDiagnostic(null)}
              aria-label="Remove the attached placement profile"
              className="grid size-8 shrink-0 place-items-center rounded-full text-ivory/70 ring-1 ring-inset ring-ivory/25 transition-colors hover:text-gold-soft"
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>
        )}

        {/* About you */}
        <fieldset className="mt-10">
          <legend className="font-display text-2xl font-semibold text-heritage">About you</legend>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Field id="field-fullName" label="Full name" required error={errors.fullName} className="sm:col-span-2">
              <input
                id="field-fullName"
                type="text"
                autoComplete="name"
                value={form.fullName}
                onChange={(event) => set("fullName", event.target.value)}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={describedBy("fullName")}
                className={inputClasses(Boolean(errors.fullName))}
              />
            </Field>
            <Field id="field-email" label="Email" required error={errors.email}>
              <input
                id="field-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={form.email}
                onChange={(event) => set("email", event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={describedBy("email")}
                className={inputClasses(Boolean(errors.email))}
              />
            </Field>
            <Field id="field-whatsapp" label="WhatsApp number" hint="With country code" required error={errors.whatsapp}>
              <input
                id="field-whatsapp"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                placeholder="+971 50 123 4567"
                value={form.whatsapp}
                onChange={(event) => set("whatsapp", event.target.value)}
                aria-invalid={Boolean(errors.whatsapp)}
                aria-describedby={describedBy("whatsapp")}
                className={inputClasses(Boolean(errors.whatsapp))}
              />
            </Field>
            <Field id="field-country" label="Country of residence" required error={errors.country}>
              <input
                id="field-country"
                type="text"
                autoComplete="country-name"
                list="country-list"
                value={form.country}
                onChange={(event) => set("country", event.target.value)}
                aria-invalid={Boolean(errors.country)}
                aria-describedby={describedBy("country")}
                className={inputClasses(Boolean(errors.country))}
              />
              <datalist id="country-list">
                {COUNTRIES.map((country) => (
                  <option key={country} value={country} />
                ))}
              </datalist>
            </Field>
            <Field id="field-timezone" label="Time zone" hint="Detected automatically" required error={errors.timezone}>
              {timezones.length > 0 ? (
                <select
                  id="field-timezone"
                  value={form.timezone}
                  onChange={(event) => set("timezone", event.target.value)}
                  aria-invalid={Boolean(errors.timezone)}
                  aria-describedby={describedBy("timezone")}
                  className={inputClasses(Boolean(errors.timezone))}
                >
                  <option value="">Select your time zone</option>
                  {timezones.map((zone) => (
                    <option key={zone} value={zone}>
                      {zone.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="field-timezone"
                  type="text"
                  placeholder="e.g. Europe/London"
                  value={form.timezone}
                  onChange={(event) => set("timezone", event.target.value)}
                  aria-invalid={Boolean(errors.timezone)}
                  aria-describedby={describedBy("timezone")}
                  className={inputClasses(Boolean(errors.timezone))}
                />
              )}
            </Field>
          </div>
        </fieldset>

        {/* Studies */}
        <fieldset className="mt-12 border-t border-hairline pt-10">
          <legend className="sr-only">Your studies</legend>
          <p aria-hidden className="font-display text-2xl font-semibold text-heritage">
            Your studies
          </p>
          <div className="mt-6 space-y-8">
            <ChoiceGroup
              name="track"
              legend="Primary track"
              required
              options={TRACK_OPTIONS}
              value={form.track}
              onChange={(value) => set("track", value)}
              error={errors.track}
            />
            <ChoiceGroup
              name="facultyPreference"
              legend="Preferred faculty"
              hint="Same-gender instruction is available at every level"
              required
              options={FACULTY_OPTIONS}
              value={form.facultyPreference}
              onChange={(value) => set("facultyPreference", value)}
              error={errors.facultyPreference}
              layout="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3"
            />
            <ChoiceGroup
              name="currentLevel"
              legend="Current level"
              required
              options={LEVEL_OPTIONS}
              value={form.currentLevel}
              onChange={(value) => set("currentLevel", value)}
              error={errors.currentLevel}
              layout="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
            />
          </div>
        </fieldset>

        {/* Availability */}
        <fieldset className="mt-12 border-t border-hairline pt-10">
          <legend className="sr-only">Weekly availability</legend>
          <p aria-hidden className="font-display text-2xl font-semibold text-heritage">
            Weekly availability
          </p>
          <p className="mt-1 text-[12.5px] text-ink-muted">
            {form.timezone ? `Times are in your time zone (${form.timezone.replace(/_/g, " ")}).` : "Times are in your local time zone."}
          </p>
          <div className="mt-6 space-y-8">
            <ChipGroup
              name="days"
              legend="Days you can study"
              required
              options={DAY_OPTIONS}
              values={form.days}
              onChange={(values) => set("days", values)}
              error={errors.days}
            />
            <ChipGroup
              name="windows"
              legend="Times of day"
              required
              options={WINDOW_OPTIONS}
              values={form.windows}
              onChange={(values) => set("windows", values)}
              error={errors.windows}
            />
            <ChoiceGroup
              name="sessionsPerWeek"
              legend="Sessions per week"
              hint="Optional"
              options={SESSIONS_OPTIONS.map((count) => ({ value: String(count), label: String(count) }))}
              value={form.sessionsPerWeek ? String(form.sessionsPerWeek) : null}
              onChange={(value) => set("sessionsPerWeek", Number(value) as SessionsChoice)}
              layout="grid grid-cols-4 gap-2.5 sm:max-w-sm"
            />
          </div>
        </fieldset>

        <div className="mt-12 border-t border-hairline pt-10">
          <Field id="field-notes" label="Anything we should know?" hint="Optional">
            <textarea
              id="field-notes"
              rows={4}
              maxLength={1500}
              value={form.notes}
              onChange={(event) => set("notes", event.target.value)}
              placeholder="Your goals, previous teachers, or questions for the Admissions Desk."
              className={inputClasses()}
            />
          </Field>
        </div>

        {/* Honeypot: hidden from people, tempting to bots. */}
        <div aria-hidden className="hidden">
          <label>
            Website
            <input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={(event) => set("website", event.target.value)} />
          </label>
        </div>

        <div className="mt-10">
          <label className="flex cursor-pointer items-start gap-3 text-[0.9rem] leading-6 text-ink">
            <input
              id="field-consent"
              type="checkbox"
              checked={form.consent}
              onChange={(event) => set("consent", event.target.checked)}
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={describedBy("consent")}
              className="mt-1 size-4 shrink-0 accent-heritage"
            />
            <span>
              I have read the{" "}
              <Link href="/policies#privacy" className="font-semibold text-heritage underline decoration-gold underline-offset-4">
                privacy policy
              </Link>{" "}
              and agree to be contacted about my application by email and WhatsApp.
            </span>
          </label>
          {errors.consent && (
            <p id="field-consent-error" className="mt-1.5 pl-7 text-[12.5px] text-oxblood">
              {errors.consent}
            </p>
          )}
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-hairline pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12.5px] leading-5 text-ink-muted">Your details are used only to arrange and conduct your assessment.</p>
          <button type="submit" disabled={status === "submitting"} className={buttonClasses("primary", "lg")}>
            {status === "submitting" ? (
              <>
                <LoaderCircle aria-hidden className="size-4 animate-spin" />
                Submitting…
              </>
            ) : (
              <>
                Submit application
                <Send aria-hidden className="size-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
