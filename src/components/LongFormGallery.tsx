import { ActiveVideo, LongVideo } from "../types";
import VideoCard from "./VideoCard";

export const LONG_PROJECTS: LongVideo[] = [
  {
    id: "long-1",
    title: "Gaming Video featuring a second person",
    description:
      "This is a gaming video, edited from a plain VOD of a stream, where all effects, changes and added content was made by me.",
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
  onSelectVideo: (video: ActiveVideo) => void;
}) {
  if (projects.length === 0) return null;

  return (
    <section id="long-form" className="scroll-mt-20 border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-24 md:px-10 md:py-32">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
          <h2 className="text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-none tracking-[-0.035em] text-paper">
            Long-form
          </h2>
          <p className="font-pixel text-faint">16:9 · Widescreen</p>
        </div>
        <p className="mt-5 max-w-[60ch] text-[15px] leading-relaxed text-mute">
          Examples of long-form videos I have edited. All credit for the clips goes to the original creators.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2">
          {projects.map((p) => (
            <VideoCard
              key={p.id}
              creator={p.creator}
              meta={p.duration}
              onSelect={onSelectVideo}
              video={{ id: p.id, youtubeId: p.youtubeId, title: p.title, description: p.description, ratio: "16:9" }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
