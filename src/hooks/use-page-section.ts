"use client";

import { useMemo, useState } from "react";
import { GetPageSectionsAction } from "@/reads/content";
import { PageSectionKey } from "@/types/content";
import { unwrap, useCachedQuery } from "@/lib/client-cache";
import { useSiteContentSnapshot } from "@/contexts/site-content-context";

// Admin-managed homepage content (Stc-SuperAdmin's Site Content > Page
// Sections), falling back to `defaults` - the section's current hardcoded
// copy - until an admin has actually edited it, so nothing on the homepage
// goes blank on first deploy.
//
// The homepage mounts a dozen of these, and each used to fire its own copy of
// the identical request - a dozen Server Actions queued one behind another (they
// dispatch one at a time). They now all read one shared, cached list: a single
// request. On public pages the server already put the saved content in the page
// (SiteContentProvider), so that is shown first and this request only picks up
// newer edits. Not kept in sessionStorage: an old copy there would briefly
// replace the newer one the server just sent.
export function usePageSection<T extends object>(key: PageSectionKey, defaults: T): T {
  return usePageSectionStatus(key, defaults).content;
}

// Same, plus `ready`: false until the saved Site Content is known (first visit, nothing cached yet). Use it for photos,
// so a section doesn't flash the built-in default picture and then swap to the one an admin saved.
export function usePageSectionStatus<T extends object>(key: PageSectionKey, defaults: T): { content: T; ready: boolean } {
  // `defaults` is a fresh object literal every render in every caller; keep the
  // first one so the returned value is stable until real content arrives.
  const [stableDefaults] = useState(defaults);
  const snapshot = useSiteContentSnapshot().sections;
  const { data, isLoading } = useCachedQuery("page-sections", () => unwrap(GetPageSectionsAction()), {
    ttl: 30_000,
    tags: ["content"],
  });
  const sections = data ?? snapshot ?? undefined;
  const match = sections?.find((s) => s.sectionKey === key);

  const content = useMemo(() => {
    if (match?.data && Object.keys(match.data).length > 0) {
      return { ...stableDefaults, ...match.data } as T;
    }
    return stableDefaults;
  }, [match, stableDefaults]);
  return { content, ready: !isLoading };
}
