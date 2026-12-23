import type { Metadata, Viewport } from "next";
import {
  Archivo_Black,
  Caveat,
  Courier_Prime,
  JetBrains_Mono,
  Jersey_10,
  Kantumruy_Pro,
  Koulen,
  Moul,
  Mrs_Saint_Delafield,
  Newsreader,
  Silkscreen,
  Space_Grotesk,
  Ultra,
  UnifrakturMaguntia,
} from "next/font/google";
import "./globals.css";

const archivo = Archivo_Black({ variable: "--font-archivo-src", weight: "400", subsets: ["latin"] });
const grotesk = Space_Grotesk({ variable: "--font-grotesk-src", weight: ["400", "500", "700"], subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains-src", weight: ["400", "700"], subsets: ["latin"] });
const jersey = Jersey_10({ variable: "--font-jersey-src", weight: "400", subsets: ["latin"] });
const silkscreen = Silkscreen({ variable: "--font-pixel-src", weight: ["400", "700"], subsets: ["latin"] });
const kantumruy = Kantumruy_Pro({ variable: "--font-kantumruy-src", weight: ["400", "500", "700"], subsets: ["khmer"] });
// the hero's newspaper clipping: masthead, headline and story
const moul = Moul({ variable: "--font-moul-src", weight: "400", subsets: ["khmer"] });
const newsreader = Newsreader({ variable: "--font-newsreader-src", style: ["normal", "italic"], subsets: ["latin"] });
const unifraktur = UnifrakturMaguntia({ variable: "--font-unifraktur-src", weight: "400", subsets: ["latin"] });
// the hero: the krama greeting, the wood-type headline and the typed job label
const koulen = Koulen({ variable: "--font-koulen-src", weight: "400", subsets: ["khmer"] });
const ultra = Ultra({ variable: "--font-ultra-src", weight: "400", subsets: ["latin"] });
const courier = Courier_Prime({ variable: "--font-courier-src", weight: "700", subsets: ["latin"] });
// handwriting in the project viewer's exercise book
const caveat = Caveat({ variable: "--font-caveat-src", weight: ["500", "700"], subsets: ["latin"] });
// the signature on the contact ID card
const signature = Mrs_Saint_Delafield({ variable: "--font-signature-src", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sao Kuntisa (Tisa) — Junior Software Developer",
  description:
    "Junior software developer with a frontend specialty, and Software Development student at Norton University, Phnom Penh. Builds modern web apps end to end with React, Next.js, Laravel and Flask.",
  openGraph: {
    title: "Sao Kuntisa (Tisa) — Junior Software Developer",
    description: "A developer who loves turning ideas into reality.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFF6E5" },
    { media: "(prefers-color-scheme: dark)", color: "#141414" },
  ],
};

// Set the theme before paint so there is no flash of the wrong theme.
// Also decide whether the intro plays: on every load, except for visitors who prefer reduced motion.
const themeScript = `try{var t=localStorage.getItem("theme");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}
try{document.documentElement.dataset.intro=matchMedia("(prefers-reduced-motion: reduce)").matches?"skip":"play"}catch(e){document.documentElement.dataset.intro="skip"}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${archivo.variable} ${grotesk.variable} ${jetbrains.variable} ${kantumruy.variable} ${silkscreen.variable} ${jersey.variable} ${moul.variable} ${newsreader.variable} ${unifraktur.variable} ${koulen.variable} ${ultra.variable} ${courier.variable} ${signature.variable} ${caveat.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      {/* Extensions like Grammarly add attributes to <body> before React loads. */}
      <body className="min-h-dvh" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
