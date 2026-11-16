import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";

const BASE_URL = "https://menugt.mehmetkaban.tr";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date("2026-11-15T00:00:00.000Z"),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/menu`,
      lastModified: new Date("2026-11-15T00:00:00.000Z"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/hakkinda`,
      lastModified: new Date("2026-11-16T00:00:00.000Z"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/login`,
      lastModified: new Date("2026-11-15T00:00:00.000Z"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/gizlilik`,
      lastModified: new Date("2026-11-15T00:00:00.000Z"),
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/kullanim-kosullari`,
      lastModified: new Date("2026-11-15T00:00:00.000Z"),
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey || !supabaseUrl.startsWith("http")) {
    return staticRoutes;
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { data: businesses } = await supabase
      .from("businesses")
      .select("slug, created_at")
      .order("created_at", { ascending: false })
      .limit(2000);

    if (!businesses || businesses.length === 0) {
      return staticRoutes;
    }

    const dynamicMenuRoutes: MetadataRoute.Sitemap = businesses
      .filter((b) => Boolean(b.slug))
      .map((b) => ({
        url: `${BASE_URL}/m/${b.slug}`,
        lastModified: b.created_at ? new Date(b.created_at) : new Date(),
        changeFrequency: "daily",
        priority: 0.8,
      }));

    return [...staticRoutes, ...dynamicMenuRoutes];
  } catch {
    return staticRoutes;
  }
}
