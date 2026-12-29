"use client";

import { motion } from "framer-motion";

export default function Contact() {
  return (
    <section id="contact" className="px-6 py-24">
      <div className="mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="glass-panel rounded-[2rem] p-6 sm:p-10 relative overflow-hidden"
        >
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-coral">Start a conversation</span>
          <h2 className="mt-3 text-3xl sm:text-5xl font-display font-semibold text-primary mb-6">Let&apos;s build something useful.</h2>
          <p className="text-secondary mb-8 max-w-xl leading-relaxed">
            I am currently open to discussing new projects and opportunities in AI agent development.
          </p>
          <div className="space-y-4">
            <motion.a
              whileHover={{ x: 4 }}
              href="mailto:madityarao5@gmail.com"
              className="block text-primary hover:text-yellow-600 transition-colors font-mono"
            >
              madityarao5@gmail.com
            </motion.a>
            <motion.a
              whileHover={{ x: 4 }}
              href="tel:+917338078108"
              className="block text-primary hover:text-yellow-600 transition-colors font-mono"
            >
              +91 7338078108
            </motion.a>
            <div className="flex items-center gap-2 text-secondary font-mono text-sm">
              <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
              Available for work
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}