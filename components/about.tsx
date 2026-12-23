import { languages, softSkills } from "@/lib/content";
import { AboutZine } from "./about-zine";
import { EducationCards } from "./education";
import { EdgeCutout, FlowerSticker, RielNote } from "./khmer-decor";
import { SectionTitle } from "./section-title";

// One line of the soft-skills card: English on the front, Khmer on the back. Both faces share a grid cell,
// so the text keeps the wider word's size; --i staggers the flips across the card.
function Flip({ en, km, i, className = "" }: { en: string; km: string; i: number; className?: string }) {
  return (
    <span className={`flip-line ${className}`} style={{ "--i": i } as React.CSSProperties}>
      <span className="flip-face label">{en}</span>
      <span lang="km" className="flip-face flip-back font-km text-[14px] font-bold">
        {km}
      </span>
    </span>
  );
}

export function About() {
  return (
    <section id="about" className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-24">
      <EdgeCutout photo="face" side="right" extra="crown" />
      <SectionTitle index="01" en="About me" km="អំពីខ្ញុំ" accent="pink" />

      <div className="grid items-start gap-10 lg:grid-cols-2">
        {/* zine page, in English or Khmer */}
        <AboutZine />

        <div className="grid content-start gap-6">
          <EducationCards />

          {/* press and hold (or hover) anywhere on the card: everything flips over to Khmer */}
          <div tabIndex={0} className="flip-card brutal sticker relative mt-2 bg-surface p-5 [--tilt:0.8deg]">
            <FlowerSticker flower="rumduol" size="sm" className="-bottom-8 -left-3 [--flower-tilt:-10deg] sm:-bottom-10 sm:-left-8" />
            <Flip en="Soft skills" km="ជំនាញទន់" className="text-ink-muted" i={0} />
            <ul className="mt-3 flex flex-wrap gap-2">
              {softSkills.map((s, i) => (
                <li key={s.en} className="tag flip-tag bg-yellow text-on-accent">
                  <Flip en={s.en} km={s.km} i={i + 1} />
                </li>
              ))}
            </ul>
            <Flip en="Languages" km="ភាសា" className="mt-5 text-ink-muted" i={softSkills.length + 1} />
            <ul className="mt-3 flex flex-wrap gap-2">
              {languages.map((l, i) => (
                <li key={l.en} className="tag flip-tag">
                  <Flip en={l.en} km={l.km} i={softSkills.length + 2 + i} />
                </li>
              ))}
            </ul>
          </div>

          <RielNote className="mt-4 hidden justify-self-center lg:block" />
        </div>
      </div>
    </section>
  );
}
