import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import BackgroundOrbs from "./components/BackgroundOrbs";
import CustomCursor, { useCursorEvents } from "./components/CustomCursor";
import Hero from "./components/Hero";
import ShortFormGallery, { SHORT_PROJECTS } from "./components/ShortFormGallery";
import LongFormGallery, { LONG_PROJECTS } from "./components/LongFormGallery";
import Contact from "./components/Contact";
import { Film, Menu, X } from "lucide-react";
import { ShortVideo, LongVideo } from "./types";
import { getYouTubeId } from "./utils/youtube";

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeVideo, setActiveVideo] = useState<{
    id: string;
    youtubeId: string;
    title: string;
    description: string;
    ratio: "9:16" | "16:9";
    client?: string;
  } | null>(null);

  // Load and manage configured video lists dynamically, with defaults falling back to original static arrays
  const [shortVideos, setShortVideos] = useState<ShortVideo[]>(() => {
    const saved = localStorage.getItem("valen_short_videos");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Map over saved to ensure placeholders are strictly synchronized with master, and first video uses correct ID
        return SHORT_PROJECTS.map((master, idx) => {
          if (idx === 0) {
            return {
              ...master,
              youtubeId: master.youtubeId,
            };
          }
          return master;
        });
      } catch (e) {
        console.error("Failed to parse saved short videos:", e);
      }
    }
    return [...SHORT_PROJECTS];
  });

  const [longVideos, setLongVideos] = useState<LongVideo[]>(() => {
    const saved = localStorage.getItem("valen_long_videos");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Map over saved to ensure placeholders are strictly synchronized with master, and first video uses correct ID
        return LONG_PROJECTS.map((master, idx) => {
          if (idx === 0) {
            return {
              ...master,
              youtubeId: master.youtubeId,
            };
          }
          return master;
        });
      } catch (e) {
        console.error("Failed to parse saved long videos:", e);
      }
    }
    return [...LONG_PROJECTS];
  });

  const handleSaveLinks = (updates: {
    shorts: { id: string; youtubeId: string }[];
    longs: { id: string; youtubeId: string }[];
  }) => {
    const updatedShorts = shortVideos.map((video) => {
      const match = updates.shorts.find((u) => u.id === video.id);
      return match ? { ...video, youtubeId: match.youtubeId } : video;
    });

    const updatedLongs = longVideos.map((video) => {
      const match = updates.longs.find((u) => u.id === video.id);
      return match ? { ...video, youtubeId: match.youtubeId } : video;
    });

    // Enforce first video preservation rule
    if (updatedShorts[0]) updatedShorts[0].youtubeId = SHORT_PROJECTS[0].youtubeId;
    if (updatedLongs[0]) updatedLongs[0].youtubeId = LONG_PROJECTS[0].youtubeId;

    setShortVideos(updatedShorts);
    setLongVideos(updatedLongs);

    localStorage.setItem("valen_short_videos", JSON.stringify(updatedShorts));
    localStorage.setItem("valen_long_videos", JSON.stringify(updatedLongs));
  };

  // Track page scroll coordinates to style navigation dynamically
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Smooth scroll handler targeting elements
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 80; // height of the navbar
      const elementPosition = element.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
      setMobileMenuOpen(false);
    }
  };

  const navCursorProps = useCursorEvents("link");

  return (
    <div className="relative min-h-screen selection:bg-emerald-500/30 selection:text-white overflow-hidden text-slate-100 font-sans bg-black">
      {/* 1. Fluid GPU-based Aurora Borealis Background */}
      <BackgroundOrbs />

      {/* 2. Glass Cursor Component */}
      <CustomCursor />

      {/* 3. Floating Floating Navbar (Liquid Capsule Layout) */}
      <header className="fixed top-0 inset-x-0 z-40 px-4 pt-4 md:px-8">
        <motion.nav
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className={`mx-auto max-w-5xl rounded-full border transition-all duration-300 ${
            scrolled
              ? "border-white/10 bg-black/55 shadow-[0_4px_30px_rgba(0,0,0,0.6)] py-3 px-6 backdrop-blur-[24px]"
              : "border-transparent bg-transparent py-4 px-4"
          } flex items-center justify-between`}
        >
          {/* Logo Brand Frame with Forest Green accent */}
          <div
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2 group cursor-pointer"
            {...navCursorProps}
          >
            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-emerald-600 via-emerald-400 to-teal-400 p-[1.5px] shadow-lg group-hover:rotate-12 transition-transform duration-500">
              <div className="h-full w-full rounded-full bg-black flex items-center justify-center">
                <Film className="h-3.5 w-3.5 text-emerald-400 group-hover:text-white transition-colors" />
              </div>
            </div>
            <div className="text-left">
              <span className="font-display text-xs font-black tracking-widest text-white group-hover:tracking-wider transition-all duration-300 uppercase">
                FRENKI
              </span>
              <span className="block font-mono text-[7px] text-emerald-400 font-bold uppercase tracking-widest leading-none">
                Video editor
              </span>
            </div>
          </div>

          {/* Nav pills links (Desktop only, now with optimized cursor triggers) */}
          <div className="hidden md:flex items-center gap-1">
            {[
              { id: "shorts", label: "short-form (9:16)" },
              { id: "work", label: "Long-form (16:9)" },
              { id: "contact", label: "Contact" },
            ].map((link) => (
              <button
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className="font-display text-[10px] font-bold tracking-widest text-[#d1d5db] hover:text-[#10b981] hover:bg-white/[0.04] px-4 py-2 rounded-full cursor-pointer transition-all uppercase nav-pill"
                {...navCursorProps}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Mobile Menu Icon */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-full bg-white/[0.04] border border-white/10 text-slate-200 hover:text-white hover:bg-white/[0.1] transition cursor-pointer"
            {...navCursorProps}
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </motion.nav>
      </header>

      {/* Mobile Drawer Menu Layer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed inset-x-0 top-20 mx-4 z-30 p-6 rounded-[24px] border border-white/10 bg-black/95 backdrop-blur-3xl shadow-2xl space-y-4 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {[
                { id: "shorts", label: "short-form (9:16)" },
                { id: "work", label: "Long-form (16:9)" },
                { id: "contact", label: "Contact" },
              ].map((link) => (
                <button
                  key={link.id}
                  onClick={() => scrollToSection(link.id)}
                  className="w-full text-left font-display text-xs font-bold tracking-wider text-[#d1d5db] hover:text-white px-4 py-3 rounded-xl hover:bg-white/[0.04] transition-all uppercase"
                  {...navCursorProps}
                >
                  {link.label}
                </button>
              ))}
            </div>

            <div className="border-t border-white/5 pt-4 flex justify-between items-center font-mono text-[8px] text-slate-500">
              <span>TIMELINE PIPELINE STATUS</span>
              <span className="text-emerald-400 font-bold">FPS: 60 [STABLE]</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Core Layout */}
      <main className="relative z-10 w-full overflow-hidden">
        {/* Hero Section */}
        <Hero
          onViewWork={() => scrollToSection("shorts")}
          onContact={() => scrollToSection("contact")}
        />

        {/* Short-Form Gallery */}
        <ShortFormGallery projects={shortVideos} onSelectVideo={setActiveVideo} />

        {/* Long-Form Gallery */}
        <LongFormGallery projects={longVideos} onSelectVideo={setActiveVideo} />

        {/* Contact Intake Form Section */}
        <Contact />
      </main>

      {/* Unified Liquid Lightbox Projection Modal */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl"
          >
            {/* Click-out screen shield trigger */}
            <div className="absolute inset-0 cursor-pointer" onClick={() => setActiveVideo(null)} />

            <motion.div
              initial={{ scale: 0.9, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 15 }}
              transition={{ type: "spring", stiffness: 450, damping: 32 }}
              className="relative w-full rounded-[28px] overflow-hidden border border-white/15 bg-black/95 shadow-2xl z-10 flex flex-col"
              style={{
                maxWidth: activeVideo.ratio === "9:16" ? "350px" : "850px",
              }}
            >
              {/* Header Controls (No close text, just elegant X icon top right as requested) */}
              <div className="flex justify-between items-center bg-black/40 p-4 border-b border-white/5 font-mono text-[10px]">
                <span className="text-white font-extrabold tracking-widest flex items-center gap-1.5 uppercase leading-none">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {activeVideo.client || "FRENKI VIDEO EDITOR"} // {activeVideo.ratio}
                </span>
                <button
                  onClick={() => setActiveVideo(null)}
                  className="text-slate-400 hover:text-white transition cursor-pointer p-1.5 rounded-full hover:bg-white/10 shrink-0"
                  {...navCursorProps}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Dynamic Aspect Ratio Framed Player */}
              <div
                className="relative w-full bg-black overflow-hidden flex items-center justify-center"
                style={{
                  aspectRatio: activeVideo.ratio === "9:16" ? "9/16" : "16/9",
                }}
              >
                {activeVideo.youtubeId ? (
                  <iframe
                    className="w-full h-full border-0 absolute inset-0"
                    src={`https://www.youtube.com/embed/${getYouTubeId(activeVideo.youtubeId)}?autoplay=1&mute=0&rel=0`}
                    title={activeVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-zinc-950/90 z-20">
                    <div className="h-14 w-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4">
                      <Film className="h-6 w-6 text-emerald-400" />
                    </div>
                    <h3 className="text-white font-display font-black text-xs uppercase tracking-widest mb-2">
                      Placeholder Slot
                    </h3>
                    <p className="text-[11px] text-slate-400 max-w-sm font-light leading-relaxed">
                      This is just a placeholder slot. Future content will appear here once uploaded.
                    </p>
                  </div>
                )}
              </div>

              {/* Informative Bio Details beneath */}
              <div className="p-5 bg-black border-t border-white/5 space-y-2 text-left">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-extrabold text-white tracking-wide">
                    {activeVideo.title}
                  </h3>
                  <span className="shrink-0 font-mono text-[8px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase">
                    {activeVideo.ratio}
                  </span>
                </div>
                <p className="text-[11px] font-light text-slate-300 leading-relaxed">
                  {activeVideo.description}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="relative border-t border-white/10 bg-black py-12 px-4 md:px-8 text-slate-500 font-mono text-[9px] sm:text-xs z-10 select-none">
        <div className="max-w-5xl mx-auto flex flex-col items-start gap-4">
          <div className="text-left space-y-2">
            <p className="text-slate-300 font-display font-black text-xs tracking-wider uppercase">
              Frenki // Video Editor
            </p>
            <p className="text-[9.5px] text-slate-500 leading-relaxed font-light max-w-2xl">
              Disclaimer: None of the content shown on this website belongs to me. I am simply editing these clips to showcase my post-production and editing skills. All credit goes to the original creators of the clips.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
