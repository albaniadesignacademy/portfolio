import { motion } from "motion/react";
import { Play, MessageSquare, ArrowRight } from "lucide-react";
import { useCursorEvents } from "./CustomCursor";
import TriangleMesh from "./TriangleMesh";

export default function Hero({
  onViewWork,
  onContact,
}: {
  onViewWork: () => void;
  onContact: () => void;
}) {
  const containerVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.1,
        type: "spring",
        stiffness: 400,
        damping: 30,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 400, damping: 30 },
    },
  };

  const cursorProps = useCursorEvents("link");

  return (
    <section
      id="hero-section"
      className="relative flex min-h-[92vh] flex-col items-center justify-center px-4 pt-24 pb-16 select-none md:px-8 overflow-visible"
    >
      {/* Interactive responsive staggered Triangle Mesh Background (OLED Black) */}
      <TriangleMesh />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-4xl z-10 text-center relative flex flex-col items-center"
      >
        {/* Content Box relative wrapper */}
        <div className="relative w-full max-w-2xl mt-12 overflow-visible">
          {/* Persona Name Tag above the tile */}
          <div className="text-center mb-6">
            <h2 className="font-display text-lg font-black text-emerald-300 tracking-[0.3em] uppercase drop-shadow-[0_0_15px_rgba(52,211,153,0.7)]">
              Frenki
            </h2>
          </div>

          {/* Floating Liquid Glass Bio & Menu Tile with generous premium paddings */}
          <motion.div
            variants={itemVariants}
            animate={{
              y: [-6, 6, -6],
            }}
            transition={{
              repeat: Infinity,
              duration: 8,
              ease: "easeInOut",
            }}
            className="liquid-glass mx-auto rounded-[28px] p-6 sm:p-10 pt-10 sm:pt-12 text-center shadow-2xl relative overflow-hidden z-10"
          >
            <div className="mt-4 space-y-6">
              {/* Striking Centered Headline */}
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl leading-[1.12]">
                Video Editor & <br />
                <span className="dynamic-glass-gradient-text font-extrabold">
                  Motion Designer
                </span>
              </h1>

              {/* Brief Bio */}
              <p className="mx-auto max-w-lg text-sm md:text-[15px] leading-relaxed text-[#ffffff] font-semibold font-display">
                Hello, I am a short-form and long-form video editor and motion designer. I have upwards of 3 years of experience in Premiere Pro and 1 year of experience with After Effects. I can edit gaming videos, cinematic videos, vlogs, or make clips out of longer videos/VODs. I can also generate Motion Design as per your requests, such as stream animations or intros/outros and more. Reach out to me if you're interested.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  onClick={onViewWork}
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-full dynamic-glass-gradient-bg font-display text-xs font-bold tracking-widest text-black shadow-lg shadow-emerald-950/40 hover:shadow-emerald-500/15 transition-all text-center uppercase cursor-pointer"
                  {...cursorProps}
                >
                  <Play className="h-3.5 w-3.5 fill-black stroke-none" />
                  EXPLORE WORK
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  onClick={onContact}
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white/[0.04] border border-white/10 hover:bg-white/[0.08] transition duration-200 font-display text-xs font-semibold tracking-widest text-[#f3f4f6] cursor-pointer"
                  {...cursorProps}
                >
                  <MessageSquare className="h-3.5 w-3.5 text-emerald-400" />
                  CONTACT ME
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
