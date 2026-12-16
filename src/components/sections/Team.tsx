import Image from "next/image";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { contentfulImageUrl } from "@/lib/contentfulImage";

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

/** The team as a compact grid: photo, then name and role below it. */
export function Team({ data, eyebrow, heading }: TeamProps) {
  if (!data || data.length === 0) return null;

  return (
    <section className="relative py-20 lg:py-24 bg-bg-cream overflow-hidden">
      <div className="hero-grain" />

      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <SectionHeading eyebrow={eyebrow || "Our Team"} align="center">
          {heading || "The people behind Ateed Tech"}
        </SectionHeading>

        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 xl:grid-cols-6">
          {[...data].sort(byRole).map((member) => {
            const url = contentfulImageUrl(
              member.fields?.picture?.fields?.file?.url,
              480,
            );
            return (
              <li key={member.sys.id}>
                <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-bg-primary">
                  {url && (
                    <Image
                      src={url}
                      alt={member.fields?.firstName || "Team member"}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 16vw"
                    />
                  )}
                </div>
                <h3 className="mt-3 font-serif text-lg leading-snug text-text-primary">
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
