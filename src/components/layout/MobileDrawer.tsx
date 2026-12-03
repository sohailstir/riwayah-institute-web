"use client";

import Link from "next/link";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { Mail, Phone, UserRound, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Emblem } from "@/components/brand/Emblem";
import { StarLattice } from "@/components/brand/StarLattice";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import { EASE_LUXE } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { isActivePath, primaryNav } from "@/config/navigation";
import { cn } from "@/lib/cn";
import { toRoman } from "@/lib/music";
import type { ContactLinks, PublicBrand } from "@/lib/site";

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  brand: PublicBrand;
  contact: ContactLinks;
  pathname: string | null;
}

const panel: Variants = {
  closed: { x: "100%", transition: { duration: 0.45, ease: EASE_LUXE } },
  open: { x: 0, transition: { duration: 0.65, ease: EASE_LUXE, staggerChildren: 0.06, delayChildren: 0.18 } },
};

const item: Variants = {
  closed: { opacity: 0, x: 24 },
  open: { opacity: 1, x: 0, transition: { duration: 0.6, ease: EASE_LUXE } },
};

export function MobileDrawer({ open, onClose, brand, contact, pathname }: MobileDrawerProps) {
  const asideRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !asideRef.current) return;
      // Keep keyboard focus inside the drawer while it is open.
      const focusable = asideRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div key="mobile-drawer" className="fixed inset-0 z-[60] lg:hidden">
          <motion.div
            className="absolute inset-0 bg-forest/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            onClick={onClose}
          />
          <motion.aside
            ref={asideRef}
            id="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col overflow-y-auto bg-heritage text-ivory shadow-2xl"
            variants={panel}
            initial="closed"
            animate="open"
            exit="closed"
          >
            <StarLattice id="drawer-lattice" opacity={0.08} />
            <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-px bg-gold/40" />

            <div className="relative flex items-center justify-between px-6 pt-6">
              <Link href="/" onClick={onClose} className="flex items-center gap-3">
                <Emblem size={42} name={brand.name} subtitle={brand.subtitle} />
                <span className="font-display text-xl font-semibold">{brand.name}</span>
              </Link>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="grid size-11 place-items-center rounded-full text-gold-soft ring-1 ring-inset ring-gold/40 transition-colors hover:bg-gold hover:text-forest"
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>

            <motion.p
              variants={item}
              lang="ar"
              dir="rtl"
              className="relative px-6 pt-8 text-right font-arabic text-xl leading-relaxed text-gold-soft/90"
            >
              {brand.arabicTitle}
            </motion.p>

            <nav aria-label="Mobile" className="relative mt-6 px-6">
              <ul className="border-t border-gold/20">
                {primaryNav.map((nav, index) => {
                  const active = isActivePath(pathname, nav.href);
                  return (
                    <motion.li key={nav.href} variants={item} className="border-b border-gold/20">
                      <Link
                        href={nav.href}
                        onClick={onClose}
                        aria-current={active ? "page" : undefined}
                        className="group flex items-center gap-4 py-4"
                      >
                        <span className="w-8 font-display text-sm text-gold/80">{toRoman(index + 1)}</span>
                        <span
                          className={cn(
                            "flex-1 font-display text-[1.75rem] leading-none transition-colors",
                            active ? "text-gold-soft" : "text-ivory group-hover:text-gold-soft",
                          )}
                        >
                          {nav.label}
                        </span>
                        {nav.arabic && (
                          <span lang="ar" className="font-arabic text-base text-ivory/45">
                            {nav.arabic}
                          </span>
                        )}
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
            </nav>

            <motion.div variants={item} className="relative mt-8 grid gap-3 px-6">
              <ButtonLink
                href={contact.bookingHref}
                external={contact.bookingExternal}
                variant="gold"
                onClick={onClose}
                arrow
              >
                Book a Diagnostic Assessment
              </ButtonLink>
              <ButtonLink
                href="/portal"
                variant="outline-light"
                onClick={onClose}
                icon={<UserRound aria-hidden className="size-4" />}
              >
                Student Canvas
              </ButtonLink>
            </motion.div>

            <motion.div variants={item} className="relative mt-auto px-6 pb-8 pt-10">
              <p className="eyebrow text-gold-soft/80">Admissions Desk</p>
              <ul className="mt-4 space-y-3 text-sm text-ivory/80">
                <li>
                  <a
                    href={contact.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 hover:text-gold-soft"
                  >
                    <WhatsAppIcon size={18} className="text-gold" /> WhatsApp the Admissions Desk
                  </a>
                </li>
                <li>
                  <a href={contact.telHref} className="flex items-center gap-3 hover:text-gold-soft">
                    <Phone aria-hidden className="size-[18px] text-gold" strokeWidth={1.5} /> {contact.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a href={contact.admissionsMailto} className="flex items-center gap-3 hover:text-gold-soft">
                    <Mail aria-hidden className="size-[18px] text-gold" strokeWidth={1.5} /> {contact.admissionsEmail}
                  </a>
                </li>
              </ul>
              <p className="mt-6 text-xs tracking-[0.04em] text-ivory/45">{brand.location}</p>
            </motion.div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
