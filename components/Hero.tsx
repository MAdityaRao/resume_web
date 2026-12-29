"use client";

import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight, FileText, Mail } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import { profile } from "@/lib/content";


export default function Hero() {
  return (
    <section id="top" className="w-full scroll-mt-24 px-4 pb-14 pt-32 sm:px-6 sm:pb-20 sm:pt-36 lg:min-h-[82svh] lg:pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto w-full max-w-6xl"
      >
        <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-16">
          <div className="min-w-0">
            <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-primary/10 bg-white/70 px-3.5 py-2 text-[11px] font-mono uppercase tracking-[0.14em] text-secondary">
              <span className="h-2 w-2 rounded-full bg-[#54805e]" />
              {profile.location}
            </div>
            <p className="mb-4 font-mono text-xs font-medium uppercase tracking-[0.2em] text-coral sm:text-sm">
              {profile.tagline}
            </p>
            <h1 className="text-balance max-w-4xl text-[clamp(3.25rem,11vw,7.25rem)] font-display font-semibold leading-[0.94] tracking-[-0.065em] text-primary">
              {profile.name}<span className="text-coral">.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-balance text-base leading-7 text-secondary sm:text-xl sm:leading-8">
              {profile.role} building voice agents and LLM applications. Currently studying Data Analytics and working as an AI Developer at Torq Designs.
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-2.5 sm:p-3">
            <p className="px-3 pb-2 pt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-secondary">Find me online</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "Resume", href: "/Aditya_Resume.docx", download: true, Icon: FileText },
                { label: "Email", href: `mailto:${profile.email}`, Icon: Mail },
                { label: "GitHub", href: profile.github, target: "_blank", brand: "github" as const },
                { label: "LinkedIn", href: profile.linkedin, target: "_blank", brand: "linkedin" as const },
              ].map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  {...(link.download ? { download: true } : {})}
                  {...(link.target ? { target: link.target, rel: "noopener noreferrer" } : {})}
                  className="group flex min-h-24 flex-col justify-between rounded-xl border border-primary/10 bg-white/70 p-3.5 text-sm font-semibold text-primary transition hover:border-coral/60 hover:bg-white sm:p-4"
                >
                  {link.Icon ? <link.Icon size={19} strokeWidth={1.8} aria-hidden="true" /> : <BrandMark brand={link.brand} className="h-5 w-5" />}
                  <span className="flex items-center justify-between gap-1">
                    {link.label}
                    <ArrowUpRight size={14} className="text-secondary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-9 flex flex-col gap-3 min-[420px]:flex-row">
            <motion.a
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              href="#work"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-4 text-center text-sm font-semibold text-white shadow-[0_12px_28px_rgba(32,35,31,0.15)] transition hover:bg-[#373b35]"
            >
              View selected work <ArrowDown size={16} aria-hidden="true" />
            </motion.a>
            <motion.a
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              href="#agent"
              className="rounded-full border border-primary/15 bg-white/70 px-7 py-4 text-center text-sm font-semibold text-primary transition hover:border-primary/40 hover:bg-white"
            >
              Talk to My Agent
            </motion.a>
        </div>
      </motion.div>
    </section>
  );
}