"use client";

import { createContext, useContext, type Dispatch, type SetStateAction } from "react";
import type { AdminDataset, CurrencyCode } from "@/lib/lms-types";

export type TabKey = "overview" | "applications" | "students" | "recordings" | "billing" | "certificates" | "account";

export interface SyllabusOption {
  code: string;
  title: string;
  trackId: string;
  trackTitle: string;
}

/** Server-provided defaults, so no browser component imports the institute config. */
export interface AdminDefaults {
  timezone: string;
  facultyName: string;
  currency: CurrencyCode;
  passwordMinLength: number;
  policyCode: string;
  noticeHours: number;
}

export interface OnboardPrefill {
  fullName: string;
  email: string;
  timezone: string;
  phone: string;
  syllabusCode: string;
  inquiryReference: string;
}

export type ActionResult<T> = T & { demo?: boolean };

/**
 * Runs a Command Center action through /api/admin. On success, `apply`
 * updates local state and a confirmation toast is shown (marked as not
 * saved in the demonstration); on failure, the server's message is shown.
 */
export type AdminAction = <T>(
  payload: Record<string, unknown>,
  success: string | ((data: ActionResult<T>) => string),
  apply: (data: ActionResult<T>) => void,
) => Promise<boolean>;

export interface AdminContextValue {
  data: AdminDataset;
  setData: Dispatch<SetStateAction<AdminDataset>>;
  act: AdminAction;
  busy: boolean;
  isDirector: boolean;
  demo: boolean;
  syllabi: SyllabusOption[];
  defaults: AdminDefaults;
  /** Server render time: a hydration-safe reference for "upcoming" and "past". */
  renderedAt: number;
  navigate: (tab: TabKey) => void;
  /** Pre-fills the onboarding form from an application. */
  prefill: OnboardPrefill | null;
  onboardFrom: (prefill: OnboardPrefill) => void;
  clearPrefill: () => void;
}

export const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin(): AdminContextValue {
  const value = useContext(AdminContext);
  if (!value) throw new Error("useAdmin must be used inside the Command Center.");
  return value;
}
