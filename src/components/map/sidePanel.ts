/**
 * Shared frame for the panels that open over the right edge of the map (the
 * volcano overview and the regional-impact blurbs), so switching from one to
 * the other doesn't make the panel jump in size. A bottom sheet on small screens.
 */
export const sidePanelClass =
  "animate-fade-in pointer-events-auto absolute inset-x-2 bottom-2 z-20 flex max-h-[64%] flex-col rounded-2xl border border-paper-3 bg-surface shadow-lg md:inset-x-auto md:top-3 md:right-3 md:bottom-3 md:max-h-none md:w-[380px]";
