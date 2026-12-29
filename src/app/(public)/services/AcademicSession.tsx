"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GetServicesAction } from "@/reads/service-catalog";
import { GetServicePageBySlugAction } from "@/reads/content";
import { ServiceCatalogStatus } from "@/types/service-catalog";
import type { ServicePage } from "@/types/content";
import { defaultServiceImages } from "@/lib/service-images";
import { type CatalogService, useSiteContentSnapshot } from "@/contexts/site-content-context";

interface DisplayService {
  slug: string;
  title: string;
  description: string;
  image: string;
}

// Only shown when the Service Catalog cannot be reached. Otherwise every Active
// service gets a card automatically - no more maintaining this list by hand
// and no more a service existing in the catalog with nowhere to click
// through to it from the services listing page.
const DEFAULT_SERVICES: DisplayService[] = [
  { slug: "academic-tutoring", title: "Academic Tutoring", description: "We offer personalized tutoring across different levels of basic education from Basic school to post-high school across different curricula, helping students master core subjects, boost performance, and build lasting academic confidence", image: "/image/tutoring.jpg" },
  { slug: "exam-preparation", title: "Exam Preparation", description: "Ace Your Exams. Prepare with confidence for major international exams, including IGCSE, A-Levels, WAEC, JAMB, SAT, ACT, NECO, and others.", image: "/image/exam prep.jpg" },
  { slug: "tech-training", title: "Tech Training for Kids", description: "Master modern technology: practical digital skills for learners aged 5 to 20.", image: "/image/tech.jpg" },
  { slug: "digital-skills", title: "Digital Skills Development", description: "Learn the skills that help you earn, grow, and stay relevant in the digital age.", image: "/image/adult-learners.jpg" },
  { slug: "music-training", title: "Music Training", description: "Explore your musical talent with professional guidance.", image: "/image/music.jpg" },
  { slug: "adult-education", title: "Adult Education", description: "Learning has no age limit - personal development, literacy, and practical skill-building.", image: "/image/adult education.jpg" },
  { slug: "language-culture", title: "Language and Culture", description: "Build confidence in a new language, from French and Spanish to Yoruba, Hausa, and Igbo.", image: "/image/culture.jpg" },
  { slug: "soft-skill", title: "Soft Skill Development", description: "Build professional excellence with expert-led job training programs.", image: "/image/skills.jpg" },
  { slug: "career-coaching", title: "Career Coaching", description: "Guidance at your convenience - CV reviews, interview prep, and personalized coaching.", image: "/image/career.jpg" },
  { slug: "self-development", title: "Self-Development", description: "Shape your career path with leadership, productivity, and mindset development.", image: "/image/self development.jpg" },
];

function toDisplayService(s: CatalogService, defaultImage: string, page?: ServicePage | null): DisplayService {
  return {
    slug: s.slug,
    title: s.serviceName,
    description: page?.heroSubtitle || s.description || page?.overview || "",
    image: page?.heroImageUrl || defaultImage,
  };
}

const AcademicSession = () => {
  const saved = useSiteContentSnapshot();
  const [services, setServices] = useState<DisplayService[]>(() => {
    if (!saved.services?.length) return DEFAULT_SERVICES;
    const images = defaultServiceImages(saved.services.map((s) => s.slug));
    return saved.services.map((s) => toDisplayService(s, images[s.slug], saved.servicePages?.find((p) => p.slug === s.slug)));
  });

  useEffect(() => {
    GetServicesAction(ServiceCatalogStatus.ACTIVE).then(async ([res]) => {
      const catalog = res?.data ?? [];
      if (catalog.length === 0) return;
      const images = defaultServiceImages(catalog.map((s) => s.slug));

      const withContent = await Promise.all(
        catalog.map(async (s) => {
          const [pageRes] = await GetServicePageBySlugAction(s.slug);
          return toDisplayService(s, images[s.slug], pageRes?.data);
        })
      );
      setServices(withContent);
    });
  }, []);

  return (
    <section className="bg-stc-bg px-6 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl space-y-20 lg:space-y-28">
        {services.map((service, index) => (
          <article key={service.slug} data-reveal className="grid items-center gap-10 lg:grid-cols-12">
            <div className={`lg:col-span-5 ${index % 2 === 0 ? "" : "lg:order-2 lg:col-start-8"}`}>
              <span className="font-display text-sm font-semibold tabular-nums text-stc-accent">{String(index + 1).padStart(2, "0")}</span>
              <h2 className="mt-3 text-3xl font-bold leading-tight text-stc-ink sm:text-4xl">{service.title}</h2>
              <p className="mt-4 text-lg leading-relaxed text-stc-muted">{service.description}</p>
              <Link
                href={`/services/${service.slug}`}
                className="group mt-6 inline-flex min-h-12 items-center gap-2 rounded-full border border-stc-accent px-6 py-3 font-semibold text-stc-accent transition-colors duration-200 hover:border-stc-royal hover:bg-stc-royal hover:text-white"
              >
                Learn more <span className="sr-only">about {service.title}</span>
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
              </Link>
            </div>
            <div className={`relative aspect-[3/2] overflow-hidden rounded-3xl lg:col-span-6 ${index % 2 === 0 ? "lg:col-start-7" : "lg:order-1"}`}>
              <Image src={service.image} alt="" fill className="object-cover transition-transform duration-700 hover:scale-105 motion-reduce:transition-none" sizes="(max-width: 1024px) 100vw, 50vw" />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default AcademicSession;
