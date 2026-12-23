import { profile } from "@/lib/content";
import { SampeahSticker } from "./khmer-decor";
import { PhotoFrame } from "./photo-frame";

export function Hero() {
  return (
    <section id="top" className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 pt-14 pb-20 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:gap-10 lg:pt-16">
      <div>
        {/* the greeting printed on a scrap of red krama, taped to the page. Tisa stands in front of its right fringe and
            pops up to say it with the sampeah on hover, kept small enough to stay clear of the newspaper */}
        <div className="hero-greet relative isolate mt-6 mb-2 inline-block sm:mt-12 lg:mt-14">
          <SampeahSticker className="absolute bottom-[-6px] left-[calc(100%-6px)] z-[1] w-[78px] rotate-3 sm:w-[104px] lg:w-[100px]" />
          <p lang="km" className="display-khmer krama-cloth relative inline-block -rotate-2 px-5 lg:text-[clamp(72px,7.6vw,104px)]">
            ជម្រាបសួរ
          </p>
          <span className="krama-cloth-tape" aria-hidden />
        </div>

        <h1 className="hero-hello mt-6 uppercase">
          Hello, I&apos;m <span className="hero-name">{profile.name}</span>
        </h1>

        <p className="hero-role mt-5">
          <span>
            {profile.role} · {profile.city}
          </span>
        </p>

        <p className="body mt-6 max-w-xl text-[19px] leading-[30px]">
          {profile.intro} I&apos;m a Software Development student at Norton University. I build web apps end to end,
          but frontend is where I shine: clean UI, animation and interactive experiences.
        </p>

        <div className="mt-10 flex flex-wrap gap-4">
          <a href="#work" className="btn btn-news flex-1 justify-center whitespace-nowrap sm:flex-none">
            See my work <span aria-hidden>→</span>
          </a>
          <a href="#contact" className="btn btn-plain flex-1 justify-center whitespace-nowrap sm:flex-none">
            Get in touch <span aria-hidden>↗</span>
          </a>
        </div>
      </div>

      <PhotoFrame />
    </section>
  );
}
