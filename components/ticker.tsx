import { ticker } from "@/lib/content";

// Flower separators, alternating like the stickers: a pink lotus and a yellow rumduol.
// Outlined in the band's text colour, so they show on both the ink band and the blue one.
function Lotus() {
  return (
    <svg width="40" height="35" viewBox="-1 -1 32 28" className="shrink-0" aria-hidden>
      <g fill="var(--pink)" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M15 23C9 21 3 17 1.5 10C7 11 11.5 15 15 23Z" />
        <path d="M15 23C21 21 27 17 28.5 10C23 11 18.5 15 15 23Z" />
        <path d="M15 23C10 19 8 13 9 5C13 8 15.5 15 15 23Z" />
        <path d="M15 23C20 19 22 13 21 5C17 8 14.5 15 15 23Z" />
        <path d="M15 23C12 17 12.5 8 15 1.5C17.5 8 18 17 15 23Z" fill="#FFB8CF" />
      </g>
    </svg>
  );
}

function Rumduol() {
  return (
    <svg width="38" height="35" viewBox="-1 -1 30 28" className="shrink-0" aria-hidden>
      <g fill="var(--yellow)" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M14 13C9 13 3 11 2 6C6 3 11 7 14 13Z" />
        <path d="M14 13C19 13 25 11 26 6C22 3 17 7 14 13Z" />
        <path d="M14 13C11 17 10 22 14 25C18 22 17 17 14 13Z" />
        <circle cx="14" cy="11.5" r="4.6" fill="#FFEC96" />
      </g>
    </svg>
  );
}

function Band({ className, reverse = false }: { className: string; reverse?: boolean }) {
  // The motto is short, so repeat it enough to fill wide screens before the loop restarts.
  const set = [...ticker, ...ticker];
  const items = [...set, ...set];
  return (
    <div className={`krama-trim overflow-hidden border-y-[3px] border-ink py-7 ${className}`}>
      <div className={`marquee-track flex w-max gap-8 ${reverse ? "marquee-reverse" : ""}`} aria-hidden>
        {items.map((t, i) => (
          <span key={i} className="flex items-center gap-8 text-2xl uppercase">
            <span lang={t.km ? "km" : undefined} className={t.km ? "font-km font-bold" : "font-heading"}>
              {t.text}
            </span>
            {i % 2 ? <Rumduol /> : <Lotus />}
          </span>
        ))}
      </div>
    </div>
  );
}

// Two bands crossed in an X, like two kramas laid over each other: deep krama red in front, blue
// behind scrolling the other way, each with its own krama edge. Same colours in both themes.
export function Ticker() {
  return (
    <div className="ticker-cross" aria-label={ticker.map((t) => t.text).join(", ")}>
      <Band className="ticker-back krama-trim-blue bg-blue text-on-accent" reverse />
      <Band className="ticker-front bg-[var(--krama-red)] text-[var(--krama-paper)]" />
    </div>
  );
}
