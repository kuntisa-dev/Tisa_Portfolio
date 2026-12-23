import type { Metadata } from "next";
import { About } from "@/components/about";
import { AnimatedMain } from "@/components/animated-main";
import { Contact, Footer } from "@/components/contact";
import { Hero } from "@/components/hero";
import { Intro } from "@/components/intro";
import { Journey } from "@/components/journey";
import { Nav } from "@/components/nav";
import { Skills } from "@/components/skills";
import { Ticker } from "@/components/ticker";
import { Work } from "@/components/work";
import { profile, socials } from "@/lib/content";
import { siteUrl } from "@/lib/site";

const title = `${profile.name} | ${profile.role} Portfolio`;
const description = `${profile.name} is a junior software developer in ${profile.location}. Explore projects including a Khmer driving exam app and an award-winning AI system.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: siteUrl },
  robots: { index: true, follow: true, "max-image-preview": "large" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: `${profile.name} Portfolio`,
    title,
    description,
  },
  twitter: { card: "summary_large_image", title, description },
};

const profilePage = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: siteUrl,
  mainEntity: {
    "@type": "Person",
    name: profile.name,
    alternateName: [profile.short, profile.nameKm],
    jobTitle: profile.role,
    url: siteUrl,
    image: new URL("tisa-cutout.png", siteUrl).href,
    homeLocation: { "@type": "Place", name: profile.location },
    sameAs: socials.map(({ href }) => href),
  },
};

export default function Home() {
  return (
    <>
      <a href="#work" className="btn sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100]">
        Skip to content
      </a>
      <Intro />
      <Nav />
      <AnimatedMain>
        <Hero />
        <Ticker />
        <About />
        <Journey />
        <Skills />
        <Work />
        <Contact />
      </AnimatedMain>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profilePage).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
