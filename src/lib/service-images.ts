// The picture each service shows until one is chosen for it in Super Admin (Site Content > Services).
// Keyed by Service Catalog slug. Photo sources: public/image/CREDITS.md.
const BY_SLUG: Record<string, string> = {
  "academic-tutoring": "/image/tutoring.jpg",
  "exam-preparation": "/image/exam prep.jpg",
  "tech-bootcamp": "/image/tech.jpg",
  "tech-training": "/image/tech.jpg",
  "digital-skills": "/image/adult-learners.jpg",
  "music-training": "/image/music.jpg",
  "adult-education": "/image/adult education.jpg",
  "language-culture": "/image/culture.jpg",
  "soft-skill": "/image/skills.jpg",
  "career-coaching": "/image/career.jpg",
  "self-development": "/image/self development.jpg",
  "b2b-white-label-lms": "/image/b2b-lms.jpg",
};

// For services added to the catalog later, handed out in turn so two new ones never look the same.
const SPARE = [
  "/image/community3.jpg",
  "/image/tutor4.jpg",
  "/image/community5.jpg",
  "/image/home/tutor-teaching-online.jpg",
  "/image/home/graduates-celebrating.jpg",
  "/image/tutor3.jpg",
];

export function defaultServiceImages(slugs: string[]): Record<string, string> {
  let next = 0;
  return Object.fromEntries(slugs.map((slug) => [slug, BY_SLUG[slug] ?? SPARE[next++ % SPARE.length]]));
}
