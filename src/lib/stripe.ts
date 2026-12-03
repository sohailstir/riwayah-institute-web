import Stripe from "stripe";

/** Stripe client, or null when STRIPE_SECRET_KEY is not configured. */

let client: Stripe | null = null;

export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  client ??= new Stripe(key);
  return client;
}
