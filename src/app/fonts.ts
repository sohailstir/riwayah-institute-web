import { Amiri, Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";

/** Display & editorial headings. */
export const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

/** Body copy, UI and LMS controls. */
export const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

/** Classical Arabic calligraphy and text (also covers transliteration marks). */
export const amiri = Amiri({
  subsets: ["arabic", "latin", "latin-ext"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});
