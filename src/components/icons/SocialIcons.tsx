import type { ReactNode, SVGProps } from "react";

/**
 * Line-style brand glyphs drawn on the same 24px grid and 1.5px stroke as
 * the rest of the icon set (lucide-react no longer ships brand marks).
 */

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Base({ size = 20, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...rest}
    >
      {children}
    </svg>
  );
}

export function InstagramIcon(props: IconProps) {
  return (
    <Base {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
    </Base>
  );
}

export function TikTokIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M14 3v11.2a3.8 3.8 0 1 1-3.8-3.8" />
      <path d="M14 3c.5 2.7 2.3 4.5 5 4.8" />
    </Base>
  );
}

export function YouTubeIcon(props: IconProps) {
  return (
    <Base {...props}>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="M10.2 9.3v5.4l4.6-2.7z" fill="currentColor" />
    </Base>
  );
}

export function LinkedInIcon(props: IconProps) {
  return (
    <Base {...props}>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M7.5 10.5v6" />
      <circle cx="7.5" cy="7.4" r="0.6" fill="currentColor" />
      <path d="M11.5 16.5v-6" />
      <path d="M11.5 13.4a2.6 2.6 0 0 1 5.2 0v3.1" />
    </Base>
  );
}

export function WhatsAppIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M3.6 20.4l1.2-4A8.6 8.6 0 1 1 8 19.4z" />
      <path d="M9.1 8.4c.2-.4.5-.5.8-.5h.5c.2 0 .4.1.5.3l.7 1.6c.1.3 0 .5-.1.7l-.5.6c.6 1.1 1.4 1.9 2.5 2.5l.6-.5c.2-.2.4-.2.7-.1l1.6.7c.2.1.3.3.3.5v.5c0 .3-.1.6-.5.8-.6.3-1.6.4-2.8-.1-1.6-.7-3-2.1-3.7-3.7-.5-1.2-.4-2.2-.1-2.8z" />
    </Base>
  );
}

export const socialIconFor = {
  instagram: InstagramIcon,
  tiktok: TikTokIcon,
  youtube: YouTubeIcon,
  linkedin: LinkedInIcon,
} as const;
