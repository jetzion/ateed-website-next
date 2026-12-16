import { SectionHeading } from "@/components/ui/SectionHeading";

// Accent colors matching Services section editorial style
const VALUE_COLORS = [
  "#3B8DD6", // blue
  "#0891B2", // cyan
  "#7C3AED", // violet
  "#059669", // emerald
  "#D97706", // amber
  "#4F46E5", // indigo
];

interface CoreValue {
  fields: {
    title?: string;
    description?: string;
  };
  sys: {
    id: string;
  };
}

interface CoreValuesProps {
  eyebrow?: string;
  heading?: string;
  data: CoreValue[];
}

/** Values as rows: title on the left, what it means on the right. */
export function CoreValues({ data, eyebrow, heading }: CoreValuesProps) {
  if (!data || data.length === 0) return null;

  return (
    <section className="py-20 lg:py-24 bg-bg-primary">
      <div className="container mx-auto px-4 lg:px-8">
        <SectionHeading eyebrow={eyebrow || "Our Values"}>
          {heading || "What drives us"}
        </SectionHeading>

        <dl className="divide-y divide-black/10 border-y border-black/10">
          {data.map((value, index) => (
            <div
              key={value.sys.id}
              className="grid gap-2 py-6 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-8"
            >
              <dt className="flex items-center gap-3 self-start font-serif text-xl text-text-primary">
                <span
                  className="h-4 w-[2px] rounded-full"
                  style={{
                    backgroundColor: VALUE_COLORS[index % VALUE_COLORS.length],
                  }}
                  aria-hidden="true"
                />
                {value.fields?.title}
              </dt>
              <dd className="max-w-3xl text-text-secondary leading-relaxed">
                {value.fields?.description}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
