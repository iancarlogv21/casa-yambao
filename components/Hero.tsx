"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { Phone, ThumbsUp } from "lucide-react";
import { useRef } from "react";
import { site } from "@/content/site";

const ease = [0.22, 1, 0.36, 1] as const;
const INTRO = 1.7; // hintayin matapos ang preloader

/** Paikot na text badge */
function SpinBadge() {
  const text = "BOOK YOUR DATE • CASA YAMBAO • ";
  return (
    <a href="#book" aria-label="Book your date" className="group relative grid h-28 w-28 place-items-center">
      <motion.svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full will-change-transform"
        animate={{ rotate: 360 }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
      >
        <defs>
          <path id="circ" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text className="fill-white text-[8.4px] font-medium">
          <textPath href="#circ" textLength="236" lengthAdjust="spacing">{text}</textPath>
        </text>
      </motion.svg>
      <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-forest transition-transform duration-500 group-hover:scale-110 group-hover:rotate-[-45deg]">
        →
      </span>
    </a>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  // Transform lang (GPU) para smooth: nagsisimula sa 1.06 para hindi kita ang kanto,
  // tapos lumiliit kaya lumalabas ang bilog na kanto
  const scale = useTransform(scrollYProgress, [0, 1], [1.06, 0.84]);
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.18]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  const words = site.hero.title;

  return (
    <section ref={ref} id="top" className="relative h-[120svh] bg-sand">
      <div className="sticky top-0 h-svh overflow-hidden">
        <motion.div
          style={{ scale }}
          className="relative h-full w-full overflow-hidden rounded-[56px] will-change-transform"
        >
          <motion.video
            style={{ scale: videoScale }}
            className="absolute inset-0 h-full w-full object-cover will-change-transform"
            src={site.hero.video}
            poster={site.hero.poster}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-forest/55 via-forest/5 to-forest/85" />
          <div className="absolute inset-0 bg-gradient-to-r from-forest/40 to-transparent" />

          <motion.div
            style={{ y: textY, opacity: textOpacity }}
            className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-14 text-white will-change-transform sm:px-10 sm:pb-20"
          >
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: INTRO + 0.2, ease }}
              className="mb-6 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.32em] text-white/85"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pool-soft opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-pool-soft" />
              </span>
              {site.hero.eyebrow}
            </motion.p>

            {/* Title: bawat letra umaakyat */}
            <h1 className="font-serif text-[clamp(3.4rem,11vw,10.5rem)] leading-[0.88] tracking-[-0.025em]">
              {words.map((line, li) => (
                <span key={li} className={`block overflow-hidden pb-[0.08em] ${li === 1 ? "italic" : ""}`}>
                  {line.split("").map((ch, ci) => (
                    <motion.span
                      key={ci}
                      className="inline-block will-change-transform"
                      initial={{ y: "115%", rotate: 8 }}
                      animate={{ y: "0%", rotate: 0 }}
                      transition={{ duration: 1.2, delay: INTRO + 0.35 + li * 0.18 + ci * 0.025, ease }}
                    >
                      {ch === " " ? " " : ch}
                    </motion.span>
                  ))}
                </span>
              ))}
            </h1>

            <div className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: INTRO + 1, ease }}
                className="max-w-md"
              >
                <p className="text-[15px] leading-relaxed text-white/85 sm:text-base">{site.hero.subtitle}</p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href="#book"
                    className="rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-forest transition-transform duration-300 hover:scale-[1.04]"
                  >
                    Check available dates
                  </a>
                  <a
                    href={`tel:${site.contact.phone.replace(/\s/g, "")}`}
                    className="flex items-center gap-2 rounded-full border border-white/35 px-5 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
                  >
                    <Phone className="h-4 w-4" /> {site.contact.phone}
                  </a>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: INTRO + 1.15, ease }}
                className="flex items-end gap-5"
              >
                {/* Glass card: totoong numero galing sa FB */}
                <div className="hidden rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur-md md:block">
                  <p className="flex items-center gap-2 text-xs text-white/70">
                    <ThumbsUp className="h-3.5 w-3.5 text-pool-soft" /> On Facebook
                  </p>
                  <p className="mt-2 font-serif text-4xl leading-none">
                    {site.reviews.percent}%
                    <span className="ml-2 font-sans text-sm text-white/75">recommend</span>
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-xs text-white/70">
                    <span className="flex -space-x-2">
                      {["#bfe8e3", "#e8b45c", "#2bb5b0"].map((c) => (
                        <span key={c} className="h-6 w-6 rounded-full border-2 border-white/60" style={{ background: c }} />
                      ))}
                    </span>
                    {site.reviews.count} reviews · 31K followers
                  </div>
                </div>
                <SpinBadge />
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
