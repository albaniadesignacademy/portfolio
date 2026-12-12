import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import Hero from "./components/Hero";
import ShortFormGallery, { SHORT_PROJECTS } from "./components/ShortFormGallery";
import LongFormGallery, { LONG_PROJECTS } from "./components/LongFormGallery";
import Contact from "./components/Contact";
import { ActiveVideo } from "./types";
import { getYouTubeId } from "./utils/youtube";
import PixelIcon from "./components/PixelIcon";

// Stepped easing: interface motion ticks like the 24 fps hero timeline
const steps = (n: number) => (t: number) => Math.floor(t * n) / n;

// Empty slots in the data files stay hidden until a video link is filled in
const shortVideos = SHORT_PROJECTS.filter((v) => v.youtubeId.trim());
const longVideos = LONG_PROJECTS.filter((v) => v.youtubeId.trim());

const NAV_LINKS = [
  { id: "shorts", label: "Short-form" },
  { id: "long-form", label: "Long-form" },
  { id: "contact", label: "Contact" },
];

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeVideo, setActiveVideo] = useState<ActiveVideo | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Video modal: Escape closes it, focus moves to the close button, page stops scrolling behind it
  useEffect(() => {
    if (!activeVideo) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setActiveVideo(null);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [activeVideo]);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setMobileMenuOpen(false);
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-ink text-paper">
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color] duration-300 ${
          scrolled || mobileMenuOpen ? "border-b border-line bg-ink/90 backdrop-blur-md" : "border-b border-transparent"
        }`}
      >
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:h-20 md:px-10">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="text-lg font-extrabold tracking-[-0.02em] text-paper cursor-pointer"
          >
            Frenki
            <span className="px-dot" />
          </button>

          <ul className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <button
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  className="px-link px-link-quiet font-pixel text-mute"
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="-mr-2 flex h-10 w-10 items-center justify-center text-paper transition-colors duration-150 ease-[steps(2,end)] [clip-path:var(--px-corners)] hover:bg-ink-3 md:hidden cursor-pointer"
          >
            <PixelIcon name={mobileMenuOpen ? "close" : "menu"} px={3} />
          </button>
        </nav>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.ul
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: steps(4) }}
              className="overflow-hidden px-5 md:hidden"
            >
              {NAV_LINKS.map((link) => (
                <li key={link.id} className="border-t border-line">
                  <button
                    type="button"
                    onClick={() => scrollToSection(link.id)}
                    className="font-pixel flex w-full items-center justify-between py-5 text-left text-paper cursor-pointer"
                  >
                    {link.label}
                    <PixelIcon name="arrowRight" className="text-faint" />
                  </button>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </header>

      <main>
        <Hero
          onViewWork={() => scrollToSection(shortVideos.length ? "shorts" : "long-form")}
          onContact={() => scrollToSection("contact")}
        />

        <ShortFormGallery projects={shortVideos} onSelectVideo={setActiveVideo} />
        <LongFormGallery projects={longVideos} onSelectVideo={setActiveVideo} />

        <Contact />
      </main>

      <AnimatePresence>
        {activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: steps(3) }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/95 p-4"
            role="dialog"
            aria-modal="true"
            aria-label={activeVideo.title}
          >
            <div className="absolute inset-0" onClick={() => setActiveVideo(null)} />

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.25, ease: steps(4) }}
              className="relative z-10 w-full"
              style={{
                maxWidth: activeVideo.ratio === "9:16" ? "min(380px, calc((100vh - 220px) * 9 / 16))" : "1000px",
              }}
            >
              <div className="mb-4 flex items-center justify-between gap-4">
                <h3 className="truncate text-base font-semibold text-paper">{activeVideo.title}</h3>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  aria-label="Close video"
                  className="flex h-10 w-10 shrink-0 items-center justify-center text-mute transition-colors duration-150 ease-[steps(2,end)] [clip-path:var(--px-corners)] hover:bg-ink-3 hover:text-paper cursor-pointer"
                >
                  <PixelIcon name="close" px={3} />
                </button>
              </div>

              <div
                className="px-select is-on relative w-full bg-ink-2"
                style={{ aspectRatio: activeVideo.ratio === "9:16" ? "9/16" : "16/9" }}
              >
                <iframe
                  className="absolute inset-0 h-full w-full border-0"
                  src={`https://www.youtube.com/embed/${getYouTubeId(activeVideo.youtubeId)}?autoplay=1&rel=0`}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-12 md:px-10">
          <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
            <p className="font-extrabold tracking-[-0.02em] text-paper">
              Frenki
              <span className="px-dot" />
            </p>
            <a href="mailto:xfrenki@proton.me" className="px-link text-sm text-mute">
              xfrenki@proton.me
            </a>
          </div>
          <div className="mt-8 border-t-2 border-dashed border-line pt-8">
            <p className="font-pixel text-faint">Disclaimer</p>
            <p className="mt-3 max-w-[75ch] text-[15px] leading-relaxed text-mute">
              None of the content shown on this website belongs to me. I edit these clips to showcase my post-production
              and editing skills. All credit goes to the original creators of the clips.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
