import type { Metadata } from "next";
import { ChangePasswordForm } from "@/components/portal/ChangePasswordForm";
import { institute } from "@/config/institute";
import { loadStudentCanvas } from "@/lib/data/canvas";
import { PASSWORD_RULES } from "@/lib/passwords";

export const metadata: Metadata = { title: "Account", robots: { index: false, follow: false } };

export default async function AccountPage() {
  const load = await loadStudentCanvas();
  if (load.status !== "ok") return null;
  const { canvas } = load;
  const rows = [
    { label: "Name", value: canvas.student.name },
    { label: "Email", value: canvas.student.email },
    { label: "Student ID", value: canvas.student.studentId },
    { label: "Time zone", value: canvas.student.timezone.replace(/_/g, " ") },
  ];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <section aria-labelledby="account-title" className="min-w-0 bg-white p-6 ring-1 ring-hairline-gold sm:p-8">
        <p className="eyebrow text-gold-ink">Account</p>
        <h2 id="account-title" className="mt-2 font-display text-3xl font-semibold text-heritage">
          Your details
        </h2>
        <dl className="mt-6 divide-y divide-hairline">
          {rows.map((row) => (
            <div key={row.label} className="flex flex-wrap justify-between gap-2 py-3 text-[0.92rem]">
              <dt className="text-ink-muted">{row.label}</dt>
              <dd className="font-medium text-heritage">{row.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-[12.5px] leading-5 text-ink-muted">
          To change your name, email or time zone, write to the Admissions Desk at {institute.emails.admissions}.
        </p>
      </section>

      <section aria-labelledby="password-title" className="min-w-0 bg-white p-6 ring-1 ring-hairline-gold sm:p-8">
        <p className="eyebrow text-gold-ink">Security</p>
        <h2 id="password-title" className="mt-2 font-display text-3xl font-semibold text-heritage">
          Password
        </h2>
        {canvas.mode === "demo" ? (
          <p className="mt-4 text-[0.92rem] leading-6 text-ink-muted">Passwords cannot be changed in the demonstration.</p>
        ) : (
          <div className="mt-6">
            <ChangePasswordForm minLength={PASSWORD_RULES.min} />
          </div>
        )}
      </section>
    </div>
  );
}
