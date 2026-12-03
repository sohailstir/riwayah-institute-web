"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CircleAlert, CircleCheck } from "lucide-react";
import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  AdminContext,
  type ActionResult,
  type AdminContextValue,
  type AdminDefaults,
  type OnboardPrefill,
  type SyllabusOption,
  type TabKey,
} from "@/components/admin/AdminContext";
import { AccountPanel } from "@/components/admin/panels/AccountPanel";
import { ApplicationsPanel } from "@/components/admin/panels/ApplicationsPanel";
import { BillingPanel } from "@/components/admin/panels/BillingPanel";
import { CertificatesPanel } from "@/components/admin/panels/CertificatesPanel";
import { OverviewPanel } from "@/components/admin/panels/OverviewPanel";
import { RecordingsPanel } from "@/components/admin/panels/RecordingsPanel";
import { StudentsPanel } from "@/components/admin/panels/StudentsPanel";
import { EASE_LUXE } from "@/components/motion/Reveal";
import { postJson } from "@/lib/client-api";
import { cn } from "@/lib/cn";
import type { AdminDataset } from "@/lib/lms-types";

interface CommandCenterProps {
  initial: AdminDataset;
  syllabi: SyllabusOption[];
  defaults: AdminDefaults;
  renderedAt: number;
}

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: "overview", label: "Overview" },
  { key: "applications", label: "Applications" },
  { key: "students", label: "Students & Roadmaps" },
  { key: "recordings", label: "Recordings" },
  { key: "billing", label: "Billing" },
  { key: "certificates", label: "Certificates" },
  { key: "account", label: "Account" },
];

type Toast = { tone: "success" | "error"; text: string } | null;

/** The Director & Faculty Command Center. */
export function CommandCenter({ initial, syllabi, defaults, renderedAt }: CommandCenterProps) {
  const [data, setData] = useState(initial);
  const [tab, setTab] = useState<TabKey>("overview");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<Toast>(null);
  const [prefill, setPrefill] = useState<OnboardPrefill | null>(null);
  const toastTimer = useRef<number>(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const demo = data.mode === "demo";

  const announce = useCallback((next: Toast) => {
    window.clearTimeout(toastTimer.current);
    setToast(next);
    toastTimer.current = window.setTimeout(() => setToast(null), 6000);
  }, []);

  const act = useCallback(
    async <T,>(
      payload: Record<string, unknown>,
      success: string | ((data: ActionResult<T>) => string),
      apply: (data: ActionResult<T>) => void,
    ): Promise<boolean> => {
      setBusy(true);
      const result = await postJson<ActionResult<T>>("/api/admin", payload);
      setBusy(false);
      if (!result.ok) {
        announce({ tone: "error", text: result.message });
        return false;
      }
      apply(result.data);
      const text = typeof success === "function" ? success(result.data) : success;
      announce({ tone: "success", text: result.data.demo ? `${text} Demonstration: not saved.` : text });
      return true;
    },
    [announce],
  );

  /** Switches tab and, when the page is scrolled past the panel, brings its top into view. */
  const navigate = useCallback((next: TabKey) => {
    setTab(next);
    window.requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (!panel || panel.getBoundingClientRect().top >= 0) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      panel.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  }, []);

  const onboardFrom = useCallback(
    (next: OnboardPrefill) => {
      setPrefill(next);
      navigate("students");
    },
    [navigate],
  );

  const clearPrefill = useCallback(() => setPrefill(null), []);

  const context = useMemo<AdminContextValue>(
    () => ({
      data,
      setData,
      act,
      busy,
      isDirector: data.viewer.role === "DIRECTOR",
      demo,
      syllabi,
      defaults,
      renderedAt,
      navigate,
      prefill,
      onboardFrom,
      clearPrefill,
    }),
    [data, act, busy, demo, syllabi, defaults, renderedAt, navigate, prefill, onboardFrom, clearPrefill],
  );

  const counts: Partial<Record<TabKey, number>> = {
    applications: data.inquiries.filter((inquiry) => inquiry.status === "NEW").length,
    students: data.students.reduce((total, student) => total + student.sessions.filter((session) => session.reschedule?.status === "PENDING").length, 0),
    recordings: data.submissions.filter((submission) => !submission.facultyFeedback).length,
    billing: data.invoices.filter((invoice) => invoice.status === "PROOF_UPLOADED").length,
  };

  const onTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = TABS.findIndex((item) => item.key === tab);
    const last = TABS.length - 1;
    const target =
      event.key === "ArrowRight" ? (index + 1) % TABS.length
      : event.key === "ArrowLeft" ? (index - 1 + TABS.length) % TABS.length
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : -1;
    const next = TABS[target];
    if (target < 0 || !next) return;
    event.preventDefault();
    navigate(next.key);
    tabRefs.current[target]?.focus();
  };

  return (
    <AdminContext.Provider value={context}>
      <div className="min-h-[70vh]">
        <div className="sticky top-[4.75rem] z-30 border-b border-hairline-gold bg-ivory/95 backdrop-blur-xl print:hidden">
          <div role="tablist" aria-label="Command Center" onKeyDown={onTabKeyDown} className="container-luxe flex gap-1 overflow-x-auto">
            {TABS.map((item, index) => {
              const selected = item.key === tab;
              const count = counts[item.key];
              return (
                <button
                  key={item.key}
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`admin-tab-${item.key}`}
                  aria-selected={selected}
                  aria-controls="admin-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => navigate(item.key)}
                  className={cn(
                    "relative flex shrink-0 items-center gap-2 whitespace-nowrap px-3 py-4 text-[12.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold sm:px-4",
                    selected ? "text-heritage" : "text-ink-muted hover:text-heritage",
                  )}
                >
                  {item.label}
                  {count ? (
                    <span className="grid min-w-5 place-items-center rounded-full bg-gold px-1.5 text-[10.5px] font-semibold tabular-nums text-forest">
                      {count}
                      <span className="sr-only"> awaiting attention</span>
                    </span>
                  ) : null}
                  {selected && <motion.span layoutId="admin-tab-underline" className="absolute inset-x-3 bottom-0 h-px bg-gold sm:inset-x-4" />}
                </button>
              );
            })}
          </div>
        </div>

        <div
          ref={panelRef}
          role="tabpanel"
          id="admin-panel"
          aria-labelledby={`admin-tab-${tab}`}
          className="container-luxe scroll-mt-40 py-10 sm:py-12"
        >
          {tab === "overview" && <OverviewPanel />}
          {tab === "applications" && <ApplicationsPanel />}
          {tab === "students" && <StudentsPanel />}
          {tab === "recordings" && <RecordingsPanel />}
          {tab === "billing" && <BillingPanel />}
          {tab === "certificates" && <CertificatesPanel />}
          {tab === "account" && <AccountPanel />}
        </div>

        <div
          className="pointer-events-none fixed inset-x-0 z-40 flex justify-center px-4 print:hidden"
          style={{ bottom: "calc(1.5rem + env(safe-area-inset-bottom, 0px))" }}
          aria-live="polite"
        >
          <AnimatePresence>
            {toast && (
              <motion.p
                key={toast.text}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.35, ease: EASE_LUXE }}
                className={cn(
                  "pointer-events-auto flex max-w-xl items-start gap-3 px-5 py-3.5 text-[13px] leading-5 shadow-2xl ring-1",
                  toast.tone === "error" ? "bg-white text-oxblood ring-oxblood/40" : "bg-heritage text-ivory ring-gold/40",
                )}
              >
                {toast.tone === "error" ? (
                  <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
                ) : (
                  <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-gold-soft" />
                )}
                {toast.text}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </AdminContext.Provider>
  );
}
