import type { MetadataRoute } from "next";

const BASE_URL = "https://un-peine.vercel.app";   // La misma que metadataBase en layout.tsx

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();   // Fecha del último despliegue

  return [
    {
      url: BASE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/daily`,
      lastModified,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/endless`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}