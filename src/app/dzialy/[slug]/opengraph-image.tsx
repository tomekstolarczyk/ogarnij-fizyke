import { groups, topics } from "@/data/topics";
import { getTopic, moduleNumber, topicSummary } from "@/lib/course";
import { linkPreview, linkPreviewSize } from "@/lib/linkPreview";

// Link preview of one topic: its name, number and group, built at build time
// for every topic (the same list of slugs as the page itself)
export const alt = "Dział kursu fizyki do matury na ogarnijfizyke.pl";
export const size = linkPreviewSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return topics.map((topic) => ({ slug: topic.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const topic = getTopic(slug); // only slugs from generateStaticParams get here
  return linkPreview({
    eyebrow: `Dział ${moduleNumber(topic)} · ${groups[topic.group].name}`,
    eyebrowColor: groups[topic.group].color,
    title: topic.name,
    accent: "do matury z fizyki",
    note: `${topicSummary(topic)} · za darmo`,
  });
}
