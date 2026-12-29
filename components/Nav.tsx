"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const links = [
  { href: "#about", label: "About" },
  { href: "#work", label: "Projects" },
  { href: "#agent", label: "Portfolio Q&A" },
  { href: "#skills", label: "Skills" },
  { href: "#contact", label: "Contact" },
  { href: "/admin", label: "Admin" },
];

const NAV_OFFSET = 64;

function scrollToId(href: string) {
  const id = href.replace("#", "");
  const element = document.getElementById(id);
  if (!element) return;
  const top = element.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
  window.scrollTo({ top, behavior: "smooth" });
  window.history.pushState(null, "", href);
}

export default function Nav() {
  const [isOpen, setIsOpen] = useState(false);

  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith("#")) {
      e.preventDefault();
      setIsOpen(false);
      setTimeout(() => scrollToId(href), isOpen ? 300 : 0);
    }
  };

  return (
    <motion.header
      initial={{ x: "-50%", y: -100 }}
      animate={{ x: "-50%", y: 0 }}
      transition={{ type: "spring", stiffness: 80, damping: 18 }}
      className="fixed left-1/2 top-3 z-50 w-[calc(100%-1.25rem)] max-w-6xl rounded-2xl border border-primary/10 bg-[#fffefa]/95 shadow-[0_8px_28px_rgba(32,35,31,0.08)] backdrop-blur-xl"
    >
      <div className="mx-auto flex h-14 items-center justify-between gap-3 px-3 sm:px-5">
        <a
          href="#top"
          onClick={(e) => handleScroll(e, "#top")}
          className="flex shrink-0 items-center gap-2.5 font-display text-lg font-bold tracking-tight text-primary"
        >
          <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-xs tracking-wide text-white">AR</span>
          <span>Aditya<span className="text-coral">.</span></span>
        </a>

              {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 font-mono text-[10px] uppercase tracking-[0.12em] text-secondary lg:flex xl:gap-7">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={(e) => handleScroll(e, l.href)}
              className="group relative cursor-pointer select-none py-1 transition-colors hover:text-primary"
            >
              {l.label}
              <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-primary rounded-full scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300" />
            </a>
          ))}
          <motion.a whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} href="/Aditya_Resume.docx" download className="rounded-full border border-border px-4 py-2 text-xs font-semibold text-primary transition-colors hover:border-primary">
            Resume
          </motion.a>
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          className="relative flex h-10 w-10 shrink-0 flex-col items-center justify-center gap-1.5 rounded-full border border-border lg:hidden"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
        >
          <motion.span
            animate={isOpen ? { rotate: 45, y: 5 } : { rotate: 0, y: 0 }}
            className="w-4 h-[1.5px] bg-primary block"
          />
          <motion.span
            animate={isOpen ? { opacity: 0 } : { opacity: 1 }}
            className="w-4 h-[1.5px] bg-primary block"
          />
          <motion.span
            animate={isOpen ? { rotate: -45, y: -5 } : { rotate: 0, y: 0 }}
            className="w-4 h-[1.5px] bg-primary block"
          />
        </button>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            id="mobile-navigation"
            className="overflow-hidden border-t border-border bg-[#fffefa] lg:hidden"
          >
            <nav className="grid grid-cols-2 gap-1 p-3 font-mono text-[11px] uppercase tracking-[0.08em] text-secondary sm:p-4">
              {links.map((l) => (
                <motion.a
                  key={l.href}
                  href={l.href}
                  className="rounded-xl px-3 py-3.5 transition-colors hover:bg-bg hover:text-primary sm:px-4"
                  onClick={(e) => handleScroll(e, l.href)}
                >
                  {l.label}
                </motion.a>
              ))}
              <a href="/Aditya_Resume.docx" download onClick={() => setIsOpen(false)} className="col-span-2 rounded-xl border border-border px-3 py-3.5 font-sans font-semibold normal-case tracking-normal text-primary sm:px-4">
                Download resume
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
