/**
 * Shared frame for the panels that open over the right edge of the map (the
 * volcano overview and the regional-impact blurbs), so switching from one to
 * the other doesn't make the panel jump in size. On phones it is a sheet fixed to the
 * bottom of the screen (over the page, not squeezed inside the map), at the height
 * set by its grip (SheetGrip.tsx).
 */
export const sidePanelClass =
  "animate-fade-in pointer-events-auto fixed inset-x-0 bottom-0 z-[80] flex max-h-[var(--sheet-h,72vh)] flex-col transition-[max-height] duration-200 ease-out motion-reduce:transition-none rounded-t-2xl border border-paper-3 bg-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(0,0,0,0.12)] md:absolute md:inset-x-auto md:top-3 md:right-3 md:bottom-3 md:z-20 md:max-h-none md:w-[380px] xl:w-[440px] md:rounded-2xl md:pb-0 md:shadow-lg";
