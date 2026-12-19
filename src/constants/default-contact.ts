import { ContactInfoContent } from "@/types/content";

// The contact details shown until an admin has edited them (Stc-SuperAdmin's
// Site Content > Contact). Shared by the public Contact page and anywhere else
// that has to point a visitor at a real way to reach the team.
export const DEFAULT_CONTACT: ContactInfoContent = {
  phones: ["+234 706 055 4954"],
  emails: ["admin@stctutors.com", "stc.consult24@gmail.com"],
  socialLinks: [
    { platform: "WhatsApp", url: "https://wa.me/2347089118528" },
    { platform: "Instagram", url: "https://instagram.com/stctutors" },
    { platform: "Facebook", url: "https://web.facebook.com/stctutors" },
    { platform: "LinkedIn", url: "https://www.linkedin.com/company/stctutors" },
    { platform: "TikTok", url: "https://www.tiktok.com/@stctutors" },
  ],
};
