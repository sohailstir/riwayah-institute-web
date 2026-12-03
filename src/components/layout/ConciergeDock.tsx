"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Clock, Compass, Mail, MessageCircle, Phone, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { StarGlyph } from "@/components/brand/Ornaments";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import { EASE_LUXE } from "@/components/motion/Reveal";
import type { ContactLinks, PublicBrand } from "@/lib/site";

interface ConciergeDockProps {
  brand: PublicBrand;
  contact: ContactLinks;
}

interface ConciergeAction {
  key: string;
  title: string;
  detail: string;
  href: string;
  kind: "external" | "protocol" | "internal";
  icon: ReactNode;
}

/** Live time at the Admissions Desk, rendered only after mount to avoid hydration drift. */
function useDeskClock(timeZone: string): string | null {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hour12: false });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [timeZone]);
  return time;
}

/** Floating Executive Concierge: WhatsApp, voice call, email and the diagnostic, from any page. */
export function ConciergeDock({ brand, contact }: ConciergeDockProps) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const time = useDeskClock(brand.timezone);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!panelRef.current?.contains(target) && !buttonRef.current?.contains(target)) setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const actions: ConciergeAction[] = [
    {
      key: "whatsapp",
      title: "Chat on WhatsApp",
      detail: "Message the Admissions Desk",
      href: contact.whatsappHref,
      kind: "external",
      icon: <WhatsAppIcon size={20} />,
    },
    {
      key: "call",
      title: "Direct Voice Call",
      detail: contact.phoneDisplay,
      href: contact.telHref,
      kind: "protocol",
      icon: <Phone aria-hidden className="size-5" strokeWidth={1.5} />,
    },
    {
      key: "email",
      title: "Email Admissions",
      detail: contact.admissionsEmail,
      href: contact.admissionsMailto,
      kind: "protocol",
      icon: <Mail aria-hidden className="size-5" strokeWidth={1.5} />,
    },
    {
      key: "diagnostic",
      title: "10-Minute Diagnostic",
      detail: "Instant placement profile, then book",
      href: "/diagnostic",
      kind: "internal",
      icon: <Compass aria-hidden className="size-5" strokeWidth={1.5} />,
    },
  ];

  const rowClass =
    "group flex items-center gap-4 rounded-[2px] px-3 py-3 transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.06]";

  const renderRow = (action: ConciergeAction) => {
    const inner = (
      <>
        <span className="grid size-11 shrink-0 place-items-center rounded-full text-gold ring-1 ring-inset ring-gold/40 transition-colors group-hover:bg-gold group-hover:text-forest">
          {action.icon}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[0.92rem] font-semibold text-ivory">{action.title}</span>
          <span className="block truncate text-[0.78rem] text-ivory/55">{action.detail}</span>
        </span>
        <ArrowUpRight
          aria-hidden
          className="size-4 text-gold/70 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      </>
    );
    if (action.kind === "internal") {
      return (
        <Link href={action.href} className={rowClass} onClick={() => setOpen(false)}>
          {inner}
        </Link>
      );
    }
    return (
      <a
        href={action.href}
        className={rowClass}
        onClick={() => setOpen(false)}
        {...(action.kind === "external" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {inner}
      </a>
    );
  };

  return (
    <div
      className="fixed right-4 z-50 flex flex-col items-end gap-3 sm:right-7"
      style={{ bottom: "calc(1rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            key="concierge-panel"
            ref={panelRef}
            id="concierge-panel"
            role="dialog"
            aria-label="Executive Concierge"
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.45, ease: EASE_LUXE }}
            className="relative w-[min(22.5rem,calc(100vw-2rem))] origin-bottom-right overflow-hidden rounded-[3px] bg-heritage text-ivory shadow-[0_40px_90px_-30px_rgba(6,30,23,0.85)] ring-1 ring-gold/35"
          >
            <div className="relative border-b border-gold/20 px-5 pb-5 pt-5">
              <p className="eyebrow flex items-center gap-2 text-gold-soft">
                <StarGlyph className="size-3" filled />
                Executive Concierge
              </p>
              <p className="mt-3 font-display text-[1.6rem] leading-tight">How may we assist you?</p>
              <p className="mt-1 text-[0.8rem] text-ivory/55">The Admissions Desk, {brand.location}.</p>
            </div>
            <ul className="p-2">
              {actions.map((action) => (
                <li key={action.key}>{renderRow(action)}</li>
              ))}
            </ul>
            <div className="flex items-center gap-2 border-t border-gold/20 px-5 py-3 text-[0.72rem] text-ivory/50">
              <Clock aria-hidden className="size-3.5 text-gold/70" />
              {time ? (
                <span>
                  Institute time <span className="font-semibold text-ivory/80 tabular-nums">{time}</span> GST (UTC+4)
                </span>
              ) : (
                <span>Gulf Standard Time (UTC+4)</span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="concierge-panel"
        aria-label={open ? "Close the admissions concierge" : "Open the admissions concierge"}
        className="group relative flex items-center gap-3"
      >
        {!open && (
          <span className="pointer-events-none hidden translate-x-2 rounded-[2px] bg-heritage px-3 py-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-gold-soft opacity-0 shadow-lg ring-1 ring-gold/30 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100 sm:block">
            Admissions Concierge
          </span>
        )}
        <span className="relative grid size-14 place-items-center rounded-full bg-heritage text-gold shadow-[0_18px_40px_-12px_rgba(6,30,23,0.7)] ring-1 ring-gold/60 transition-colors duration-500 group-hover:bg-forest">
          {!open && (
            <span aria-hidden className="absolute inset-0 rounded-full ring-1 ring-gold/50 motion-safe:animate-halo" />
          )}
          {open ? (
            <X aria-hidden className="size-6" strokeWidth={1.5} />
          ) : (
            <>
              <MessageCircle aria-hidden className="size-6" strokeWidth={1.5} />
              <StarGlyph className="absolute right-3 top-3 size-2.5 text-gold-soft" filled />
            </>
          )}
        </span>
      </button>
    </div>
  );
}
