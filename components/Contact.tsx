"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import { profile } from "@/lib/content";
import BrandMark from "@/components/BrandMark";

export default function Contact() {
  return (
    <section id="contact" className="scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="glass-panel relative overflow-hidden rounded-2xl p-6 sm:p-10"
        >
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-coral">Start a conversation</span>
          <h2 className="mb-5 mt-3 text-3xl font-display font-semibold text-primary sm:text-5xl">Get in touch</h2>
          <p className="mb-8 max-w-xl leading-relaxed text-secondary">
            Open to conversations about roles, projects, and collaboration.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <motion.a whileHover={{ x: 3 }} href={`mailto:${profile.email}`} className="flex min-w-0 items-center gap-3 rounded-xl border border-primary/10 bg-white/70 p-4 font-mono text-sm text-primary transition-colors hover:border-coral/50">
              <Mail size={18} className="shrink-0 text-coral" aria-hidden="true" />
              <span className="min-w-0 break-all">{profile.email}</span>
              <ArrowUpRight size={15} className="ml-auto shrink-0 text-secondary" aria-hidden="true" />
            </motion.a>
            <motion.a whileHover={{ x: 3 }} href="tel:+917338078108" className="flex items-center gap-3 rounded-xl border border-primary/10 bg-white/70 p-4 font-mono text-sm text-primary transition-colors hover:border-coral/50">
              <Phone size={18} className="shrink-0 text-coral" aria-hidden="true" />
              <span>+91 7338078108</span>
              <ArrowUpRight size={15} className="ml-auto shrink-0 text-secondary" aria-hidden="true" />
            </motion.a>
            <motion.a whileHover={{ x: 3 }} href={profile.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl border border-primary/10 bg-white/70 p-4 font-mono text-sm text-primary transition-colors hover:border-coral/50">
              <BrandMark brand="github" />
              <span>GitHub</span>
              <ArrowUpRight size={15} className="ml-auto shrink-0 text-secondary" aria-hidden="true" />
            </motion.a>
            <motion.a whileHover={{ x: 3 }} href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl border border-primary/10 bg-white/70 p-4 font-mono text-sm text-primary transition-colors hover:border-coral/50">
              <BrandMark brand="linkedin" />
              <span>LinkedIn</span>
              <ArrowUpRight size={15} className="ml-auto shrink-0 text-secondary" aria-hidden="true" />
            </motion.a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}