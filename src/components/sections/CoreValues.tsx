import { SectionHeading } from "@/components/ui/SectionHeading";
import { serviceAccent } from "@/lib/services";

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
  data: CoreValue[];
  eyebrow?: string;
  heading?: string;
}

/** Values as cards in the Home page card style: colored top line, title, text. */
export function CoreValues({ data, eyebrow, heading }: CoreValuesProps) {
  if (!data || data.length === 0) return null;

  return (
    <section className="py-20 lg:py-24 bg-bg-primary">
      <div className="container mx-auto px-4 lg:px-8">
        <SectionHeading eyebrow={eyebrow || "Our Values"}>
          {heading || "What drives us"}
        </SectionHeading>

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {data.map((value, index) => {
            const accent = serviceAccent(index);
            return (
              <li
                key={value.sys.id}
                className="group bg-white rounded-lg border border-black/[0.06] border-t-[3px] shadow-[0_1px_2px_rgba(28,25,23,0.04),0_4px_16px_rgba(28,25,23,0.06)] p-6"
                style={{ borderTopColor: accent.dot }}
              >
                <h3 className="font-serif heading-sm font-normal text-text-primary">
                  {value.fields?.title}
                </h3>
                <div
                  className="w-8 h-[2px] rounded-full mt-2 mb-4 transition-all duration-500 group-hover:w-16"
                  style={{ backgroundColor: accent.dot }}
                />
                <p className="text-text-secondary text-[0.925rem] leading-relaxed">
                  {value.fields?.description}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
