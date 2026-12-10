"use client";

import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import Image from "next/image";
import {
  Bed, Car, Flame, Mic, ShieldCheck, Utensils, Waves, Wifi, Plus, MapPin, Phone, type LucideIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import { site } from "@/content/site";
import { CountUp, Eyebrow, Logo, MaskLines, Reveal } from "./ui";

/* ───────── Intro: lumilinaw ang bawat salita habang nag-i-scroll ───────── */
function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  return <motion.span style={{ opacity }} className="mr-[0.25em] inline-block">{word}</motion.span>;
}

export function Intro() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = site.intro.split(" ");
  return (
    <section className="mx-auto max-w-6xl px-6 py-28 sm:px-10 sm:py-40">
      <Eyebrow>Welcome to {site.name}</Eyebrow>
      <p ref={ref} className="mt-10 font-serif text-[clamp(2rem,5vw,4.2rem)] leading-[1.08] tracking-[-0.01em]">
        {words.map((w, i) => (
          <Word key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
        ))}
      </p>
    </section>
  );
}

/* ───────── Gallery: pahalang na pag-scroll (desktop), swipe (phone) ───────── */
export function Gallery() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-62%"]);
  const inner = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <section id="gallery" ref={ref} className="relative bg-forest text-sand md:h-[320vh]">
      <div className="md:sticky md:top-0 md:flex md:h-svh md:flex-col md:justify-center md:overflow-hidden">
        <div className="mx-auto w-full max-w-7xl px-6 pt-24 sm:px-10 md:pt-0">
          <Eyebrow light>Explore the space</Eyebrow>
          <h2 className="mt-6 font-serif text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.95]">
            <MaskLines lines={["Every corner,", "made for slow days."]} />
          </h2>
        </div>

        <motion.div
          style={{ x }}
          className="mt-12 hidden gap-6 pl-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))] will-change-transform md:flex"
        >
          {site.gallery.map((g, i) => (
            <figure
              key={g.src}
              className={`group relative shrink-0 overflow-hidden rounded-[28px] ${
                i % 3 === 1 ? "h-[52vh] w-[30vw]" : "h-[44vh] w-[38vw] self-end"
              }`}
            >
              <motion.div style={{ x: inner }} className="absolute -inset-x-[10%] inset-y-0 will-change-transform">
                <Image src={g.src} alt={g.label} fill sizes="45vw" className="object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-105" />
              </motion.div>
              <figcaption className="absolute bottom-4 left-4 rounded-full bg-sand/90 px-4 py-1.5 text-xs font-medium text-forest backdrop-blur">
                {String(i + 1).padStart(2, "0")} · {g.label}
              </figcaption>
            </figure>
          ))}
        </motion.div>

        {/* Phone: swipe gallery */}
        <div className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-24 [scrollbar-width:none] md:hidden">
          {site.gallery.map((g, i) => (
            <figure key={g.src} className="relative h-[60vh] w-[78vw] shrink-0 snap-center overflow-hidden rounded-[24px]">
              <Image src={g.src} alt={g.label} fill sizes="80vw" className="object-cover" />
              <figcaption className="absolute bottom-4 left-4 rounded-full bg-sand/90 px-4 py-1.5 text-xs font-medium text-forest">
                {String(i + 1).padStart(2, "0")} · {g.label}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── Aerial video na bumubukas + mga numero ───────── */
export function Feature() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const frame = useTransform(scrollYProgress, [0, 1], [0.78, 1]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.3, 1]);

  return (
    <section ref={ref} className="px-3 py-24 sm:px-6 sm:py-32">
      <motion.div style={{ scale: frame }} className="relative mx-auto h-[85svh] max-w-[1600px] overflow-hidden rounded-[40px] will-change-transform">
        <motion.video
          style={{ scale }}
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
          src={site.feature.video}
          poster={site.feature.poster}
          autoPlay
          muted
          loop
          playsInline
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest/85 via-forest/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-12">
          <h2 className="font-serif text-[clamp(2.6rem,7vw,6rem)] leading-none">
            <MaskLines lines={[site.feature.title]} />
          </h2>
          <Reveal delay={0.2}>
            <p className="mt-4 max-w-lg text-white/80">{site.feature.text}</p>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-6 border-t border-white/20 pt-8 sm:grid-cols-4">
            {site.stats.map((s) => (
              <div key={s.label}>
                <p className="font-serif text-5xl sm:text-6xl">
                  <CountUp value={s.value} suffix={s.suffix} />
                </p>
                <p className="mt-1 text-xs uppercase tracking-[0.2em] text-white/60">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* ───────── Amenities ───────── */
const icons: Record<string, LucideIcon> = {
  waves: Waves, bed: Bed, mic: Mic, flame: Flame, utensils: Utensils, wifi: Wifi, car: Car, shield: ShieldCheck,
};

export function Amenities() {
  return (
    <section id="amenities" className="mx-auto max-w-7xl px-6 py-24 sm:px-10 sm:py-32">
      <div className="grid gap-10 md:grid-cols-[1fr_1.4fr] md:items-end">
        <div>
          <Eyebrow>Amenities</Eyebrow>
          <h2 className="mt-6 font-serif text-[clamp(2.6rem,6vw,5rem)] leading-[0.95]">
            <MaskLines lines={["Everything", "your group needs."]} />
          </h2>
        </div>
        <Reveal>
          <p className="max-w-md text-forest/70 md:justify-self-end">
            Just bring your food and your people. The rest is already here, and it is all yours for the day.
          </p>
        </Reveal>
      </div>

      <div className="mt-16 grid grid-cols-1 gap-px overflow-hidden rounded-[28px] bg-forest/10 sm:grid-cols-2 lg:grid-cols-4">
        {site.amenities.map((a, i) => {
          const Icon = icons[a.icon] ?? Waves;
          return (
            <motion.div
              key={a.title}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.8, delay: (i % 4) * 0.08 }}
              className="group relative bg-sand p-8 transition-colors duration-500 hover:bg-forest hover:text-sand"
            >
              <span className="grid h-12 w-12 place-items-center rounded-full bg-pool-soft text-forest transition-transform duration-500 group-hover:scale-110 group-hover:rotate-[-8deg]">
                <Icon className="h-5 w-5" strokeWidth={1.6} />
              </span>
              <h3 className="mt-10 text-lg font-medium">{a.title}</h3>
              <p className="mt-2 text-sm leading-relaxed opacity-70">{a.text}</p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

/* ───────── Gumagalaw na strip ng mga salita ───────── */
export function Marquee() {
  const items = ["Team buildings", "Youth camps", "Videoke nights", "Poolside grill", "Family reunions", "Barkada outings", "Birthdays"];
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden border-y border-forest/10 py-6">
      <div className="marquee flex w-max gap-10 whitespace-nowrap font-serif text-4xl italic text-forest/80 sm:text-6xl">
        {[...row, ...row].map((t, i) => (
          <span key={i} className="flex items-center gap-10">
            {t} <span className="text-pool not-italic">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ───────── FAQ + rules ───────── */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="mx-auto grid max-w-7xl gap-16 px-6 py-24 sm:px-10 sm:py-32 lg:grid-cols-[1fr_1.3fr]">
      <div>
        <Eyebrow>Good to know</Eyebrow>
        <h2 className="mt-6 font-serif text-[clamp(2.6rem,6vw,5rem)] leading-[0.95]">
          <MaskLines lines={["Questions", "& house rules."]} />
        </h2>
        <Reveal delay={0.1}>
          <ul className="mt-10 space-y-3">
            {site.rules.map((r) => (
              <li key={r} className="flex gap-3 text-sm text-forest/75">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-pool" />
                {r}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <div className="divide-y divide-forest/10 border-y border-forest/10">
        {site.faqs.map((f, i) => {
          const isOpen = open === i;
          return (
            <div key={f.q}>
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-6 py-6 text-left"
                aria-expanded={isOpen}
              >
                <span className="font-serif text-2xl sm:text-3xl">{f.q}</span>
                <motion.span animate={{ rotate: isOpen ? 45 : 0 }} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-forest/15">
                  <Plus className="h-4 w-4" />
                </motion.span>
              </button>
              <motion.div
                initial={false}
                animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <p className="max-w-xl pb-6 text-forest/70">{f.a}</p>
              </motion.div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ───────── Lokasyon + footer ───────── */
export function Footer() {
  return (
    <footer id="location" className="relative overflow-hidden bg-forest text-sand">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 pb-10 pt-24 sm:px-10 lg:grid-cols-2">
        <div>
          <Eyebrow light>Find us</Eyebrow>
          <h2 className="mt-6 font-serif text-[clamp(2.6rem,6vw,5rem)] leading-[0.95]">
            <MaskLines lines={["See you", "by the pool."]} />
          </h2>
          <div className="mt-10 space-y-4 text-sand/80">
            <p className="flex items-center gap-3"><MapPin className="h-4 w-4 text-pool" /> {site.location}</p>
            <p className="flex items-center gap-3"><Phone className="h-4 w-4 text-pool" /> {site.contact.phone}</p>
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href={site.contact.messenger} target="_blank" rel="noreferrer" className="rounded-full bg-sand px-6 py-3 text-sm font-medium text-forest transition-transform hover:scale-[1.03]">
              Message us
            </a>
            <a href={site.contact.facebook} target="_blank" rel="noreferrer" className="rounded-full border border-sand/30 px-6 py-3 text-sm font-medium transition-colors hover:bg-sand/10">
              Facebook
            </a>
            <a href={site.contact.instagram} target="_blank" rel="noreferrer" className="rounded-full border border-sand/30 px-6 py-3 text-sm font-medium transition-colors hover:bg-sand/10">
              Instagram
            </a>
          </div>
        </div>
        <Reveal>
          <div className="h-[380px] overflow-hidden rounded-[28px] lg:h-full lg:min-h-[420px]">
            <iframe
              title="Map"
              src={site.contact.mapEmbed}
              className="h-full w-full grayscale-[0.4]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </Reveal>
      </div>

      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <p className="select-none font-serif text-[clamp(4rem,17vw,16rem)] leading-[0.85] tracking-[-0.03em] text-sand/[0.08]">
          {site.name}
        </p>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 border-t border-sand/10 px-6 py-8 text-xs text-sand/50 sm:flex-row sm:items-center sm:px-10">
        <Logo light className="scale-90 origin-left" />
        <p>© {site.name} · {site.location}</p>
      </div>
    </footer>
  );
}
