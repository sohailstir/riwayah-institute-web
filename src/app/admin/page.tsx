import type { Metadata } from "next";
import Link from "next/link";
import type { AdminDefaults, SyllabusOption } from "@/components/admin/AdminContext";
import { CommandCenter } from "@/components/admin/CommandCenter";
import { StarLattice } from "@/components/brand/StarLattice";
import { AccessGate } from "@/components/lms/AccessGate";
import { DemoBanner, SignOutButton } from "@/components/lms/SessionControls";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { institute } from "@/config/institute";
import { syllabi } from "@/content/syllabi";
import { tracks } from "@/content/tracks";
import { loadAdminDataset } from "@/lib/data/admin";
import { isAccountsEnabled } from "@/lib/integrations";
import { PASSWORD_RULES } from "@/lib/passwords";
import { canUseCommandCenter, getViewer } from "@/lib/viewer";

export const metadata: Metadata = {
  title: "Command Center",
  description: "The Riwayah Institute Director & Faculty Command Center.",
  robots: { index: false, follow: false },
};

const SYLLABUS_OPTIONS: SyllabusOption[] = syllabi.map((syllabus) => ({
  code: syllabus.code,
  title: syllabus.title,
  trackId: syllabus.track,
  trackTitle: tracks.find((track) => track.id === syllabus.track)?.title ?? syllabus.track,
}));

const HONORIFICS = /^(ustadh|ustadha|ustaz|ustazah|shaykh|shaikh|sheikh|imam|qari|dr\.?)$/i;

/** "Ustadh Sohail Umar" → "Ustadh Sohail"; "Maryam Siddiqui" → "Maryam". */
function greetingName(name: string): string {
  const parts = name.trim().split(/\s+/);
  const [first = "", second] = parts;
  return HONORIFICS.test(first) && second ? `${first} ${second}` : first;
}

export default async function AdminPage() {
  const viewer = await getViewer();
  if (!viewer) return <AccessGate audience="director" accountsEnabled={isAccountsEnabled()} />;

  if (!canUseCommandCenter(viewer)) {
    return (
      <AccessGate
        audience="director"
        accountsEnabled={isAccountsEnabled()}
        notice={
          <div className="flex flex-col gap-4 bg-white p-6 ring-1 ring-hairline-gold sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[0.95rem] leading-7 text-ink">
              You are signed in as <span className="font-semibold">{viewer.name || "a student"}</span>. The Command Center is for the
              Academic Director and faculty.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/portal" className={buttonClasses("primary", "sm")}>
                Open the Student Canvas
              </Link>
              <SignOutButton redirectTo="/admin" tone="light" />
            </div>
          </div>
        }
      />
    );
  }

  const load = await loadAdminDataset();
  if (load.status !== "ok") {
    return (
      <section className="surface-ivory py-24">
        <div className="container-luxe max-w-2xl text-center">
          <p className="eyebrow text-gold-ink">Command Center</p>
          <h1 className="mt-4 font-display text-4xl font-semibold text-heritage">The Command Center is not available just now.</h1>
          <p className="mt-4 text-[1rem] leading-7 text-ink-muted">
            We could not reach the Institute’s records. Please try again shortly.
          </p>
          <div className="mt-8 flex justify-center">
            <SignOutButton redirectTo="/admin" tone="light" />
          </div>
        </div>
      </section>
    );
  }

  const { data } = load;
  const director = institute.leadership.academicDirector;
  const defaults: AdminDefaults = {
    timezone: institute.timezone,
    facultyName: `${director.name}, ${director.title}`,
    currency: institute.remittance.currencyDefault,
    passwordMinLength: PASSWORD_RULES.min,
    policyCode: "RIW-POL-24A",
    noticeHours: institute.academics.rescheduleNoticeHours,
  };
  const meta = [
    { label: "Role", value: data.viewer.role === "DIRECTOR" ? director.title : "Faculty" },
    { label: "Records", value: data.mode === "demo" ? "Demonstration" : "Live" },
    { label: "Institute time", value: institute.timezone.replace(/_/g, " ") },
  ];

  return (
    <div className="surface-ivory">
      {data.mode === "demo" && <DemoBanner audience="director" />}
      <header className="relative overflow-hidden bg-heritage text-ivory print:hidden">
        <StarLattice id="admin-header-lattice" opacity={0.07} />
        <div className="container-luxe relative flex flex-col gap-6 py-10 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-gold-soft">Director &amp; Faculty Command Center</p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-tight sm:text-5xl">
              As-salāmu ʿalaykum, {greetingName(data.viewer.name) || "and welcome"}.
            </h1>
            <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[12px]">
              {meta.map((item) => (
                <div key={item.label} className="flex gap-2">
                  <dt className="uppercase tracking-[0.16em] text-ivory/45">{item.label}</dt>
                  <dd className="tracking-[0.04em] text-gold-soft">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <SignOutButton redirectTo="/admin" />
        </div>
      </header>
      <CommandCenter initial={data} syllabi={SYLLABUS_OPTIONS} defaults={defaults} renderedAt={Date.now()} />
    </div>
  );
}
