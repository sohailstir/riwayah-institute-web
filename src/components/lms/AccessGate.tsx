import { Eye, KeyRound, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { Emblem } from "@/components/brand/Emblem";
import { StarGlyph } from "@/components/brand/Ornaments";
import { StarLattice } from "@/components/brand/StarLattice";
import { SignInForm } from "@/components/lms/SignInForm";
import { buttonClasses } from "@/components/ui/ButtonLink";

interface AccessGateProps {
  audience: "student" | "director";
  accountsEnabled: boolean;
  /** Optional notice shown above the panels (e.g. signed in with the wrong role). */
  notice?: ReactNode;
}

const COPY = {
  student: {
    eyebrow: "Student Canvas",
    arabic: "بوابة الطالب",
    title: "Your studies, in one place.",
    lede: "Your six-week roadmap, sessions and live classroom, practice recordings and faculty feedback, invoices and certificates.",
    demoTitle: "Preview the Student Canvas",
    demoBody: "Explore a complete demonstration canvas, with sample data for a student on the Executive Vocal & Bayātī Suite. No account required; nothing you do is saved.",
    demoButton: "Preview Demo Student Canvas",
    redirectTo: "/portal" as const,
  },
  director: {
    eyebrow: "Director & Faculty Command Center",
    arabic: "مركز الإدارة",
    title: "The Command Center.",
    lede: "Applications, onboarding, roadmaps, recordings for review, invoices and certificates, for the Academic Director and faculty.",
    demoTitle: "Preview the Command Center",
    demoBody: "Explore the Command Center with fictional applications, students and invoices. Actions are simulated and nothing is saved.",
    demoButton: "Preview Demo Command Center",
    redirectTo: "/admin" as const,
  },
};

/** Sign-in and one-click demonstration access for the Canvas and Command Center. */
export function AccessGate({ audience, accountsEnabled, notice }: AccessGateProps) {
  const copy = COPY[audience];

  return (
    <section className="surface-ivory py-16 sm:py-24">
      <div className="container-luxe">
        <div className="mx-auto max-w-2xl text-center">
          <div className="flex justify-center">
            <Emblem size={84} variant="mark" />
          </div>
          <p className="eyebrow mt-8 flex items-center justify-center gap-3 text-gold-ink">
            <StarGlyph className="size-3" filled />
            {copy.eyebrow}
          </p>
          <p lang="ar" className="mt-5 font-arabic text-2xl text-gold-ink">
            {copy.arabic}
          </p>
          <h1 className="mt-2 font-display text-5xl font-semibold leading-tight text-heritage">{copy.title}</h1>
          <p className="mt-5 text-[1.02rem] leading-8 text-ink-muted">{copy.lede}</p>
        </div>

        {notice && <div className="mx-auto mt-10 max-w-4xl">{notice}</div>}

        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="bg-white p-7 ring-1 ring-hairline-gold sm:p-9">
            <p className="eyebrow flex items-center gap-2 text-gold-ink">
              <KeyRound aria-hidden className="size-3.5" />
              Sign in
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-heritage">
              {audience === "student" ? "Enrolled students" : "Director & faculty"}
            </h2>
            {!accountsEnabled && (
              <p className="mt-3 bg-parchment p-4 text-[0.88rem] leading-6 text-ink-muted ring-1 ring-inset ring-hairline-gold">
                Accounts open once the Institute’s student records are connected. Until then, explore the demonstration.
              </p>
            )}
            <div className="mt-6">
              <SignInForm redirectTo={copy.redirectTo} enabled={accountsEnabled} />
            </div>
            <p className="mt-5 flex items-start gap-2 text-[12px] leading-5 text-ink-muted">
              <ShieldCheck aria-hidden className="mt-0.5 size-3.5 shrink-0 text-gold-ink" />
              Your login is issued by the Admissions Desk at enrolment. Lost your details? Contact the Admissions Desk.
            </p>
          </div>

          <div className="relative overflow-hidden bg-heritage p-7 text-ivory ring-1 ring-gold/30 sm:p-9">
            <StarLattice id={`${audience}-demo-lattice`} opacity={0.08} />
            <div className="relative flex h-full flex-col">
              <p className="eyebrow flex items-center gap-2 text-gold-soft">
                <Eye aria-hidden className="size-3.5" />
                Demonstration
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold">{copy.demoTitle}</h2>
              <p className="mt-4 text-[0.95rem] leading-7 text-ivory/70">{copy.demoBody}</p>
              <form action="/api/demo" method="post" className="mt-auto pt-8">
                <input type="hidden" name="role" value={audience} />
                <input type="hidden" name="intent" value="enter" />
                <button type="submit" className={buttonClasses("gold", "lg", "w-full")}>
                  {copy.demoButton}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
