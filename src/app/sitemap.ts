import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://vocallyx.app", lastModified: new Date() },
    { url: "https://vocallyx.app/privacy", lastModified: new Date() },
  ];
}
