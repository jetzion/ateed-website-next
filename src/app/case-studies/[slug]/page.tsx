import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCaseStudyBySlug,
  getCaseStudyList,
  getServiceList,
} from "@/lib/contentful";
import { contentfulImageUrl } from "@/lib/contentfulImage";
import { Button } from "@/components/ui/Button";
import { renderInline, stripInline } from "@/lib/inline";
import { serviceAccent, serviceSlug, snippet } from "@/lib/services";
import {
  caseStudyImageRatio,
  caseStudyIndustry,
  caseStudyPath,
  caseStudyTitle,
  hasCaseStudyPage,
  parseCaseStudyBody,
  type CaseStudy,
} from "@/lib/caseStudies";

export const dynamic = "force-static";
export const revalidate = 3600;

const SITE = "https://www.ateedtech.com";

export async function generateStaticParams() {
  const studies = await getCaseStudyList();
  return studies
    .filter(hasCaseStudyPage)
    .map((c) => ({ slug: c.fields.slug!.trim() }));
}

/** Plain-text summary for meta tags and structured data. */
function summary(study: CaseStudy) {
  const fromBody = parseCaseStudyBody(study.fields.body)
    .flatMap((s) => s.blocks)
    .find((b) => b.type === "p");
  const text =
    study.fields.description ?? (fromBody?.type === "p" ? fromBody.text : "");
  return stripInline(text.trim());
}

function imageUrl(study: CaseStudy, width: number) {
  return contentfulImageUrl(study.fields.image?.fields?.file?.url, width);
}

/** Accent of the linked service, so the page matches its service colors. */
async function accentFor(study: CaseStudy) {
  const services = await getServiceList();
  const i = services.findIndex(
    (s) => s.sys.id === study.fields.service?.sys.id,
  );
  return serviceAccent(Math.max(i, 0));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const found = await getCaseStudyBySlug(slug);
  if (!found) return { title: "Case Study Not Found" };

  const title = `${caseStudyTitle(found.study)} | Case Study`;
  const description = snippet(summary(found.study));
  const ogImage = imageUrl(found.study, 1200)?.replace("fm=webp", "fm=jpg");

  return {
    title,
    description,
    alternates: { canonical: `/case-studies/${slug}` },
    openGraph: {
      title: `${title} | Ateed Tech`,
      description,
      type: "article",
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

/** A list item: "**Label:** text" becomes a titled entry, else a dotted line. */
function ListItem({ text, dot }: { text: string; dot: string }) {
  const lead = text.match(/^\*\*(.+?):?\*\*:?\s*(.*)$/);
  if (lead) {
    return (
      <li className="border-t border-black/10 pt-4">
        <p className="font-medium text-text-primary mb-1">{lead[1]}</p>
        <p className="text-text-secondary leading-relaxed">
          {renderInline(lead[2])}
        </p>
      </li>
    );
  }
  return (
    <li className="flex items-start gap-3 text-text-secondary leading-relaxed">
      <span
        className="size-2 shrink-0 rounded-full mt-[0.6em]"
        style={{ backgroundColor: dot }}
        aria-hidden="true"
      />
      <span>{renderInline(text)}</span>
    </li>
  );
}

/** A paragraph that is entirely bold reads as the closing takeaway. */
function isTakeaway(text: string) {
  return /^\*\*[^*]+\*\*$/.test(text.trim());
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const found = await getCaseStudyBySlug(slug);
  if (!found) notFound();

  const { study, others } = found;
  const title = caseStudyTitle(study);
  const industry = caseStudyIndustry(study);
  const service = study.fields.service;
  const accent = await accentFor(study);
  const sections = parseCaseStudyBody(study.fields.body);
  const heroImage = imageUrl(study, 1600);
  const image = study.fields.image?.fields;
  const quote = study.fields.clientFeedback
    ?.replace(/^["“”\s]+|["“”\s]+$/g, "")
    .trim();

  const facts = [
    service?.fields.title && {
      label: "Service",
      value: (
        <Link
          href={`/services/${serviceSlug(service.fields.title)}`}
          className="underline decoration-1 underline-offset-4 hover:text-[var(--accent-text)]"
        >
          {service.fields.title}
        </Link>
      ),
    },
    industry && { label: "Industry", value: industry },
    study.fields.solution && {
      label: "Solution",
      value: study.fields.solution,
    },
    study.fields.duration && {
      label: "Duration",
      value: study.fields.duration,
    },
    study.fields.team && { label: "Team", value: study.fields.team },
  ].filter(Boolean) as { label: string; value: React.ReactNode }[];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: title,
            description: summary(study),
            image: imageUrl(study, 1200) ?? undefined,
            datePublished: study.sys.createdAt,
            dateModified: study.sys.updatedAt,
            url: `${SITE}/case-studies/${slug}`,
            author: { "@id": `${SITE}/#localbusiness` },
            publisher: { "@id": `${SITE}/#localbusiness` },
            about: service?.fields.title
              ? {
                  "@type": "Service",
                  name: service.fields.title,
                  url: `${SITE}/services/${serviceSlug(service.fields.title)}`,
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
                name: "Case Studies",
                item: `${SITE}/#work`,
              },
              {
                "@type": "ListItem",
                position: 3,
                name: title,
                item: `${SITE}/case-studies/${slug}`,
              },
            ],
          }),
        }}
      />

      <article
        className="pt-28 lg:pt-36 pb-20 lg:pb-28 bg-bg-cream"
        style={{ "--accent-text": accent.text } as React.CSSProperties}
      >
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
                <Link href="/#work" className="hover:text-text-primary">
                  Case Studies
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-text-primary">
                {title}
              </li>
            </ol>
          </nav>

          {/* Desktop: header beside the image. Phones: header, then image. */}
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-x-16 items-start">
            <header>
              <h1 className="font-serif heading-xl font-normal text-text-primary text-balance">
                {title}
              </h1>
              <div
                className="w-12 h-[2px] rounded-full mt-5 mb-6"
                style={{ backgroundColor: accent.dot }}
              />
              {study.fields.description && (
                <p className="text-xl text-text-secondary leading-relaxed mb-8">
                  {renderInline(study.fields.description)}
                </p>
              )}
              <Button variant="primary" href="/contact">
                Book a Free Consultation
              </Button>
            </header>

            {heroImage && (
              <div
                className="relative rounded-lg overflow-hidden lg:self-center"
                style={{ aspectRatio: caseStudyImageRatio(study) }}
              >
                <Image
                  src={heroImage}
                  alt={image?.description?.trim() || image?.title || title}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 600px"
                />
              </div>
            )}
          </div>

          {/*
            Desktop: write-up beside a sticky sidebar with the facts, quote and
            CTA. Phones: the sidebar's facts and quote come first.
          */}
          <div className="mt-14 lg:mt-20 grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16 items-start">
            <aside className="space-y-8 lg:col-start-2 lg:row-start-1 lg:sticky lg:top-28">
              {facts.length > 0 && (
                <dl className="grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-1 border-y border-black/10 py-6">
                  {facts.map((f) => (
                    <div
                      key={f.label}
                      className={
                        f.label === "Solution" || f.label === "Team"
                          ? "col-span-2 lg:col-span-1"
                          : undefined
                      }
                    >
                      <dt
                        className="text-xs font-semibold uppercase tracking-[0.16em] mb-1"
                        style={{ color: accent.text }}
                      >
                        {f.label}
                      </dt>
                      <dd className="text-text-primary leading-snug">
                        {f.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              {quote && (
                <figure
                  className="rounded-lg p-6"
                  style={{ backgroundColor: `${accent.dot}14` }}
                >
                  <figcaption
                    className="text-xs font-semibold uppercase tracking-[0.16em] mb-3"
                    style={{ color: accent.text }}
                  >
                    Client Feedback
                  </figcaption>
                  <blockquote className="font-serif text-xl leading-snug text-text-primary italic">
                    &ldquo;{quote}&rdquo;
                  </blockquote>
                </figure>
              )}

              <div className="hidden lg:block">
                <Button variant="primary" href="/contact" className="w-full">
                  Book a Free Consultation
                </Button>
              </div>
            </aside>

            <div className="lg:col-start-1 lg:row-start-1 space-y-14 lg:space-y-16">
              {sections.map((s, i) => (
                <section key={i}>
                  {s.heading && (
                    <h2 className="font-serif heading-md font-normal text-text-primary mb-6 text-balance">
                      {s.heading}
                    </h2>
                  )}
                  <div className="space-y-5">
                    {s.blocks.map((b, j) =>
                      b.type === "ul" ? (
                        <ul
                          key={j}
                          className="grid gap-x-8 gap-y-5 sm:grid-cols-2 pt-1"
                        >
                          {b.items.map((item) => (
                            <ListItem key={item} text={item} dot={accent.dot} />
                          ))}
                        </ul>
                      ) : isTakeaway(b.text) ? (
                        <p
                          key={j}
                          className="mt-8 rounded-lg px-6 py-6 lg:px-8 font-serif text-xl lg:text-2xl leading-snug text-text-primary text-balance"
                          style={{ backgroundColor: `${accent.dot}14` }}
                        >
                          {b.text.trim().slice(2, -2)}
                        </p>
                      ) : (
                        <p
                          key={j}
                          className="text-text-secondary text-lg leading-relaxed"
                        >
                          {renderInline(b.text)}
                        </p>
                      ),
                    )}
                  </div>
                </section>
              ))}
            </div>
          </div>

          <section className="mt-20 lg:mt-28 rounded-lg bg-bg-dark px-6 py-12 lg:px-16 lg:py-16 text-center">
            <h2 className="font-serif heading-lg font-normal text-white mb-4 text-balance">
              Have a challenge like this?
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
            <nav aria-labelledby="more-case-studies" className="mt-20 lg:mt-28">
              <h2
                id="more-case-studies"
                className="font-serif heading-md font-normal text-text-primary mb-6"
              >
                More case studies
              </h2>
              <ul className="grid gap-x-12 md:grid-cols-3 border-b border-black/10">
                {others.map((c) => (
                  <li key={c.sys.id} className="border-t border-black/10">
                    <Link
                      href={caseStudyPath(c)}
                      className="group flex items-center justify-between gap-4 py-5"
                    >
                      <span className="font-serif text-xl text-text-primary transition-colors group-hover:text-[var(--accent-text)]">
                        {caseStudyTitle(c)}
                      </span>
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
                        className="shrink-0 text-[var(--accent-text)] transition-transform group-hover:translate-x-0.5"
                      >
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </article>
    </>
  );
}
