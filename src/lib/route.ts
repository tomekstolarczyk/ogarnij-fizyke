import { topics, type Topic } from "@/data/topics";
import { getTopic } from "@/lib/course";

// Everything you have to learn before a topic, in the order of the course.
// The prerequisites form a graph; this walks it backwards from the topic
// (depth-first search) and collects all the topics it reaches.
export function prerequisitesOf(topic: Topic): Topic[] {
  const found = new Set<Topic>();
  const visit = (current: Topic) => {
    for (const slug of current.requires) {
      const required = getTopic(slug);
      if (found.has(required)) continue; // reached already by another way
      found.add(required);
      visit(required);
    }
  };
  visit(topic);
  return topics.filter((item) => found.has(item)); // topics are in course order
}

// The prerequisites worth drawing. If B needs A and C, and C needs A too, the
// line A-B says nothing new ("transitive reduction" of the graph), so skip it.
export function directPrerequisites(topic: Topic): string[] {
  return topic.requires.filter(
    (slug) => !topic.requires.some((other) => other !== slug && prerequisitesOf(getTopic(other)).some((item) => item.slug === slug)),
  );
}
