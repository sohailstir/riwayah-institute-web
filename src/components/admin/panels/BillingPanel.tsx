"use client";

import { Landmark, LoaderCircle, ReceiptText, X } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { useAdmin } from "@/components/admin/AdminContext";
import { EmptyState, FilterBar, Meta, miniButton, PanelHeading } from "@/components/admin/AdminUI";
import { StatusBadge } from "@/components/lms/StatusBadge";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { Field, inputClasses } from "@/components/ui/FormControls";
import type { AdminInvoice, AdminStudent, CurrencyCode, PaymentMethod } from "@/lib/lms-types";

type Filter = "OUTSTANDING" | "PROOF_UPLOADED" | "PAID" | "ALL";

const METHOD_LABEL: Record<PaymentMethod, string> = { STRIPE: "Card (Stripe)", UAE_WIRE: "UAE bank transfer" };
const CURRENCIES: CurrencyCode[] = ["AED", "GBP", "USD"];

/** Invoices: issuing, transfer confirmation and payment status. */
export function BillingPanel() {
  const { data, setData, act, busy, isDirector } = useAdmin();
  const [filter, setFilter] = useState<Filter>("OUTSTANDING");
  const [showForm, setShowForm] = useState(false);

  const outstanding = data.invoices.filter((invoice) => invoice.status !== "PAID");
  const count = (status: AdminInvoice["status"]) => data.invoices.filter((invoice) => invoice.status === status).length;
  const list =
    filter === "ALL" ? data.invoices : filter === "OUTSTANDING" ? outstanding : data.invoices.filter((invoice) => invoice.status === filter);

  const markPaid = (invoice: AdminInvoice) =>
    act<{ invoiceNumber: string; paidLabel: string; paymentMethod?: PaymentMethod }>(
      { action: "invoice.markPaid", invoiceNumber: invoice.invoiceNumber },
      `${invoice.invoiceNumber} marked as paid.`,
      (result) =>
        setData((current) => ({
          ...current,
          invoices: current.invoices.map((item) =>
            item.invoiceNumber === result.invoiceNumber
              ? {
                  ...item,
                  status: "PAID" as const,
                  paidLabel: result.paidLabel,
                  paymentMethod: result.paymentMethod ?? item.paymentMethod ?? ("UAE_WIRE" as const),
                }
              : item,
          ),
        })),
    );

  return (
    <div className="space-y-8">
      <PanelHeading
        eyebrow="Billing"
        title="Invoices and payments"
        description="Card payments are confirmed automatically by Stripe. Bank transfers are confirmed here once the funds are seen on the statement."
        actions={
          isDirector && !showForm ? (
            <button type="button" onClick={() => setShowForm(true)} className={buttonClasses("primary", "sm")}>
              <ReceiptText aria-hidden className="size-4" />
              Issue an invoice
            </button>
          ) : undefined
        }
      />

      {isDirector && showForm && <InvoiceForm students={data.students} onClose={() => setShowForm(false)} />}

      <FilterBar
        label="Filter invoices"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "OUTSTANDING", label: "Outstanding", count: outstanding.length },
          { value: "PROOF_UPLOADED", label: "Transfers to confirm", count: count("PROOF_UPLOADED") },
          { value: "PAID", label: "Paid", count: count("PAID") },
          { value: "ALL", label: "All", count: data.invoices.length },
        ]}
      />

      {list.length === 0 ? (
        <EmptyState title={filter === "OUTSTANDING" ? "Nothing is outstanding." : "No invoices here."}>
          Issued invoices appear here, and in each student’s Canvas.
        </EmptyState>
      ) : (
        <ul className="space-y-4">
          {list.map((invoice) => (
            <li key={invoice.invoiceNumber}>
              <article className="bg-white p-5 ring-1 ring-hairline-gold sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[12px] tracking-[0.08em] text-gold-ink">{invoice.invoiceNumber}</p>
                    <h3 className="mt-1 font-display text-xl font-semibold text-heritage">
                      {invoice.studentName} <span className="font-mono text-[12px] font-normal text-ink-muted">{invoice.studentId}</span>
                    </h3>
                    <p className="mt-1 text-[13px] leading-6 text-ink-muted">{invoice.description}</p>
                  </div>
                  <div className="flex flex-col items-start gap-2 sm:items-end">
                    <p className="text-2xl font-semibold tabular-nums text-heritage">{invoice.amountLabel}</p>
                    <StatusBadge kind="invoice" status={invoice.status} />
                  </div>
                </div>

                <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:grid-cols-5">
                  <Meta label="Issued">{invoice.issuedLabel}</Meta>
                  <Meta label="Due">{invoice.dueLabel ?? "On receipt"}</Meta>
                  <Meta label="Method">{invoice.paymentMethod ? METHOD_LABEL[invoice.paymentMethod] : "Not yet chosen"}</Meta>
                  <Meta label="Transfer reference">
                    {invoice.remittanceReference ? <span className="font-mono">{invoice.remittanceReference}</span> : "None"}
                  </Meta>
                  <Meta label="Paid">{invoice.paidLabel ?? "Not yet"}</Meta>
                </dl>

                {isDirector && invoice.status !== "PAID" && (
                  <div className="mt-5 flex flex-col gap-3 border-t border-hairline pt-4 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void markPaid(invoice)}
                      className={miniButton(invoice.status === "PROOF_UPLOADED" ? "gold" : "solid", "self-start")}
                    >
                      <Landmark aria-hidden className="size-3.5" />
                      {invoice.status === "PROOF_UPLOADED" ? "Confirm transfer received" : "Mark as paid"}
                    </button>
                    <p className="text-[12px] leading-5 text-ink-muted">
                      {invoice.status === "PROOF_UPLOADED"
                        ? "Check the bank statement for this reference before confirming."
                        : "For payments received outside the Canvas, such as a transfer without a reference."}
                    </p>
                  </div>
                )}
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function standardDescription(student: AdminStudent): string {
  if (!student.retainer || !student.syllabusCode) return "";
  return `Retainer · ${student.retainer.size} sessions · ${student.syllabusTitle ?? student.syllabusCode} (${student.syllabusCode})`;
}

function InvoiceForm({ students, onClose }: { students: AdminStudent[]; onClose: () => void }) {
  const { setData, act, busy, defaults } = useAdmin();
  const [studentId, setStudentId] = useState("");
  const [description, setDescription] = useState("");
  const [edited, setEdited] = useState(false);
  const ids = useId();

  const chooseStudent = (value: string) => {
    setStudentId(value);
    const student = students.find((item) => item.studentId === value);
    if (!edited && student) setDescription(standardDescription(student));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const dueAt = String(form.get("dueAt") ?? "");
    const ok = await act<{ invoice: AdminInvoice }>(
      {
        action: "invoice.create",
        studentId,
        description,
        amount: Number(form.get("amount")),
        currency: String(form.get("currency") ?? defaults.currency),
        ...(dueAt ? { dueAt } : {}),
      },
      (result) => `Invoice ${result.invoice.invoiceNumber} issued to ${result.invoice.studentName}.`,
      (result) => setData((current) => ({ ...current, invoices: [result.invoice, ...current.invoices] })),
    );
    if (ok) {
      formElement.reset();
      setStudentId("");
      setDescription("");
      setEdited(false);
    }
  };

  return (
    <section aria-labelledby={`${ids}-title`} className="bg-white p-5 ring-1 ring-gold/50 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <p className="eyebrow text-gold-ink">New invoice</p>
          <h3 id={`${ids}-title`} className="mt-2 font-display text-3xl font-semibold text-heritage">
            Issue an invoice
          </h3>
          <p className="mt-1 text-[13px] leading-6 text-ink-muted">
            The invoice appears in the student’s Canvas at once, payable by card or by UAE bank transfer.
          </p>
        </div>
        <button type="button" onClick={onClose} className={miniButton("outline")}>
          <X aria-hidden className="size-3.5" />
          Close
        </button>
      </div>

      {students.length === 0 ? (
        <p className="mt-6 text-[13px] text-ink-muted">Onboard a student first: invoices are issued to enrolled students.</p>
      ) : (
        <form onSubmit={submit} className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          <Field id={`${ids}-student`} label="Student" required>
            <select
              id={`${ids}-student`}
              required
              value={studentId}
              onChange={(event) => chooseStudent(event.target.value)}
              className={inputClasses()}
            >
              <option value="" disabled>
                Choose a student
              </option>
              {students.map((student) => (
                <option key={student.studentId} value={student.studentId}>
                  {student.name} · {student.studentId}
                </option>
              ))}
            </select>
          </Field>
          <Field id={`${ids}-due`} label="Due date" hint="Optional">
            <input id={`${ids}-due`} name="dueAt" type="date" className={inputClasses()} />
          </Field>
          <Field id={`${ids}-description`} label="Description" required className="md:col-span-2">
            <input
              id={`${ids}-description`}
              required
              minLength={3}
              maxLength={300}
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                setEdited(true);
              }}
              placeholder="e.g. Retainer · 8 sessions · suite title (code)"
              className={inputClasses()}
            />
          </Field>
          <Field id={`${ids}-amount`} label="Amount" required>
            <input
              id={`${ids}-amount`}
              name="amount"
              type="number"
              required
              min={1}
              step={0.01}
              inputMode="decimal"
              className={inputClasses()}
            />
          </Field>
          <Field id={`${ids}-currency`} label="Currency" required>
            <select id={`${ids}-currency`} name="currency" required defaultValue={defaults.currency} className={inputClasses()}>
              {CURRENCIES.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
          </Field>
          <div className="md:col-span-2">
            <button type="submit" disabled={busy} className={buttonClasses("primary", "md")}>
              {busy && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
              Issue invoice
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
