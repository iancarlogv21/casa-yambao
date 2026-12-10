import { Booking } from "@/components/Booking";
import { Hero } from "@/components/Hero";
import { Nav } from "@/components/Nav";
import { Preloader, SmoothScroll } from "@/components/Experience";
import { Reviews } from "@/components/Reviews";
import { Occasions } from "@/components/Occasions";
import { Amenities, Faq, Feature, Footer, Gallery, Intro, Marquee } from "@/components/Sections";

export default function Home() {
  return (
    <SmoothScroll>
      <Preloader />
      <Nav />
      <main>
        <Hero />
        <Intro />
        <Gallery />
        <Feature />
        <Occasions />
        <Amenities />
        <Reviews />
        <Marquee />
        <Booking />
        <Faq />
      </main>
      <Footer />
    </SmoothScroll>
  );
}
