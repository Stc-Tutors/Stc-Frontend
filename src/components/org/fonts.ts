import { Outfit, Work_Sans } from "next/font/google";

// Display + body pairing for the organisation storefront pages (/go/<org slug>, /organisations/join).
// Loaded only where these pages import it, so the rest of the site is unchanged.
export const orgDisplay = Outfit({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-org-display", display: "swap" });
export const orgBody = Work_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-org-body", display: "swap" });
