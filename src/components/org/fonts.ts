import { Fraunces, Nunito, Outfit, Rubik, Space_Grotesk } from "next/font/google";
import type { OrgHeadingFont } from "@/types/organization";

// Display + body pairing for the organisation storefront pages (/o/<org slug>, /organisations/join).
// Loaded only where these pages import it, so the rest of the site is unchanged.
export const orgDisplay = Outfit({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-org-display", display: "swap" });
export const orgBody = Rubik({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-org-body", display: "swap" });

// The heading fonts an organisation with its own branding can pick. Each sets the same --font-org-display variable, so only the
// chosen one's class is applied (and only that font is downloaded).
const classic = Fraunces({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-org-display", display: "swap" });
const friendly = Nunito({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-org-display", display: "swap" });
const bold = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-org-display", display: "swap" });

export const HEADING_FONTS: { key: OrgHeadingFont; label: string; hint: string; className: string }[] = [
  { key: "MODERN", label: "Modern", hint: "Clean and geometric (default)", className: orgDisplay.variable },
  { key: "CLASSIC", label: "Classic", hint: "A serif with a traditional, school-like feel", className: classic.variable },
  { key: "FRIENDLY", label: "Friendly", hint: "Rounded and warm, good for young learners", className: friendly.variable },
  { key: "BOLD", label: "Bold", hint: "Sharp and technical", className: bold.variable },
];

export function headingFontClass(font?: OrgHeadingFont): string {
  return (HEADING_FONTS.find((f) => f.key === font) ?? HEADING_FONTS[0]).className;
}
