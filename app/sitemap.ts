import type { MetadataRoute } from "next";
import { SITE } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE.domain, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE.domain}/llms.txt`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];
}
