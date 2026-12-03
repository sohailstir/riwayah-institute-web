import { institute } from "@/config/institute";
import {
  DAY_OPTIONS,
  FACULTY_OPTIONS,
  LEVEL_OPTIONS,
  TRACK_OPTIONS,
  WINDOW_OPTIONS,
  labelOf,
  summariseApplication,
  type AdmissionsInput,
} from "@/lib/admissions";
import { toRoman } from "@/lib/music";
import { buildWhatsAppHref } from "@/lib/site";

/**
 * Email templates for admissions. Table-based HTML with inline styles so
 * they render consistently across mail clients; every user-supplied value
 * is escaped.
 */

const COLORS = {
  emerald: "#0A2F24",
  forest: "#061E17",
  gold: "#D4AF37",
  goldInk: "#8A6A1C",
  ivory: "#FAF9F6",
  parchment: "#F3EFE6",
  ink: "#141716",
  muted: "#4A524F",
  hairline: "#E6DDC2",
};

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function rows(entries: Array<[string, string]>): string {
  return entries
    .map(
      ([label, value]) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid ${COLORS.hairline};font:600 11px/16px Arial,Helvetica,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:${COLORS.goldInk};width:38%;vertical-align:top;">${escapeHtml(label)}</td>
        <td style="padding:10px 0;border-bottom:1px solid ${COLORS.hairline};font:14px/21px Arial,Helvetica,sans-serif;color:${COLORS.ink};vertical-align:top;">${escapeHtml(value).replace(/\n/g, "<br />")}</td>
      </tr>`,
    )
    .join("");
}

function layout(preheader: string, body: string): string {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>${escapeHtml(institute.name)}</title></head>
<body style="margin:0;padding:0;background:${COLORS.parchment};">
  <span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</span>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.parchment};padding:32px 12px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:${COLORS.ivory};border:1px solid ${COLORS.hairline};">
        <tr><td style="background:${COLORS.emerald};padding:32px 40px;border-bottom:2px solid ${COLORS.gold};text-align:center;">
          <div style="font:24px/30px Georgia,'Times New Roman',serif;color:${COLORS.ivory};">${escapeHtml(institute.name)}</div>
          <div style="margin-top:6px;font:600 10px/14px Arial,Helvetica,sans-serif;letter-spacing:2.5px;text-transform:uppercase;color:${COLORS.gold};">${escapeHtml(institute.subtitle)}</div>
          <div dir="rtl" lang="ar" style="margin-top:12px;font:18px/28px 'Amiri','Traditional Arabic',serif;color:#E5C76B;">${escapeHtml(institute.arabicTitle)}</div>
        </td></tr>
        <tr><td style="padding:36px 40px;">${body}</td></tr>
        <tr><td style="padding:24px 40px;background:${COLORS.forest};font:12px/18px Arial,Helvetica,sans-serif;color:#B8BDB9;text-align:center;">
          ${escapeHtml(institute.name)} · ${escapeHtml(institute.location)}<br />
          <a href="mailto:${escapeHtml(institute.emails.admissions)}" style="color:${COLORS.gold};text-decoration:none;">${escapeHtml(institute.emails.admissions)}</a>
          · ${escapeHtml(institute.phone.display)}
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function detailRows(data: AdmissionsInput): Array<[string, string]> {
  const entries: Array<[string, string]> = [
    ["Primary track", labelOf(TRACK_OPTIONS, data.track)],
    ["Preferred faculty", labelOf(FACULTY_OPTIONS, data.facultyPreference)],
    ["Current level", labelOf(LEVEL_OPTIONS, data.currentLevel)],
    [
      "Availability",
      `${data.days.map((day) => labelOf(DAY_OPTIONS, day)).join(", ")}\n${data.windows
        .map((window) => labelOf(WINDOW_OPTIONS, window))
        .join(", ")}`,
    ],
    ["Time zone", data.timezone],
  ];
  if (data.sessionsPerWeek) entries.push(["Sessions per week", String(data.sessionsPerWeek)]);
  if (data.diagnostic) {
    entries.push([
      "Placement profile",
      `${data.diagnostic.syllabusCode} · Tier ${toRoman(data.diagnostic.tier)} ${data.diagnostic.tierName}\n${data.diagnostic.suite}`,
    ]);
  }
  return entries;
}

export function applicantReceipt(data: AdmissionsInput, referenceId: string) {
  const firstName = data.fullName.split(" ")[0] ?? data.fullName;
  const whatsapp = buildWhatsAppHref(
    institute.phone.whatsappNumber,
    `As-salamu alaykum Riwayah Institute. My application reference is ${referenceId}.`,
  );
  const subject = `Application received · ${referenceId} · ${institute.name}`;

  const html = layout(
    `Your application ${referenceId} has been received.`,
    `
    <p style="margin:0 0 16px;font:15px/24px Arial,Helvetica,sans-serif;color:${COLORS.ink};">As-salāmu ʿalaykum ${escapeHtml(firstName)},</p>
    <p style="margin:0 0 24px;font:15px/24px Arial,Helvetica,sans-serif;color:${COLORS.muted};">Thank you for applying for the Virtual Diagnostic Assessment. Your application has been received by the Admissions Desk.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 28px;border:1px solid ${COLORS.gold};background:#FFFFFF;">
      <tr><td style="padding:18px 20px;text-align:center;">
        <div style="font:600 10px/14px Arial,Helvetica,sans-serif;letter-spacing:2.5px;text-transform:uppercase;color:${COLORS.goldInk};">Your reference</div>
        <div style="margin-top:6px;font:26px/32px Georgia,'Times New Roman',serif;letter-spacing:2px;color:${COLORS.emerald};">${escapeHtml(referenceId)}</div>
      </td></tr>
    </table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 28px;">${rows(detailRows(data))}</table>
    <div style="font:20px/28px Georgia,'Times New Roman',serif;color:${COLORS.emerald};margin:0 0 12px;">What happens next</div>
    <ol style="margin:0 0 28px;padding-left:20px;font:14px/23px Arial,Helvetica,sans-serif;color:${COLORS.muted};">
      <li>The Admissions Desk reviews your application and diagnostic profile.</li>
      <li>We propose assessment times in your time zone (${escapeHtml(data.timezone)}).</li>
      <li>You meet a faculty member by video for your Virtual Diagnostic Assessment.</li>
    </ol>
    <table role="presentation" cellpadding="0" cellspacing="0"><tr>
      <td style="background:${COLORS.emerald};padding:12px 22px;"><a href="${escapeHtml(whatsapp)}" style="font:600 12px/16px Arial,Helvetica,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:${COLORS.ivory};text-decoration:none;">Message us on WhatsApp</a></td>
    </tr></table>
    <p style="margin:28px 0 0;font:13px/20px Arial,Helvetica,sans-serif;color:${COLORS.muted};">Please quote ${escapeHtml(referenceId)} in any correspondence. If you did not submit this application, you may ignore this email.</p>`,
  );

  const text = [
    `As-salāmu ʿalaykum ${firstName},`,
    "",
    "Thank you for applying for the Virtual Diagnostic Assessment. Your application has been received by the Admissions Desk.",
    "",
    summariseApplication(data, referenceId),
    "",
    "What happens next:",
    "1. The Admissions Desk reviews your application and diagnostic profile.",
    `2. We propose assessment times in your time zone (${data.timezone}).`,
    "3. You meet a faculty member by video for your Virtual Diagnostic Assessment.",
    "",
    `WhatsApp: ${whatsapp}`,
    `${institute.name} · ${institute.location}`,
  ].join("\n");

  return { subject, html, text };
}

export function admissionsNotification(data: AdmissionsInput, referenceId: string, stored: boolean) {
  const subject = `New diagnostic application · ${referenceId} · ${data.fullName}`;
  const contact: Array<[string, string]> = [
    ["Reference", referenceId],
    ["Name", data.fullName],
    ["Email", data.email],
    ["WhatsApp", data.whatsapp],
    ["Country", data.country],
  ];
  const scores: Array<[string, string]> = data.diagnostic
    ? [
        [
          "Diagnostic scores",
          `Reading ${data.diagnostic.scores.reading} · Grammar ${data.diagnostic.scores.grammar} · Vocal ${
            data.diagnostic.scores.vocal ?? "n/a"
          } · Commitment ${data.diagnostic.scores.commitment}\nReadiness ${data.diagnostic.scores.readiness} · Grammar check ${
            data.diagnostic.quiz.correct
          }/${data.diagnostic.quiz.total}`,
        ],
      ]
    : [];
  const extra: Array<[string, string]> = [
    ...(data.notes ? ([["Notes", data.notes]] as Array<[string, string]>) : []),
    ["Database record", stored ? "Stored (status: NEW)" : "Not stored (database not configured or unavailable)"],
  ];

  const html = layout(
    `New application from ${data.fullName}`,
    `
    <div style="font:22px/30px Georgia,'Times New Roman',serif;color:${COLORS.emerald};margin:0 0 18px;">New Virtual Diagnostic Assessment application</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows([...contact, ...detailRows(data), ...scores, ...extra])}</table>
    <p style="margin:24px 0 0;font:13px/20px Arial,Helvetica,sans-serif;color:${COLORS.muted};">Reply to this email to write to the applicant directly.</p>`,
  );

  const text = [`New Virtual Diagnostic Assessment application`, "", summariseApplication(data, referenceId), "", ...extra.map(([label, value]) => `${label}: ${value}`)].join("\n");

  return { subject, html, text };
}
