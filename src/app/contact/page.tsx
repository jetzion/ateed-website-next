import { Metadata } from "next";
import { getHeroSection, getContactInfo } from "@/lib/contentful";
import { PageHero } from "@/components/sections/PageHero";
import { ContactForm } from "@/components/sections/ContactForm";
import { ContactInfo } from "@/components/sections/ContactInfo";
import { NextSteps } from "@/components/sections/NextSteps";
import type { ContentfulEntry } from "@/types/contentful";

interface ContactHeroFields {
  heading?: string;
  description?: string;
  heroImage?: { fields?: { file?: { url?: string } } };
}

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with Ateed Tech. We'd love to hear about your project and discuss how we can help bring your vision to life.",
  alternates: { canonical: "/contact" },
};

export const dynamic = "force-static";
export const revalidate = 3600;

function getImageUrl(url?: string) {
  if (!url) return undefined;
  return url.startsWith("//") ? `https:${url}` : url;
}

export default async function ContactPage() {
  const [heroData, contactInfo] = await Promise.all([
    getHeroSection("Contact"),
    getContactInfo(),
  ]);

  const hero = heroData[0] as unknown as
    | ContentfulEntry<ContactHeroFields>
    | undefined;
  const heroImageUrl = hero?.fields?.heroImage?.fields?.file?.url;
  const backgroundImage = heroImageUrl ? getImageUrl(heroImageUrl) : undefined;

  return (
    <>
      <PageHero
        heading={hero?.fields?.heading || "Contact Us"}
        description={hero?.fields?.description || "We'd love to hear from you"}
        backgroundImage={backgroundImage}
      >
        {contactInfo && contactInfo.length > 0 && (
          <ContactInfo
            data={
              contactInfo as unknown as React.ComponentProps<
                typeof ContactInfo
              >["data"]
            }
          />
        )}
      </PageHero>

      {/* Contact Info + Form */}
      <section
        id="contact-form"
        className="scroll-mt-24 relative pt-10 lg:pt-14 pb-20 lg:pb-28 overflow-x-clip"
        style={{
          background:
            "linear-gradient(to bottom, var(--bg-cream), var(--bg-blue))",
        }}
      >
        {/* Blue orb — top right, bleeds into hero above */}
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            width: "clamp(250px, 30vw, 420px)",
            height: "clamp(250px, 30vw, 420px)",
            top: "-5%",
            right: "-5%",
            background:
              "radial-gradient(circle at 40% 40%, rgba(59,141,214,0.45) 0%, rgba(100,170,230,0.18) 45%, transparent 75%)",
            filter: "blur(50px)",
          }}
        />
        {/* Grain texture */}
        <div className="hero-grain" />

        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <div className="mx-auto grid max-w-5xl items-start gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-14">
            <ContactForm />
            <NextSteps />
          </div>
        </div>
      </section>
    </>
  );
}
