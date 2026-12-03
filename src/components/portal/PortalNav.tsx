"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { BookOpen, CalendarClock, CreditCard, LayoutDashboard, Mic, UserCog } from "lucide-react";
import { cn } from "@/lib/cn";

const ITEMS = [
  { href: "/portal", label: "Overview", icon: LayoutDashboard },
  { href: "/portal/studio", label: "Practice Studio", icon: Mic },
  { href: "/portal/schedule", label: "Sessions", icon: CalendarClock },
  { href: "/portal/billing", label: "Billing", icon: CreditCard },
  { href: "/portal/resources", label: "Resources & Certificates", icon: BookOpen },
  { href: "/portal/account", label: "Account", icon: UserCog },
];

/** Section tabs for the Student Canvas. */
export function PortalNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Student Canvas" className="sticky top-[4.75rem] z-30 border-b border-hairline-gold bg-ivory/95 backdrop-blur-xl print:hidden">
      <ol className="container-luxe flex gap-1 overflow-x-auto">
        {ITEMS.map((item) => {
          const active = item.href === "/portal" ? pathname === "/portal" : pathname?.startsWith(item.href);
          return (
            <li key={item.href} className="relative shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 whitespace-nowrap px-3 py-4 text-[12.5px] font-medium transition-colors sm:px-4",
                  active ? "text-heritage" : "text-ink-muted hover:text-heritage",
                )}
              >
                <item.icon aria-hidden className="size-4 text-gold-ink" strokeWidth={1.6} />
                {item.label}
              </Link>
              {active && <motion.span layoutId="portal-tab" className="absolute inset-x-3 bottom-0 h-px bg-gold sm:inset-x-4" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
