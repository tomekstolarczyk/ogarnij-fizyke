import Artefact from "@/components/artefacts/Artefact";
import PhysicsMap from "@/components/map/PhysicsMap";
import { topics } from "@/data/topics";
import { filmsSummary, isRecorded, shortName } from "@/lib/course";
import { prerequisitesOf } from "@/lib/route";

type Props = {
  demo?: string[]; // routes to show by itself, see PhysicsMap
  isPage?: boolean; // on /mapa: load the pictures first and let them fly to the topic page
};

// Everything the map needs, prepared on the server
export default function MapStage({ demo, isPage = false }: Props) {
  return (
    <PhysicsMap
      demo={demo}
      nodes={topics.map((topic) => ({
        slug: topic.slug,
        label: shortName(topic),
        meta: filmsSummary(topic),
        isRecorded: isRecorded(topic),
        route: prerequisitesOf(topic).map((item) => item.slug),
        object: (
          <Artefact name={topic.slug} sizes="(min-width: 1024px) 13vw, 40vw" motion="hover" isFirst={isPage} isShared={isPage} />
        ),
      }))}
    />
  );
}
