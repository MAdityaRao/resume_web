"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/lib/content";

export default function Projects() {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ pointerId: number; x: number; scrollLeft: number } | null>(null);
  const dragged = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0 || !trackRef.current) return;
    dragStart.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      scrollLeft: trackRef.current.scrollLeft,
    };
    dragged.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const start = dragStart.current;
    if (!start || start.pointerId !== event.pointerId || !trackRef.current) return;
    const distance = event.clientX - start.x;
    if (Math.abs(distance) > 4) {
      dragged.current = true;
      setIsDragging(true);
    }
    trackRef.current.scrollLeft = start.scrollLeft - distance;
  }

  function stopDragging() {
    dragStart.current = null;
    setIsDragging(false);
  }

  return (
    <section id="work" className="w-full px-4 py-16 md:px-6 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex items-end justify-between gap-6 md:mb-14">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-coral">Selected work</span>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight text-primary md:text-6xl">Built for the real world.</h2>
          </div>
          <span className="hidden rounded-full border border-primary/10 bg-white/50 px-4 py-2 text-xs text-secondary backdrop-blur md:block">
            Drag or scroll to explore · 0{projects.length} projects
          </span>
        </div>

        <div
          ref={trackRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={stopDragging}
          onPointerCancel={stopDragging}
          onWheel={(event) => {
            const track = trackRef.current;
            if (!track || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
            event.preventDefault();
            track.scrollLeft += event.deltaY;
          }}
          onClickCapture={(event) => {
            if (!dragged.current) return;
            event.preventDefault();
            event.stopPropagation();
            dragged.current = false;
          }}
          className={`flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-6 ${
            isDragging ? "cursor-grabbing select-none" : "cursor-grab"
          }`}
          style={{ touchAction: "pan-y" }}
          aria-label="Project portfolio. Scroll horizontally to explore projects."
        >
          {projects.map((project, index) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ delay: (index % 2) * 0.08, duration: 0.5 }}
              className="glass-panel group flex min-h-72 w-[min(84vw,24rem)] shrink-0 snap-start flex-col rounded-[2rem] p-6 transition duration-300 hover:-translate-y-1 hover:bg-white/85 md:w-[26rem] md:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary">
                    {String(index + 1).padStart(2, "0")} / {project.role}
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

              <div className="mt-auto pt-8">
                <div className="mb-6 flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <span key={tech} className="rounded-full border border-primary/10 bg-white/65 px-3 py-1.5 text-xs text-secondary">
                      {tech}
                    </span>
                  ))}
                </div>
                <Link
                  href={project.link || "#"}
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
