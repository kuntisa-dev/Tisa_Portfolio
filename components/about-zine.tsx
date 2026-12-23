"use client";

import { useState } from "react";
import { CambodiaFlag, FlowerSticker } from "./khmer-decor";

type Lang = "en" | "km";

// The US flag in the same 50×32 box as the Cambodian one: 13 stripes, a blue canton with stars.
function UsaFlag({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 50 32" className={className} aria-hidden>
      <rect width="50" height="32" fill="#fff" />
      {[0, 2, 4, 6, 8, 10, 12].map((i) => (
        <rect key={i} y={(i * 32) / 13} width="50" height={32 / 13} fill="#B22234" />
      ))}
      <rect width="21" height={(7 * 32) / 13} fill="#3C3B6E" />
      <g fill="#fff">
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2, 3, 4].map((c) => <circle key={`${r}${c}`} cx={2.6 + c * 4 + (r % 2) * 2} cy={2.4 + r * 3.9} r="0.95" />),
        )}
      </g>
    </svg>
  );
}

// Language switch: two flag keys with hard shadows; the chosen one is pressed in on a yellow plate.
function LangSwitch({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
  const key = (l: Lang, label: string, flag: React.ReactNode) => (
    <button
      type="button"
      onClick={() => onChange(l)}
      aria-pressed={lang === l}
      aria-label={label}
      title={label}
      className={`grid place-items-center border-[3px] border-ink p-1.5 transition-[translate,box-shadow,opacity] duration-100 ${
        lang === l
          ? "translate-x-[3px] translate-y-[3px] bg-yellow shadow-none"
          : "bg-surface opacity-60 shadow-[3px_3px_0_var(--ink)] hover:-translate-x-px hover:-translate-y-px hover:opacity-100 hover:shadow-[4px_4px_0_var(--ink)]"
      }`}
    >
      {flag}
    </button>
  );
  const flagClass = "block h-[22px] w-[34px] border-[2px] border-ink box-content";
  return (
    <div role="group" aria-label="Language" className="inline-flex gap-3">
      {key("en", "English", <UsaFlag className={flagClass} />)}
      {key("km", "ភាសាខ្មែរ (Khmer)", <CambodiaFlag className={flagClass} />)}
    </div>
  );
}

// The About "zine page": Tisa's story, readable in English or Khmer.
export function AboutZine() {
  const [lang, setLang] = useState<Lang>("en");

  return (
    <div className="brutal sticker relative bg-surface p-6 [--tilt:-0.8deg] sm:p-8">
      <FlowerSticker flower="lotus" size="sm" className="-top-9 -right-4 [--flower-tilt:14deg] sm:-top-12 sm:-right-7" />

      <div className="mb-6">
        <LangSwitch lang={lang} onChange={setLang} />
      </div>

      {lang === "en" ? (
        <div key="en">
          <p className="font-heading text-[clamp(26px,3.4vw,40px)] leading-[1] uppercase">
            Always learning. Always building. <span className="bg-yellow px-2 text-on-accent">Always improving.</span>
          </p>
          <div className="body mt-6 space-y-3 text-[15px] leading-6">
            <p>
              Hi, I&apos;m Sao Kuntisa, a developer who loves turning ideas into reality. I&apos;m a Software Development student
              at Norton University in Phnom Penh, Cambodia.
            </p>
            <p>
              I&apos;m passionate about building modern web applications and creating meaningful digital experiences. I
              like exploring new technologies, solving problems, and turning creative ideas into products that work well
              and are easy to use.
            </p>
            <p>
              I&apos;m a junior software developer: I build the database, the API and the interface. But frontend is my
              strongest side and where I&apos;m most at home: user-friendly interfaces, interactive web experiences,
              animation and modern UI/UX design. I keep sharpening both ends of the stack, and I&apos;m keen to learn new
              technologies, especially AI.
            </p>
            <p>
              I&apos;m eager to join a development team, learn from practical experience and contribute to real
              projects. For me, development is more than writing code. It&apos;s about learning, experimenting and
              building something that makes an impact.
            </p>
          </div>
        </div>
      ) : (
        <div key="km" lang="km">
          <p className="font-km text-[clamp(24px,3vw,34px)] leading-[1.55] font-bold">
            រៀនសូត្រជានិច្ច។ បង្កើតថ្មីជានិច្ច។{" "}
            <span className="bg-yellow px-2 text-on-accent [box-decoration-break:clone]">អភិវឌ្ឍខ្លួនជានិច្ច។</span>
          </p>
          <div className="body-khmer mt-5 space-y-4 text-[16px] leading-[30px]">
            <p>
              សួស្តី! ខ្ញុំឈ្មោះ សៅ គន្ធទិសា ជាអ្នកអភិវឌ្ឍន៍កម្មវិធី ដែលចូលចិត្តប្រែក្លាយគំនិតទៅជាការពិត។
              បច្ចុប្បន្ន ខ្ញុំជានិស្សិតជំនាញអភិវឌ្ឍន៍កម្មវិធីកុំព្យូទ័រ (Software Development) នៅសាកលវិទ្យាល័យ ន័រតុន
              (Norton University) ក្នុងរាជធានីភ្នំពេញ ប្រទេសកម្ពុជា។
            </p>
            <p>
              ខ្ញុំមានចំណង់ចំណូលចិត្តខ្លាំងក្នុងការបង្កើតគេហទំព័រ និងកម្មវិធីទំនើបៗ (Modern Web Applications)
              ក៏ដូចជាការបង្កើតបទពិសោធន៍ឌីជីថលដ៏មានអត្ថន័យ។ ខ្ញុំចូលចិត្តស្វែងយល់ពីបច្ចេកវិទ្យាថ្មីៗ ដោះស្រាយបញ្ហា
              និងប្រែក្លាយគំនិតច្នៃប្រឌិតទៅជាផលិតផលដែលដំណើរការបានល្អ និងងាយស្រួលប្រើប្រាស់។
            </p>
            <p>
              ខ្ញុំគឺជា Junior Software Developer ខ្ញុំបង្កើតទាំងប្រព័ន្ធទិន្នន័យ (Database), API និងផ្ទាំងប្រើប្រាស់ (Interface)។
              ប៉ុន្តែផ្នែក Frontend គឺជាជំនាញដ៏រឹងមាំបំផុតរបស់ខ្ញុំ និងជាផ្នែកដែលខ្ញុំថ្នឹកបំផុត រួមមាន៖
              ផ្ទាំងកម្មវិធីដែលងាយស្រួលប្រើប្រាស់, បទពិសោធន៍គេហទំព័រដ៏រស់រវើក (Interactive web experiences), ចលនា
              (Animation) និងការរចនា UI/UX បែបទំនើប។ ខ្ញុំតែងតែដុសខាត់ជំនាញទាំងពីរផ្នែកនេះជាប្រចាំ
              ហើយខ្ញុំពិតជាចាប់អារម្មណ៍ខ្លាំងក្នុងការរៀនបច្ចេកវិទ្យាថ្មីៗ ជាពិសេសបច្ចេកវិទ្យាបញ្ញាសិប្បនិម្មិត (AI)។
            </p>
            <p>
              ខ្ញុំពិតជាចង់ចូលរួមជាមួយក្រុមការងារអភិវឌ្ឍន៍កម្មវិធី ដើម្បីរៀនសូត្រពីបទពិសោធន៍ជាក់ស្តែង
              និងរួមចំណែកក្នុងគម្រោងពិតប្រាកដនានា។ សម្រាប់ខ្ញុំ ការអភិវឌ្ឍកម្មវិធីមិនមែនគ្រាន់តែជាការសរសេរកូដប៉ុណ្ណោះទេ
              ប៉ុន្តែវាគឺជាការរៀនសូត្រ ការសាកល្បង និងការបង្កើតអ្វីមួយដែលផ្តល់ផលវិជ្ជមាន។
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
