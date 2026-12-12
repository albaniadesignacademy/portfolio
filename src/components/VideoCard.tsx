import { getYouTubeId } from "../utils/youtube";
import { ActiveVideo } from "../types";
import PixelIcon from "./PixelIcon";

type Props = {
  /** Lets list items pass React's key; the project has no @types/react to declare it */
  key?: string;
  video: ActiveVideo;
  creator?: string;
  /** Video length, e.g. "2:27"; shown in the timecode chip */
  duration?: string;
  onSelect: (video: ActiveVideo) => void;
};

export default function VideoCard({ video, creator, duration, onSelect }: Props) {
  const id = getYouTubeId(video.youtubeId);
  const vertical = video.ratio === "9:16";

  return (
    <article className="group">
      {/* Hovering a video "selects the clip": monitor corner brackets snap on around it */}
      <div className="px-select">
        <button
          type="button"
          onClick={() => onSelect(video)}
          aria-label={`Play ${video.title}`}
          className={`relative block w-full overflow-hidden border-2 border-line bg-ink-2 transition-[border-color] duration-150 ease-[steps(2,end)] group-hover:border-ink focus-visible:outline-none cursor-pointer ${
            vertical ? "aspect-[9/16]" : "aspect-video"
          }`}
        >
          <img
            src={`https://i.ytimg.com/vi/${id}/${vertical ? "oar2" : "hqdefault"}.jpg`}
            onError={(e) => {
              const img = e.currentTarget;
              if (!img.src.includes("hqdefault")) img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
            }}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover brightness-[0.78] transition-[filter] duration-200 ease-[steps(3,end)] group-hover:brightness-100"
          />
          {/* Timecode chip, like the monitor readout in the hero: play arrow + length. Lights up when the clip is selected. */}
          <span className="font-pixel absolute bottom-3 left-3 flex items-center gap-2 bg-ink px-2.5 pt-[7px] pb-[5px] text-paper transition-colors duration-150 ease-[steps(2,end)] group-hover:bg-accent group-hover:text-accent-ink">
            <PixelIcon
              name="playSmall"
              className="-mt-0.5 text-accent transition-colors duration-150 ease-[steps(2,end)] group-hover:text-accent-ink"
            />
            {duration || "Play"}
          </span>
        </button>
      </div>

      <div className="mt-5">
        <h3 className="text-base font-semibold tracking-tight text-paper">{video.title}</h3>
        {creator && (
          <p className="mt-1 text-sm text-faint">
            Footage: <span className="text-mute">@{creator}</span>
          </p>
        )}
        <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-mute">{video.description}</p>
      </div>
    </article>
  );
}
