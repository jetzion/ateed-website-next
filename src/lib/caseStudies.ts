import { toBlocks, type Block, type Service } from "@/lib/services";

/** A Contentful "caseStudies" entry, with the fields added for case study pages. */
export interface CaseStudy {
  fields: {
    name?: string;
    description?: string;
    duration?: string;
    team?: string;
    clientFeedback?: string;
    image?: {
      fields?: {
        title?: string;
        description?: string;
        file?: {
          url?: string;
          details?: { image?: { width: number; height: number } };
        };
      };
    };
    /** Markdown write-up; "## Heading" starts a section. */
    body?: string;
    slug?: string;
    service?: Service;
    industry?: string;
    solution?: string;
  };
  sys: { id: string; createdAt?: string; updatedAt?: string };
}

export interface CaseStudySection {
  heading: string;
  blocks: Block[];
}

/** Split "Industry - Project Title" into its parts. */
export function parseCaseStudyName(name?: string) {
  if (!name) return { industry: "", title: "" };
  const idx = name.indexOf(" - ");
  if (idx === -1) return { industry: "", title: name };
  return {
    industry: name.slice(0, idx).trim(),
    title: name.slice(idx + 3).trim(),
  };
}

/** Industry label: the Industry field, else the "Industry - " title prefix. */
export function caseStudyIndustry(study: CaseStudy) {
  return study.fields.industry?.trim() || parseCaseStudyName(study.fields.name).industry;
}

/** Display title without the "Industry - " prefix. */
export function caseStudyTitle(study: CaseStudy) {
  return parseCaseStudyName(study.fields.name).title;
}

/**
 * CSS aspect-ratio of the case study image, so it is shown whole (screenshots
 * must not be cropped). Falls back to 3:2 when Contentful has no dimensions.
 */
export function caseStudyImageRatio(study: CaseStudy) {
  const size = study.fields.image?.fields?.file?.details?.image;
  return size ? `${size.width} / ${size.height}` : "3 / 2";
}

/** Only case studies with a write-up and a slug get their own page. */
export function hasCaseStudyPage(study: CaseStudy) {
  return Boolean(study.fields.slug?.trim() && study.fields.body?.trim());
}

export function caseStudyPath(study: CaseStudy) {
  return `/case-studies/${study.fields.slug!.trim()}`;
}

/** Split the markdown body into "## Heading" sections of blocks. */
export function parseCaseStudyBody(body?: string): CaseStudySection[] {
  if (!body) return [];
  return body
    .split(/^##\s+/m)
    .map((chunk, i) => {
      // Text before the first "##" has no heading.
      if (i === 0) return { heading: "", blocks: toBlocks(chunk) };
      const [heading, ...rest] = chunk.split("\n");
      return { heading: heading.trim(), blocks: toBlocks(rest.join("\n")) };
    })
    .filter((s) => s.heading || s.blocks.length > 0);
}
