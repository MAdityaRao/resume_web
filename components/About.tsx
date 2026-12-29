"use client";

import { motion } from "framer-motion";
import { experience, education, profile } from "@/lib/content";

export default function About() {
  return (
    <section id="about" className="scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8 text-3xl font-display font-bold text-primary sm:mb-12 sm:text-4xl"
        >
          Behind the systems
        </motion.h2>

        <div className="grid grid-cols-1 gap-10 md:gap-16 lg:grid-cols-[1fr_2fr]">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-panel relative min-h-[230px] rounded-2xl p-6 sm:p-8"
          >
            <span className="text-xs font-mono uppercase tracking-[0.18em] text-coral">Current chapter</span>
            <p className="mt-5 text-balance text-2xl font-semibold leading-tight tracking-tight text-primary sm:text-3xl">
              {profile.quote}
            </p>
            <div className="mt-8 flex items-center gap-3 border-t border-primary/10 pt-5 text-sm text-secondary">
              <span className="h-2.5 w-2.5 rounded-full bg-mint" />
              {profile.location}
            </div>
          </motion.div>

          {/* Timeline & Education */}
          <div className="space-y-16">
            {/* Experience */}
            <div>
              <h3 className="mb-8 text-2xl font-bold text-primary">Work Experience</h3>
              <div className="space-y-12">
                {experience.map((job, i) => (
                  <motion.div
                    key={job.org}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ delay: i * 0.1, duration: 0.5 }}
                    className="relative border-l border-border pl-5 sm:pl-8"
                  >
                    <span className="absolute -left-1.5 top-2 h-3 w-3 rounded-full bg-coral" />
                    <div className="mb-2 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                      <h3 className="text-lg font-bold text-primary sm:text-xl">{job.role}</h3>
                      <span className="text-xs font-mono text-secondary sm:text-sm">{job.period}</span>
                    </div>
                    <p className="mb-4 text-secondary">{job.org}</p>
                    <ul className="space-y-2">
                      {job.points.map((p) => (
                        <li key={p} className="flex gap-2 text-sm leading-relaxed text-secondary"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" aria-hidden="true" />{p}</li>
                      ))}
                    </ul>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Education */}
            <div>
              <h3 className="mb-8 text-2xl font-bold text-primary">Education</h3>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="relative border-l border-border pl-5 sm:pl-8"
              >
                <span className="absolute -left-1.5 top-2 h-3 w-3 rounded-full bg-coral" />
                <div className="mb-2 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                  <h3 className="text-lg font-bold text-primary sm:text-xl">{education.degree}</h3>
                  <span className="text-xs font-mono text-secondary sm:text-sm">{education.period}</span>
                </div>
                <p className="text-secondary">{education.school}</p>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}