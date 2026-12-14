// The organisation signup page, linked from the main menu, the footer and the home page. The menu and footer add it even when an
// admin has saved their own link list in Site Content (which replaces the built-in list), unless that list already has it.
export const ORG_SIGNUP_LINK = { label: "For Organisations", href: "/organisations/join" };

export function withOrgSignupLink<T extends { href: string }>(links: T[], make: (l: typeof ORG_SIGNUP_LINK) => T): T[] {
  return links.some((l) => l.href === ORG_SIGNUP_LINK.href) ? links : [...links, make(ORG_SIGNUP_LINK)];
}
