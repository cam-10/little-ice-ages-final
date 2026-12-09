import type { ContentStatus } from "./common";

export type VideoSource =
  /** A video file in /public (MP4 or WebM), e.g. "content/intro-video/class-introduction.mp4". */
  | { type: "file"; src: string; mimeType?: "video/mp4" | "video/webm" }
  /** A YouTube video. Use the 11-character ID from the URL (youtube.com/watch?v=<ID>). */
  | { type: "youtube"; videoId: string; startSeconds?: number }
  /** Another embeddable URL (e.g. Vimeo player URL). Set embeddable:false to show a link instead. */
  | { type: "external"; url: string; embeddable?: boolean }
  /** No video yet — shows a clear placeholder. */
  | { type: "placeholder" };

export interface CaptionTrack {
  /** WebVTT file path, e.g. "content/intro-video/class-introduction.en.vtt". */
  src: string;
  /** Language code, e.g. "en". */
  srclang: string;
  label: string;
  default?: boolean;
}

/** The full-class introduction video on the homepage (src/content/introVideo.ts). */
export interface IntroVideoConfig {
  /** Section heading. */
  heading: string;
  /** Short introductory paragraph shown beside/under the video. */
  intro?: string;
  /** Accessible title of the video itself. */
  title: string;
  video: VideoSource;
  /** Optional poster/thumbnail image path (shown before playback). */
  poster?: string;
  captions?: CaptionTrack[];
  /** Optional plain-text transcript file. */
  transcriptUrl?: string;
  /** e.g. "Produced by the students of …". */
  credit?: string;
  durationLabel?: string;
  status: ContentStatus;
}
