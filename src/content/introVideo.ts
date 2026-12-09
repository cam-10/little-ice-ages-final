import type { IntroVideoConfig } from "../types/video";

/**
 * FULL-CLASS INTRODUCTION VIDEO — shown on the homepage.
 * See docs/ADDING_INTRO_VIDEO.md.
 *
 * To publish the real video, replace `video` with ONE of:
 *   { type: "file", src: "content/intro-video/class-introduction.mp4" }   // file in public/content/intro-video/
 *   { type: "youtube", videoId: "XXXXXXXXXXX" }                            // 11-character YouTube ID
 * then set status to "reviewed".
 */
const introVideo: IntroVideoConfig = {
  heading: "Introduction to Little Ice Ages",
  intro:
    "Our class introduces the exhibit: how a large eruption can change the atmosphere, how scientists read climate records from centuries ago, and why linking an eruption to events on the ground needs careful evidence.",
  title: "Little Ice Ages — class introduction",
  // Shows its first frame until played (no separate poster image).
  video: { type: "file", src: "content/intro-video/class-introduction.mp4" },
  poster: undefined,
  captions: [{ src: "content/intro-video/class-introduction.en.vtt", srclang: "en", label: "English" }],
  transcriptUrl: undefined,
  credit: "Produced by the students of HIST 0798.",
  status: "draft",
};

export default introVideo;
