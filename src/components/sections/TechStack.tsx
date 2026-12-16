import { SectionHeading } from "@/components/ui/SectionHeading";

// Per-category accent colors
const CATEGORY_COLORS: Record<string, string> = {
  Design: "#3B8DD6",
  Frontend: "#0891B2",
  Backend: "#7C3AED",
  Mobile: "#059669",
  Database: "#E8762D",
  "AI & Data Science": "#DB2777",
};

const FALLBACK_COLORS = [
  "#3B8DD6",
  "#0891B2",
  "#7C3AED",
  "#059669",
  "#E8762D",
  "#DB2777",
];

// Devicon CDN base
const CDN = "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons";

// Map every tech item to its devicon path
const TECH_LOGOS: Record<string, string> = {
  // Design
  Figma: `${CDN}/figma/figma-original.svg`,
  "Adobe XD": `${CDN}/xd/xd-original.svg`,
  Illustrator: `${CDN}/illustrator/illustrator-plain.svg`,
  Photoshop: `${CDN}/photoshop/photoshop-plain.svg`,
  // Frontend
  "HTML5 & CSS3": `${CDN}/html5/html5-original.svg`,
  React: `${CDN}/react/react-original.svg`,
  "Vue.js": `${CDN}/vuejs/vuejs-original.svg`,
  "Bootstrap & Tailwind": `${CDN}/tailwindcss/tailwindcss-original.svg`,
  // Backend
  Java: `${CDN}/java/java-original.svg`,
  Python: `${CDN}/python/python-original.svg`,
  "Node.js": `${CDN}/nodejs/nodejs-original.svg`,
  ".net Azure": `${CDN}/azure/azure-original.svg`,
  // Mobile
  "React Native": `${CDN}/react/react-original.svg`,
  iOS: `${CDN}/apple/apple-original.svg`,
  Android: `${CDN}/android/android-original.svg`,
  Flutter: `${CDN}/flutter/flutter-original.svg`,
  // Database
  SQL: `${CDN}/azuresqldatabase/azuresqldatabase-original.svg`,
  MySQL: `${CDN}/mysql/mysql-original.svg`,
  PostgreSQL: `${CDN}/postgresql/postgresql-original.svg`,
  MongoDB: `${CDN}/mongodb/mongodb-original.svg`,
  // AI & Data Science
  TensorFlow: `${CDN}/tensorflow/tensorflow-original.svg`,
  PyTorch: `${CDN}/pytorch/pytorch-original.svg`,
  "scikit-learn": `${CDN}/scikitlearn/scikitlearn-original.svg`,
  OpenAI: "/logos/openai.svg",
};

/** A tool's logo, or an accent dot when there is no logo for it. */
function TechLogo({ name, accent }: { name: string; accent: string }) {
  const url = TECH_LOGOS[name];
  if (!url) {
    return (
      <span
        className="size-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: accent }}
        aria-hidden="true"
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt=""
      width={20}
      height={20}
      loading="lazy"
      className="size-5 shrink-0 object-contain"
    />
  );
}

interface TechStackItem {
  fields: {
    title?: string;
    stackList?: string[];
  };
  sys: {
    id: string;
  };
}

interface TechStackProps {
  eyebrow?: string;
  heading?: string;
  data: TechStackItem[];
}

/** The tools we build with: one row per category, tools inline. */
export function TechStack({ data, eyebrow, heading }: TechStackProps) {
  if (!data || data.length === 0) return null;

  return (
    <section className="py-20 lg:py-24 bg-bg-primary">
      <div className="container mx-auto px-4 lg:px-8">
        <SectionHeading eyebrow={eyebrow || "Technology"}>
          {heading || "Our stack"}
        </SectionHeading>

        <dl className="divide-y divide-black/10 border-y border-black/10">
          {data.map((group, index) => {
            const title = group.fields?.title || "";
            const accent =
              CATEGORY_COLORS[title] ||
              FALLBACK_COLORS[index % FALLBACK_COLORS.length];

            return (
              <div
                key={group.sys.id}
                className="grid gap-3 py-5 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-8 md:items-center"
              >
                <dt className="flex items-center gap-3 font-serif text-xl text-text-primary">
                  <span
                    className="h-4 w-[2px] rounded-full"
                    style={{ backgroundColor: accent }}
                    aria-hidden="true"
                  />
                  {title}
                </dt>
                <dd>
                  <ul className="flex flex-wrap gap-x-7 gap-y-3">
                    {group.fields.stackList?.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2.5 text-text-secondary"
                      >
                        <TechLogo name={item} accent={accent} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
