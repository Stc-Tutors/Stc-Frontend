"use client";

import ServicePage from "@/components/service-page";
import { ServiceContent } from "@/types/content";

const DEFAULTS: ServiceContent = {
  heroImageUrl: "/image/exam prep.jpg",
  heroHeading: "Exam Preparation",
  heroSubtitle: "Focused Training to Ace Your Exams",
  overview:
    "Our Exam Preparation service offers specialized coaching for major exams—WAEC, JAMB, NECO, GCSE, SAT, and ACT. We use past papers, timed drills, and exam strategies to build confidence before test day.\n\nTargeted practice and personal feedback show students where they lose marks and how to fix it.",
  videoUrl: null,
  keyFeatures: [
    { icon: "📝", title: "Past Paper Drills" },
    { icon: "⏱️", title: "Timed Practice" },
    { icon: "📊", title: "Performance Analytics" },
    { icon: "🎯", title: "Strategy Workshops" },
  ],
  whoFor: [
    "Students preparing for WAEC, JAMB, NECO, GCSE, SAT, or ACT",
    "Learners who want structured, timed practice under real exam conditions",
    "Anyone looking to build confidence and strategy before test day",
  ],
  benefits: [
    { title: "Improved Confidence & Engagement", description: "Our interactive whiteboard keeps students engaged and motivated to learn." },
    { title: "Clear Progress Tracking", description: "Marks, attendance and tutor feedback in one place, so you can see how things are going." },
    { title: "Study Skills That Last", description: "Build study habits and critical thinking skills that help beyond a single subject." },
  ],
  howItWorks: [
    { step: "Diagnostic Test", description: "Identify strengths and areas for improvement." },
    { step: "Customized Study Plan", description: "Focus on high-impact topics and question types." },
    { step: "Practice Sessions", description: "Timed drills with real exam papers." },
    { step: "Review & Feedback", description: "Detailed analysis and strategy coaching." },
  ],
  // Only real, permitted reviews belong here (added in Site Content). Made-up quotes are illegal in many countries.
  testimonials: [],
  ctaLabel: "Start Exam Prep Now",
};

export default function ExamPreparation() {
  return <ServicePage slug="exam-preparation" defaults={DEFAULTS} />;
}
