/**
 * ╔══════════════════════════════════════════════════════════════════════╗
 * ║   RIWAYAH INSTITUTE: MASTER INSTITUTIONAL CONFIGURATION              ║
 * ╚══════════════════════════════════════════════════════════════════════╝
 *
 *  This file is the single source of truth for the Institute's identity,
 *  contact points, social links, virtual-classroom settings and remittance
 *  details. The website, the floating Concierge Dock, the Student Canvas
 *  and outgoing emails all read from here.
 *
 *  HOW TO EDIT
 *  ───────────
 *   1. Change only the values (the text inside the quotes). Keep the keys.
 *   2. Anything in [SQUARE BRACKETS] or containing X's is a placeholder
 *      awaiting confirmation. Replace it before launch.
 *   3. Save, then restart `npm run dev` (or redeploy). No component code
 *      needs to change.
 *
 *  PRIVACY
 *  ───────
 *   • This file is read on the server. Browser components receive only the
 *     public subset they need (see src/lib/site.ts), so details such as the
 *     remittance block are not shipped in the public JavaScript bundle.
 *   • Never put API keys or passwords here. Those belong in `.env.local`.
 */

export type Currency = "AED" | "GBP" | "USD";

export interface InstituteConfig {
  /** Official English name of the Institute. */
  name: string;
  /** Formal subtitle shown beneath the name. */
  subtitle: string;
  /** Official Arabic title (rendered right-to-left in the Amiri typeface). */
  arabicTitle: string;
  /** Registered seat of the Institute. */
  location: string;
  /** Canonical public URL, used for metadata, emails and payment redirects. */
  siteUrl: string;
  /** IANA time zone of the Admissions Desk (UAE = Gulf Standard Time, UTC+4). */
  timezone: string;

  emails: {
    /** Public general enquiries. */
    general: string;
    /** Admissions & diagnostic bookings. Receives booking notifications. */
    admissions: string;
    /** Office of the Academic Director. */
    director: string;
  };

  phone: {
    /** Human-readable number shown on the site. */
    display: string;
    /** Dialable number used for `tel:` links: digits with a leading +, no spaces. */
    tel: string;
    /** WhatsApp number in international format, digits only, without + or 00. */
    whatsappNumber: string;
    /** Message pre-filled when a visitor opens WhatsApp from the site. */
    whatsappPrefill: string;
  };

  /** Full profile URLs. Remove a line (and its key in SocialLinks) to hide an icon. */
  socials: {
    instagram: string;
    tiktok: string;
    youtube: string;
    linkedin: string;
  };

  classroom: {
    /** Default virtual-classroom link (Google Meet / Zoom) used by the Student Canvas. */
    defaultMeetingBaseUrl: string;
    /**
     * Where "Book Assessment" buttons lead.
     *   • "#diagnostic-booking" → the on-site booking form on /admissions (default)
     *   • A full URL (e.g. a Calendly or Google Calendar appointment page) → opens externally
     */
    calendarBookingUrl: string;
  };

  /** Bank details shown to students who settle invoices by UAE/GCC bank wire. */
  remittance: {
    bankName: string;
    accountName: string;
    iban: string;
    swift: string;
    currencyDefault: Currency;
  };

  // ── Additional institutional details (used across the site) ──────────
  leadership: {
    academicDirector: {
      name: string;
      arabicName: string;
      title: string;
    };
  };

  /** Search-engine and social-sharing metadata. */
  seo: {
    description: string;
    keywords: string[];
  };
}

export const institute: InstituteConfig = {
  /* ── Identity ─────────────────────────────────────────────────────── */
  name: "Riwayah Institute",
  subtitle: "School of Islamic Sciences & Arabic",
  arabicTitle: "معهد رواية للعلوم الإسلامية واللغة العربية",
  location: "Ras Al Khaimah, United Arab Emirates",
  siteUrl: "https://riwayahinstitute.com",
  timezone: "Asia/Dubai",

  /* ── Email ────────────────────────────────────────────────────────── */
  emails: {
    general: "riwayahinstitute@gmail.com",
    admissions: "admissions@riwayahinstitute.com",
    director: "director@riwayahinstitute.com",
  },

  /* ── Telephone & WhatsApp ─────────────────────────────────────────── */
  phone: {
    display: "+971 XX XXX XXXX", // ← replace with the published number
    tel: "+971XXXXXXXXX", // ← same number, no spaces, leading +
    whatsappNumber: "971XXXXXXXXX", // ← same number, digits only
    whatsappPrefill:
      "As-salamu alaykum Riwayah Institute, I would like to inquire about an Academic Diagnostic Assessment.",
  },

  /* ── Social channels ──────────────────────────────────────────────── */
  socials: {
    instagram: "https://instagram.com/RiwayahInstitute",
    tiktok: "https://tiktok.com/@RiwayahInstitute",
    youtube: "https://youtube.com/@RiwayahInstitute",
    linkedin: "https://linkedin.com/company/riwayah-institute",
  },

  /* ── Virtual classroom & booking ──────────────────────────────────── */
  classroom: {
    defaultMeetingBaseUrl: "https://meet.google.com/xxx-xxxx-xxx", // ← default Meet room
    calendarBookingUrl: "#diagnostic-booking",
  },

  /* ── Bank wire remittance (UAE / GCC) ─────────────────────────────── */
  remittance: {
    bankName: "[UAE BANK NAME - e.g., ADIB]",
    accountName: "Riwayah Institute",
    iban: "[AE00 0000 0000 0000 0000 000]",
    swift: "[XXXXXXXX]",
    currencyDefault: "AED",
  },

  /* ── Leadership ───────────────────────────────────────────────────── */
  leadership: {
    academicDirector: {
      name: "Ustadh Sohail Umar",
      arabicName: "الأستاذ سهيل عمر",
      title: "Academic Director",
    },
  },

  /* ── Search & sharing ─────────────────────────────────────────────── */
  seo: {
    description:
      "Riwayah Institute is an international online academy based in Ras Al Khaimah, UAE, offering one-to-one instruction in Quranic vocal science and the eight maqāmāt, classical Arabic philology, and the classical Shariah sciences, with dedicated male and female faculty.",
    keywords: [
      "Riwayah Institute",
      "online Quran academy UAE",
      "Quran maqamat course",
      "Tajweed online",
      "Hifz online",
      "classical Arabic course",
      "Nahw and Sarf",
      "Islamic studies online",
      "Ras Al Khaimah",
    ],
  },
};
