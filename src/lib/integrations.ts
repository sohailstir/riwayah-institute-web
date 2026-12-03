import { institute } from "@/config/institute";
import { isDatabaseConfigured } from "@/lib/db";

/**
 * Which external integrations are configured. Every feature checks these
 * flags and falls back to a safe demo or informational state when its
 * environment variables are absent.
 */

export function isAuthConfigured(): boolean {
  return Boolean(process.env.AUTH_SECRET?.trim());
}

/** Real sign-in needs both a session secret and the user database. */
export function isAccountsEnabled(): boolean {
  return isAuthConfigured() && isDatabaseConfigured();
}

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

export function isStripeWebhookConfigured(): boolean {
  return isStripeConfigured() && Boolean(process.env.STRIPE_WEBHOOK_SECRET?.trim());
}

/** Accounts granted the DIRECTOR role automatically (DIRECTOR_EMAILS, else the general inbox). */
export function directorEmails(): string[] {
  const configured = process.env.DIRECTOR_EMAILS?.trim() || institute.emails.general;
  return configured
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export interface IntegrationStatus {
  database: boolean;
  accounts: boolean;
  stripe: boolean;
}

export function integrationStatus(): IntegrationStatus {
  return { database: isDatabaseConfigured(), accounts: isAccountsEnabled(), stripe: isStripeConfigured() };
}
