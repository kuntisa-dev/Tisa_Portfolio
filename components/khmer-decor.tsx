import Image from "next/image";

// Decorative Khmer collage pieces. They sit behind their section's content (the section needs `relative`),
// ignore the pointer, and are hidden from assistive tech. Photos live in public/khmer.

const cutouts = {
  face: { src: "/khmer/bayon-face.webp", width: 520, height: 850 },
  relief: { src: "/khmer/relief-strip.webp", width: 586, height: 1066 },
  kohKer: { src: "/khmer/koh-ker.webp", width: 620, height: 536 },
  preahVihear: { src: "/khmer/preah-vihear-cut.webp", width: 818, height: 608 },
};

// A photocopied cut-out tucked behind a section (from 768px), out on the page edge on wide screens.
export function EdgeCutout({
  photo,
  side,
  extra,
  className = "",
}: {
  photo: keyof typeof cutouts;
  side: "left" | "right";
  extra?: "crown" | "tear" | "sparks";
  className?: string;
}) {
  const { src, width, height } = cutouts[photo];
  return (
    <div className={`khmer-cutout khmer-cutout-${side} khmer-cutout-${photo} ${className}`} aria-hidden>
      {extra === "tear" && <span className="khmer-tear" />}
      <Image src={src} alt="" width={width} height={height} sizes="200px" className="khmer-cutout-img" />
      <span className="krama-tape" />
      {extra === "crown" && <Crown className="khmer-crown" />}
      {extra === "sparks" && <Sparks className="khmer-cutout-sparks" />}
    </div>
  );
}

// The Neak Loeung bridge printed in ink: modern Cambodia, beside the work.
export function BridgePrint({ className = "" }: { className?: string }) {
  return <div className={`khmer-print khmer-print-bridge ${className}`} aria-hidden />;
}

// A Cambodian postage stamp with the Bayon smile, franked with a postmark.
export function PostageStamp({ className = "" }: { className?: string }) {
  return (
    <div className={`khmer-stamp ${className}`} aria-hidden>
      <span className="khmer-stamp-paper">
        <Image src="/khmer/stamp-bayon.webp" alt="" width={360} height={420} sizes="120px" />
      </span>
      <svg className="khmer-postmark" viewBox="0 0 120 60" fill="none" stroke="currentColor" strokeWidth="2.5">
        <circle cx="28" cy="30" r="22" />
        <circle cx="28" cy="30" r="15" strokeDasharray="3 4" />
        <path d="M58 14c10-6 20 6 30 0s20-6 30 0M58 26c10-6 20 6 30 0s20-6 30 0M58 38c10-6 20 6 30 0s20-6 30 0M58 50c10-6 20 6 30 0s20-6 30 0" />
      </svg>
    </div>
  );
}

// A temple photo printed faintly across the whole width of the page behind a section, fading out at the top
// and bottom: the Bayon faces, the Beng Mealea ruins, Preah Vihear, or a wall of carved stone flowers.
export function PhotoBackdrop({ photo }: { photo: "bayon" | "bengMealea" | "carvedWall" | "preahVihear" }) {
  return <div className={`photo-backdrop photo-backdrop-${photo}`} aria-hidden />;
}

// A torn strip of the Angkor Wat gallery reliefs, photocopied, running the full width of the page.
export function ReliefBand({ className = "" }: { className?: string }) {
  return (
    <div className={`khmer-band ${className}`} aria-hidden>
      <span />
    </div>
  );
}

const flowers = {
  lotus: { src: "/khmer/lotus-pop.webp", width: 923, height: 717 },
  rumduol: { src: "/khmer/rumduol-pop.webp", width: 940, height: 608 },
  frangipani: { src: "/khmer/frangipani.webp", width: 392, height: 488 },
  frangipaniPair: { src: "/khmer/frangipani-pair.webp", width: 573, height: 689 },
};

// A real flower, printed pop-art style in the site palette, stuck over a card's edge or corner:
// the lotus, the rumduol (រំដួល), Cambodia's national flower, or the frangipani (ចំប៉ា), one or a pair.
// The card needs `relative`.
export function FlowerSticker({ flower, size = "md", className = "" }: { flower: keyof typeof flowers; size?: "sm" | "md"; className?: string }) {
  const { src, width, height } = flowers[flower];
  return (
    <span className={`flower-sticker flower-sticker-${size} ${className}`} aria-hidden>
      <Image src={src} alt="" width={width} height={height} sizes={size === "sm" ? "96px" : "(min-width: 640px) 150px, 96px"} />
    </span>
  );
}

// Tisa in Khmer dress with arms crossed; like the sampeah figure it's cut off at the hips, so it stands on a line.
export function CrossArmsSticker({ className = "" }: { className?: string }) {
  return (
    <span className={`sampeah-sticker ${className}`} aria-hidden>
      <Image src="/khmer/crossarms-cut.webp" alt="" width={760} height={1182} sizes="(min-width: 1024px) 240px, 160px" />
    </span>
  );
}

// An old thousand-riel note with schoolchildren at their desks, taped down beside the education cards.
export function RielNote({ className = "" }: { className?: string }) {
  return (
    <span className={`riel-note ${className}`} aria-hidden>
      <Image src="/khmer/riel-1000.webp" alt="" width={730} height={285} sizes="340px" />
    </span>
  );
}

const prints = {
  bengMealea: { src: "/khmer/beng-mealea.webp", width: 720, height: 541, caption: "Beng Mealea · also lost" },
  bayon: { src: "/khmer/bayon-towers.webp", width: 720, height: 539, caption: "Bayon · still smiling" },
};

// A faded holiday snapshot in a white border, taped down, with the place written underneath.
export function OldPhoto({ photo, caption: label, className = "" }: { photo: keyof typeof prints; caption?: string; className?: string }) {
  const { src, width, height, caption: fallback } = prints[photo];
  const caption = label ?? fallback;
  return (
    <figure className={`old-photo ${className}`} aria-hidden>
      <Image src={src} alt="" width={width} height={height} sizes="240px" />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

// A seven-headed naga, the guardian carved at the ends of temple stairways, as a paper sticker. Its base is flat,
// so like the sampeah figure it stands on a line.
export function NagaSticker({ className = "" }: { className?: string }) {
  return (
    <span className={`sampeah-sticker ${className}`} aria-hidden>
      <Image src="/khmer/naga.webp" alt="" width={423} height={586} sizes="(min-width: 640px) 96px, 72px" />
    </span>
  );
}

// A sbek thom (ស្បែកធំ), the large leather shadow puppet of Khmer theatre, as a paper sticker: the Reamker's
// hero in his chariot. Busy, so keep it small, over a card's corner rather than its text.
export function SbekThomSticker({ className = "" }: { className?: string }) {
  return (
    <span className={`sampeah-sticker ${className}`} aria-hidden>
      <Image src="/khmer/sbek-thom.webp" alt="" width={713} height={901} sizes="180px" />
    </span>
  );
}

// Tisa in Khmer dress, greeting with the sampeah (សំពះ), as a paper sticker. The sampeah means both
// "hello" and "thank you", so it opens the intro and closes the page. Keep it at eye level, never under content.
export function SampeahSticker({ className = "" }: { className?: string }) {
  return (
    <span className={`sampeah-sticker ${className}`} aria-hidden>
      <Image src="/khmer/sampeah-sticker.webp" alt="" width={795} height={1196} sizes="(min-width: 1024px) 420px, 200px" />
    </span>
  );
}

// A thin strip of the Angkor Wat gallery reliefs, photocopied: the trim under a card's header or image.
export function ReliefStrip() {
  return <span className="relief-strip" aria-hidden />;
}

// A band of kbach lotus petals, like the carved friezes along temple bases.
export function KbachFrieze({ className = "" }: { className?: string }) {
  return <div className={`khmer-frieze ${className}`} aria-hidden />;
}

// The flag of Cambodia (16:25): blue, red twice as tall, blue, with Angkor Wat in white. Always shown upright.
export function CambodiaFlag({ className = "" }: { className?: string }) {
  return <Image src="/khmer/flag-cambodia.webp" alt="Flag of Cambodia" width={250} height={160} sizes="48px" className={className} />;
}

// The flag as a die-cut sticker: cream border, ink shadow, a strip of tape across the top corner.
export function FlagSticker({ className = "" }: { className?: string }) {
  return (
    <span className={`flag-sticker ${className}`} aria-hidden>
      <Image src="/khmer/flag-cambodia.webp" alt="" width={250} height={160} sizes="96px" />
    </span>
  );
}

// Hand-drawn crown doodle.
function Crown({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 80 60" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 46 6 14l20 18L40 6l13 26 21-16-5 31c-20-5-39-5-59-1Z" />
      <path d="M14 54c18-4 34-4 52-1" />
    </svg>
  );
}

// Three short strokes, the "pop!" marks around a sticker.
function Sparks({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round">
      <path d="M8 30 20 26M14 12l10 10M30 4l-2 14" />
    </svg>
  );
}
