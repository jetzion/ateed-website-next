"use client";

import { useRef, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { contentfulImageUrl } from "@/lib/contentfulImage";
import {
  caseStudyImageRatio,
  caseStudyIndustry,
  caseStudyPath,
  caseStudyTitle,
  hasCaseStudyPage,
  type CaseStudy,
} from "@/lib/caseStudies";
import { useGSAP, gsap } from "@/hooks/useGSAP";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FadeIn } from "@/components/animations/FadeIn";

// Industry accent colors — matches the palette used across the site
const INDUSTRY_COLORS: Record<string, string> = {
  Wellness: "#059669",
  Retail: "#3B8DD6",
  Healthcare: "#0891B2",
  Manufacturing: "#7C3AED",
  Logistics: "#E8762D",
};

const DEFAULT_ACCENT = "#3B8DD6";

// Strip wrapping quotation marks from feedback text
function cleanQuote(text?: string) {
  if (!text) return "";
  return text.replace(/^["""\s]+|["""\s]+$/g, "").trim();
}

interface CaseStudiesProps {
  data: CaseStudy[];
}

export function CaseStudies({ data }: CaseStudiesProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const isAnimating = useRef(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Scroll-triggered entrance
  useGSAP(() => {
    if (!contentRef.current) return;
    gsap.fromTo(
      contentRef.current,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: contentRef.current,
          start: "top 85%",
          toggleActions: "play none none none",
        },
      }
    );
  }, [data]);

  // Animated slide transition — crossfade with subtle vertical shift
  const animateToSlide = useCallback(
    (newIndex: number) => {
      if (isAnimating.current || !contentRef.current || newIndex === currentIndex) return;
      isAnimating.current = true;

      const inner = contentRef.current.querySelector(".case-study-inner");
      if (!inner) {
        setCurrentIndex(newIndex);
        isAnimating.current = false;
        return;
      }

      gsap.to(inner, {
        opacity: 0,
        y: -12,
        duration: 0.22,
        ease: "power2.in",
        onComplete: () => {
          setCurrentIndex(newIndex);
          requestAnimationFrame(() => {
            gsap.fromTo(
              inner,
              { opacity: 0, y: 16 },
              {
                opacity: 1,
                y: 0,
                duration: 0.35,
                ease: "power2.out",
                onComplete: () => {
                  isAnimating.current = false;
                },
              }
            );
          });
        },
      });
    },
    [currentIndex]
  );

  const nextSlide = () => animateToSlide((currentIndex + 1) % data.length);
  const prevSlide = () => animateToSlide((currentIndex - 1 + data.length) % data.length);

  if (!data || data.length === 0) return null;

  const study = data[currentIndex];
  const industry = caseStudyIndustry(study);
  const title = caseStudyTitle(study);
  const imageUrl = contentfulImageUrl(study.fields.image?.fields?.file?.url, 1000);
  const image = study.fields.image?.fields;
  const accent = INDUSTRY_COLORS[industry] || DEFAULT_ACCENT;
  const quote = cleanQuote(study.fields.clientFeedback);

  return (
    <section id="work" className="relative py-20 lg:py-24 bg-bg-primary scroll-mt-20">
      <div className="container mx-auto px-4 lg:px-8">
        <FadeIn>
          <SectionHeading eyebrow="Case Studies">Selected work</SectionHeading>
        </FadeIn>

        {/* Card — same treatment as the Services cards; the top edge takes
            the current case study's accent. */}
        <div
          ref={contentRef}
          className="bg-white border border-black/[0.08] border-t-[3px] border-t-[color:var(--card-accent)] rounded-lg overflow-hidden shadow-[0_2px_8px_rgba(28,25,23,0.06)] transition-colors duration-500"
          style={{ "--card-accent": accent } as React.CSSProperties}
        >
          <div className="case-study-inner relative p-6 md:p-10 lg:p-12">
            {/* Large decorative case number — tinted with the accent */}
            <span
              className="absolute top-5 right-6 md:top-8 md:right-10 font-serif text-4xl lg:text-5xl font-normal select-none"
              style={{ color: `${accent}33` }}
              aria-hidden="true"
            >
              {String(currentIndex + 1).padStart(2, "0")}
            </span>

            {/* Desktop: details beside the image. Phones: image after the details. */}
            <div
              className={
                imageUrl
                  ? "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-12"
                  : undefined
              }
            >
              <div>
                {/* Industry tag */}
                {industry && (
                  <span
                    className="inline-block max-w-[calc(100%-4rem)] text-[0.7rem] font-semibold tracking-[0.12em] uppercase px-3 py-1 rounded-full mb-6"
                    style={{
                      color: accent,
                      backgroundColor: `${accent}10`,
                      border: `1px solid ${accent}20`,
                    }}
                  >
                    {industry}
                  </span>
                )}

                {/* Clean title + accent line */}
                <h3 className="font-serif heading-md font-normal text-text-primary mb-2 max-w-3xl">
                  {title}
                </h3>
                <div
                  className="w-12 h-[2px] rounded-full mb-6"
                  style={{ backgroundColor: accent }}
                />

                {/* Description */}
                <p className="text-text-secondary text-[0.95rem] md:text-lg leading-relaxed mb-8 max-w-2xl">
                  {study.fields.description}
                </p>

                {/* Stats with accent top borders */}
                <div className="flex flex-wrap gap-8 mb-10 empty:hidden">
                  {study.fields.duration && (
                    <div className="pt-3" style={{ borderTop: `2px solid ${accent}` }}>
                      <span className="block text-[0.65rem] font-semibold tracking-[0.18em] uppercase text-text-tertiary mb-1">
                        Duration
                      </span>
                      <span className="text-text-primary font-medium text-sm">
                        {study.fields.duration}
                      </span>
                    </div>
                  )}
                  {study.fields.team && (
                    <div className="pt-3" style={{ borderTop: `2px solid ${accent}` }}>
                      <span className="block text-[0.65rem] font-semibold tracking-[0.18em] uppercase text-text-tertiary mb-1">
                        Team
                      </span>
                      <span className="text-text-primary font-medium text-sm">
                        {study.fields.team}
                      </span>
                    </div>
                  )}
                </div>

                {hasCaseStudyPage(study) && (
                  <Link
                    href={caseStudyPath(study)}
                    className="group inline-flex items-center gap-2 font-medium text-text-primary mb-10 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4"
                  >
                    Read the case study
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={accent}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="transition-transform group-hover:translate-x-1"
                    >
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>
                )}
              </div>
              {imageUrl && (
                <div
                  className="relative mb-10 lg:mt-16 rounded-md overflow-hidden"
                  style={{ aspectRatio: caseStudyImageRatio(study) }}
                >
                  <Image
                    key={study.sys.id}
                    src={imageUrl}
                    alt={image?.description?.trim() || image?.title || title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 40vw"
                  />
                </div>
              )}
            </div>

            {/* Client testimonial */}
            {quote && (
              <figure>
                <figcaption className="text-[0.65rem] font-semibold tracking-[0.18em] uppercase text-text-tertiary mb-5">
                  Client Feedback
                </figcaption>
                <div
                  className="relative rounded-lg p-5 md:p-6"
                  style={{ backgroundColor: `${accent}0A` }}
                >
                  {/* Large decorative quote mark */}
                  <span
                    className="absolute -top-2 left-2 font-serif text-[4rem] leading-none select-none pointer-events-none"
                    style={{ color: `${accent}26` }}
                  >
                    &ldquo;
                  </span>
                  <blockquote className="relative pl-5">
                    <div
                      className="absolute left-0 top-1 bottom-1 w-[2px] rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                    <p className="text-text-secondary italic text-[0.95rem] md:text-lg leading-relaxed">
                      {quote}
                    </p>
                  </blockquote>
                </div>
              </figure>
            )}
          </div>

          {/* Navigation bar */}
          {data.length > 1 && (
            <div className="flex items-center justify-between px-6 md:px-10 lg:px-12 py-4 border-t border-black/[0.04]">
              <button
                onClick={prevSlide}
                className="flex items-center gap-1.5 text-sm font-medium text-text-tertiary hover:text-text-primary transition-colors"
                aria-label="Previous case study"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M10 12L6 8L10 4" />
                </svg>
                Prev
              </button>

              {/* Dot indicators */}
              <div className="flex items-center gap-2">
                {data.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => animateToSlide(i)}
                    className="rounded-full transition-all duration-300"
                    style={{
                      width: i === currentIndex ? 20 : 7,
                      height: 7,
                      backgroundColor:
                        i === currentIndex ? accent : "rgba(0,0,0,0.10)",
                    }}
                    aria-label={`Go to case study ${i + 1}`}
                  />
                ))}
              </div>

              <button
                onClick={nextSlide}
                className="flex items-center gap-1.5 text-sm font-medium text-text-tertiary hover:text-text-primary transition-colors"
                aria-label="Next case study"
              >
                Next
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 4L10 8L6 12" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
