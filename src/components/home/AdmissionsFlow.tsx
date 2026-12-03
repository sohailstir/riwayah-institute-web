import { Mail, Phone } from "lucide-react";
import { StarLattice } from "@/components/brand/StarLattice";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import { GoldRule } from "@/components/motion/GoldRule";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { ContactLinks } from "@/lib/site";

export function AdmissionsFlow({ contact }: { contact: ContactLinks }) {
  const steps = [
    {
      numeral: "I",
      meta: "Ten minutes · Online",
      title: "Self-Diagnostic",
      body: "Complete the five-step online diagnostic and receive an instant Preliminary Placement Profile: your recommended tier, suite and batch code.",
      cta: "Begin the Diagnostic",
      href: "/diagnostic",
      external: false,
    },
    {
      numeral: "II",
      meta: "Live · With faculty",
      title: "Virtual Diagnostic Assessment",
      body: "Meet a faculty member by video for a recitation, grammar or vocal assessment, matched to your track and to your preferred instructor.",
      cta: "Book the Assessment",
      href: contact.bookingHref,
      external: contact.bookingExternal,
    },
    {
      numeral: "III",
      meta: "Your Student Canvas",
      title: "Bespoke Roadmap & Enrollment",
      body: "Receive your syllabus code and a six-week modular roadmap, with sessions scheduled in your own time zone and your Student Canvas ready from the first day.",
      cta: "Preview the Student Canvas",
      href: "/portal",
      external: false,
    },
  ];

  return (
    <section id="admissions" className="relative overflow-hidden bg-heritage py-24 text-ivory sm:py-32">
      <StarLattice id="admissions-lattice" opacity={0.07} />

      <div className="container-luxe relative">
        <SectionHeading
          tone="dark"
          align="center"
          eyebrow="Admissions"
          title="Three measured steps to your first session."
          lede="Admission is by diagnostic assessment, so that every student begins at the right level, with the right instructor, on a roadmap built for them."
        />

        <div className="relative mt-20">
          <div aria-hidden className="absolute left-[16.5%] right-[16.5%] top-7 hidden opacity-40 lg:block">
            <GoldRule tone="soft" />
          </div>
          <ol className="relative grid gap-14 lg:grid-cols-3 lg:gap-10">
          {steps.map((step, index) => (
            <Reveal key={step.numeral} as="li" delay={index * 0.12} className="relative flex flex-col items-center text-center">
              <span className="relative grid size-14 place-items-center rounded-full bg-forest font-display text-2xl text-gold-soft ring-1 ring-gold/60">
                {step.numeral}
              </span>
              <p className="eyebrow mt-7 text-[10px] text-gold-soft/80">{step.meta}</p>
              <h3 className="mt-3 font-display text-3xl font-semibold leading-tight">{step.title}</h3>
              <p className="mt-4 max-w-sm text-[0.95rem] leading-7 text-ivory/70">{step.body}</p>
              <ButtonLink
                href={step.href}
                external={step.external}
                variant={index === 0 ? "gold" : "outline-light"}
                size="sm"
                className="mt-8"
                arrow
              >
                {step.cta}
              </ButtonLink>
            </Reveal>
          ))}
          </ol>
        </div>

        <Reveal className="mt-24 flex flex-col items-center gap-8 border-t border-gold/20 pt-12 text-center lg:flex-row lg:justify-between lg:text-left">
          <div>
            <p className="font-display text-3xl">Prefer a conversation first?</p>
            <p className="mt-2 text-sm text-ivory/60">
              The Admissions Desk in Ras Al Khaimah is available by WhatsApp, telephone and email.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <ButtonLink href={contact.whatsappHref} variant="gold" size="sm" icon={<WhatsAppIcon size={16} />}>
              WhatsApp
            </ButtonLink>
            <ButtonLink href={contact.telHref} variant="outline-light" size="sm" icon={<Phone aria-hidden className="size-4" strokeWidth={1.5} />}>
              Call
            </ButtonLink>
            <ButtonLink href={contact.admissionsMailto} variant="outline-light" size="sm" icon={<Mail aria-hidden className="size-4" strokeWidth={1.5} />}>
              Email
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
