import Closing from "@/components/landing/Closing";
import Course from "@/components/landing/Course";
import Hero from "@/components/landing/Hero";
import MapTeaser from "@/components/landing/MapTeaser";
import Matura from "@/components/landing/Matura";
import Parts from "@/components/landing/Parts";
import Statement from "@/components/landing/Statement";
import Tomek from "@/components/landing/Tomek";

export default function Home() {
  return (
    <>
      <Hero />
      <Statement />
      <Course />
      <Parts />
      <MapTeaser />
      <Matura />
      <Tomek />
      <Closing />
    </>
  );
}
