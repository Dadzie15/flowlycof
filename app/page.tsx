import { Hero } from "@/components/site/hero";
import { Intro } from "@/components/site/intro";
import { Collection, Cta, Footer, Gallery, Marquee, MenuSection, Quality, Story } from "@/components/site/sections";
import { SiteHeader } from "@/components/site/site-header";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <Intro />
      <main id="main">
        <Hero />
        <Marquee />
        <Collection />
        <MenuSection />
        <Story />
        <Quality />
        <Gallery />
        <Cta />
      </main>
      <Footer />
    </>
  );
}
