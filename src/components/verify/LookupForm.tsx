import { Search } from "lucide-react";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { inputClasses } from "@/components/ui/FormControls";
import { cn } from "@/lib/cn";

/** A plain GET form to /verify, which redirects to /verify/[certId]. Works without JavaScript. */
export function LookupForm({ defaultValue = "", error, className }: { defaultValue?: string; error?: string | null; className?: string }) {
  return (
    <form action="/verify" method="get" className={cn("w-full", className)} role="search">
      <label htmlFor="certificate-id" className="text-[13px] font-semibold text-heritage">
        Certificate ID
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          id="certificate-id"
          name="id"
          required
          autoComplete="off"
          spellCheck={false}
          defaultValue={defaultValue}
          placeholder="RIW-CERT-XXXX"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "certificate-id-error" : "certificate-id-hint"}
          className={cn(inputClasses(Boolean(error)), "font-mono uppercase tracking-[0.08em]")}
        />
        <button type="submit" className={buttonClasses("primary", "md", "shrink-0")}>
          <Search aria-hidden className="size-4" />
          Verify
        </button>
      </div>
      {error ? (
        <p id="certificate-id-error" className="mt-2 text-[12.5px] text-oxblood">
          {error}
        </p>
      ) : (
        <p id="certificate-id-hint" className="mt-2 text-[12.5px] text-ink-muted">
          Printed at the foot of every Riwayah Institute certificate.
        </p>
      )}
    </form>
  );
}
