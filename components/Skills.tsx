"use client";

import { motion } from "framer-motion";
import { skills } from "@/lib/content";

const accents = ["bg-lilac", "bg-mint", "bg-sky", "bg-[#FFD7B8]", "bg-[#F7C7C3]"];

export default function Skills() {
  return (
    <section id="skills" className="px-4 py-16 md:px-6 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-coral">Toolkit</span>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight text-primary md:text-6xl">A practical stack.</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((group, index) => (
            <motion.div
              key={group.group}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: index * 0.06 }}
              className="glass-panel min-h-52 rounded-[1.75rem] p-6"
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
