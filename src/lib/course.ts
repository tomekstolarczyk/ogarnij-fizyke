import { topics, type Topic, type Video } from "@/data/topics";
import { roughly } from "@/lib/duration";
import { pluralize } from "@/lib/polish";

// The course is the topics array read top to bottom. The prerequisites form a
// DAG, so a valid course order is a topological order of it: every topic comes
// after all the topics it requires. We check that once, when this file loads
// (so during the build): a bad order or a typo in a slug fails the build
// instead of producing a course that sends you to a topic too early.
// O(V + E): one pass, remembering which slugs we've already seen.
function assertValidCourseOrder(list: Topic[]) {
  const allSlugs = new Set(list.map((t) => t.slug));
  const seen = new Set<string>();
  for (const topic of list) {
    for (const required of topic.requires) {
      if (!allSlugs.has(required)) {
        throw new Error(`${topic.slug} requires unknown topic: ${required}`);
      }
      if (!seen.has(required)) {
        throw new Error(
          `${topic.slug} comes before ${required}, which it requires. Reorder topics.ts`,
        );
      }
    }
    seen.add(topic.slug);
  }
}
assertValidCourseOrder(topics);

// Looks a topic up by slug; undefined if there's no such topic (bad URL)
export function findTopic(slug: string): Topic | undefined {
  return topics.find((t) => t.slug === slug);
}

// Same, but for slugs written in our own code: a typo throws (like an assert)
export function getTopic(slug: string): Topic {
  const topic = findTopic(slug);
  if (!topic) throw new Error(`Unknown topic slug: ${slug}`);
  return topic;
}

export function shortName(topic: Topic): string {
  return topic.short ?? topic.name;
}

// Module number shown to the user: "01", "02", ...
export function moduleNumber(topic: Topic): string {
  return String(topics.indexOf(topic) + 1).padStart(2, "0");
}

// Neighbours in the course order, for the "previous / next" links
export function courseNeighbours(topic: Topic) {
  const index = topics.indexOf(topic);
  return {
    previous: topics[index - 1] as Topic | undefined, // undefined for the first one
    next: topics[index + 1] as Topic | undefined, // undefined for the last one
  };
}

// A topic counts as recorded once there's at least one film for it
export function isRecorded(topic: Topic): boolean {
  return topic.videos.length > 0;
}

export function topicHref(topic: Topic): string {
  return `/dzialy/${topic.slug}`;
}

// Opens the topic with this film in the player (see Lessons.tsx)
export function filmHref(topic: Topic, video: Video): string {
  return `${topicHref(topic)}?film=${video.youtubeId}#filmy`;
}

// The lessons to click through, in order ("full" films stand apart)
export function lessonsOf(topic: Topic): Video[] {
  return topic.videos.filter((video) => video.kind !== "full");
}

// "The whole topic in one film", if there is one
export function fullVideoOf(topic: Topic): Video | undefined {
  return topic.videos.find((video) => video.kind === "full");
}

// Length of all lessons in seconds. Without the "full" film: it is the same
// material cut together, counting it would double the number.
export function secondsOf(list: Topic[]): number {
  return list.flatMap(lessonsOf).reduce((sum, video) => sum + video.seconds, 0);
}

// One line about the films of a topic: "12 filmów, 3 h 18 min"
export function filmsSummary(topic: Topic): string {
  if (!isRecorded(topic)) return "w drodze";
  return `${pluralize(lessonsOf(topic).length, "film", "filmy", "filmów")}, ${roughly(secondsOf([topic]))}`;
}
