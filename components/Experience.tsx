"use client";

import { AnimatePresence, motion } from "framer-motion";
import Lenis from "lenis";
import { useEffect, useState, type ReactNode } from "react";
import { site } from "@/content/site";

/** Makinis na pag-scroll (parang mga mamahaling website) */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, anchors: { offset: -20 } });
    let id = 0;
    const raf = (t: number) => {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
    };
  }, []);
  return <>{children}</>;
}

/** Intro screen: logo + pangalan, tapos bumubukas pataas */
export function Preloader() {
  const [show, setShow] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setShow(false), 1900);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] grid place-items-center bg-forest text-sand"
          style={{ clipPath: "inset(0 0 0% 0)" }}
        >
          <div className="flex flex-col items-center">
            {site.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={site.logo} alt="" className="pl-logo h-28 w-28 rounded-full" />
            ) : null}
            <div className="mt-6 overflow-hidden">
              <p className="pl-name font-serif text-4xl">{site.name}</p>
            </div>
            <div className="pl-line mt-5 h-px w-40 origin-left bg-pool" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
