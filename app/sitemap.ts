import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // The projects and navigation sections all live on the homepage.
  return [{ url: siteUrl }];
}
