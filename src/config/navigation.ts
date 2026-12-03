/**
 * Site navigation. Labels and destinations for the header, mobile drawer
 * and footer. Arabic labels are shown in the mobile drawer.
 */

export interface NavItem {
  label: string;
  href: string;
  arabic?: string;
}

export const primaryNav: NavItem[] = [
  { label: "Programs", href: "/programs", arabic: "البرامج" },
  { label: "Conservatory", href: "/conservatory", arabic: "المقامات" },
  { label: "Faculty", href: "/faculty", arabic: "الهيئة العلمية" },
  { label: "Diagnostic", href: "/diagnostic", arabic: "التشخيص" },
  { label: "Admissions", href: "/admissions", arabic: "القبول" },
];

export const footerNav: { title: string; items: NavItem[] }[] = [
  {
    title: "The Academy",
    items: [
      { label: "Programs & Curriculum", href: "/programs" },
      { label: "Acoustic Conservatory", href: "/conservatory" },
      { label: "Faculty & Methodology", href: "/faculty" },
      { label: "Institutional Policies", href: "/policies" },
    ],
  },
  {
    title: "Admissions",
    items: [
      { label: "Self-Diagnostic", href: "/diagnostic" },
      { label: "Apply for Assessment", href: "/admissions" },
      { label: "Student Canvas", href: "/portal" },
      { label: "Verify a Certificate", href: "/verify" },
    ],
  },
];

/** True when `pathname` is `href` or one of its sub-pages. */
export function isActivePath(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
