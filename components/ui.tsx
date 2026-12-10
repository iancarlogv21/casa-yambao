"use client";

import { motion, useInView, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";
import { site } from "@/content/site";

const ease = [0.22, 1, 0.36, 1] as const;

/** Lumalabas nang dahan-dahan pag na-scroll papunta dito */
export function Reveal({
  children,
  delay = 0,
  y = 40,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

/** Heading na umaakyat kada linya, parang naka-mask */
export function MaskLines({ lines, className, delay = 0 }: { lines: readonly string[]; className?: string; delay?: number }) {
  // Ang mismong linya ay nakatago sa ilalim ng mask, kaya ang labas na span ang nagbabantay kung nakikita na
  return (
    <motion.span className={`block ${className ?? ""}`} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em]">
          <motion.span
            className="block"
            variants={{ hidden: { y: "110%" }, show: { y: "0%" } }}
            transition={{ duration: 1.1, delay: delay + i * 0.12, ease }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

export function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p
      className={`flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] ${
        light ? "text-white/70" : "text-forest/60"
      }`}
    >
      <span className={`h-px w-8 ${light ? "bg-white/50" : "bg-forest/30"}`} />
      {children}
    </p>
  );
}

/** Numero na bumibilang pataas */
export function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { duration: 2000, bounce: 0 });
  const text = useTransform(spring, (v) => `${Math.round(v)}${suffix}`);

  useEffect(() => {
    if (inView) mv.set(value);
  }, [inView, mv, value]);

  return <motion.span ref={ref}>{text}</motion.span>;
}

export function Logo({ light = false, className = "" }: { light?: boolean; className?: string }) {
  if (site.logo) {
    return (
      <span className={`flex items-center gap-3 ${light ? "text-white" : "text-forest"} ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={site.logo} alt="" className="h-11 w-11 rounded-full shadow-[0_4px_14px_rgba(0,0,0,0.15)]" />
        <span className="hidden flex-col leading-none sm:flex">
          <span className="font-serif text-[24px] tracking-tight">{site.name}</span>
          <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.35em] opacity-70">{site.tagline}</span>
        </span>
      </span>
    );
  }
  return (
    <span className={`flex flex-col leading-none ${light ? "text-white" : "text-forest"} ${className}`}>
      <span className="font-serif text-[26px] tracking-tight">{site.name}</span>
      <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.35em] opacity-70">{site.tagline}</span>
    </span>
  );
}

export const peso = (n: number) => `₱${n.toLocaleString("en-PH")}`;
