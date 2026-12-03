import type { Metadata } from "next";
import { BillingDesk } from "@/components/portal/BillingDesk";
import { institute } from "@/config/institute";
import { loadStudentCanvas } from "@/lib/data/canvas";
import { isStripeConfigured } from "@/lib/integrations";

export const metadata: Metadata = { title: "Billing & Invoices", robots: { index: false, follow: false } };

const MASKED = "Shown to enrolled students";

export default async function BillingPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const load = await loadStudentCanvas();
  if (load.status !== "ok") return null;
  const { canvas } = load;
  const params = await searchParams;
  const pick = (value: string | string[] | undefined) => (typeof value === "string" && /^RIW-\d{4}-\d{3,6}$/.test(value) ? value : null);
  const paid = pick(params.paid);
  const cancelled = pick(params.cancelled);
  const demo = canvas.mode === "demo";
  const { remittance } = institute;

  return (
    <BillingDesk
      invoices={canvas.invoices}
      stripeEnabled={isStripeConfigured()}
      demo={demo}
      wire={{
        bankName: remittance.bankName,
        accountName: remittance.accountName,
        iban: demo ? MASKED : remittance.iban,
        swift: demo ? MASKED : remittance.swift,
        masked: demo,
      }}
      returnNotice={paid ? { kind: "paid", invoiceNumber: paid } : cancelled ? { kind: "cancelled", invoiceNumber: cancelled } : null}
    />
  );
}
