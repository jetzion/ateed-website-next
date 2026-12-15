"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useGSAP, gsap } from "@/hooks/useGSAP";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FadeIn } from "@/components/animations/FadeIn";
import { Button } from "@/components/ui/Button";
import { ScrollCue } from "@/components/ui/ScrollCue";
import { contentfulImageUrl } from "@/lib/contentfulImage";
import { renderInline } from "@/lib/inline";
import {
  serviceAccent,
  serviceHighlights,
  serviceSlug,
  type Service,
} from "@/lib/services";

interface ServicesProps {
  data: Service[];
}

export function Services({ data }: ServicesProps) {
  const cardsRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!cardsRef.current) return;

    const cards = cardsRef.current.querySelectorAll(".service-card");
    if (cards.length === 0) return;

    gsap.fromTo(
      cards,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.06,
        ease: "power3.out",
        scrollTrigger: {
          trigger: cardsRef.current,
          start: "top 85%",
          toggleActions: "play none none none",
        },
      },
    );
  }, [data]);

  if (!data || data.length === 0) return null;

  return (
    <section
      id="services"
      className="relative pt-20 pb-28 lg:pt-24 lg:pb-32 bg-bg-cream"
    >
      <div className="container mx-auto px-4 lg:px-8">
        <FadeIn>
          <SectionHeading eyebrow="What We Do">Services</SectionHeading>
        </FadeIn>

        {/* Two-column grid of service cards */}
        <div
          ref={cardsRef}
          className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6"
        >
          {data.map((service, index) => (
            <ServiceCard key={service.sys.id} service={service} index={index} />
          ))}
        </div>

        {/* CTA always below the grid — stable regardless of service count */}
        <FadeIn delay={0.3}>
          <div className="mt-12 text-center">
            <p className="text-text-secondary mb-5">Have a project in mind?</p>
            <Button variant="primary" href="/contact">
              Book a Free Consultation
            </Button>
          </div>
        </FadeIn>
      </div>
      <ScrollCue className="bottom-6" />
    </section>
  );
}

/** One service: title and tagline full width, image beside the bullets on desktop. */
function ServiceCard({ service, index }: { service: Service; index: number }) {
  const accent = serviceAccent(index);
  const title = service.fields.title ?? "";
  const href = `/services/${serviceSlug(title)}`;
  const image = service.fields.image?.fields;
  // Image is at most ~640px wide (phones/tablets); 1200px covers 2x.
  const imageUrl = contentfulImageUrl(image?.file?.url, 1200);
  // The card shows three; the service page lists them all.
  const highlights = serviceHighlights(service.fields.modalContent).slice(0, 3);

  return (
    <article
      className="service-card group relative bg-white rounded-lg border border-black/[0.06] border-t-[3px] shadow-[0_1px_2px_rgba(28,25,23,0.04),0_4px_16px_rgba(28,25,23,0.06)] p-5 lg:p-7 flex flex-col md:grid md:grid-rows-subgrid md:row-span-2 md:gap-0 transition-[box-shadow,translate] duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_2px_4px_rgba(28,25,23,0.04),0_16px_32px_rgba(28,25,23,0.10)] has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-offset-4 has-[a:focus-visible]:ring-offset-bg-cream has-[a:focus-visible]:ring-[var(--card-accent)]"
      // Top line in the card's color, like the Sectors we serve cards.
      style={
        {
          "--card-accent": accent.text,
          borderTopColor: accent.dot,
        } as React.CSSProperties
      }
    >
      {/* Title and tagline span the full width */}
      <div className="mb-5">
        {/* Heading + accent line wrapper — line expands to heading width on hover */}
        <div className="w-fit mb-3">
          <h3 className="font-serif heading-sm font-normal text-text-primary transition-colors duration-300 group-hover:text-[var(--card-accent)]">
            {/* Stretched link: the whole card is the click target */}
            <Link
              href={href}
              className="focus-visible:outline-none after:absolute after:inset-0 after:z-10"
            >
              {title}
            </Link>
          </h3>
          <div
            className="w-8 h-[2px] rounded-full group-hover:w-full transition-all duration-500 mt-2"
            style={{ backgroundColor: accent.dot }}
          />
        </div>

        <p className="text-text-secondary text-[0.925rem] leading-relaxed">
          {service.fields.cardText}
        </p>
      </div>

      {/* Image beside the bullets on desktop, stacked above them otherwise */}
      <div className="flex-1 lg:grid lg:grid-cols-2 lg:gap-6">
        {imageUrl && (
          <div className="relative aspect-[2/1] self-start mb-5 lg:mb-0 rounded-md overflow-hidden">
            <Image
              src={imageUrl}
              alt={image?.description || image?.title || title}
              fill
              className="object-cover saturate-[0.8] transition-[transform,filter] duration-700 ease-out group-hover:scale-105 group-hover:saturate-100"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          </div>
        )}

        <div className="flex flex-col">
          {highlights.length > 0 && (
            <ul className="space-y-1.5 text-[0.875rem] text-text-primary">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span
                    className="size-1.5 shrink-0 rounded-full mt-[0.6em]"
                    style={{ backgroundColor: accent.dot }}
                    aria-hidden="true"
                  />
                  {renderInline(item)}
                </li>
              ))}
            </ul>
          )}

          {/* Visual cue only; the title link carries the accessible name */}
          <span
            className="mt-auto pt-4 self-start inline-flex items-center gap-1.5 text-[0.8rem] font-medium transition-transform duration-300 group-hover:translate-x-0.5"
            style={{ color: accent.text }}
            aria-hidden="true"
          >
            Read more
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </div>
      </div>
    </article>
  );
}
