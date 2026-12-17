import Image from "next/image";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { contentfulImageUrl } from "@/lib/contentfulImage";
import { serviceAccent } from "@/lib/services";

interface TeamMember {
  fields: {
    firstName?: string;
    jobTitle?: string;
    picture?: {
      fields?: {
        file?: {
          url?: string;
        };
      };
    };
  };
  sys: {
    id: string;
  };
}

interface TeamProps {
  eyebrow?: string;
  heading?: string;
  data: TeamMember[];
}

/** CEO first, then CTO, then everyone by first name. */
function byRole(a: TeamMember, b: TeamMember) {
  const titleA = (a.fields?.jobTitle || "").toLowerCase();
  const titleB = (b.fields?.jobTitle || "").toLowerCase();
  if (titleA.includes("ceo")) return -1;
  if (titleB.includes("ceo")) return 1;
  if (titleA.includes("cto")) return -1;
  if (titleB.includes("cto")) return 1;
  return (a.fields?.firstName || "").localeCompare(b.fields?.firstName || "");
}

/** The team as round portraits with an accent ring, name and role below. */
export function Team({ data, eyebrow, heading }: TeamProps) {
  if (!data || data.length === 0) return null;

  return (
    <section className="relative py-20 lg:py-24 bg-bg-cream overflow-hidden">
      <div className="hero-grain" />

      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <SectionHeading eyebrow={eyebrow || "Our Team"} align="center">
          {heading || "The people behind Ateed Tech"}
        </SectionHeading>

        <ul className="mx-auto flex max-w-5xl flex-wrap justify-center gap-y-10">
          {[...data].sort(byRole).map((member, index) => {
            const url = contentfulImageUrl(
              member.fields?.picture?.fields?.file?.url,
              320,
            );
            const accent = serviceAccent(index).dot;
            return (
              <li
                key={member.sys.id}
                className="group w-1/2 px-2 text-center sm:w-1/3 lg:w-1/6"
              >
                <div
                  className="relative mx-auto size-24 sm:size-28 overflow-hidden rounded-full bg-bg-primary lg:size-32"
                  style={{
                    boxShadow: `0 0 0 4px #fff, 0 0 0 6px ${accent}, 0 10px 24px rgba(28,25,23,0.14)`,
                  }}
                >
                  {url && (
                    <Image
                      src={url}
                      alt={member.fields?.firstName || "Team member"}
                      fill
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      sizes="128px"
                    />
                  )}
                </div>
                <h3 className="mt-5 font-serif text-lg leading-snug text-text-primary">
                  {member.fields?.firstName}
                </h3>
                <p className="text-sm text-text-secondary leading-snug">
                  {member.fields?.jobTitle}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
