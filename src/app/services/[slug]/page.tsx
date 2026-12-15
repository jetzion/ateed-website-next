import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServiceBySlug, getServiceList } from "@/lib/contentful";
import { contentfulImageUrl } from "@/lib/contentfulImage";
import { Button } from "@/components/ui/Button";
import {
  serviceAccent,
  serviceHighlights,
  serviceParagraphs,
  parseFaqs,
  serviceSlug,
  type Service,
} from "@/lib/services";

export const dynamic = "force-static";
export const revalidate = 3600;

const SITE = "https://www.ateedtech.com";

export async function generateStaticParams() {
  const services = await getServiceList();
  return services.map((s) => ({ slug: serviceSlug(s.fields.title) }));
}

/** Search snippet: the first overview paragraph, else the card tagline. */
function serviceDescription(service: Service) {
  const first = serviceParagraphs(service.fields.modalContent)[0];
  return first ?? service.fields.cardText ?? "";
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
  const description = serviceDescription(service);
  // Social-card image as JPEG (webp OG images don't render everywhere).
  const url = service.fields.image?.fields?.file?.url;
  const ogImage = url
    ? `${url.startsWith("//") ? `https:${url}` : url}?w=1200&q=80`
    : undefined;

  return {
    title,
    description,
    alternates: { canonical: `/services/${slug}` },
    openGraph: {
      title: `${title} | Ateed Tech`,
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
                    itemOffered: { "@type": "Service", name },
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
                name: f.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: f.answer.join("\n\n"),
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

          <header className="max-w-3xl mb-10 lg:mb-14">
            <h1 className="font-serif heading-xl font-normal text-text-primary text-balance">
              {title}
            </h1>
            <div
              className="w-12 h-[2px] rounded-full mt-5 mb-6"
              style={{ backgroundColor: accent.dot }}
            />
            {service.fields.cardText && (
              <p className="text-xl text-text-secondary leading-relaxed">
                {service.fields.cardText}
              </p>
            )}
          </header>

          {/* Desktop: Overview and offer on the left, image on the right. Phones: image first. */}
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-start">
            <div className="space-y-12">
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
                      {p}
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
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            {imageUrl && (
              <div className="relative aspect-[2/1] rounded-lg overflow-hidden -order-1 lg:order-none lg:sticky lg:top-28">
                <Image
                  src={imageUrl}
                  alt={image?.description || image?.title || title}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 600px"
                />
              </div>
            )}
          </div>

          {faqs.length > 0 && (
            <section
              aria-labelledby="faq-heading"
              className="mt-20 lg:mt-28 grid gap-8 lg:grid-cols-2 lg:gap-16"
            >
              <h2
                id="faq-heading"
                className="font-serif heading-md font-normal text-text-primary"
              >
                Frequently asked questions
              </h2>
              <div className="divide-y divide-black/10 border-y border-black/10">
                {faqs.map((f) => (
                  <details key={f.question} className="group/faq">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-lg text-text-primary [&::-webkit-details-marker]:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-cream rounded-sm">
                      <span>{f.question}</span>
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
                          {p}
                        </p>
                      ))}
                    </div>
                  </details>
                ))}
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
