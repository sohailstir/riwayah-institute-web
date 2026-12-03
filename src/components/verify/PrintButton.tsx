"use client";

import { Printer } from "lucide-react";
import { buttonClasses } from "@/components/ui/ButtonLink";

/** Opens the browser's print dialog (the certificate prints on A4 landscape). */
export function PrintButton({ label = "Print certificate" }: { label?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={buttonClasses("outline", "sm")}>
      <Printer aria-hidden className="size-3.5" />
      {label}
    </button>
  );
}
