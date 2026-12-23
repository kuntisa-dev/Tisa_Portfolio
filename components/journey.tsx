import { achievements } from "@/lib/content";
import { AwardCard } from "./award-card";
import { EdgeCutout, PhotoBackdrop, PostageStamp } from "./khmer-decor";
import { SectionTitle } from "./section-title";

export function Journey() {
  return (
    <section id="awards" className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-24">
      <PhotoBackdrop photo="preahVihear" />
      <EdgeCutout photo="kohKer" side="left" extra="sparks" />
      <PostageStamp className="top-8 right-6" />
      <SectionTitle index="02" en="Experience" km="បទពិសោធន៍" accent="yellow" />

      {achievements.map((a) => (
        <AwardCard key={a.event} award={a} />
      ))}
    </section>
  );
}
