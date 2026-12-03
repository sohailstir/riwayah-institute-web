"use client";

import { ArrowUpRight, Clock, Mail, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { StarLattice } from "@/components/brand/StarLattice";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import { useDeskClock } from "@/hooks/useDeskClock";
import type { ContactLinks, PublicBrand } from "@/lib/site";

interface ContactDeskProps {
  brand: PublicBrand;
  contact: ContactLinks;
}

/** The Direct Contact Desk: every channel to the Admissions Desk, with the Institute’s local time. */
export function ContactDesk({ brand, contact }: ContactDeskProps) {
  const time = useDeskClock(brand.timezone);

  const channels: Array<{ label: string; detail: string; href: string; external?: boolean; icon: ReactNode }> = [
    {
      label: "WhatsApp",
      detail: "Message the Admissions Desk",
      href: contact.whatsappHref,
      external: true,
      icon: <WhatsAppIcon size={18} />,
    },
    { label: "Telephone", detail: contact.phoneDisplay, href: contact.telHref, icon: <Phone aria-hidden className="size-[18px]" strokeWidth={1.5} /> },
    { label: "Admissions", detail: contact.admissionsEmail, href: contact.admissionsMailto, icon: <Mail aria-hidden className="size-[18px]" strokeWidth={1.5} /> },
    {
      label: "Office of the Director",
      detail: contact.directorEmail,
      href: `mailto:${contact.directorEmail}`,
      icon: <Mail aria-hidden className="size-[18px]" strokeWidth={1.5} />,
    },
    {
      label: "General enquiries",
      detail: contact.generalEmail,
      href: `mailto:${contact.generalEmail}`,
      icon: <Mail aria-hidden className="size-[18px]" strokeWidth={1.5} />,
    },
  ];

  return (
    <section aria-labelledby="contact-desk-title" className="relative overflow-hidden bg-heritage text-ivory ring-1 ring-gold/30">
      <StarLattice id="contact-desk-lattice" opacity={0.07} />
      <div className="relative p-6 sm:p-8">
        <p className="eyebrow text-gold-soft">Direct Contact Desk</p>
        <h2 id="contact-desk-title" className="mt-3 font-display text-3xl font-semibold leading-tight">
          Speak with Admissions
        </h2>
        <p className="mt-2 text-[0.88rem] leading-6 text-ivory/65">Prefer a conversation first? Every channel reaches the Admissions Desk in {brand.location}.</p>

        <ul className="mt-6 divide-y divide-gold/15 border-y border-gold/15">
          {channels.map((channel) => (
            <li key={channel.label}>
              <a
                href={channel.href}
                {...(channel.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group flex items-center gap-4 py-4 transition-colors"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full text-gold ring-1 ring-inset ring-gold/40 transition-colors group-hover:bg-gold group-hover:text-forest">
                  {channel.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] uppercase tracking-[0.16em] text-ivory/50">{channel.label}</span>
                  <span className="block truncate text-[0.92rem] text-ivory group-hover:text-gold-soft">{channel.detail}</span>
                </span>
                <ArrowUpRight aria-hidden className="size-4 shrink-0 text-gold/60" />
              </a>
            </li>
          ))}
        </ul>

        <p className="mt-5 flex items-center gap-2 text-[12px] text-ivory/55">
          <Clock aria-hidden className="size-3.5 text-gold/70" />
          {time ? (
            <span>
              Institute time <span className="font-semibold tabular-nums text-ivory/85">{time}</span> GST (UTC+4)
            </span>
          ) : (
            <span>Gulf Standard Time (UTC+4)</span>
          )}
        </p>
      </div>
    </section>
  );
}
