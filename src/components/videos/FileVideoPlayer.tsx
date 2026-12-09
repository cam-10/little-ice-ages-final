import { useCallback, useEffect, useRef, useState } from "react";
import {
  Captions,
  Maximize,
  Minimize,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { CaptionTrack } from "../../types/video";
import { assetUrl } from "../../lib/assets";

/** m:ss */
function clock(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

const barButton =
  "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white";

/**
 * Player for a video file with the site's own simple controls: play/pause, time,
 * progress, mute, captions on/off and full screen. Using our own controls (rather than
 * the browser's) leaves out the browser's ⋮ menu, so there is no Download,
 * Playback speed or Picture-in-picture, and captions are a single on/off button.
 * Captions are drawn by the page, so they also show in full screen.
 */
export function FileVideoPlayer({
  src,
  type,
  title,
  poster,
  captions,
  onError,
}: {
  src: string;
  type: string;
  title: string;
  poster?: string;
  captions?: CaptionTrack[];
  onError: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [captionsOn, setCaptionsOn] = useState(
    Boolean(captions?.some((c) => c.default)),
  );
  const [cue, setCue] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  const [controlsShown, setControlsShown] = useState(true);
  const track = captions?.find((c) => c.default) ?? captions?.[0];

  // The caption track stays "hidden": the browser keeps it in time, and the page draws the text.
  useEffect(() => {
    const v = videoRef.current;
    const t = v?.textTracks[0];
    if (!t) return;
    t.mode = "hidden";
    const onCue = () => {
      const active = t.activeCues ? [...t.activeCues] : [];
      setCue(active.map((c) => (c as VTTCue).text).join("\n"));
    };
    t.addEventListener("cuechange", onCue);
    return () => t.removeEventListener("cuechange", onCue);
  }, [track?.src]);

  useEffect(() => {
    const onChange = () =>
      setFullscreen(document.fullscreenElement === wrapRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // While playing, the bar hides after a moment without pointer or keyboard activity.
  const wake = useCallback(() => {
    setControlsShown(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      if (
        videoRef.current &&
        !videoRef.current.paused &&
        !wrapRef.current?.matches(":focus-within")
      )
        setControlsShown(false);
    }, 2500);
  }, []);
  useEffect(() => () => window.clearTimeout(hideTimer.current), []);
  const barVisible = controlsShown || !playing;

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused || v.ended) void v.play().catch(() => {});
    else v.pause();
    wake();
  };

  const toggleFullscreen = () => {
    const wrap = wrapRef.current;
    const v = videoRef.current as
      (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (document.fullscreenElement)
      void document.exitFullscreen().catch(() => {});
    else if (wrap?.requestFullscreen)
      void wrap.requestFullscreen().catch(() => {});
    // iPhone Safari can only put the video itself in full screen (it then shows its own controls).
    else v?.webkitEnterFullscreen?.();
  };

  return (
    <div
      ref={wrapRef}
      className={`group relative w-full overflow-hidden bg-black ${fullscreen ? "flex h-full items-center" : "aspect-video rounded-sm"}`}
      onPointerMove={wake}
      onFocus={wake}
      onKeyDown={wake}
    >
      <video
        ref={videoRef}
        preload="metadata"
        playsInline
        disablePictureInPicture
        poster={poster}
        className="h-full w-full"
        aria-label={title}
        onClick={togglePlay}
        onPlay={() => {
          setPlaying(true);
          setStarted(true);
          wake();
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        onError={onError}
      >
        <source src={src} type={type} onError={onError} />
        {track && (
          <track
            kind="captions"
            src={assetUrl(track.src)}
            srcLang={track.srclang}
            label={track.label}
          />
        )}
        Your browser cannot play this video.
      </video>

      {/* Large play button over the first frame before the video has been started. */}
      {!started && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label="Play video"
          className="absolute top-1/2 left-1/2 z-10 inline-flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-sm bg-black/60 text-white transition-colors hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-white"
        >
          <Play size={26} fill="currentColor" aria-hidden />
        </button>
      )}

      {captionsOn && cue && (
        <div
          className={`pointer-events-none absolute inset-x-0 flex justify-center px-4 transition-[bottom] duration-200 motion-reduce:transition-none ${barVisible ? "bottom-[70px]" : "bottom-4"}`}
          aria-live="off"
        >
          <span className="bg-black/75 px-2 py-0.5 text-center font-sans text-[clamp(12px,2.6vw,18px)] leading-snug whitespace-pre-line text-white">
            {cue}
          </span>
        </div>
      )}

      <div
        className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-black/0 px-2 pt-3 pb-1 font-sans text-[12px] text-white transition-opacity duration-200 motion-reduce:transition-none ${
          barVisible ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="px-1 pb-1">
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(time, duration || 0)}
            onChange={(e) => {
              const v = videoRef.current;
              if (v) v.currentTime = Number(e.target.value);
            }}
            aria-label="Position in video"
            aria-valuetext={`${clock(time)} of ${clock(duration)}`}
            className="block h-1 w-full cursor-pointer accent-white"
          />
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            className={barButton}
            onClick={togglePlay}
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? (
              <Pause size={17} fill="currentColor" aria-hidden />
            ) : (
              <Play size={17} fill="currentColor" aria-hidden />
            )}
          </button>
          <span className="mr-auto pl-1 tabular-nums" aria-hidden>
            {clock(time)} / {clock(duration)}
          </span>
          <button
            type="button"
            className={barButton}
            onClick={() => {
              const v = videoRef.current;
              if (v) v.muted = !v.muted;
            }}
            aria-label={muted ? "Unmute" : "Mute"}
          >
            {muted ? (
              <VolumeX size={17} aria-hidden />
            ) : (
              <Volume2 size={17} aria-hidden />
            )}
          </button>
          {track && (
            <button
              type="button"
              className={`${barButton} ${captionsOn ? "bg-white/20" : "opacity-80"}`}
              onClick={() => setCaptionsOn((on) => !on)}
              aria-label="Captions"
              aria-pressed={captionsOn}
              title={captionsOn ? "Captions on" : "Captions off"}
            >
              <Captions size={18} aria-hidden />
            </button>
          )}
          <button
            type="button"
            className={barButton}
            onClick={toggleFullscreen}
            aria-label={fullscreen ? "Exit full screen" : "Full screen"}
          >
            {fullscreen ? (
              <Minimize size={16} aria-hidden />
            ) : (
              <Maximize size={16} aria-hidden />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
