// The organisation signup page, linked from the main menu, the footer and the home page. The menu and footer add it even when an
// admin has saved their own link list in Site Content (which replaces the built-in list), unless that list already has it.
// Goes to the programme page (/organisations), which leads on to the form at /organisations/join.
export const ORG_SIGNUP_LINK = { label: "For Organisations", href: "/organisations" };

export function withOrgSignupLink<T extends { href: string }>(links: T[], make: (l: typeof ORG_SIGNUP_LINK) => T): T[] {
  return links.some((l) => l.href === ORG_SIGNUP_LINK.href || l.href === "/organisations/join") ? links : [...links, make(ORG_SIGNUP_LINK)];
}

// The public Marketplace (/marketplace): STC's courses with prices, for visitors. Pinned into the menu and footer the same way,
// placed straight after "Services" when that link is there (else first).
export const MARKETPLACE_LINK = { label: "Marketplace", href: "/marketplace" };

export function withPinnedSiteLinks<T extends { href: string }>(links: T[], make: (l: { label: string; href: string }) => T): T[] {
  let out = withOrgSignupLink(links, make);
  if (!out.some((l) => l.href === MARKETPLACE_LINK.href)) {
    const at = out.findIndex((l) => l.href === "/services");
    out = [...out.slice(0, at + 1), make(MARKETPLACE_LINK), ...out.slice(at + 1)];
  }
  return out;
}

// The public "Become an STC Agent" page (/agents). Footer only (not the main menu), pinned the same way: added even when an
// admin has saved their own footer list, straight after "Careers" when that link is there (else last).
export const AGENT_LINK = { label: "Become an STC Agent", href: "/agents" };

export function withAgentLink<T extends { href: string }>(links: T[], make: (l: { label: string; href: string }) => T): T[] {
  if (links.some((l) => l.href === AGENT_LINK.href)) return links;
  const at = links.findIndex((l) => l.href === "/careers");
  return at === -1 ? [...links, make(AGENT_LINK)] : [...links.slice(0, at + 1), make(AGENT_LINK), ...links.slice(at + 1)];
}
