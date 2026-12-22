import { siteLinks, siteUrl } from "@/data/site";
import type { Topic } from "@/data/topics";
import { isoDuration } from "@/lib/duration";
import { thumbnailUrl, watchUrl } from "@/lib/youtube";

const tomek = { "@type": "Person", name: "Tomek Stolarczyk", url: siteUrl, sameAs: [siteLinks.youtube, siteLinks.instagram] };

// Facts about the page in the form Google reads (schema.org): that this is a
// free lesson, for whom, and which films are on it. Invisible on the page.
export default function TopicJsonLd({ topic }: { topic: Topic }) {
  const url = `${siteUrl}/dzialy/${topic.slug}`;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LearningResource",
        name: `${topic.name} do matury z fizyki`,
        description: topic.description.replaceAll("*", ""),
        url,
        inLanguage: "pl",
        isAccessibleForFree: true,
        learningResourceType: "lekcja",
        educationalLevel: "matura rozszerzona",
        author: tomek,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Kurs", item: `${siteUrl}/dzialy` },
          { "@type": "ListItem", position: 2, name: topic.name, item: url },
        ],
      },
      ...topic.videos.map((video) => ({
        "@type": "VideoObject",
        name: `${topic.name}: ${video.title}`,
        description: `${video.title}. Dział ${topic.name}, darmowy kurs fizyki do matury.`,
        thumbnailUrl: thumbnailUrl(video.youtubeId),
        uploadDate: video.published,
        duration: isoDuration(video.seconds),
        contentUrl: watchUrl(video.youtubeId),
        embedUrl: `https://www.youtube.com/embed/${video.youtubeId}`,
      })),
    ],
  };
  return (
    <script
      type="application/ld+json"
      // "<" written as \u003c, so no text of ours could ever close the script tag
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
