import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Emblem } from "@/components/brand/Emblem";
import { StarGlyph } from "@/components/brand/Ornaments";
import { StarLattice } from "@/components/brand/StarLattice";
import { WhatsAppIcon, socialIconFor } from "@/components/icons/SocialIcons";
import { institute } from "@/config/institute";
import { footerNav } from "@/config/navigation";
import { getContactLinks, getSocialLinks } from "@/lib/site";

export function SiteFooter() {
  const contact = getContactLinks();
  const socials = getSocialLinks();
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-forest text-ivory">
      <StarLattice id="footer-lattice" opacity={0.06} />
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gold/70 to-transparent" />

      <div className="container-luxe relative">
        {/* Colophon */}
        <div className="flex flex-col items-center gap-4 border-b border-gold/15 py-14 text-center">
          <p lang="ar" dir="rtl" className="font-arabic text-3xl leading-loose text-gold-soft sm:text-4xl">
            وَقُل رَّبِّ زِدْنِي عِلْمًا
          </p>
          <p className="font-display text-lg italic text-ivory/70">“And say: My Lord, increase me in knowledge.”</p>
          <p className="eyebrow text-ivory/40">Sūrat Ṭā Hā · 20:114</p>
        </div>

        <div className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <div className="flex items-center gap-4">
              <Emblem size={76} variant="mark" name={institute.name} subtitle={institute.subtitle} />
              <div>
                <p className="font-display text-2xl font-semibold leading-tight">{institute.name}</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-soft/80">
                  {institute.subtitle}
                </p>
              </div>
            </div>
            <p lang="ar" dir="rtl" className="mt-6 text-left font-arabic text-lg leading-relaxed text-ivory/60">
              {institute.arabicTitle}
            </p>
            <p className="mt-5 max-w-sm text-sm leading-7 text-ivory/60">
              An international online academy for the Quranic vocal sciences, classical Arabic philology and the
              Shariah sciences, taught one-to-one in the classical spirit of transmission.
            </p>
            <p className="mt-5 flex items-center gap-2 text-sm text-ivory/70">
              <MapPin aria-hidden className="size-4 text-gold" strokeWidth={1.5} />
              {institute.location}
            </p>
          </div>

          {footerNav.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="eyebrow text-gold-soft">{column.title}</p>
              <ul className="mt-6 space-y-3.5">
                {column.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="group inline-flex items-center gap-2 text-sm text-ivory/70 transition-colors hover:text-gold-soft"
                    >
                      <StarGlyph
                        className="-ml-[18px] size-2.5 text-gold/0 transition-colors group-hover:text-gold"
                        filled
                      />
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <p className="eyebrow text-gold-soft">Admissions Desk</p>
            <ul className="mt-6 space-y-4 text-sm">
              <li>
                <a href={contact.telHref} className="flex items-start gap-3 text-ivory/80 transition-colors hover:text-gold-soft">
                  <Phone aria-hidden className="mt-0.5 size-4 shrink-0 text-gold" strokeWidth={1.5} />
                  <span>
                    <span className="block text-[11px] uppercase tracking-[0.18em] text-ivory/40">Telephone</span>
                    {contact.phoneDisplay}
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 text-ivory/80 transition-colors hover:text-gold-soft"
                >
                  <WhatsAppIcon size={16} className="mt-0.5 shrink-0 text-gold" />
                  <span>
                    <span className="block text-[11px] uppercase tracking-[0.18em] text-ivory/40">WhatsApp</span>
                    Message the Admissions Desk
                  </span>
                </a>
              </li>
              {[
                { label: "Admissions", email: institute.emails.admissions },
                { label: "General enquiries", email: institute.emails.general },
                { label: "Office of the Director", email: institute.emails.director },
              ].map((row) => (
                <li key={row.email}>
                  <a
                    href={`mailto:${row.email}`}
                    className="flex items-start gap-3 text-ivory/80 transition-colors hover:text-gold-soft"
                  >
                    <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-gold" strokeWidth={1.5} />
                    <span className="min-w-0">
                      <span className="block text-[11px] uppercase tracking-[0.18em] text-ivory/40">{row.label}</span>
                      <span className="break-all">{row.email}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-6 border-t border-gold/15 py-8 text-xs text-ivory/45 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {institute.name}. All rights reserved. · {institute.location} · Instruction delivered online,
            worldwide.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/policies" className="transition-colors hover:text-gold-soft">
              Policies & Privacy
            </Link>
            <ul className="flex items-center gap-2.5" aria-label="Social channels">
              {socials.map((social) => {
                const Icon = socialIconFor[social.network];
                return (
                  <li key={social.network}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${institute.name} on ${social.label}`}
                      className="grid size-9 place-items-center rounded-full text-gold-soft ring-1 ring-inset ring-gold/30 transition-colors hover:bg-gold hover:text-forest"
                    >
                      <Icon size={16} />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
