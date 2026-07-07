import { motion } from "motion/react";
import { Play } from "lucide-react";
import { ShortVideo } from "../types";
import { useCursorEvents } from "./CustomCursor";

export const SHORT_PROJECTS: ShortVideo[] = [
  {
    id: "short-1",
    title: "TikTok-ready clip",
    description: "This clip was edited out of a VOD. The funny moments were extracted independently, and the memes or added effects were all my personal ideas.",
    views: "18.4M Views",
    category: "Product Hook",
    youtubeId: "Sg_GleFqU7M",
    styleTags: ["Kinetic Typography", "Whip Pans", "Phonk Wave SFX"],
    aspectRatio: "9:16",
    creator: "vanillamace",
  },
  {
    id: "short-2",
    title: "Cyberpunk Nightfall",
    description: "Vibrant Tokyo street travel log focusing on neon color grading mask maps, analog luma transitions, and deep binaural ASMR.",
    views: "12.1M Views",
    category: "Urban Cinematic",
    youtubeId: "p_6q1M1jLhI",
    styleTags: ["Binaural Audio", "Cyan/Pink Grade", "Speed LUTS"],
    aspectRatio: "9:16",
    creator: "tokyotravel",
  },
  {
    id: "short-3",
    title: "Minimalist Brewing ASMR",
    description: "Relaxing micro cut loop capturing fresh espresso texture. Designed with pristine high contrast values and close-up audio gains.",
    views: "9.5M Views",
    category: "ASMR Lifestyle",
    youtubeId: "e9u0S0I0B5Y",
    styleTags: ["High Gain Audio", "Natural Grading", "Macro Stills"],
    aspectRatio: "9:16",
    creator: "brewmaster",
  },
];

export default function ShortFormGallery({
  projects,
  onSelectVideo,
}: {
  projects: ShortVideo[];
  onSelectVideo: (video: {
    id: string;
    youtubeId: string;
    title: string;
    description: string;
    ratio: "9:16" | "16:9";
    client?: string;
  }) => void;
 }) {
  const embedCursorProps = useCursorEvents("embed");

  return (
    <section id="shorts" className="relative px-4 py-24 md:px-8 bg-black">
      <div className="mx-auto max-w-5xl">
        {/* Section Header */}
        <div className="text-center mb-16 space-y-4">
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            className="font-display text-2xl font-black tracking-tight text-white md:text-4xl"
          >
            Short-Form Videos
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            className="mx-auto max-w-md text-xs text-slate-400 font-light leading-relaxed"
          >
            These are examples of short-form videos I have edited. The credit for the original clips goes fully to the original creators.
          </motion.p>
        </div>

        {/* 3 Video Grid Layout (Strictly 3 tiles max) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {projects.map((project, idx) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 30,
                delay: idx * 0.1,
              }}
              className="liquid-glass rounded-[24px] p-4 flex flex-col justify-between shadow-2xl relative group video-card-glow-container"
            >
              {/* Aspect Ratio 9:16 Frame */}
              <div className="relative aspect-[9/16] w-full rounded-[18px] overflow-hidden border border-white/10 bg-black flex items-center justify-center video-card-glow cursor-pointer">
                {/* Beautiful high-res YouTube static thumbnail with hardware-accelerated scale zoom on hover */}
                <img
                  src={`https://img.youtube.com/vi/${project.youtubeId}/hqdefault.jpg`}
                  alt={project.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />

                {/* Ambient dark tint overlay */}
                <div className="absolute inset-0 bg-black/35 group-hover:bg-black/15 transition-colors duration-300 z-10" />

                {/* Elegant Play icon overlay that slightly pulses/pops */}
                <div className="absolute inset-0 flex items-center justify-center z-20">
                  <motion.div
                    whileHover={{ scale: 1.15 }}
                    className="h-12 w-12 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-lg group-hover:bg-emerald-500 group-hover:border-emerald-400 group-hover:shadow-emerald-500/30 transition-all duration-300"
                  >
                    <Play className="h-5 w-5 text-white group-hover:text-black group-hover:fill-black fill-white ml-0.5" />
                  </motion.div>
                </div>

                {/* Crucial transparent mouse projection overlay shield */}
                <div
                  className="absolute inset-0 z-30 bg-transparent rounded-[18px]"
                  onClick={() =>
                    onSelectVideo({
                      id: project.id,
                      youtubeId: project.youtubeId,
                      title: project.title,
                      description: project.description,
                      ratio: "9:16",
                      client: "Shortform Reel",
                    })
                  }
                  {...embedCursorProps}
                />
              </div>

              {/* Title descriptions beneath */}
              <div className="mt-4 space-y-2.5">
                <div className="space-y-1.5 text-left">
                  {/* Creator Pill Tag */}
                  {project.creator && (
                    <div className="flex">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-bold font-mono tracking-wider bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                        @{project.creator}
                      </span>
                    </div>
                  )}
                  
                  <h3 className="font-display text-sm font-bold text-white tracking-wide">
                    {project.title}
                  </h3>
                  <p className="text-[11px] text-slate-400 font-light leading-relaxed line-clamp-2">
                    {project.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
