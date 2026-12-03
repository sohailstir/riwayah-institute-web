import type { NextRequest } from "next/server";
import { badRequest, databaseOffline, fail, field, json, notFound, readJson, unauthorised } from "@/lib/api";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db";
import { buildDemoCanvas } from "@/lib/demo/fixtures";
import { getViewer, isStudent } from "@/lib/viewer";
import { Invoice } from "@/models/Invoice";

/**
 * POST /api/portal/remittance: confirms a UAE/GCC bank-wire payment.
 * Body: { invoiceNumber, reference }. The invoice moves to PROOF_UPLOADED
 * until the Admissions Desk confirms receipt.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const viewer = await getViewer();
  if (!isStudent(viewer)) return unauthorised();
  const body = await readJson(request);
  if (!body) return badRequest();

  const invoiceNumber = field(body.invoiceNumber, 40);
  const reference = field(body.reference, 60);
  if (!invoiceNumber) return badRequest();
  if (!/^[A-Za-z0-9][A-Za-z0-9 ./-]{3,59}$/.test(reference)) {
    return fail(422, "invalid-reference", "Please enter the transfer reference shown on your bank confirmation.");
  }

  const result = { ok: true, invoice: { invoiceNumber, status: "PROOF_UPLOADED", paymentMethod: "UAE_WIRE", remittanceReference: reference } };

  if (viewer.kind === "demo") {
    const invoice = buildDemoCanvas().invoices.find((item) => item.invoiceNumber === invoiceNumber);
    if (!invoice) return notFound("invoice");
    if (invoice.status !== "PENDING") return fail(409, "not-payable", "This invoice is not awaiting payment.");
    return json({ ...result, demo: true });
  }

  if (!isDatabaseConfigured()) return databaseOffline();
  try {
    await connectToDatabase();
    const updated = await Invoice.findOneAndUpdate(
      { invoiceNumber, studentId: viewer.studentId, status: "PENDING" },
      { status: "PROOF_UPLOADED", paymentMethod: "UAE_WIRE", remittanceReference: reference },
      { returnDocument: "after" },
    ).lean();
    if (!updated) return fail(409, "not-payable", "This invoice is not awaiting payment.");
    return json(result);
  } catch (error) {
    console.error("[portal] Remittance confirmation failed:", error instanceof Error ? error.message : "unknown error");
    return fail(500, "save-failed", "The confirmation could not be saved. Please try again.");
  }
}
