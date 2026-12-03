import { institute } from "@/config/institute";

/**
 * Server-side selectors over the master configuration.
 *
 * Server Components call these and pass the plain results to Client
 * Components as props, so the browser bundle never imports
 * `@/config/institute` (and with it the remittance details) directly.
 * Client Components should import only the *types* from this module.
 */

export interface PublicBrand {
  name: string;
  subtitle: string;
  arabicTitle: string;
  location: string;
  timezone: string;
}

export interface ContactLinks {
  phoneDisplay: string;
  telHref: string;
  whatsappHref: string;
  generalEmail: string;
  admissionsEmail: string;
  directorEmail: string;
  admissionsMailto: string;
  /** Destination of every "Book Assessment" call to action. */
  bookingHref: string;
  bookingExternal: boolean;
}

export interface SocialLink {
  network: "instagram" | "tiktok" | "youtube" | "linkedin";
  label: string;
  href: string;
}

export function getPublicBrand(): PublicBrand {
  return {
    name: institute.name,
    subtitle: institute.subtitle,
    arabicTitle: institute.arabicTitle,
    location: institute.location,
    timezone: institute.timezone,
  };
}

export function buildWhatsAppHref(number: string, message: string): string {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildMailto(email: string, subject?: string): string {
  return subject ? `mailto:${email}?subject=${encodeURIComponent(subject)}` : `mailto:${email}`;
}

/**
 * Resolves a configurable link:
 *   "#anchor"  → the on-site booking form on /admissions
 *   "/path"    → an internal route
 *   "https://" → an external page (Calendly, Google Calendar, …)
 */
export function resolveConfiguredHref(url: string): { href: string; external: boolean } {
  if (url.startsWith("#")) return { href: `/admissions${url}`, external: false };
  if (url.startsWith("/")) return { href: url, external: false };
  return { href: url, external: /^https?:\/\//i.test(url) };
}

export function getContactLinks(): ContactLinks {
  const booking = resolveConfiguredHref(institute.classroom.calendarBookingUrl);
  return {
    phoneDisplay: institute.phone.display,
    telHref: `tel:${institute.phone.tel.replace(/\s/g, "")}`,
    whatsappHref: buildWhatsAppHref(institute.phone.whatsappNumber, institute.phone.whatsappPrefill),
    generalEmail: institute.emails.general,
    admissionsEmail: institute.emails.admissions,
    directorEmail: institute.emails.director,
    admissionsMailto: buildMailto(institute.emails.admissions, "Academic Diagnostic Assessment: Inquiry"),
    bookingHref: booking.href,
    bookingExternal: booking.external,
  };
}

export function getSocialLinks(): SocialLink[] {
  const { instagram, tiktok, youtube, linkedin } = institute.socials;
  const links: SocialLink[] = [
    { network: "instagram", label: "Instagram", href: instagram },
    { network: "tiktok", label: "TikTok", href: tiktok },
    { network: "youtube", label: "YouTube", href: youtube },
    { network: "linkedin", label: "LinkedIn", href: linkedin },
  ];
  return links.filter((link) => link.href.trim() !== "");
}
