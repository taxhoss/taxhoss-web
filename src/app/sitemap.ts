import type { MetadataRoute } from "next";
import { NAV_SECTIONS, REFERENCE_GUIDES, SITE_CONFIG } from "@/lib/config";

const LAST_UPDATED = new Date("2026-12-11");

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_CONFIG.url;

  return [
    {
      url: `${baseUrl}/`,
      lastModified: LAST_UPDATED,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/7004`,
      lastModified: LAST_UPDATED,
      changeFrequency: "weekly",
      priority: 0.98,
    },
    {
      url: `${baseUrl}/4868`,
      lastModified: LAST_UPDATED,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/penalty-calculator`,
      lastModified: LAST_UPDATED,
      changeFrequency: "monthly",
      priority: 0.92,
    },
    {
      url: `${baseUrl}/status`,
      lastModified: LAST_UPDATED,
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/refund-policy`,
      lastModified: LAST_UPDATED,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/support`,
      lastModified: LAST_UPDATED,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    ...NAV_SECTIONS.map((section) => ({
      url: `${baseUrl}${section.href}`,
      lastModified: LAST_UPDATED,
      changeFrequency: "weekly" as const,
      priority: 0.95,
    })),
    {
      url: `${baseUrl}/information-hub/extensions`,
      lastModified: LAST_UPDATED,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/information-hub/research`,
      lastModified: LAST_UPDATED,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/irs-extension-statistics`,
      lastModified: LAST_UPDATED,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/ai`,
      lastModified: LAST_UPDATED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/humans`,
      lastModified: LAST_UPDATED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/developers`,
      lastModified: LAST_UPDATED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/transmission-guides`,
      lastModified: LAST_UPDATED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/articles`,
      lastModified: LAST_UPDATED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: LAST_UPDATED,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: LAST_UPDATED,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    ...REFERENCE_GUIDES.map((guide) => ({
      url: `${baseUrl}${guide.href}`,
      lastModified: new Date(guide.lastModified),
      changeFrequency:
        guide.href === "/irs-extension-statistics" ||
        guide.href === "/ai-tax-extension-benchmark"
          ? ("weekly" as const)
          : ("monthly" as const),
      priority:
        guide.href === "/irs-extension-statistics" ||
        guide.href === "/ai-tax-extension-benchmark"
          ? 0.95
          : 0.9,
    })),
  ];
}
