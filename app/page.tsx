'use client';
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Projects from "@/components/Projects";
import Skills from "@/components/Skills";
import AgentConsole from "@/components/AgentConsole";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";

export default function Home() {
  return (
    <main className="overflow-x-clip bg-bg text-primary selection:bg-yellow-500/30 selection:text-primary">
      <Nav />
      <Hero />
      <Reveal><About /></Reveal>
      <Reveal><Projects /></Reveal>
      <Reveal><Skills /></Reveal>
      <Reveal><AgentConsole /></Reveal>
      <Reveal><Contact /></Reveal>
      <Footer />
    </main>
  );
}
