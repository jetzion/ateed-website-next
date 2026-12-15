import type { ReactNode } from "react";

// Inline markdown from Contentful's markdown editor: [text](url), bold
// (**x** or __x__) and italic (*x* or _x_). Bold is tried before italic.
const INLINE =
  /\[([^\]]+)\]\(([^)\s]+)\)|\*\*(?!\s)(.+?)(?<!\s)\*\*|__(?!\s)(.+?)(?<!\s)__|\*(?!\s)(.+?)(?<!\s)\*|(?<!\w)_(?!\s)(.+?)(?<!\s)_(?!\w)/g;

/** Render inline markdown as React nodes; anything else stays plain text. */
export function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    const [, linkText, href, b1, b2, i1, i2] = m;
    const key = m.index;
    if (href) {
      const external = /^https?:\/\//.test(href);
      nodes.push(
        <a
          key={key}
          href={href}
          className="underline underline-offset-2 hover:text-text-primary"
          {...(external && { target: "_blank", rel: "noopener noreferrer" })}
        >
          {renderInline(linkText)}
        </a>,
      );
    } else if (b1 ?? b2) {
      nodes.push(
        <strong key={key} className="font-semibold text-text-primary">
          {renderInline((b1 ?? b2)!)}
        </strong>,
      );
    } else {
      nodes.push(<em key={key}>{renderInline((i1 ?? i2)!)}</em>);
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

/** Plain text with inline markdown markers removed (meta tags, JSON-LD). */
export function stripInline(text: string): string {
  return text.replace(INLINE, (_, linkText, _href, b1, b2, i1, i2) =>
    stripInline(linkText ?? b1 ?? b2 ?? i1 ?? i2),
  );
}
