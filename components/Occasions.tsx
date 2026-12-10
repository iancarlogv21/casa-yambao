"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { site } from "@/content/site";
import { Eyebrow, MaskLines } from "./ui";

/** Listahan na may larawang sumusunod sa mouse (desktop) */
export function Occasions() {
  const [active, setActive] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 26, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 220, damping: 26, mass: 0.6 });

  return (
    <section
      className="relative mx-auto max-w-7xl px-6 py-24 sm:px-10 sm:py-32"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
      }}
    >
      <Eyebrow>Perfect for</Eyebrow>
      <h2 className="mt-6 font-serif text-[clamp(2.6rem,6vw,5rem)] leading-[0.95]">
        <MaskLines lines={["Made for", "your whole group."]} />
      </h2>

      <ul className="mt-14 border-t border-forest/15" onPointerLeave={() => setActive(null)}>
        {site.occasions.map((o, i) => (
          <motion.li
            key={o.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.8, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
            onPointerEnter={() => setActive(i)}
            className="group relative border-b border-forest/15"
          >
            <a href="#book" className="flex items-center justify-between gap-6 py-7 sm:py-9">
              <span className="flex items-baseline gap-6">
                <span className="text-xs tabular-nums text-forest/40">0{i + 1}</span>
                <span className="font-serif text-[clamp(2rem,5.5vw,4.6rem)] leading-none transition-transform duration-500 ease-out group-hover:translate-x-4 group-hover:italic">
                  {o.title}
                </span>
              </span>
              <span className="flex items-center gap-6">
                <span className="hidden text-sm text-forest/60 lg:block">{o.note}</span>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-forest/15 transition-all duration-500 group-hover:rotate-45 group-hover:border-forest group-hover:bg-forest group-hover:text-sand">
                  <ArrowUpRight className="h-5 w-5" />
                </span>
              </span>
            </a>
            {/* Phone: maliit na larawan */}
            <div className="relative -mt-3 mb-6 h-40 overflow-hidden rounded-2xl md:hidden">
              <Image src={o.img} alt={o.title} fill sizes="90vw" className="object-cover" />
            </div>
          </motion.li>
        ))}
      </ul>

      {/* Larawan na sumusunod sa cursor */}
      <motion.div
        style={{ x: sx, y: sy }}
        className="pointer-events-none absolute left-0 top-0 z-20 hidden md:block"
      >
        <AnimatePresence>
          {active !== null && (
            <motion.div
              key="frame"
              initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
              animate={{ opacity: 1, scale: 1, rotate: -4 }}
              exit={{ opacity: 0, scale: 0.6, rotate: 4 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative -ml-36 -mt-48 h-[260px] w-[300px] overflow-hidden rounded-[24px] shadow-[0_40px_80px_-20px_rgba(13,36,32,0.5)] will-change-transform"
            >
              <AnimatePresence initial={false}>
                <motion.div
                  key={active}
                  initial={{ clipPath: "inset(100% 0 0 0)" }}
                  animate={{ clipPath: "inset(0% 0 0 0)" }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <Image src={site.occasions[active].img} alt="" fill sizes="300px" className="object-cover" />
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
