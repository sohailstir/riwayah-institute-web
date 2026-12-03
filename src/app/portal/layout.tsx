import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { AccessGate } from "@/components/lms/AccessGate";
import { SignOutButton } from "@/components/lms/SessionControls";
import { PortalHeader } from "@/components/portal/PortalHeader";
import { PortalNav } from "@/components/portal/PortalNav";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { loadStudentCanvas } from "@/lib/data/canvas";
import { isAccountsEnabled } from "@/lib/integrations";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = {
  title: "Student Canvas",
  description: "The Riwayah Institute Student Canvas: roadmap, sessions, practice studio, billing and certificates.",
  robots: { index: false, follow: false },
};

export default async function PortalLayout({ children }: { children: ReactNode }) {
  const viewer = await getViewer();
  if (!viewer) return <AccessGate audience="student" accountsEnabled={isAccountsEnabled()} />;

  if (viewer.role !== "STUDENT") {
    return (
      <AccessGate
        audience="student"
        accountsEnabled={isAccountsEnabled()}
        notice={
          <div className="flex flex-col gap-4 bg-white p-6 ring-1 ring-hairline-gold sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[0.95rem] leading-7 text-ink">
              You are signed in as <span className="font-semibold">{viewer.name || "a member of faculty"}</span>. The Student Canvas
              is for enrolled students.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/admin" className={buttonClasses("primary", "sm")}>
                Open the Command Center
              </Link>
              <SignOutButton redirectTo="/portal" tone="light" />
            </div>
          </div>
        }
      />
    );
  }

  const load = await loadStudentCanvas();
  if (load.status !== "ok") {
    return (
      <section className="surface-ivory py-24">
        <div className="container-luxe max-w-2xl text-center">
          <p className="eyebrow text-gold-ink">Student Canvas</p>
          <h1 className="mt-4 font-display text-4xl font-semibold text-heritage">Your Canvas is not available just now.</h1>
          <p className="mt-4 text-[1rem] leading-7 text-ink-muted">
            {load.status === "unavailable"
              ? "We could not reach the student records. Please try again shortly."
              : "Your account is not yet linked to an enrolment. The Admissions Desk will complete this after your assessment."}
          </p>
          <div className="mt-8 flex justify-center">
            <SignOutButton redirectTo="/portal" tone="light" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="surface-ivory">
      <PortalHeader canvas={load.canvas} />
      <PortalNav />
      <div className="container-luxe py-10 sm:py-14">{children}</div>
    </div>
  );
}
