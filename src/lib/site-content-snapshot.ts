import "server-only";
import { cache } from "react";
import { tenantHostHeaders } from "@/lib/fetch";
import type { CatalogService, SiteContentSnapshot } from "@/contexts/site-content-context";
import type { PageSection, ServicePage, TeamMember } from "@/types/content";
import { ServiceCatalogStatus } from "@/types/service-catalog";

// The saved Site Content, read on the server so it is in the page's HTML. Without this every public page was sent with the
// built-in text and only changed to what the super admin saved after a second request from the browser - on a slow phone, or
// while the API was waking up, visitors (and search engines) saw the wrong content.
//
// Kept for a minute and shared by all visitors: no sign-in token is sent, so nothing personal can end up in it. Once kept, it is
// still used if the API is briefly unreachable. The browser re-reads the content after load, so an edit never waits for the minute.
const KEEP_SECONDS = 60;
const GIVE_UP_MS = 4000;

async function readPublic<T>(path: string, headers: Record<string, string>): Promise<T | null> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
      headers,
      next: { revalidate: KEEP_SECONDS },
      signal: AbortSignal.timeout(GIVE_UP_MS),
    });
    if (!res.ok) return null;
    return ((await res.json()) as { data?: T }).data ?? null;
  } catch {
    return null;
  }
}

// cache(): the layout and its metadata share one read per page view.
export const getSiteContentSnapshot = cache(async (): Promise<SiteContentSnapshot> => {
  const headers = await tenantHostHeaders();
  const [sections, servicePages, services, team] = await Promise.all([
    readPublic<PageSection[]>("/public/page-sections", headers),
    readPublic<ServicePage[]>("/public/service-pages", headers),
    readPublic<CatalogService[]>(`/public/services?status=${ServiceCatalogStatus.ACTIVE}`, headers),
    readPublic<TeamMember[]>("/public/team-members", headers),
  ]);
  return {
    sections,
    servicePages,
    // Only what the public pages show, to keep the page small.
    services: services?.map(({ slug, serviceName, description, status }) => ({ slug, serviceName, description, status })) ?? null,
    team,
  };
});
