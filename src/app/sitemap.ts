import { MetadataRoute } from "next";
import {
  getBlogPosts,
  getCaseStudyList,
  getServiceList,
} from "@/lib/contentful";
import { serviceSlug } from "@/lib/services";
import { caseStudyPath, hasCaseStudyPage } from "@/lib/caseStudies";

function getSlug(title: string) {
  return encodeURIComponent(title.trim().toLowerCase().replace(/\s+/g, "-"));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://www.ateedtech.com";

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/free-audit`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  // Dynamic blog posts
  let blogPages: MetadataRoute.Sitemap = [];
  try {
    const response = await getBlogPosts();
    const items = response.items as unknown as Array<{
      fields?: { title?: string };
      sys: { updatedAt: string };
    }>;
    blogPages = items
      .filter((post) => post.fields?.title)
      .map((post) => ({
        url: `${baseUrl}/blog/${getSlug(post.fields!.title!)}`,
        lastModified: new Date(post.sys.updatedAt),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      }));
  } catch (error) {
    console.error("Error fetching blog posts for sitemap:", error);
  }

  // One page per service
  let servicePages: MetadataRoute.Sitemap = [];
  try {
    const services = await getServiceList();
    servicePages = services.map((s) => ({
      url: `${baseUrl}/services/${serviceSlug(s.fields.title)}`,
      lastModified: s.sys.updatedAt ? new Date(s.sys.updatedAt) : new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.9,
    }));
  } catch (error) {
    console.error("Error fetching services for sitemap:", error);
  }

  // One page per case study that has a write-up
  let caseStudyPages: MetadataRoute.Sitemap = [];
  try {
    const studies = await getCaseStudyList();
    caseStudyPages = studies.filter(hasCaseStudyPage).map((c) => ({
      url: `${baseUrl}${caseStudyPath(c)}`,
      lastModified: c.sys.updatedAt ? new Date(c.sys.updatedAt) : new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }));
  } catch (error) {
    console.error("Error fetching case studies for sitemap:", error);
  }

  return [...staticPages, ...servicePages, ...caseStudyPages, ...blogPages];
}
