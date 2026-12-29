import { profile } from "@/lib/content";
import BrandMark from "@/components/BrandMark";

export default function Footer() {
  return (
    <footer className="mx-3 mb-3 rounded-2xl border border-primary/10 bg-[#fffefa] px-5 py-5 sm:mx-6 sm:mb-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 text-xs text-secondary sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getUTCFullYear()} Aditya</span>
        <div className="flex items-center gap-5">
          <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="Aditya on GitHub" className="transition-opacity hover:opacity-70"><BrandMark brand="github" /></a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="Aditya on LinkedIn" className="transition-opacity hover:opacity-70"><BrandMark brand="linkedin" /></a>
          <a href={`mailto:${profile.email}`} className="transition-colors hover:text-primary">{profile.email}</a>
        </div>
      </div>
    </footer>
  );
}
