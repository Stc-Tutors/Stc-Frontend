"use client";

import { createContext, useContext } from "react";
import type { PageSection, ServicePage, TeamMember } from "@/types/content";
import type { IService } from "@/types/service-catalog";

export type CatalogService = Pick<IService, "slug" | "serviceName" | "description" | "status">;

// What the super admin has saved, as the server knew it when it rendered the page. null = the API could not be reached, so
// sections start from their built-in text and the browser's own request fills in the rest.
export interface SiteContentSnapshot {
  sections: PageSection[] | null;
  servicePages: ServicePage[] | null;
  // Active services only.
  services: CatalogService[] | null;
  team: TeamMember[] | null;
}

const EMPTY: SiteContentSnapshot = { sections: null, servicePages: null, services: null, team: null };

const SiteContentContext = createContext<SiteContentSnapshot>(EMPTY);

export function SiteContentProvider({ value, children }: { value: SiteContentSnapshot; children: React.ReactNode }) {
  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export const useSiteContentSnapshot = () => useContext(SiteContentContext);
