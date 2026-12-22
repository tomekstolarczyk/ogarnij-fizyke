import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import { ViewTransition } from "react";
import ArtefactLoop from "@/components/artefacts/ArtefactLoop";

type Props = {
  name: string; // slug of a topic, or one of the extra objects: "filmy", "notatki", "zadania"
  sizes: string; // how wide it is shown, so Next picks a file of the right size
  className?: string;
  isFirst?: boolean; // on the first screen: load it before other pictures
  // "auto": moves while it's on screen, "hover": when the mouse is over the
  // closest .group, "still": only the picture
  motion?: "auto" | "hover" | "still";
  // Flies from page to page when both have it. Use once per object on a page.
  isShared?: boolean;
};

const hasFile = (file: string) => existsSync(join(process.cwd(), "public", "artefacts", file));

// A 3D object rendered in Blender (art/blender/artefacts): the cover of a topic.
// First a sharp picture, then a silent looping film fades in over it.
export default function Artefact({ name, sizes, className = "", isFirst, motion = "auto", isShared = true }: Props) {
  if (!hasFile(`${name}.webp`)) return <div className={`aspect-square ${className}`} />;

  const object = (
    <div className={`relative aspect-square ${className}`}>
      <Image
        src={`/artefacts/${name}.webp`}
        alt=""
        width={1600}
        height={1600}
        sizes={sizes}
        preload={isFirst}
        className="size-full"
      />
      {motion !== "still" && hasFile(`${name}.mp4`) && <ArtefactLoop name={name} trigger={motion} />}
    </div>
  );
  if (!isShared) return object;
  return (
    <ViewTransition name={`artefact-${name}`} share="artefact" default="none">
      {object}
    </ViewTransition>
  );
}
