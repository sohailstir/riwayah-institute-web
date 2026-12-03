import { Schema, model, models, type Model } from "mongoose";
import type { Currency } from "@/config/institute";

/** An invoice, e.g. RIW-2026-108, settled by Stripe or UAE/GCC bank wire. */

export const CURRENCIES: readonly Currency[] = ["AED", "GBP", "USD"];
export const PAYMENT_METHODS = ["STRIPE", "UAE_WIRE"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export const INVOICE_STATUSES = ["PENDING", "PROOF_UPLOADED", "PAID"] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export interface InvoiceRecord {
  invoiceNumber: string;
  studentId: string;
  description: string;
  /** In major units (e.g. dirhams). */
  amount: number;
  currency: Currency;
  paymentMethod?: PaymentMethod | null;
  status: InvoiceStatus;
  remittanceReference?: string | null;
  stripeSessionId?: string | null;
  issuedAt: Date;
  dueAt?: Date | null;
  paidAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const InvoiceSchema = new Schema<InvoiceRecord>(
  {
    invoiceNumber: { type: String, required: true, unique: true },
    studentId: { type: String, required: true, index: true },
    description: { type: String, required: true, maxlength: 300 },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: CURRENCIES, default: "AED" },
    paymentMethod: { type: String, enum: [...PAYMENT_METHODS, null], default: null },
    status: { type: String, enum: INVOICE_STATUSES, default: "PENDING", index: true },
    remittanceReference: { type: String, default: null, maxlength: 120 },
    stripeSessionId: { type: String, default: null },
    issuedAt: { type: Date, default: () => new Date() },
    dueAt: { type: Date, default: null },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "invoices" },
);

export const Invoice: Model<InvoiceRecord> =
  (models.Invoice as Model<InvoiceRecord> | undefined) ?? model<InvoiceRecord>("Invoice", InvoiceSchema);
