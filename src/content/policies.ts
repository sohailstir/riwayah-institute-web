import type { InstituteConfig } from "@/config/institute";

/**
 * Institutional regulations shown on /policies.
 * Numbers (notice period, retainer size, validity) come from
 * institute.academics so they stay consistent across the site.
 *
 * This text is a considered starting point, not legal advice: have it
 * reviewed before launch, particularly the Privacy Policy.
 */

export interface PolicyClause {
  heading: string;
  text: string;
}

export interface PolicySection {
  id: string;
  code: string;
  title: string;
  arabic: string;
  summary: string;
  clauses: PolicyClause[];
}

export function buildPolicies(config: InstituteConfig): PolicySection[] {
  const { sessionMinutes, retainerSessions, retainerValidityWeeks, rescheduleNoticeHours } = config.academics;
  const notice = `${rescheduleNoticeHours} hours’`;

  return [
    {
      id: "rescheduling",
      code: "RIW-POL-24A",
      title: `${rescheduleNoticeHours}-Hour Executive Rescheduling`,
      arabic: "سياسة إعادة الجدولة",
      summary: `Sessions may be moved free of charge with at least ${notice} notice.`,
      clauses: [
        {
          heading: "Notice",
          text: `A session may be rescheduled without charge when at least ${notice} notice is given before its scheduled start, through the Student Canvas or by message to the Admissions Desk.`,
        },
        {
          heading: "Late changes and missed sessions",
          text: `Requests made with less than ${notice} notice, and sessions missed without notice, are counted as delivered and deducted from the current retainer.`,
        },
        {
          heading: "Punctuality",
          text: "Sessions begin and end at their scheduled times. A late start does not extend the session; after fifteen minutes without contact, the session is recorded as missed.",
        },
        {
          heading: "Changes by the Institute",
          text: "If the Institute moves or cancels a session, it is always rescheduled at no cost and is never deducted from the retainer.",
        },
        {
          heading: "Exceptional circumstances",
          text: "In cases of illness, bereavement or genuine emergency, the Office of the Director may waive this policy at its discretion.",
        },
        {
          heading: "Time zones",
          text: `Sessions are scheduled in the student’s own time zone. The Institute’s reference time is Gulf Standard Time (UTC+4).`,
        },
      ],
    },
    {
      id: "retainer",
      code: "RIW-POL-RT1",
      title: "Advance Retainer Terms",
      arabic: "شروط الدفع المسبق",
      summary: `Instruction is taken in retainers of ${retainerSessions} sessions, payable in advance.`,
      clauses: [
        {
          heading: "The retainer",
          text: `Instruction is provided in retainers of ${retainerSessions} one-to-one sessions of ${sessionMinutes} minutes, payable in advance of the first session of each retainer.`,
        },
        {
          heading: "Invoices and payment",
          text: "Each retainer is invoiced under a unique RIW reference and may be settled by card through secure online checkout, or by bank transfer within the UAE and the GCC. Instruction begins once payment is confirmed.",
        },
        {
          heading: "Currency",
          text: `Invoices are issued in ${config.remittance.currencyDefault} by default; invoices in GBP or USD are available on request.`,
        },
        {
          heading: "Validity",
          text: `The sessions of a retainer are to be taken within ${retainerValidityWeeks} weeks of its first session. The Office of the Director may extend this period on request.`,
        },
        {
          heading: "Refunds",
          text: "Requests for the refund of unused sessions are made in writing to the Office of the Director and considered individually. Sessions delivered, or counted as delivered under RIW-POL-24A, are not refundable.",
        },
        {
          heading: "Continuity",
          text: "Continuing students are invited to renew before the final session of a retainer, so that their roadmap continues without interruption.",
        },
      ],
    },
    {
      id: "integrity",
      code: "RIW-POL-AI1",
      title: "Academic Integrity",
      arabic: "الأمانة العلمية",
      summary: "Honest work, faithful transmission and certificates that mean what they say.",
      clauses: [
        {
          heading: "Honest work",
          text: "Assessments, written work and audio submissions must be the student’s own. Using another person’s work, or undisclosed AI-generated work, in an assessed task is not permitted.",
        },
        {
          heading: "Audio submissions",
          text: "Recordings submitted for assessment must be unedited recordings of the student’s own voice, without pitch correction or other processing.",
        },
        {
          heading: "Certification",
          text: "Certificates are issued only on completion of a track’s requirements and final assessment. Each carries a unique identifier that any institution can verify through the Institute’s public registry.",
        },
        {
          heading: "Misrepresentation",
          text: "Misrepresenting credentials, or the outcome of an assessment, may lead to the withdrawal of a certificate and of enrolment.",
        },
        {
          heading: "Adab",
          text: "Students and faculty alike observe the adab of sacred learning: respect for the teacher, the text and the trust of transmission.",
        },
      ],
    },
    {
      id: "safeguarding",
      code: "RIW-POL-SG1",
      title: "Safeguarding & Conduct",
      arabic: "الحماية وآداب التعامل",
      summary: "Safe, professional and, where preferred, same-gender instruction.",
      clauses: [
        {
          heading: "Same-gender instruction",
          text: "Every student may elect an instructor of the same gender, at every level and on every track.",
        },
        {
          heading: "Students under eighteen",
          text: "A parent or guardian enrols the student, remains reachable throughout each session and is welcome to attend.",
        },
        {
          heading: "Approved channels",
          text: "Sessions take place only on the Institute’s approved video platform, and faculty communicate with students only through Institute channels.",
        },
        {
          heading: "Recordings",
          text: "Sessions may be recorded for the student’s revision and for quality review. Recordings are available only to the student, the instructor and the Academic Director, and a student may ask for a session not to be recorded.",
        },
        {
          heading: "Raising a concern",
          text: `Concerns may be raised in confidence with the Office of the Director at ${config.emails.director}.`,
        },
      ],
    },
    {
      id: "privacy",
      code: "RIW-POL-PR1",
      title: "Privacy Policy",
      arabic: "سياسة الخصوصية",
      summary: "What we collect, why, and the choices you have.",
      clauses: [
        {
          heading: "Who we are",
          text: `${config.name}, ${config.location}, is responsible for the personal data described here. Contact: ${config.emails.general}.`,
        },
        {
          heading: "What we collect",
          text: "Through the admissions form: your name, email address, WhatsApp number, country, time zone, study preferences, availability and any notes, together with your Self-Diagnostic profile if you attach it. For enrolled students we also keep session records, submissions, invoices and certificates.",
        },
        {
          heading: "How we use it",
          text: "To assess, place, schedule and teach you; to issue invoices and certificates; and to contact you about your studies. We do not sell personal data or use it for advertising.",
        },
        {
          heading: "Your microphone",
          text: "The Conservatory’s Calibration Mirror analyses sound entirely within your browser: nothing is recorded or transmitted. Recordings you choose to submit through the Student Canvas are stored for faculty review.",
        },
        {
          heading: "Browser storage",
          text: "The site uses only essential browser storage, for example to carry your Self-Diagnostic result to the admissions form within the same visit. There are no advertising or tracking cookies.",
        },
        {
          heading: "Service providers",
          text: "Trusted providers process data on our behalf for hosting, database storage, email delivery and card payments, under appropriate confidentiality terms.",
        },
        {
          heading: "Retention",
          text: "Applications that do not lead to enrolment are deleted within twelve months. Certificate records (name, track, grade and date) are retained so that certificates remain verifiable.",
        },
        {
          heading: "Your rights",
          text: `You may ask to access, correct or delete your personal data, or object to its use, by writing to ${config.emails.general}. We handle personal data in line with applicable data-protection law, including the UAE’s Federal Decree-Law No. 45 of 2021 on the Protection of Personal Data.`,
        },
      ],
    },
  ];
}
