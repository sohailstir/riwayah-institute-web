import { LogOut } from "lucide-react";
import { signOutOfCanvas } from "@/app/actions/session";
import { cn } from "@/lib/cn";

/** Banner shown across every demonstration view. */
export function DemoBanner({ audience }: { audience: "student" | "director" }) {
  return (
    <div className="bg-gold text-forest print:hidden">
      <div className="container-luxe flex flex-col gap-2 py-2.5 text-[12.5px] sm:flex-row sm:items-center sm:justify-between">
        <p>
          <span className="font-semibold">Demonstration {audience === "student" ? "Student Canvas" : "Command Center"}.</span>{" "}
          Sample data only: actions are simulated and nothing is saved.
        </p>
        <form action="/api/demo" method="post">
          <input type="hidden" name="role" value={audience} />
          <input type="hidden" name="intent" value="exit" />
          <button type="submit" className="font-semibold underline decoration-forest/40 underline-offset-4 hover:decoration-forest">
            Exit demonstration
          </button>
        </form>
      </div>
    </div>
  );
}

/** Signs out of an account (or leaves a demonstration). */
export function SignOutButton({ redirectTo, tone = "dark", className }: { redirectTo: "/portal" | "/admin"; tone?: "dark" | "light"; className?: string }) {
  return (
    <form action={signOutOfCanvas} className={className}>
      <input type="hidden" name="redirectTo" value={redirectTo} />
      <button
        type="submit"
        className={cn(
          "inline-flex items-center gap-2 rounded-[2px] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] ring-1 ring-inset transition-colors",
          tone === "dark" ? "text-ivory/80 ring-ivory/25 hover:text-gold-soft hover:ring-gold-soft" : "text-heritage ring-heritage/25 hover:ring-gold",
        )}
      >
        <LogOut aria-hidden className="size-3.5" />
        Sign out
      </button>
    </form>
  );
}
