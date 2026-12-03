import type { NextRequest } from "next/server";
import { badRequest, databaseOffline, fail, field, json, notFound, readJson, unauthorised } from "@/lib/api";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import { getViewer, isStudent } from "@/lib/viewer";
import { Invoice } from "@/models/Invoice";

/**
 * POST /api/checkout/stripe: { invoiceNumber } → Stripe Checkout URL.
 * Without STRIPE_SECRET_KEY it answers 503 and the Canvas offers the bank
 * transfer instead. Demonstration invoices are never sent to Stripe.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const viewer = await getViewer();
  if (!isStudent(viewer)) return unauthorised();
  const body = await readJson(request);
  if (!body) return badRequest();
  const invoiceNumber = field(body.invoiceNumber, 40);
  if (!invoiceNumber) return badRequest();

  if (viewer.kind === "demo") {
    return fail(409, "demo-mode", "Card checkout is simulated in the demonstration: no payment is taken.");
  }

  const stripe = getStripe();
  if (!stripe) {
    return fail(503, "stripe-not-configured", "Online card payment is not yet available. Please settle this invoice by bank transfer.");
  }
  if (!isDatabaseConfigured()) return databaseOffline();

  try {
    await connectToDatabase();
    const invoice = await Invoice.findOne({ invoiceNumber, studentId: viewer.studentId });
    if (!invoice) return notFound("invoice");
    if (invoice.status !== "PENDING") return fail(409, "not-payable", "This invoice is not awaiting payment.");

    const origin = new URL(request.url).origin;
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      client_reference_id: invoice.invoiceNumber,
      customer_email: viewer.kind === "user" ? viewer.email : undefined,
      metadata: { invoiceNumber: invoice.invoiceNumber, studentId: invoice.studentId },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: invoice.currency.toLowerCase(),
            unit_amount: Math.round(invoice.amount * 100),
            product_data: { name: `${invoice.invoiceNumber} · ${invoice.description}`.slice(0, 250) },
          },
        },
      ],
      success_url: `${origin}/portal/billing?paid=${encodeURIComponent(invoice.invoiceNumber)}`,
      cancel_url: `${origin}/portal/billing?cancelled=${encodeURIComponent(invoice.invoiceNumber)}`,
    });

    invoice.stripeSessionId = session.id;
    await invoice.save();
    if (!session.url) return fail(502, "checkout-unavailable", "Stripe did not return a checkout page. Please try again.");
    return json({ ok: true, url: session.url });
  } catch (error) {
    console.error("[billing] Stripe checkout failed:", error instanceof Error ? error.message : "unknown error");
    return fail(502, "checkout-failed", "Card checkout could not be started. Please try again, or pay by bank transfer.");
  }
}
