import { Resend } from "resend";
import { institute } from "@/config/institute";

/**
 * Transactional email via Resend, with graceful degradation: when
 * RESEND_API_KEY is empty nothing is sent and callers are told so.
 * RESEND_FROM_EMAIL must be an address on a domain verified in Resend.
 */

let client: Resend | null = null;

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

function getClient(): Resend | null {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return null;
  client ??= new Resend(key);
  return client;
}

export function senderAddress(): string {
  return process.env.RESEND_FROM_EMAIL?.trim() || `${institute.name} <onboarding@resend.dev>`;
}

export interface OutgoingEmail {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

export interface EmailResult {
  sent: boolean;
  id?: string;
  error?: string;
}

export async function sendEmail(message: OutgoingEmail): Promise<EmailResult> {
  const resend = getClient();
  if (!resend) return { sent: false, error: "Email is not configured (RESEND_API_KEY is empty)." };
  try {
    const { data, error } = await resend.emails.send({
      from: senderAddress(),
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
      replyTo: message.replyTo,
    });
    if (error) return { sent: false, error: error.message };
    return { sent: true, id: data?.id };
  } catch (error) {
    return { sent: false, error: error instanceof Error ? error.message : "Unknown email error" };
  }
}
