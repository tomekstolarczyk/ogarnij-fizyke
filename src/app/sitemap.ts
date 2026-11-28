import type { MetadataRoute } from "next";
import { siteUrl } from "@/data/site";
import { topics } from "@/data/topics";
import { topicHref } from "@/lib/course";

// /sitemap.xml: the list of every page, so Google finds all topics without
// having to follow links. The file name is a Next convention.
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/matura-2027", "/dzialy", "/mapa", ...topics.map(topicHref)];
  return pages.map((path) => ({ url: `${siteUrl}${path === "/" ? "" : path}` }));
}
