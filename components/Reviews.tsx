"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Quote, ThumbsUp } from "lucide-react";
import { useRef } from "react";
import { site } from "@/content/site";
import { CountUp, Eyebrow, MaskLines, Reveal } from "./ui";

const ease = [0.22, 1, 0.36, 1] as const;

function FacebookMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path fill="currentColor" d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.88v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07" />
    </svg>
  );
}

export function Reviews() {
  const { reviews } = site;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const y2 = useTransform(scrollYProgress, [0, 1], [120, -120]);

  return (
    <section ref={ref} id="reviews" className="relative overflow-hidden bg-forest py-24 text-sand sm:py-36">
      {/* malambot na ilaw sa likod */}
      <div className="pointer-events-none absolute -left-40 top-20 h-[520px] w-[520px] rounded-full bg-pool/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-[420px] w-[420px] rounded-full bg-sun/10 blur-[120px]" />

      <div className="relative mx-auto grid max-w-7xl gap-16 px-6 sm:px-10 lg:grid-cols-[0.9fr_1.4fr]">
        {/* Kaliwa: score */}
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Eyebrow light>Guest reviews</Eyebrow>
          <h2 className="mt-6 font-serif text-[clamp(2.6rem,6vw,5rem)] leading-[0.95]">
            <MaskLines lines={["Loved by", "big groups."]} />
          </h2>

          <Reveal delay={0.1}>
            <div className="mt-12 flex items-end gap-5">
              <p className="font-serif text-[clamp(5.5rem,12vw,9rem)] leading-[0.8] text-pool-soft">
                <CountUp value={reviews.percent} suffix="%" />
              </p>
              <div className="pb-2">
                <p className="flex items-center gap-2 text-sm font-medium">
                  <ThumbsUp className="h-4 w-4 text-pool" /> recommend
                </p>
                <p className="mt-1 text-sm text-sand/60">{reviews.count} reviews on Facebook</p>
              </div>
            </div>

            {/* bar ng recommend */}
            <div className="mt-8 h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-sand/10">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${reviews.percent}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1.8, ease }}
                className="h-full rounded-full bg-gradient-to-r from-pool to-pool-soft"
              />
            </div>

            <a
              href={reviews.url}
              target="_blank"
              rel="noreferrer"
              className="group mt-10 inline-flex items-center gap-3 rounded-full border border-sand/20 py-2 pl-2 pr-5 text-sm transition-colors hover:bg-sand hover:text-forest"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[#1877f2] text-white">
                <FacebookMark className="h-4 w-4" />
              </span>
              Read all reviews on Facebook
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </Reveal>
        </div>

        {/* Kanan: mga review card na gumagalaw sa iba't ibang bilis */}
        <div className="grid gap-5 sm:grid-cols-2">
          {reviews.items.map((r, i) => (
            <motion.figure
              key={i}
              style={{ y: i % 2 === 0 ? y1 : y2 }}
              className={`relative rounded-[28px] border border-sand/10 bg-[#15302b] p-7 will-change-transform sm:p-8 ${
                i === 0 ? "sm:col-span-2" : ""
              }`}
            >
              <Quote className="h-8 w-8 text-pool" strokeWidth={1.4} />
              <blockquote
                className={`mt-6 font-serif leading-[1.25] text-sand/95 ${i === 0 ? "text-[clamp(1.5rem,2.6vw,2.2rem)]" : "text-2xl"}`}
              >
                “{r.text}”
              </blockquote>
              <figcaption className="mt-8 flex items-center justify-between gap-4 border-t border-sand/10 pt-6">
                <span className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-pool-soft font-serif text-lg text-forest">
                    {r.name[0]}
                  </span>
                  <span>
                    <span className="block text-sm font-medium">{r.name}</span>
                    <span className="block text-xs text-sand/55">{r.group}</span>
                  </span>
                </span>
                <span className="flex items-center gap-1.5 rounded-full bg-[#1877f2]/15 px-3 py-1 text-[11px] text-[#8fb8ff]">
                  <FacebookMark className="h-3 w-3" /> Recommends
                </span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
