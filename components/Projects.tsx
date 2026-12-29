"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { projects } from "@/lib/content";

export default function Projects() {
  const trackRef = useRef<HTMLDivElement>(null);

  function scrollProjects(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>("article");
    const distance = card ? card.offsetWidth + 16 : track.clientWidth;
    track.scrollBy({ left: direction * distance, behavior: "smooth" });
  }

  return (
    <section id="work" className="w-full scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-end justify-between gap-4 sm:mb-12">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-coral">Selected work</span>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight text-primary sm:text-5xl md:text-6xl">Projects</h2>
            <p className="mt-2 text-sm text-secondary sm:hidden">Swipe to explore</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden rounded-full border border-primary/10 bg-white/70 px-4 py-2 text-xs text-secondary sm:block">
              {String(projects.length).padStart(2, "0")} projects
            </span>
            <button type="button" onClick={() => scrollProjects(-1)} aria-label="Previous projects" className="grid h-10 w-10 place-items-center rounded-full border border-primary/15 bg-white/70 text-primary transition hover:border-primary/40 hover:bg-white">
              <ArrowLeft size={17} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => scrollProjects(1)} aria-label="Next projects" className="grid h-10 w-10 place-items-center rounded-full border border-primary/15 bg-white/70 text-primary transition hover:border-primary/40 hover:bg-white">
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="scrollbar-hide flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-3"
          aria-label="Project portfolio. Swipe or scroll horizontally to explore projects."
        >
          {projects.map((project, index) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ delay: (index % 2) * 0.08, duration: 0.5 }}
              className="glass-panel group flex min-h-[20rem] w-[min(86vw,24rem)] shrink-0 snap-start flex-col rounded-2xl p-5 transition duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-[0_18px_42px_rgba(32,35,31,0.08)] sm:w-[26rem] sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary">
                    {String(index + 1).padStart(2, "0")} <span aria-hidden="true">/</span> {project.role}
                  </span>
                  <h3 className="mt-3 max-w-xl text-2xl font-semibold tracking-tight text-primary md:text-3xl">
                    {project.name}
                  </h3>
                </div>
                {project.metric && (
                  <span className="shrink-0 rounded-full bg-mint px-3 py-1.5 text-xs font-semibold text-primary">
                    {project.metric}
                  </span>
                )}
              </div>

              <p className="mt-4 text-sm leading-6 text-secondary">{project.points[0]}</p>

              <div className="mt-auto pt-8">
                <div className="mb-6 flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <span key={tech} className="rounded-full border border-primary/10 bg-white/70 px-2.5 py-1.5 text-xs text-secondary">
                      {tech}
                    </span>
                  ))}
                </div>
                <Link
                  href={project.link}
                  className="inline-flex items-center gap-2 rounded-full border border-primary/10 bg-white/70 px-4 py-2.5 text-sm font-semibold text-primary transition group-hover:border-coral/50"
                >
                  Read case
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
