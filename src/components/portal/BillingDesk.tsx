"use client";

import { Building2, CreditCard, LoaderCircle } from "lucide-react";
import { useState, type FormEvent } from "react";
import { StatusBadge } from "@/components/lms/StatusBadge";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { inputClasses } from "@/components/ui/FormControls";
import { postJson } from "@/lib/client-api";
import { cn } from "@/lib/cn";
import type { CanvasInvoice } from "@/lib/lms-types";

interface WireDetails {
  bankName: string;
  accountName: string;
  iban: string;
  swift: string;
  masked: boolean;
}

interface BillingDeskProps {
  invoices: CanvasInvoice[];
  stripeEnabled: boolean;
  demo: boolean;
  wire: WireDetails;
  returnNotice: { kind: "paid" | "cancelled"; invoiceNumber: string } | null;
}

type Messages = Record<string, { tone: "error" | "success"; text: string }>;

/** Invoices with Stripe card checkout and UAE/GCC bank-wire confirmation. */
export function BillingDesk({ invoices: initial, stripeEnabled, demo, wire, returnNotice }: BillingDeskProps) {
  const [invoices, setInvoices] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [transferFor, setTransferFor] = useState<string | null>(null);
  const [reference, setReference] = useState("");
  const [messages, setMessages] = useState<Messages>({});

  const say = (invoiceNumber: string, tone: "error" | "success", text: string) =>
    setMessages((previous) => ({ ...previous, [invoiceNumber]: { tone, text } }));

  const payByCard = async (invoiceNumber: string) => {
    if (demo) {
      say(
        invoiceNumber,
        "success",
        "Card payment is simulated in the demonstration. Enrolled students continue to Stripe’s secure checkout page.",
      );
      return;
    }
    setBusy(invoiceNumber);
    const result = await postJson<{ url: string }>("/api/checkout/stripe", { invoiceNumber });
    setBusy(null);
    if (result.ok) {
      window.location.assign(result.data.url);
      return;
    }
    say(invoiceNumber, "error", result.message);
  };

  const confirmTransfer = async (event: FormEvent<HTMLFormElement>, invoiceNumber: string) => {
    event.preventDefault();
    setBusy(invoiceNumber);
    const result = await postJson<{ demo?: boolean }>("/api/portal/remittance", { invoiceNumber, reference });
    setBusy(null);
    if (!result.ok) {
      say(invoiceNumber, "error", result.message);
      return;
    }
    setInvoices((previous) =>
      previous.map((invoice) =>
        invoice.invoiceNumber === invoiceNumber
          ? { ...invoice, status: "PROOF_UPLOADED", paymentMethod: "UAE_WIRE", remittanceReference: reference }
          : invoice,
      ),
    );
    say(
      invoiceNumber,
      "success",
      result.data.demo
        ? "Transfer confirmation simulated (demonstration). Nothing has been sent."
        : "Thank you. The Admissions Desk will confirm receipt of your transfer.",
    );
    setTransferFor(null);
    setReference("");
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
      <section aria-labelledby="invoices-title" className="min-w-0">
        <p className="eyebrow text-gold-ink">Billing & invoices</p>
        <h2 id="invoices-title" className="mt-2 font-display text-3xl font-semibold text-heritage">
          Your invoices
        </h2>
        {returnNotice && (
          <p role="status" className="mt-5 bg-white p-4 text-[0.9rem] text-heritage ring-1 ring-gold/50">
            {returnNotice.kind === "paid"
              ? `Thank you: your card payment for ${returnNotice.invoiceNumber} was received. The invoice updates once Stripe confirms it.`
              : `Card checkout for ${returnNotice.invoiceNumber} was cancelled. Nothing was charged.`}
          </p>
        )}

        {invoices.length === 0 ? (
          <p className="mt-6 bg-white p-6 text-ink-muted ring-1 ring-hairline-gold">You have no invoices.</p>
        ) : (
          <ol className="mt-6 space-y-4">
            {invoices.map((invoice) => {
              const message = messages[invoice.invoiceNumber];
              const working = busy === invoice.invoiceNumber;
              return (
                <li key={invoice.invoiceNumber} className="bg-white p-5 ring-1 ring-hairline-gold sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[13px] tracking-[0.06em] text-gold-ink">{invoice.invoiceNumber}</p>
                      <p className="mt-1 font-display text-xl font-semibold leading-snug text-heritage">{invoice.description}</p>
                      <p className="mt-1 text-[12px] text-ink-muted">
                        Issued {invoice.issuedLabel}
                        {invoice.dueLabel && invoice.status === "PENDING" ? ` · due ${invoice.dueLabel}` : ""}
                        {invoice.paidLabel ? ` · paid ${invoice.paidLabel}` : ""}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-2xl font-semibold text-heritage">{invoice.amountLabel}</p>
                      <StatusBadge kind="invoice" status={invoice.status} className="mt-1" />
                    </div>
                  </div>

                  {invoice.status === "PROOF_UPLOADED" && (
                    <p className="mt-4 text-[13px] text-ink-muted">
                      Bank transfer reference <span className="font-mono text-heritage">{invoice.remittanceReference}</span> is being
                      verified by the Admissions Desk.
                    </p>
                  )}
                  {invoice.status === "PAID" && (
                    <p className="mt-4 text-[13px] text-ink-muted">
                      Paid {invoice.paymentMethod === "STRIPE" ? "by card" : "by bank transfer"}
                      {invoice.remittanceReference ? ` · reference ${invoice.remittanceReference}` : ""}.
                    </p>
                  )}

                  {invoice.status === "PENDING" && (
                    <div className="mt-5 border-t border-hairline pt-5">
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => payByCard(invoice.invoiceNumber)}
                          disabled={working || (!stripeEnabled && !demo)}
                          className={buttonClasses("primary", "sm")}
                        >
                          {working && transferFor !== invoice.invoiceNumber ? (
                            <LoaderCircle aria-hidden className="size-3.5 animate-spin" />
                          ) : (
                            <CreditCard aria-hidden className="size-3.5" />
                          )}
                          Pay by card
                        </button>
                        <button
                          type="button"
                          onClick={() => setTransferFor(transferFor === invoice.invoiceNumber ? null : invoice.invoiceNumber)}
                          aria-expanded={transferFor === invoice.invoiceNumber}
                          className={buttonClasses("outline", "sm")}
                        >
                          <Building2 aria-hidden className="size-3.5" />
                          I paid by bank transfer
                        </button>
                      </div>
                      {!stripeEnabled && !demo && (
                        <p className="mt-3 text-[12px] text-ink-muted">Online card payment is being connected; bank transfer is available now.</p>
                      )}

                      {transferFor === invoice.invoiceNumber && (
                        <form onSubmit={(event) => confirmTransfer(event, invoice.invoiceNumber)} className="mt-4 flex flex-col gap-3 sm:flex-row">
                          <label className="sr-only" htmlFor={`reference-${invoice.invoiceNumber}`}>
                            Transfer reference
                          </label>
                          <input
                            id={`reference-${invoice.invoiceNumber}`}
                            required
                            minLength={4}
                            maxLength={60}
                            value={reference}
                            onChange={(event) => setReference(event.target.value)}
                            placeholder="Bank transfer reference"
                            className={inputClasses()}
                          />
                          <button type="submit" disabled={working} className={buttonClasses("gold", "sm", "shrink-0")}>
                            {working && <LoaderCircle aria-hidden className="size-3.5 animate-spin" />}
                            Confirm transfer
                          </button>
                        </form>
                      )}
                    </div>
                  )}

                  {message && (
                    <p
                      role={message.tone === "error" ? "alert" : "status"}
                      className={cn("mt-4 text-[13px]", message.tone === "error" ? "text-oxblood" : "text-heritage")}
                    >
                      {message.text}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <aside aria-labelledby="wire-title" className="min-w-0 self-start bg-heritage p-6 text-ivory ring-1 ring-gold/30 sm:p-8">
        <p className="eyebrow text-gold-soft">UAE / GCC bank transfer</p>
        <h2 id="wire-title" className="mt-3 font-display text-2xl font-semibold">
          Remittance details
        </h2>
        <dl className="mt-6 space-y-4 text-[0.9rem]">
          {[
            { label: "Bank", value: wire.bankName },
            { label: "Account name", value: wire.accountName },
            { label: "IBAN", value: wire.iban },
            { label: "SWIFT / BIC", value: wire.swift },
          ].map((row) => (
            <div key={row.label}>
              <dt className="text-[11px] uppercase tracking-[0.16em] text-ivory/50">{row.label}</dt>
              <dd className="mt-0.5 break-all font-mono text-gold-soft">{row.value}</dd>
            </div>
          ))}
        </dl>
        {wire.masked && (
          <p className="mt-5 text-[12px] leading-5 text-ivory/60">Account numbers are shown to enrolled students only.</p>
        )}
        <p className="mt-5 border-t border-gold/20 pt-5 text-[12.5px] leading-6 text-ivory/70">
          Please quote your invoice number as the payment reference, then confirm the transfer here with the reference from your
          bank.
        </p>
      </aside>
    </div>
  );
}
