# The class introduction video

The homepage has one section for the full-class introduction video. Until the video is
added, it shows a placeholder saying "Our class introduction video will appear here."

All settings are in **`src/content/introVideo.ts`**:

```ts
const introVideo: IntroVideoConfig = {
  heading: "Introduction to Volcanoes, Climate & Society",
  intro: "Short introductory paragraph shown beside the video.",
  title: "Volcanoes, Climate & Society — class introduction", // accessible name of the player
  video: { type: "placeholder" },                            // ← replace this
  poster: undefined,                                         // optional thumbnail
  captions: [],                                              // optional .vtt captions
  transcriptUrl: undefined,                                  // optional .txt transcript
  credit: "Produced by the students of [Course code].",
  durationLabel: "6 min",                                    // optional
  status: "demo-placeholder",                                // set to "reviewed" when final
};
```

## Option A — a video file in the site

1. Export as **MP4 (H.264 video, AAC audio)**. WebM also works. Aim for 1080p and under about
   100 MB. Larger files load slowly and some hosts (e.g. GitHub) limit file size.
2. Put it in `public/content/intro-video/`, e.g. `class-introduction.mp4`.
3. Set:

   ```ts
   video: { type: "file", src: "content/intro-video/class-introduction.mp4" },
   poster: "content/intro-video/poster.jpg",        // optional still image, 16:9
   ```

## Option B — YouTube (recommended for large files)

1. Upload to YouTube as **Public** or **Unlisted**, and add captions in YouTube Studio.
2. Copy the 11-character ID: `https://www.youtube.com/watch?v=AbCdEfGhIjK` → `AbCdEfGhIjK`.
3. Set:

   ```ts
   video: { type: "youtube", videoId: "AbCdEfGhIjK" },
   ```

## Captions and transcript (for video files)

Captions are a WebVTT file (`.vtt`) placed next to the video:

```
WEBVTT

00:00:00.000 --> 00:00:04.000
Welcome to Volcanoes, Climate & Society.
```

```ts
captions: [{ src: "content/intro-video/class-introduction.en.vtt", srclang: "en", label: "English", default: true }],
transcriptUrl: "content/intro-video/class-introduction-transcript.txt",
```

## Check

1. `npm run validate`. It checks that the file exists and that a YouTube ID is 11 characters.
2. Open the homepage: the video plays in a 16:9 player, captions can be turned on, and the
   transcript opens if you added one.

Only use footage, images and music the class has the right to use, and credit them.
