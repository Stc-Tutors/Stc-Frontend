import type { Metadata } from "next";
import { Outfit, Rubik } from "next/font/google";
import Navbar from "../components/Navbar";
import SmoothMotion from "@/components/public/smooth-motion";
import { STC_SITE_DESCRIPTION } from "@/lib/motto";
import { SiteContentProvider } from "@/contexts/site-content-context";
import { getSiteContentSnapshot } from "@/lib/site-content-snapshot";
import { HeadSeoContent, PageSectionKey } from "@/types/content";
import { SHARE_IMAGE } from "@/lib/share-image";

// Marketing-site type: Outfit for headings, Rubik for body (see the .stc-public rules in globals.css).
const outfit = Outfit({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-outfit", display: "swap" });
const rubik = Rubik({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-rubik", display: "swap" });

const DEFAULT_HEAD_SEO: HeadSeoContent = {
  siteTitle: "STC Tutors",
  description: STC_SITE_DESCRIPTION,
};

// Scoped to the (public) marketing route group only - the authenticated LMS
// pages under (protected)/lms-home keep the root layout's static metadata
// instead of this admin-managed one, since "site title/description" here
// specifically means the marketing site.
export async function generateMetadata(): Promise<Metadata> {
  const { sections } = await getSiteContentSnapshot();
  const match = sections?.find((s) => s.sectionKey === PageSectionKey.HEAD_SEO);
  const data = { ...DEFAULT_HEAD_SEO, ...(match?.data ?? {}) } as HeadSeoContent;

  return {
    // `absolute`, or the root layout's own template would turn it into "STC Tutors | STC Tutors".
    title: { absolute: data.siteTitle, template: `%s | ${data.siteTitle}` },
    description: data.description,
    // No title/description in these two on purpose: each page's own are used in its link preview.
    openGraph: { siteName: data.siteTitle, type: "website", images: [data.ogImageUrl || SHARE_IMAGE] },
    twitter: { card: "summary_large_image", images: [data.ogImageUrl || SHARE_IMAGE] },
  };
}

export default async function HomeLayout({ children }: { children: React.ReactNode }) {
    const snapshot = await getSiteContentSnapshot();
    return (
        <SiteContentProvider value={snapshot}>
        <div className={`${outfit.variable} ${rubik.variable} stc-public flex min-h-svh flex-1 flex-col`}>
            <a href="#main-content" className="stc-skip-link">
                Skip to main content
            </a>
            <SmoothMotion />
            <Navbar />
            <div id="main-content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
                {children}
            </div>
        </div>
        </SiteContentProvider>
    );
}