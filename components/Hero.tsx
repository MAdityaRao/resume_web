"use client";

import { motion } from "framer-motion";
import { profile } from "@/lib/content";


export default function Hero() {
  return (
    <section id="top" className="w-full min-h-[88svh] flex items-center px-4 py-16 sm:px-6 md:min-h-[92vh]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto w-full max-w-6xl"
      >
        <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-primary/10 bg-white/60 px-3 py-2 text-[11px] font-mono uppercase tracking-[0.18em] text-secondary backdrop-blur-xl">
              <span className="h-2 w-2 rounded-full bg-mint ring-4 ring-mint/30" />
              Available for AI work
            </div>
            <h1 className="text-balance max-w-4xl text-[clamp(3.25rem,8vw,7.25rem)] font-display font-semibold leading-[0.92] tracking-[-0.065em] text-primary">
              Voice &amp; AI<br />made useful.
            </h1>
            <p className="mt-7 max-w-2xl text-balance text-base leading-7 text-secondary sm:text-xl sm:leading-8">
              {profile.summary}
            </p>
          </div>

          <div className="glass-panel rounded-[2rem] p-3">
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "Resume", href: "/Aditya_Resume.docx", download: true },
                { label: "Email", href: `mailto:${profile.email}` },
                { label: "GitHub", href: profile.github, target: "_blank" },
                { label: "LinkedIn", href: profile.linkedin || "#", target: "_blank" },
              ].map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  {...(link.download ? { download: true } : {})}
                  {...(link.target ? { target: link.target, rel: "noopener noreferrer" } : {})}
                  className="flex min-h-24 flex-col justify-between rounded-[1.35rem] bg-white/65 p-4 text-sm font-semibold text-primary transition hover:-translate-y-1 hover:bg-white"
                >
                  <span className="h-2 w-2 rounded-full bg-coral" />
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <motion.a
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              href="#work"
              className="rounded-full bg-primary px-7 py-4 text-center text-sm font-semibold text-white shadow-[0_16px_40px_rgba(31,35,48,0.16)]"
            >
              Explore Work
            </motion.a>
            <motion.a
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              href="#agent"
              className="rounded-full border border-primary/10 bg-white/60 px-7 py-4 text-center text-sm font-semibold text-primary backdrop-blur-xl"
            >
              Talk to My Agent
            </motion.a>
        </div>
      </motion.div>
    </section>
  );
}