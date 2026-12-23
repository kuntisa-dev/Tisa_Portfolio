import { learning, skillGroups, type Skill, type SkillGroup } from "@/lib/content";
import { CrossArmsSticker, EdgeCutout, FlowerSticker, NagaSticker, ReliefStrip, PhotoBackdrop } from "./khmer-decor";
import { SectionTitle } from "./section-title";

const lineIcons = {
  frontend: "M3 4h18v12H3zM8 20h8M12 16v4M9.5 7.5 7.5 10l2 2.5M14.5 7.5l2 2.5-2 2.5",
  frameworks: "M12 3 3 8l9 5 9-5-9-5ZM3 13l9 5 9-5",
  languages: "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
  data: "M4 6c0 1.7 3.6 3 8 3s8-1.3 8-3-3.6-3-8-3-8 1.3-8 3ZM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  cube: "M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3ZM12 12l8-4.5M12 12v9M12 12 4 7.5",
};

function LineIcon({ d, size = 22 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" className="shrink-0" aria-hidden>
      <path d={d} />
    </svg>
  );
}

const khmerDigits = "០១២៣៤៥៦៧៨៩";
const khmerNumber = (n: number) => String(n).padStart(2, "0").replace(/\d/g, (d) => khmerDigits[+d]);

// A little perforated postage stamp: the logo (in its brand color) as the picture, the name printed below, and
// a stamp number in Khmer numerals in the corner. Skills still being learned get a "soon" overprint in Khmer.
function Stamp({ skill, index, wip }: { skill: Skill; index: number; wip?: boolean }) {
  return (
    <li className={`skill-stamp ${wip ? "skill-stamp-wip" : ""}`} style={{ "--i": index } as React.CSSProperties}>
      <span className="skill-stamp-pic" aria-hidden>
        {skill.logo ? (
          <svg viewBox="0 0 24 24" fill={`#${skill.logo.hex}`}>
            <path d={skill.logo.path} />
          </svg>
        ) : skill.name === "Power BI" ? (
          // Power BI's mark: three yellow bars rising left to right
          <svg viewBox="0 0 24 24">
            <rect x="3" y="12" width="5" height="10" rx="1.2" fill="#F2C811" />
            <rect x="9.5" y="7" width="5" height="15" rx="1.2" fill="#E8B10C" />
            <rect x="16" y="2" width="5" height="20" rx="1.2" fill="#C99A06" />
          </svg>
        ) : (
          <LineIcon d={skill.name === "pgAdmin" ? lineIcons.data : lineIcons.cube} size={28} />
        )}
        <span className="skill-stamp-no">{khmerNumber(index + 1)}</span>
      </span>
      <span className="skill-stamp-name">{skill.name}</span>
    </li>
  );
}

// Each group is a sheet printed in one vintage stamp ink.
const inks: Record<SkillGroup["color"], string> = {
  yellow: "#5FA8A0",
  pink: "#C2453F",
  blue: "#3E5F99",
  mint: "#C9963F",
  surface: "#C9963F",
};

const tilts = ["-1deg", "0.8deg", "0.6deg", "-0.8deg"];

export function Skills() {
  return (
    <section id="skills" className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-24">
      <PhotoBackdrop photo="bengMealea" />
      <EdgeCutout photo="relief" side="right" extra="tear" />
      <SectionTitle index="03" en="Skills" km="ជំនាញ" accent="blue" />

      <div className="grid gap-10 lg:grid-cols-2">
        {skillGroups.map((g, gi) => (
          <div
            key={g.group}
            className="brutal sticker skill-sheet relative flex flex-col"
            style={{ "--tilt": tilts[gi % tilts.length], "--sheet": inks[g.color] } as React.CSSProperties}
          >
            {gi === 0 && (
              <FlowerSticker flower="frangipaniPair" size="sm" className="-right-3 -bottom-12 [--flower-tilt:10deg] sm:-right-10 sm:-bottom-12" />
            )}
            {gi === skillGroups.length - 1 && (
              <NagaSticker className="absolute -right-3 -bottom-10 z-10 w-[60px] rotate-[7deg] sm:-right-8 sm:-bottom-12 sm:w-[80px]" />
            )}
            <div className="skill-sheet-head flex flex-wrap items-center gap-x-3 gap-y-1 border-b-[3px] border-ink px-5 py-3">
              <LineIcon d={lineIcons[g.icon]} />
              <h3 className="font-heading text-xl uppercase">{g.group}</h3>
              <span lang="km" className="ml-auto font-km text-sm font-medium">
                {g.km}
              </span>
            </div>
            <ReliefStrip />
            <ul className="skill-krama flex flex-1 flex-wrap content-start gap-3 px-4 py-6 sm:gap-4 sm:px-5">
              {g.items.map((s, i) => (
                <Stamp key={s.name} skill={s} index={i} />
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* still being learned: an airmail envelope with "soon" stamps, and Tisa supervising */}
      <div className="brutal skill-sheet relative mt-12 overflow-hidden" style={{ "--sheet": "#9E1B32" } as React.CSSProperties}>
        <div className="airmail-strip h-3.5 border-b-[3px] border-ink" aria-hidden />
        {/* the site's owner, arms crossed, keeping an eye on the construction (wide screens, where there's room) */}
        <CrossArmsSticker className="absolute bottom-0 left-[39%] hidden w-[104px] lg:block xl:left-[41%]" />
        <div className="flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center">
          <div className="shrink-0">
            <p className="label flex items-center gap-2">
              <span className="status-dot inline-block size-2.5 rounded-full bg-[var(--sheet)]" aria-hidden />
              Learning now
            </p>
            <p className="mt-2 font-heading text-2xl uppercase">Under construction</p>
            <p lang="km" className="font-km text-sm font-medium">
              កំពុងរៀន
            </p>
          </div>
          <ul className="flex flex-wrap gap-3 sm:gap-4 lg:ml-auto lg:justify-end">
            {learning.map((s, i) => (
              <Stamp key={s.name} skill={s} index={i} wip />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
