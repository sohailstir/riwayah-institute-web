import type { NextRequest } from "next/server";
import { badRequest, fail, json } from "@/lib/api";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import { Invoice } from "@/models/Invoice";

/**
 * POST /api/webhooks/stripe: marks invoices PAID when Stripe confirms a
 * completed checkout. Requires STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET;
 * every event's signature is verified before it is trusted.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface CheckoutSessionLike {
  id: string;
  payment_status?: string | null;
  metadata?: Record<string, string> | null;
}

export async function POST(request: NextRequest) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!stripe || !secret) return fail(503, "stripe-not-configured", "Stripe webhooks are not configured.");

  const signature = request.headers.get("stripe-signature");
  if (!signature) return badRequest();
  const payload = await request.text();

  let event: { type: string; data: { object: unknown } };
  try {
    event = stripe.webhooks.constructEvent(payload, signature, secret);
  } catch {
    return fail(400, "invalid-signature", "The webhook signature could not be verified.");
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as CheckoutSessionLike;
    const invoiceNumber = session.metadata?.invoiceNumber;
    if (invoiceNumber && session.payment_status === "paid" && isDatabaseConfigured()) {
      try {
        await connectToDatabase();
        await Invoice.updateOne(
          { invoiceNumber, status: { $ne: "PAID" } },
          { status: "PAID", paymentMethod: "STRIPE", paidAt: new Date(), stripeSessionId: session.id },
        );
      } catch (error) {
        console.error("[billing] Could not record a Stripe payment:", error instanceof Error ? error.message : "unknown error");
        return fail(500, "save-failed", "The payment could not be recorded.");
      }
    }
  }
  return json({ received: true });
}
