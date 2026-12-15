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

          {imageUrl && (
            <div className="relative aspect-[2/1] rounded-lg overflow-hidden bg-bg-dark-secondary mb-14 lg:mb-20">
              <Image
                src={imageUrl}
                alt={image?.description || image?.title || title}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1280px) 100vw, 1216px"
              />
            </div>
          )}

          <div className="grid gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-20">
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
