// Text alternatives for the site's own pictures. Several of them can be swapped in Site Content, so the alt text is
// looked up by file: a known picture gets its description, an unknown one (an admin's upload) gets the fallback.
const ALT_BY_FILE: Record<string, string> = {
  "/image/about.jpg": "A teacher explaining a lesson to a class at a blackboard",
  "/image/history.jpg": "Mission, Vision and Our Value: what drives this initiative",
  "/image/images2.jpg": "Adult learners celebrating together in a library",
  "/image/tutor3.jpg": "A learner taking an online lesson with a tutor on a laptop screen",
  "/image/tutor4.jpg": "A tutor teaching in front of a blackboard",
  "/image/community3.jpg": "A group of learners working together around a laptop",
  "/image/community5.jpg": "Students cheering together in a library",
  "/image/home/online-class-international.jpg": "A tutor teaching learners on a video call",
  "/image/home/tutor-teaching-online.jpg": "A smiling tutor with a laptop in a classroom",
  "/image/home/graduates-celebrating.jpg": "Graduates celebrating together",
};

export function imageAlt(src: string | undefined | null, fallback = ""): string {
  if (!src) return fallback;
  return ALT_BY_FILE[src] ?? fallback;
}
