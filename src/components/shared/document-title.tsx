"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const SITE = "STC Tutors";

const COUNT = /^\(\d+\+?\)\s/;

// Words that are not simply "capitalise the first letter".
const FIXED: Record<string, string> = { hod: "HOD", lms: "LMS", faq: "FAQ", id: "ID", url: "URL", seo: "SEO", cv: "CV", stc: "STC", and: "and", of: "of" };

// "/lms-home/tutor/student-list/65f0..." -> "Student List". Id-like parts of the address (which mix digits into long strings) are
// skipped, so a private link token never ends up in a tab title.
function titleFrom(pathname: string): string | null {
  const word = pathname
    .split("/")
    .filter((s) => s && !/^\d+$/.test(s) && !(s.length >= 16 && /\d/.test(s)) && s.length < 40)
    .pop();
  if (!word || word === "lms-home") return null;
  return word
    .split(/[-_]/)
    .map((w) => FIXED[w] ?? w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

// Dashboard pages are client components, which cannot declare a title, so every browser tab said just the site name. This names
// the tab after the page. A page that does declare its own title keeps it: only the bare site name is ever replaced.
export default function DocumentTitle() {
  const pathname = usePathname();

  useEffect(() => {
    const page = titleFrom(pathname ?? "/");
    const wanted = page ? `${page} | ${SITE}` : SITE;
    const apply = () => {
      // The unread count ("(3) ") that the notification badge puts in front is left in place.
      const count = document.title.match(COUNT)?.[0] ?? "";
      const current = document.title.slice(count.length);
      if (current !== wanted && (current === SITE || current === "" || current === lastSet)) {
        lastSet = wanted;
        document.title = count + wanted;
      }
    };
    apply();
    // Next.js writes the site name back when the next page arrives, which can be after this effect has run.
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}

// The last title set here, so it can be told apart from one a page declared itself.
let lastSet: string | null = null;
