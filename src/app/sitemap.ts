import type { MetadataRoute } from "next";
import { REFERENCE_GUIDES, SITE_CONFIG } from "@/lib/config";

const LAST_UPDATED = new Date("2026-12-10");

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_CONFIG.url;

  return [
    {
      url: `${baseUrl}/`,
      lastModified: LAST_UPDATED,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    ...REFERENCE_GUIDES.map((guide) => ({
      url: `${baseUrl}${guide.href}`,
      lastModified: new Date(guide.lastModified),
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    {
      url: `${baseUrl}/mef-security-and-privacy`,
      lastModified: LAST_UPDATED,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/llms.txt`,
      lastModified: LAST_UPDATED,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/mcp-spec.json`,
      lastModified: LAST_UPDATED,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/openapi.json`,
      lastModified: LAST_UPDATED,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];
}
