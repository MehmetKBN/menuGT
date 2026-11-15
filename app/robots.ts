import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/menu", "/login", "/gizlilik", "/kullanim-kosullari", "/m/"],
        disallow: ["/dashboard", "/onboarding", "/auth"],
      },
    ],
    sitemap: "https://menugt.mehmetkaban.tr/sitemap.xml",
    host: "https://menugt.mehmetkaban.tr",
  };
}
