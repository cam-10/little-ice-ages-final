import { introVideo } from "../../content";
import { StatusBadge } from "../ui/Badges";
import { WithPlaceholders } from "../ui/Placeholder";
import { TranscriptToggle, VideoPlayer } from "../videos/VideoPlayer";

/** The full-class introduction video on the homepage. Configured in src/content/introVideo.ts. */
export function IntroVideoSection() {
  const v = introVideo;
  return (
    <section aria-labelledby="intro-video-title" className="border-t border-paper-3">
      <div className="container-wide grid grid-cols-[minmax(0,1fr)] gap-8 py-14 lg:grid-cols-[1.6fr_1fr] lg:items-center">
        <VideoPlayer
          video={v.video}
          title={v.title}
          poster={v.poster}
          captions={v.captions}
          placeholder={{ heading: "Our class introduction video will appear here.", text: "The video is being produced by the class and will be added soon." }}
        />
        <div>
          <div className="eyebrow text-sage-ink">Class video</div>
          <h2 id="intro-video-title" className="mt-2 text-3xl leading-tight">
            {v.heading}
          </h2>
          <p className="mt-3 text-[15.5px] leading-relaxed text-text-muted">{v.intro}</p>
          <div className="mt-3 space-y-1.5 text-[13px] text-text-muted">
            {v.durationLabel && <p>Length: {v.durationLabel}</p>}
            {v.credit && (
              <p>
                <WithPlaceholders text={v.credit} />
              </p>
            )}
            {v.video.type !== "placeholder" && <StatusBadge value={v.status} />}
          </div>
          {v.transcriptUrl && (
            <div className="mt-3">
              <TranscriptToggle url={v.transcriptUrl} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
