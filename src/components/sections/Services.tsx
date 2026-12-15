"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useGSAP, gsap } from "@/hooks/useGSAP";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FadeIn } from "@/components/animations/FadeIn";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ScrollCue } from "@/components/ui/ScrollCue";
import { contentfulImageUrl } from "@/lib/contentfulImage";

// Accent color per card position (order is set in Contentful).
const SERVICE_COLORS = [
  "#3B8DD6", // 01 — primary blue
  "#E8762D", // 02 — orange
  "#7C3AED", // 03 — violet
  "#059669", // 04 — emerald
  "#D97706", // 05 — amber
  "#4F46E5", // 06 — indigo
  "#0D9488", // 07 — teal
  "#DB2777", // 08 — pink
  "#0891B2", // 09 — cyan
  "#6366F1", // 10 — slate indigo
];

interface Service {
  fields: {
    title?: string;
    cardText?: string;
    modalId?: string;
    modalContent?: string;
    image?: {
      fields?: {
        title?: string;
        description?: string;
        file?: { url?: string };
      };
    };
  };
  sys: {
    id: string;
  };
}

type Block = { type: "p"; text: string } | { type: "ul"; items: string[] };

const LIST_ITEM = /^\s*[-*]\s+/;

/**
 * Split modalContent (Contentful long text, markdown editor) into blocks.
 * Blank lines separate blocks; a block whose lines all start with "- " or
 * "* " is an unordered list, anything else is a paragraph.
 */
function toBlocks(text?: string): Block[] {
  if (!text) return [];
  return text
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b): Block => {
      const lines = b.split("\n").filter((l) => l.trim());
      if (lines.every((l) => LIST_ITEM.test(l))) {
        return {
          type: "ul",
          items: lines.map((l) => l.replace(LIST_ITEM, "").trim()),
        };
      }
      return { type: "p", text: b.replace(/\s+/g, " ") };
    });
}

/** First three items of the modal's first bullet list, shown on the card. */
function cardHighlights(text?: string): string[] {
  const list = toBlocks(text).find((b) => b.type === "ul");
  return list?.type === "ul" ? list.items.slice(0, 3) : [];
}

interface ServicesProps {
  data: Service[];
}

export function Services({ data }: ServicesProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  // Index of the service whose modal is open, or null when closed.
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const activeService = activeIndex !== null ? data[activeIndex] : null;
  const activeColor =
    activeIndex !== null
      ? SERVICE_COLORS[activeIndex % SERVICE_COLORS.length]
      : undefined;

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
      ref={sectionRef}
      id="services"
      className="relative py-24 lg:py-32 bg-bg-cream"
    >
      <div className="container mx-auto px-4 lg:px-8">
        <FadeIn>
          <SectionHeading eyebrow="What We Do">Services</SectionHeading>
        </FadeIn>

        {/* Open two-column list of services, separated by hairlines */}
        <div
          ref={cardsRef}
          className="grid grid-cols-1 md:grid-cols-2 gap-x-12 lg:gap-x-16 border-b border-black/10"
        >
          {data.map((service, index) => {
            const color = SERVICE_COLORS[index % SERVICE_COLORS.length];
            const hasModal = Boolean(service.fields?.modalContent);
            const open = () => hasModal && setActiveIndex(index);
            // Image is at most ~640px wide (phones/tablets); 1200px covers 2x.
            const image = service.fields?.image?.fields;
            const imageUrl = contentfulImageUrl(image?.file?.url, 1200);
            const highlights = cardHighlights(service.fields?.modalContent);
            return (
              <div
                key={service.sys.id}
                role={hasModal ? "button" : undefined}
                tabIndex={hasModal ? 0 : undefined}
                aria-haspopup={hasModal ? "dialog" : undefined}
                aria-label={
                  hasModal
                    ? `Read more about ${service.fields?.title}`
                    : undefined
                }
                onClick={open}
                onKeyDown={(e) => {
                  if (hasModal && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    open();
                  }
                }}
                className={`service-card group border-t border-black/10 py-8 lg:py-10 flex flex-col md:grid md:grid-rows-subgrid md:row-span-2 md:gap-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:ring-offset-bg-cream focus-visible:ring-[var(--card-accent)] ${
                  hasModal ? "cursor-pointer" : ""
                }`}
                style={{ "--card-accent": color } as React.CSSProperties}
              >
                {/* Title and tagline span the full width */}
                <div className="mb-6">
                  {/* Heading + accent line wrapper — line expands to heading width on hover */}
                  <div className="w-fit mb-3">
                    <h3 className="font-serif heading-sm font-normal text-text-primary transition-colors duration-300 group-hover:text-[var(--card-accent)]">
                      {service.fields?.title}
                    </h3>
                    <div
                      className="w-8 h-[2px] rounded-full group-hover:w-full transition-all duration-500 mt-2"
                      style={{ backgroundColor: color }}
                    />
                  </div>

                  <p className="text-text-secondary text-[0.925rem] leading-relaxed">
                    {service.fields?.cardText}
                  </p>
                </div>

                {/* Image beside the bullets on desktop, stacked above them otherwise */}
                <div className="flex-1 lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-8">
                  {imageUrl && (
                    <div className="relative aspect-[5/2] lg:aspect-[4/3] mb-6 lg:mb-0 rounded-md overflow-hidden bg-bg-dark-secondary">
                      <Image
                        src={imageUrl}
                        alt={
                          image?.description ||
                          image?.title ||
                          service.fields?.title ||
                          "Service"
                        }
                        fill
                        className="object-cover saturate-[0.8] transition-[transform,filter] duration-700 ease-out group-hover:scale-105 group-hover:saturate-100"
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 20vw"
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
                              style={{ backgroundColor: color }}
                              aria-hidden="true"
                            />
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Read more affordance — signals the card opens a details dialog */}
                    {hasModal && (
                      <span
                        className="mt-auto pt-5 self-start inline-flex items-center gap-1.5 text-[0.8rem] font-medium transition-transform duration-300 group-hover:translate-x-0.5"
                        style={{ color }}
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
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA always below the grid — stable regardless of service count */}
        <FadeIn delay={0.3}>
          <div className="mt-14 text-center">
            <p className="text-text-secondary mb-5">Have a project in mind?</p>
            <Button variant="primary" href="/contact">
              Let&apos;s Discuss Your Project
            </Button>
          </div>
        </FadeIn>
      </div>

      {/* Service detail dialog — driven by the clicked card's modalContent */}
      <Modal
        isOpen={activeService !== null}
        onClose={() => setActiveIndex(null)}
        title={activeService?.fields?.title ?? ""}
        accentColor={activeColor}
      >
        <div className="space-y-4">
          {toBlocks(activeService?.fields?.modalContent).map((block, i) =>
            block.type === "ul" ? (
              <ul
                key={i}
                className="list-disc pl-5 space-y-1 text-text-secondary text-[0.95rem] leading-relaxed"
              >
                {block.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            ) : (
              <p
                key={i}
                className="text-text-secondary text-[0.95rem] leading-relaxed"
              >
                {block.text}
              </p>
            ),
          )}
        </div>
      </Modal>
      <ScrollCue className="bottom-6" />
    </section>
  );
}
