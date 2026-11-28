import About from "@/components/About";
import CourseFeatures from "@/components/CourseFeatures";
import CourseRail from "@/components/CourseRail";
import FinalCta from "@/components/FinalCta";
import Hero from "@/components/Hero";
import MaturaTeaser from "@/components/MaturaTeaser";
import ThumbnailMarquee from "@/components/ThumbnailMarquee";

// Landing page, top to bottom: the promise and the course itself, the whole
// channel at a glance, what's inside every topic, all topics in order, the
// exam countdown, who's behind it, and one clear next step
export default function Home() {
  return (
    <>
      <Hero />
      <ThumbnailMarquee />
      <CourseFeatures />
      <CourseRail />
      <MaturaTeaser />
      <About />
      <FinalCta />
    </>
  );
}
