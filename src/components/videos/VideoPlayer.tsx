import { useEffect, useRef, useState } from "react";
import { ExternalLink, FileText, PlayCircle } from "lucide-react";
import type { CaptionTrack, VideoSource } from "../../types/video";
import { assetUrl } from "../../lib/assets";
import { placeholderBox, placeholderText } from "../ui/Placeholder";

/** Calm stand-in shown until the real video is attached. */
export function VideoPlaceholder({ heading, text }: { heading: string; text?: string }) {
  return (
    <div className={`${placeholderBox} flex aspect-video w-full flex-col items-center justify-center px-6 text-center`}>
      <PlayCircle size={40} strokeWidth={1.3} className="mb-3 text-amber" aria-hidden />
      <p className="font-serif text-xl text-text-muted">{heading}</p>
      {text && <p className={`mt-1.5 max-w-md text-[13.5px] ${placeholderText}`}>{text}</p>}
    </div>
  );
}

/**
 * Responsive 16:9 player for a local MP4/WebM file, a YouTube embed or another
 * embeddable URL. Unmounting removes the player, which stops playback.
 */
export function VideoPlayer({
  video,
  title,
  poster,
  captions,
  placeholder,
}: {
  video: VideoSource;
  title: string;
  poster?: string;
  captions?: CaptionTrack[];
  placeholder: { heading: string; text?: string };
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const key = video.type === "file" ? video.src : video.type === "youtube" ? video.videoId : video.type === "external" ? video.url : "placeholder";

  useEffect(() => {
    const el = videoRef.current;
    setFailed(false);
    return () => el?.pause();
  }, [key]);

  if (video.type === "placeholder") return <VideoPlaceholder {...placeholder} />;

  if (video.type === "file") {
    if (failed)
      return (
        <div role="alert" className="flex aspect-video items-center justify-center rounded-2xl border border-paper-3 bg-paper-2 p-4 text-center text-[13px] text-warn">
          The video file could not be loaded ({video.src}). Check the file path and format (MP4 / WebM).
        </div>
      );
    return (
      <video
        ref={videoRef}
        key={key}
        controls
        // Hides "Download" and "Playback speed" from the player's ⋮ menu (Chrome, Edge). Captions, when a
        // track is given, stay available. This does not stop a determined visitor saving the file.
        controlsList="nodownload noplaybackrate"
        preload="metadata"
        playsInline
        poster={poster ? assetUrl(poster) : undefined}
        className="aspect-video w-full rounded-2xl bg-black"
        onError={() => setFailed(true)}
        aria-label={title}
      >
        {/* Without a poster image, "#t=0.001" makes browsers (iOS Safari included) show the first frame before playing. */}
        <source src={assetUrl(video.src) + (poster ? "" : "#t=0.001")} type={video.mimeType ?? (video.src.toLowerCase().endsWith(".webm") ? "video/webm" : "video/mp4")} />
        {captions?.map((c) => (
          <track key={c.src} kind="captions" src={assetUrl(c.src)} srcLang={c.srclang} label={c.label} default={c.default} />
        ))}
        Your browser cannot play this video.
      </video>
    );
  }

  if (video.type === "youtube") {
    const params = new URLSearchParams({ rel: "0", modestbranding: "1", cc_load_policy: "1" });
    if (video.startSeconds) params.set("start", String(video.startSeconds));
    return (
      <iframe
        key={key}
        className="aspect-video w-full rounded-2xl bg-black"
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.videoId)}?${params}`}
        title={title}
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    );
  }

  if (video.embeddable === false)
    return (
      <div className="flex aspect-video flex-col items-center justify-center gap-3 rounded-2xl border border-paper-3 bg-paper-2 p-4 text-center">
        <p className="text-[13px] text-text-muted">This video is hosted on another site and cannot be embedded.</p>
        <a href={video.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-sm bg-sky px-4 py-2 text-sm text-white">
          Watch on the original site <ExternalLink size={14} aria-hidden />
        </a>
      </div>
    );
  return (
    <iframe key={key} className="aspect-video w-full rounded-2xl bg-black" src={video.url} title={title} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
  );
}

/** Loads and shows a plain-text transcript on demand. */
export function TranscriptToggle({ url }: { url: string }) {
  const [text, setText] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = async () => {
    setOpen((o) => !o);
    if (text !== null || error) return;
    try {
      const res = await fetch(assetUrl(url));
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setText(await res.text());
    } catch (e) {
      setError(`Transcript could not be loaded (${(e as Error).message}).`);
    }
  };

  return (
    <div>
      <button type="button" onClick={toggle} aria-expanded={open} className="link inline-flex items-center gap-1.5 text-[13px]">
        <FileText size={14} aria-hidden /> {open ? "Hide transcript" : "Show transcript"}
      </button>
      {open && (
        <div className="scrollbar-thin mt-2 max-h-48 overflow-y-auto rounded-lg border border-paper-3 bg-paper-2 p-3 text-[13px] leading-relaxed whitespace-pre-wrap">
          {error ?? text ?? "Loading…"}
        </div>
      )}
    </div>
  );
}
