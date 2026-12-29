"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { skills } from "@/lib/content";

const accents = ["bg-lilac", "bg-mint", "bg-sky", "bg-[#FFD7B8]", "bg-[#F7C7C3]"];

export default function Skills() {
  const trackRef = useRef<HTMLDivElement>(null);

  function scrollSkills(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>("article");
    const distance = card ? card.offsetWidth + 16 : track.clientWidth;
    track.scrollBy({ left: direction * distance, behavior: "smooth" });
  }

  return (
    <section id="skills" className="scroll-mt-24 px-4 py-10 sm:px-6 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-coral">Toolkit</span>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight text-primary sm:text-5xl md:text-6xl">Technical skills</h2>
            <p className="mt-2 text-sm text-secondary sm:hidden">Swipe to explore</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => scrollSkills(-1)} aria-label="Previous skill groups" className="grid h-10 w-10 place-items-center rounded-full border border-primary/15 bg-white/70 text-primary transition hover:border-primary/40 hover:bg-white">
              <ArrowLeft size={17} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => scrollSkills(1)} aria-label="Next skill groups" className="grid h-10 w-10 place-items-center rounded-full border border-primary/15 bg-white/70 text-primary transition hover:border-primary/40 hover:bg-white">
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="scrollbar-hide flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-3"
          aria-label="Technical skills. Swipe or scroll horizontally to explore skill groups."
        >
          {skills.map((group, index) => (
            <motion.div
              key={group.group}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: index * 0.06 }}
              className="glass-panel min-h-52 w-[min(84vw,22rem)] shrink-0 snap-start rounded-2xl p-5 sm:w-96 sm:p-6"
            >
              <div className={`mb-7 h-10 w-10 rounded-2xl ${accents[index % accents.length]}`} />
              <h3 className="mb-4 text-lg font-semibold text-primary">{group.group}</h3>
              <div className="flex flex-wrap gap-x-3 gap-y-2">
                {group.items.map((item) => (
                  <span key={item} className="text-sm leading-6 text-secondary">
                    {item}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
