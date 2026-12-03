"use client";

import { useAdmin } from "@/components/admin/AdminContext";
import { Meta, PanelHeading } from "@/components/admin/AdminUI";
import { ChangePasswordForm } from "@/components/portal/ChangePasswordForm";

/** The signed-in Director or faculty member's account. */
export function AccountPanel() {
  const { data, defaults, demo } = useAdmin();

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
      <div className="min-w-0 space-y-6">
        <PanelHeading
          eyebrow="Account"
          title="Your sign-in"
          description="Accounts are created by the Academic Director. Faculty can review applications, roadmaps, sessions and recordings; issuing invoices and certificates is reserved for the Director."
        />
        <dl className="grid grid-cols-1 gap-4 bg-white p-5 ring-1 ring-hairline-gold sm:grid-cols-2 sm:p-6">
          <Meta label="Name">{data.viewer.name || "—"}</Meta>
          <Meta label="Role">{data.viewer.role === "DIRECTOR" ? "Academic Director" : "Faculty"}</Meta>
          <Meta label="Records">{demo ? "Demonstration data" : "Live records"}</Meta>
          <Meta label="Institute time zone">{defaults.timezone.replace(/_/g, " ")}</Meta>
        </dl>
      </div>

      <div className="min-w-0 bg-white p-6 ring-1 ring-hairline-gold sm:p-8">
        <h3 className="font-display text-2xl font-semibold text-heritage">Change password</h3>
        {demo ? (
          <p className="mt-2 text-[13px] leading-6 text-ink-muted">Passwords cannot be changed in the demonstration.</p>
        ) : (
          <>
            <p className="mt-1 text-[13px] leading-6 text-ink-muted">Replace a temporary password as soon as you first sign in.</p>
            <div className="mt-6">
              <ChangePasswordForm minLength={defaults.passwordMinLength} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
