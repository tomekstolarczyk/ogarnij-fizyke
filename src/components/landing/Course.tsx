import Artefact from "@/components/artefacts/Artefact";
import CourseIndex from "@/components/landing/CourseIndex";
import SectionTitle from "@/components/ui/SectionTitle";
import { topics } from "@/data/topics";
import { filmsSummary, isRecorded, moduleNumber, shortName } from "@/lib/course";

// The whole course on the landing page. A server component: it finds the
// pictures on disk and hands them ready to the interactive list.
export default function Course() {
  return (
    <section className="container-page pb-16 sm:pb-28">
      <SectionTitle title="Cała fizyka, *po kolei.*" className="mb-10 sm:mb-14">
        Zielone światło: filmy już są. Resztę nagrywam, dział po dziale.
      </SectionTitle>
      <CourseIndex
        items={topics.map((topic) => ({
          slug: topic.slug,
          number: moduleNumber(topic),
          // Only the longest name would break into three lines here
          name: topic.name.length > 28 ? shortName(topic) : topic.name,
          tagline: topic.tagline,
          isRecorded: isRecorded(topic),
          meta: filmsSummary(topic),
          object: <Artefact name={topic.slug} sizes="(min-width: 1024px) 42vw, 1px" />,
          thumbnail: <Artefact name={topic.slug} sizes="(min-width: 1024px) 1px, 80px" motion="still" isShared={false} />,
        }))}
      />
    </section>
  );
}
