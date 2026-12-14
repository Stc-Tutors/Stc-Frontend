"use client";
import { usePageSection } from "@/hooks/use-page-section";
import { AboutMissionContent, PageSectionKey } from "@/types/content";
import { sanitizeRichText } from "@/lib/sanitize-html";
import { SiteIcon } from "@/lib/site-icon";

const DEFAULT_MISSION: AboutMissionContent = {
  missionTitle: "We bridge the gap between students and educators",
  missionBody:
    "To connect learners with qualified educators and deliver accessible, high-quality academic and personal development programs through a secure and supportive virtual platform. We aim to promote excellence, foster confidence, and empower individuals of all ages to thrive in school, in their careers, and life.",
  visionTitle: "We make quality tutoring accessible to everyone",
  visionBody:
    "To become a global leader in virtual education, making personalized tutoring, skill training, mentorship universally accessible, and equipping learners with the tools they need to succeed in a rapidly evolving world.",
};

const MissionVision = () => {
  const content = usePageSection(PageSectionKey.ABOUT_MISSION, DEFAULT_MISSION);

  return (
    <section data-reveal className="bg-stc-bg px-6 py-20 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="rounded-3xl border border-stc-border bg-stc-surface p-8 lg:p-10">
            <h3 className="text-lg font-semibold text-stc-accent flex items-center gap-2">
              {content.missionIcon && <SiteIcon value={content.missionIcon} size={22} />}
              Our Mission
            </h3>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-stc-ink">{content.missionTitle}</h2>
            <p className="mt-4 text-stc-muted" dangerouslySetInnerHTML={{ __html: sanitizeRichText(content.missionBody) }} />
          </div>

          <div className="rounded-3xl border border-stc-border bg-stc-surface p-8 lg:p-10">
            <h3 className="text-lg font-semibold text-stc-accent flex items-center gap-2">
              {content.visionIcon && <SiteIcon value={content.visionIcon} size={22} />}
              Our Vision
            </h3>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-stc-ink">{content.visionTitle}</h2>
            <p className="mt-4 text-stc-muted" dangerouslySetInnerHTML={{ __html: sanitizeRichText(content.visionBody) }} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default MissionVision;
