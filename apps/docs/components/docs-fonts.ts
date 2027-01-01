import { Source_Serif_4 } from "next/font/google";

/**
 * Editorial display face for docs chrome headings (page titles, section
 * headings, the home hero and the principles story). Latin uses Source Serif 4,
 * the sibling of the Noto Serif CJK Chinese fallback named in globals.css; the
 * shipped components always keep the neutral font stack from DESIGN.md.
 */
export const docsDisplay = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
