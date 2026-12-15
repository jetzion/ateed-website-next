export interface Service {
  fields: {
    title?: string;
    cardText?: string;
    modalContent?: string;
    // Contentful field ID is "faQs" (generated from the name "FAQs").
    faQs?: string;
    image?: {
      fields?: {
        title?: string;
        description?: string;
        file?: { url?: string };
      };
    };
  };
  sys: { id: string; updatedAt?: string };
}

/**
 * Accent per service position (order is set in Contentful). `dot` is for
 * marks and rules; `text` is a darker shade that passes 4.5:1 on the light
 * section backgrounds.
 */
export const SERVICE_ACCENTS = [
  { dot: "#3B8DD6", text: "#1F6FB5" }, // blue
  { dot: "#E8762D", text: "#A84D17" }, // orange
  { dot: "#7C3AED", text: "#6D28D9" }, // violet
  { dot: "#059669", text: "#047857" }, // emerald
  { dot: "#D97706", text: "#92400E" }, // amber
  { dot: "#4F46E5", text: "#4338CA" }, // indigo
];

export function serviceAccent(index: number) {
  return SERVICE_ACCENTS[index % SERVICE_ACCENTS.length];
}

/** URL slug from a service title: "AI & Business Automation" -> "ai-business-automation". */
export function serviceSlug(title = "") {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export type Block =
  { type: "p"; text: string } | { type: "ul"; items: string[] };

const LIST_ITEM = /^\s*[-*]\s+/;

/**
 * Split modalContent (Contentful long text, markdown editor) into blocks.
 * Blank lines separate blocks; a block whose lines all start with "- " or
 * "* " is an unordered list, anything else is a paragraph.
 */
export function toBlocks(text?: string): Block[] {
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

/** Items of the first bullet list in modalContent. */
export function serviceHighlights(text?: string): string[] {
  const list = toBlocks(text).find((b) => b.type === "ul");
  return list?.type === "ul" ? list.items : [];
}

/** Paragraphs of modalContent, without its bullet lists. */
export function serviceParagraphs(text?: string): string[] {
  return toBlocks(text).flatMap((b) => (b.type === "p" ? [b.text] : []));
}

export interface Faq {
  question: string;
  answer: string[];
}

/**
 * Parse the `faQs` field (Contentful long text, markdown editor). Each FAQ
 * starts with a "## Question" line; the lines below it, split on blank
 * lines, are the answer's paragraphs.
 */
export function parseFaqs(text?: string): Faq[] {
  if (!text) return [];
  return text
    .split(/^##\s+/m)
    .slice(1)
    .map((chunk) => {
      const [first, ...rest] = chunk.split("\n");
      const answer = rest
        .join("\n")
        .split(/\n{2,}/)
        .map((p) => p.replace(/\s+/g, " ").trim())
        .filter(Boolean);
      return { question: first.trim(), answer };
    })
    .filter((f) => f.question && f.answer.length > 0);
}

/**
 * Fit text into a search snippet: whole sentences up to `max` characters,
 * or the first sentence cut at a word boundary with an ellipsis.
 */
export function snippet(text: string, max = 160): string {
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [text];
  let out = "";
  for (const s of sentences) {
    if ((out + s).trim().length > max) break;
    out += s;
  }
  if (out.trim()) return out.trim();
  return text.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}
