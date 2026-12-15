import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServiceBySlug, getServiceList } from "@/lib/contentful";
import { contentfulImageUrl } from "@/lib/contentfulImage";
import { Button } from "@/components/ui/Button";
import { renderInline, stripInline } from "@/lib/inline";
import {
  serviceAccent,
  serviceHighlights,
  serviceParagraphs,
  parseFaqs,
  serviceSlug,
  snippet,
  type Service,
} from "@/lib/services";

export const dynamic = "force-static";
export const revalidate = 3600;

const SITE = "https://www.ateedtech.com";

export async function generateStaticParams() {
  const services = await getServiceList();
  return services.map((s) => ({ slug: serviceSlug(s.fields.title) }));
}

/** Full summary: the first overview paragraph, else the card tagline. */
function serviceDescription(service: Service) {
  const first = serviceParagraphs(service.fields.modalContent)[0];
  return stripInline(first ?? service.fields.cardText ?? "");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const found = await getServiceBySlug(slug);
  if (!found) return { title: "Service Not Found" };

  const { service } = found;
  const title = service.fields.title ?? "Service";
  // Search engines cut descriptions at ~160 characters.
  const description = snippet(serviceDescription(service));
  // Social-card image as JPEG (webp OG images don't render everywhere).
  const url = service.fields.image?.fields?.file?.url;
  const ogImage = url
    ? `${url.startsWith("//") ? `https:${url}` : url}?w=1200&q=80`
    : undefined;

  return {
    title: `${title} Services`,
    description,
    alternates: { canonical: `/services/${slug}` },
    openGraph: {
      title: `${title} Services | Ateed Tech`,
      description,
      type: "website",
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const found = await getServiceBySlug(slug);
  if (!found) notFound();

  const { service, index, services } = found;
  const accent = serviceAccent(index);
  const title = service.fields.title ?? "";
  const image = service.fields.image?.fields;
  const imageUrl = contentfulImageUrl(image?.file?.url, 2000);
  const paragraphs = serviceParagraphs(service.fields.modalContent);
  const highlights = serviceHighlights(service.fields.modalContent);
  const others = services.filter((_, i) => i !== index);
  const faqs = parseFaqs(service.fields.faQs);
  const half = Math.ceil(faqs.length / 2);
  const faqColumns = [faqs.slice(0, half), faqs.slice(half)].filter(
    (c) => c.length > 0,
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Service",
            name: title,
            serviceType: title,
            description: serviceDescription(service),
            url: `${SITE}/services/${slug}`,
            image: imageUrl ?? undefined,
            provider: { "@id": `${SITE}/#localbusiness` },
            areaServed: "US",
            hasOfferCatalog: highlights.length
              ? {
                  "@type": "OfferCatalog",
                  name: title,
                  itemListElement: highlights.map((name) => ({
                    "@type": "Offer",
                    itemOffered: {
                      "@type": "Service",
                      name: stripInline(name),
                    },
                  })),
                }
              : undefined,
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: SITE },
              {
                "@type": "ListItem",
                position: 2,
                name: title,
                item: `${SITE}/services/${slug}`,
              },
            ],
          }),
        }}
      />
      {faqs.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: stripInline(f.question),
                acceptedAnswer: {
                  "@type": "Answer",
                  text: stripInline(f.answer.join("\n\n")),
                },
              })),
            }),
          }}
        />
      )}

      <article className="pt-28 lg:pt-36 pb-20 lg:pb-28 bg-bg-cream">
        <div className="container mx-auto px-4 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-8 text-sm text-text-secondary"
          >
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="hover:text-text-primary">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/#services" className="hover:text-text-primary">
                  Services
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-text-primary">
                {title}
              </li>
            </ol>
          </nav>

          {/*
            Desktop: header beside the image, then Overview beside What we
            offer. Phones: header, image, Overview, offer (DOM order).
          */}
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-20 items-start">
            <header>
              <h1 className="font-serif heading-xl font-normal text-text-primary text-balance">
                {title}
              </h1>
              <div
                className="w-12 h-[2px] rounded-full mt-5 mb-6"
                style={{ backgroundColor: accent.dot }}
              />
              {service.fields.cardText && (
                <p className="text-xl text-text-secondary leading-relaxed mb-8">
                  {service.fields.cardText}
                </p>
              )}
              <Button variant="primary" href="/contact">
                Book a Free Consultation
              </Button>
            </header>

            {imageUrl && (
              <div className="relative aspect-[2/1] rounded-lg overflow-hidden lg:self-center">
                <Image
                  src={imageUrl}
                  alt={image?.description?.trim() || image?.title || title}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 600px"
                />
              </div>
            )}

            <section>
              <h2 className="font-serif heading-md font-normal text-text-primary mb-6">
                Overview
              </h2>
              <div className="space-y-5 max-w-[65ch]">
                {paragraphs.map((p) => (
                  <p
                    key={p}
                    className="text-text-secondary text-lg leading-relaxed"
                  >
                    {renderInline(p)}
                  </p>
                ))}
              </div>
            </section>

            {highlights.length > 0 && (
              <section>
                <h2 className="font-serif heading-md font-normal text-text-primary mb-6">
                  What we offer
                </h2>
                <ul className="divide-y divide-black/10 border-y border-black/10">
                  {highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 py-3.5 text-text-primary"
                    >
                      <span
                        className="size-2 shrink-0 rounded-full mt-[0.55em]"
                        style={{ backgroundColor: accent.dot }}
                        aria-hidden="true"
                      />
                      {renderInline(item)}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {faqs.length > 0 && (
            <section aria-labelledby="faq-heading" className="mt-20 lg:mt-28">
              <h2
                id="faq-heading"
                className="font-serif heading-md font-normal text-text-primary mb-8 lg:mb-10"
              >
                Frequently asked questions
              </h2>
              {/* Two independent columns, so opening one answer never stretches the other. */}
              <div className="grid lg:grid-cols-2 lg:gap-x-16 items-start">
                {faqColumns.map((column, i) => (
                  <div
                    key={i}
                    className={`divide-y divide-black/10 border-b border-black/10 ${
                      i === 0 ? "border-t" : "lg:border-t"
                    }`}
                  >
                    {column.map((f) => (
                      <details key={f.question} className="group/faq">
                        <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-lg text-text-primary [&::-webkit-details-marker]:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-cream rounded-sm">
                          <span>{renderInline(f.question)}</span>
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke={accent.text}
                            strokeWidth="2"
                            strokeLinecap="round"
                            aria-hidden="true"
                            className="mt-1 shrink-0 transition-transform duration-300 group-open/faq:rotate-45"
                          >
                            <path d="M12 5v14M5 12h14" />
                          </svg>
                        </summary>
                        <div className="space-y-4 pb-6 pr-10 max-w-[65ch]">
                          {f.answer.map((p) => (
                            <p
                              key={p}
                              className="text-text-secondary leading-relaxed"
                            >
                              {renderInline(p)}
                            </p>
                          ))}
                        </div>
                      </details>
                    ))}
                  </div>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap items-baseline gap-x-4 gap-y-2">
                <p className="text-text-secondary leading-relaxed">
                  Don&apos;t see your question? We&apos;re happy to talk it
                  through.
                </p>
                <Link
                  href="/contact"
                  className="group inline-flex items-center gap-1.5 font-medium rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-cream"
                  style={{ color: accent.text }}
                >
                  Talk to us
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-0.5"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>
              </div>
            </section>
          )}

          <section className="mt-20 lg:mt-28 rounded-lg bg-bg-dark px-6 py-12 lg:px-16 lg:py-16 text-center">
            <h2 className="font-serif heading-lg font-normal text-white mb-4 text-balance">
              Let&apos;s talk about your project
            </h2>
            <p className="text-text-tertiary text-lg mb-8 max-w-xl mx-auto">
              Tell us what you&apos;re working on. We&apos;ll suggest a
              practical next step, free of charge.
            </p>
            <Button variant="secondary" href="/contact">
              Book a Free Consultation
            </Button>
          </section>

          {others.length > 0 && (
            <nav aria-labelledby="other-services" className="mt-20 lg:mt-28">
              <h2
                id="other-services"
                className="font-serif heading-md font-normal text-text-primary mb-6"
              >
                Other services
              </h2>
              <ul className="grid gap-x-12 md:grid-cols-3 border-b border-black/10">
                {others.map((s) => {
                  const i = services.indexOf(s);
                  return (
                    <li key={s.sys.id} className="border-t border-black/10">
                      <Link
                        href={`/services/${serviceSlug(s.fields.title)}`}
                        className="group flex items-center justify-between gap-4 py-5"
                      >
                        <span
                          className="font-serif text-xl text-text-primary transition-colors group-hover:text-[var(--accent-text)]"
                          style={
                            {
                              "--accent-text": serviceAccent(i).text,
                            } as React.CSSProperties
                          }
                        >
                          {s.fields.title}
                        </span>
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke={serviceAccent(i).text}
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          className="shrink-0 transition-transform group-hover:translate-x-0.5"
                        >
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
        </div>
      </article>
    </>
  );
}
