import { StarLattice } from "@/components/brand/StarLattice";
import { DemoBanner, SignOutButton } from "@/components/lms/SessionControls";
import type { StudentCanvas } from "@/lib/lms-types";

/** The emerald identity band at the top of every Canvas page. */
export function PortalHeader({ canvas }: { canvas: StudentCanvas }) {
  const firstName = canvas.student.name.split(" ")[0] ?? canvas.student.name;
  const meta = [
    { label: "Student ID", value: canvas.student.studentId },
    canvas.enrollment ? { label: "Suite", value: canvas.enrollment.syllabusCode } : null,
    canvas.enrollment ? { label: "Policy", value: canvas.enrollment.policyCode } : null,
    { label: "Time zone", value: canvas.student.timezone.replace(/_/g, " ") },
  ].filter((item): item is { label: string; value: string } => item !== null);

  return (
    <>
      {canvas.mode === "demo" && <DemoBanner audience="student" />}
      <header className="relative overflow-hidden bg-heritage text-ivory print:hidden">
        <StarLattice id="portal-header-lattice" opacity={0.07} />
        <div className="container-luxe relative flex flex-col gap-6 py-10 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-gold-soft">Student Canvas</p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-tight sm:text-5xl">As-salāmu ʿalaykum, {firstName}.</h1>
            {canvas.enrollment && (
              <p className="mt-2 font-display text-xl italic text-ivory/75">
                {canvas.enrollment.syllabusTitle} · {canvas.enrollment.trackTitle}
              </p>
            )}
            <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[12px]">
              {meta.map((item) => (
                <div key={item.label} className="flex gap-2">
                  <dt className="uppercase tracking-[0.16em] text-ivory/45">{item.label}</dt>
                  <dd className="font-mono tracking-[0.06em] text-gold-soft">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <SignOutButton redirectTo="/portal" />
        </div>
      </header>
    </>
  );
}
