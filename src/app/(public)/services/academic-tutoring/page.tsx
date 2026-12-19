"use client";

import ServicePage from "@/components/service-page";
import { ServiceContent } from "@/types/content";

const DEFAULTS: ServiceContent = {
  heroImageUrl: "/image/academic2.jpg",
  heroHeading: "Academic Tutoring",
  heroSubtitle: "Personalized Support to Unlock Every Student's Potential",
  overview:
    "STC Tutors' Academic Tutoring provides personalized, one-on-one support in core subjects—Mathematics, English, Sciences, and Social Studies. Our expert tutors tailor each lesson to your curriculum (WAEC, GCSE, SAT, etc.), working through each concept until it makes sense.\n\nOne-to-one lessons let your tutor move at your pace, focus on the topics you find hardest, and help you build study skills along the way.",
  videoUrl: null,
  keyFeatures: [
    { icon: "🎯", title: "Customized Lesson Plans" },
    { icon: "⏰", title: "Flexible Scheduling" },
    { icon: "📈", title: "Progress Tracking" },
    { icon: "🌐", title: "Virtual Classroom" },
  ],
  whoFor: [
    "Students who want one-on-one support in Maths, English, Sciences, or Social Studies",
    "Learners following the WAEC, GCSE, or SAT curriculum",
    "Adult learners who need flexible, virtual sessions around a busy schedule",
  ],
  benefits: [
    { title: "Improved Confidence & Engagement", description: "Our interactive whiteboard keeps students engaged and motivated to learn." },
    { title: "Clear Progress Tracking", description: "Marks, attendance and tutor feedback in one place, so you can see how things are going." },
    { title: "Study Skills That Last", description: "Build study habits and critical thinking skills that help beyond a single subject." },
  ],
  howItWorks: [
    { step: "Sign Up", description: "Tell us the learner's level, subjects and goals." },
    { step: "Match with Tutor", description: "We pair you with an expert in your subject and exam board." },
    { step: "Schedule Sessions", description: "Book slots via your dashboard (max 2 hrs/day per subject)." },
    { step: "Learn & Review", description: "Attend live classes and track progress from your dashboard." },
  ],
  // Only real, permitted reviews belong here (added in Site Content). Made-up quotes are illegal in many countries.
  testimonials: [],
  ctaLabel: "Start Academic Tutoring Now",
};

export default function AcademicTutoring() {
  return <ServicePage slug="academic-tutoring" defaults={DEFAULTS} />;
}
