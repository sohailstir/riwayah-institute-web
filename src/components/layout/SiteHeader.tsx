"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { MapPin, UserRound } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Emblem } from "@/components/brand/Emblem";
import { MobileDrawer } from "@/components/layout/MobileDrawer";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { isActivePath, primaryNav } from "@/config/navigation";
import { cn } from "@/lib/cn";
import type { ContactLinks, PublicBrand } from "@/lib/site";

interface SiteHeaderProps {
  brand: PublicBrand;
  contact: ContactLinks;
}

export function SiteHeader({ brand, contact }: SiteHeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  return (
    <>
      {/* Utility bar */}
      <div className="hidden bg-forest text-ivory/70 md:block">
        <div className="container-luxe flex h-9 items-center justify-between gap-6 text-[11px] tracking-[0.06em]">
          <p className="flex items-center gap-2">
            <MapPin aria-hidden className="size-3.5 text-gold" />
            {brand.location}
            <span aria-hidden className="text-gold/60">
              ·
            </span>
            <span>Instruction online, worldwide</span>
          </p>
          <div className="flex items-center gap-5">
            <a href={contact.telHref} className="transition-colors hover:text-gold-soft">
              {contact.phoneDisplay}
            </a>
            <a href={contact.admissionsMailto} className="transition-colors hover:text-gold-soft">
              {contact.admissionsEmail}
            </a>
            <a
              href={contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-gold-soft transition-colors hover:text-gold"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </div>

      <header
        className={cn(
          "sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-500",
          scrolled
            ? "border-hairline-gold bg-ivory/90 shadow-[0_12px_32px_-26px_rgba(6,30,23,0.5)] backdrop-blur-xl"
            : "border-transparent bg-ivory",
        )}
      >
        <div className="container-luxe flex h-[4.75rem] items-center justify-between gap-6">
          <Link href="/" className="group flex min-w-0 items-center gap-3.5" aria-label={`${brand.name}, home`}>
            <Emblem size={46} name={brand.name} subtitle={brand.subtitle} priority />
            <span className="flex min-w-0 flex-col leading-none">
              <span className="font-display text-[1.45rem] font-semibold tracking-[0.005em] text-heritage">
                {brand.name}
              </span>
              <span className="mt-1.5 hidden truncate text-[9px] font-semibold uppercase tracking-[0.2em] text-gold-ink sm:block lg:hidden xl:block">
                {brand.subtitle}
              </span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center">
              {primaryNav.map((item) => {
                const active = isActivePath(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative block px-3 py-2 text-[13px] font-medium tracking-[0.02em] transition-colors xl:px-3.5",
                        active ? "text-heritage" : "text-ink-muted hover:text-heritage",
                      )}
                    >
                      {item.label}
                      {active && (
                        <motion.span
                          layoutId="nav-active-rule"
                          className="absolute inset-x-3 -bottom-px h-px bg-gold xl:inset-x-3.5"
                          transition={{ type: "spring", stiffness: 380, damping: 34 }}
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            <Link
              href="/portal"
              className={cn(
                "hidden items-center gap-2 text-[13px] font-medium transition-colors xl:inline-flex",
                isActivePath(pathname, "/portal") ? "text-heritage" : "text-ink-muted hover:text-heritage",
              )}
            >
              <UserRound aria-hidden className="size-4" />
              Student Canvas
            </Link>
            {/* Visibility lives on the wrapper: the button's own `inline-flex` would override `hidden`. */}
            <span className="hidden sm:block">
              <ButtonLink href={contact.bookingHref} external={contact.bookingExternal} size="sm">
                Book Assessment
              </ButtonLink>
            </span>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-controls="mobile-drawer"
              aria-label="Open navigation menu"
              className="grid size-11 place-items-center rounded-[2px] text-heritage ring-1 ring-inset ring-heritage/15 transition-colors hover:ring-gold lg:hidden"
            >
              <span aria-hidden className="flex w-5 flex-col gap-[5px]">
                <span className="h-px w-full bg-current" />
                <span className="h-px w-3/4 self-end bg-gold" />
                <span className="h-px w-full bg-current" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <MobileDrawer open={drawerOpen} onClose={closeDrawer} brand={brand} contact={contact} pathname={pathname} />
    </>
  );
}
