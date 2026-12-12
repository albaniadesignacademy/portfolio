import { ActiveVideo, ShortVideo } from "../types";
import VideoCard from "./VideoCard";

export const SHORT_PROJECTS: ShortVideo[] = [
  {
    id: "short-1",
    title: "TikTok-ready clip",
    description:
      "This clip was edited out of a VOD. The funny moments were extracted independently, and the memes or added effects were all my personal ideas.",
    views: "18.4M Views",
    category: "Product Hook",
    youtubeId: "https://youtu.be/Ca4Yx3tgWAs?si=6qhOZ3gGGgYSj8OC",
    styleTags: ["Kinetic Typography", "Whip Pans", "Phonk Wave SFX"],
    aspectRatio: "9:16",
    duration: "2:27",
    creator: "vanillamace",
  },
  {
    id: "short-2",
    title: "Placeholder Video",
    description: "This is a placeholder slot for a future short-form video. Content will appear here soon.",
    views: "Placeholder Views",
    category: "Placeholder",
    youtubeId: "",
    styleTags: ["Placeholder"],
    aspectRatio: "9:16",
    duration: "",
    creator: "Placeholder",
  },
  {
    id: "short-3",
    title: "Placeholder Video",
    description: "This is a placeholder slot for a future short-form video. Content will appear here soon.",
    views: "Placeholder Views",
    category: "Placeholder",
    youtubeId: "",
    styleTags: ["Placeholder"],
    aspectRatio: "9:16",
    duration: "",
    creator: "Placeholder",
  },
];

export default function ShortFormGallery({
  projects,
  onSelectVideo,
}: {
  projects: ShortVideo[];
  onSelectVideo: (video: ActiveVideo) => void;
}) {
  if (projects.length === 0) return null;

  return (
    <section id="shorts" className="scroll-mt-20 border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-24 md:px-10 md:py-32">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
          <h2 className="text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-none tracking-[-0.035em] text-paper">
            Short-form
          </h2>
          <p className="font-pixel text-faint">9:16 · Vertical</p>
        </div>
        <p className="mt-5 max-w-[60ch] text-[15px] leading-relaxed text-mute">
          Examples of short-form videos I have edited. All credit for the clips goes to the original creators.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-4 [&>*]:max-w-[280px] sm:[&>*]:max-w-none">
          {projects.map((p) => (
            <VideoCard
              key={p.id}
              creator={p.creator}
              duration={p.duration}
              onSelect={onSelectVideo}
              video={{ id: p.id, youtubeId: p.youtubeId, title: p.title, description: p.description, ratio: "9:16" }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
