import { motion } from "motion/react";
import { Play } from "lucide-react";
import { LongVideo } from "../types";
import { useCursorEvents } from "./CustomCursor";
import { getYouTubeId } from "../utils/youtube";

export const LONG_PROJECTS: LongVideo[] = [
  {
    id: "long-1",
    title: "Gaming Video featuring a second person",
    description: "This is a gaming video, edited from a plain VOD of a stream, where all effects, changes and added content was made by me.",
    youtubeId: "https://www.youtube.com/embed/33IDz7utJjs?si=jo_sTg9JgNxyuU3l",
    client: "LONG-FORM GAMING",
    duration: "5:05",
    category: "Gaming Video",
    tags: ["Color Science", "Kinetic Typography", "3D Tracking"],
    creator: "vanillamace",
  },
  {
    id: "long-2",
    title: "Placeholder Video",
    description: "This is a placeholder slot for a future long-form video. Content will appear here soon.",
    youtubeId: "",
    client: "Placeholder",
    duration: "Placeholder",
    category: "Placeholder",
    tags: ["Placeholder"],
    creator: "Placeholder",
  },
  {
    id: "long-3",
    title: "Placeholder Video",
    description: "This is a placeholder slot for a future long-form video. Content will appear here soon.",
    youtubeId: "",
    client: "Placeholder",
    duration: "Placeholder",
    category: "Placeholder",
    tags: ["Placeholder"],
    creator: "Placeholder",
  },
];

export default function LongFormGallery({
  projects,
  onSelectVideo,
}: {
  projects: LongVideo[];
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
    <section id="work" className="relative px-4 py-24 md:px-8 bg-black">
      <div className="mx-auto max-w-7xl">
        {/* Header Title */}
        <div className="text-center mb-16 space-y-4">
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            className="font-display text-2xl font-black tracking-tight text-white md:text-4xl"
          >
            Long-Form Videos
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            className="mx-auto max-w-xl text-xs text-slate-400 font-light leading-relaxed"
          >
            These are examples of Long-Form Videos I have personally edited. All credit for the clips goes to the original creators.
          </motion.p>
        </div>

        {/* 16:9 Grid layout (Larger tiles across desktop and tablet with max-w-7xl and gap-10) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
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
              <div className="space-y-4">
                {/* 16:9 Aspect Ratio Container */}
                <div className="relative aspect-[16/9] w-full rounded-[16px] overflow-hidden border border-white/10 bg-black video-card-glow flex items-center justify-center">
                  {/* High-res static YouTube thumbnail with scale zoom transition on hover */}
                  {project.youtubeId ? (
                    <img
                      src={`https://img.youtube.com/vi/${getYouTubeId(project.youtubeId)}/hqdefault.jpg`}
                      alt={project.title}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="absolute inset-0 w-full h-full bg-gradient-to-b from-zinc-900 to-black flex flex-col items-center justify-center p-4">
                      <span className="font-display font-black text-[10px] tracking-widest text-zinc-600 uppercase">
                        Placeholder
                      </span>
                    </div>
                  )}

                  {/* Clean tint overlay */}
                  <div className="absolute inset-0 bg-black/35 group-hover:bg-black/15 transition-colors duration-300 z-10" />

                  {/* Elegant Play icon overlay matching the short-form gallery */}
                  <div className="absolute inset-0 flex items-center justify-center z-20">
                    <motion.div
                      whileHover={{ scale: 1.15 }}
                      className="h-12 w-12 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-lg group-hover:bg-emerald-500 group-hover:border-emerald-400 group-hover:shadow-emerald-500/30 transition-all duration-300"
                    >
                      <Play className="h-5 w-5 text-white group-hover:text-black group-hover:fill-black fill-white ml-0.5" />
                    </motion.div>
                  </div>

                  {/* Absolute protective transparent mouse shield with rounding */}
                  <div
                    className="absolute inset-0 z-30 bg-transparent rounded-[16px]"
                    onClick={() =>
                      onSelectVideo({
                        id: project.id,
                        youtubeId: getYouTubeId(project.youtubeId),
                        title: project.title,
                        description: project.description,
                        ratio: "16:9",
                        client: project.client,
                      })
                    }
                    {...embedCursorProps}
                  />
                </div>

                {/* Info Details */}
                <div className="text-left space-y-2">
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
