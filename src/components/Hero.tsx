import { motion, useReducedMotion } from "motion/react";
import PixelReel from "./PixelReel";
import PixelIcon from "./PixelIcon";

// Stepped easing so the entrance ticks like the 24 fps timeline instead of gliding
const steps = (n: number) => (t: number) => Math.floor(t * n) / n;

export default function Hero({ onViewWork, onContact }: { onViewWork: () => void; onContact: () => void }) {
  const reduce = useReducedMotion();
  // Skip the entrance when reduced motion is on or the tab loaded in the background, so content never sits hidden
  const still = reduce || document.visibilityState !== "visible";

  return (
    <section className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-x-14 gap-y-14 px-5 pt-32 pb-20 md:px-10 md:pt-40 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pb-28">
      <div>
        {/* The name is wiped on in 8 hard steps, like a title revealed frame by frame */}
        <motion.h1
          initial={still ? false : { clipPath: "inset(0 100% 0 0)" }}
          animate={{ clipPath: "inset(0 0% 0 0)" }}
          transition={{ duration: 0.5, ease: steps(8) }}
          className="text-[clamp(3.5rem,11vw,6rem)] font-extrabold leading-[0.9] tracking-[-0.04em] text-paper"
        >
          Frenki
        </motion.h1>

        <motion.div
          initial={still ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, ease: steps(3), delay: 0.2 }}
        >
          <p className="mt-5 text-xl font-medium tracking-tight text-accent md:text-2xl">
            Video editor &amp; motion designer
          </p>
          <p className="mt-6 max-w-[46ch] text-base leading-relaxed text-mute md:text-[17px]">
            I edit short-form and long-form videos: gaming, cinematic, vlogs, and clips cut from longer VODs. I also
            make motion design such as stream animations, intros and outros. 3+ years in Premiere Pro, 1 year in After
            Effects.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <button type="button" onClick={onViewWork} className="px-btn">
              <span className="px-btn-face font-pixel">
                See my work
                <PixelIcon name="arrowRight" className="px-nudge" />
              </span>
            </button>
            <button type="button" onClick={onContact} className="px-link font-pixel text-paper">
              Contact me
            </button>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={still ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, ease: steps(4), delay: 0.3 }}
      >
        <PixelReel />
      </motion.div>
    </section>
  );
}
