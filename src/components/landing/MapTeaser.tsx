import MapStage from "@/components/map/MapStage";
import Button from "@/components/ui/Button";
import SectionTitle from "@/components/ui/SectionTitle";

// The real map, showing a few routes by itself. On phones only its beginning,
// fading out, because the whole one is several screens long.
export default function MapTeaser() {
  return (
    <section className="overflow-x-clip py-20 sm:py-32">
      <div className="container-page">
        <SectionTitle title="Jedno wynika *z drugiego.*">
          Dlatego kolejność robi robotę. Na mapie widać, co trzeba umieć przed każdym działem.
        </SectionTitle>
      </div>
      <div className="mt-10 max-lg:max-h-[42rem] max-lg:overflow-hidden max-lg:mask-[linear-gradient(black_70%,transparent)] lg:mt-0">
        <MapStage demo={["fizyka-jadrowa", "fale-mechaniczne", "fizyka-relatywistyczna", "fale-em-i-optyka", "bryla-sztywna"]} />
      </div>
      <div className="container-page mt-6 text-center lg:mt-0">
        <Button href="/mapa" look="secondary" size="lg">
          Otwórz mapę
        </Button>
      </div>
    </section>
  );
}
