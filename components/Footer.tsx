export default function Footer() {
  return (
    <footer className="mx-4 mb-4 rounded-2xl border border-white/70 bg-white/55 px-5 py-5 backdrop-blur-xl md:mx-6 md:mb-6">
      <div className="mx-auto max-w-6xl flex flex-col gap-2 text-xs text-secondary sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} Aditya Rao</span>
        <span>AI systems, thoughtfully built.</span>
      </div>
    </footer>
  );
}
