// Scroll tuning shared by the scroll scenes. Phones get shorter pinned sections and less scrub lag,
// so a flick moves through a scene noticeably faster without skipping it.
export const isPhone = () => typeof window !== "undefined" && matchMedia("(max-width: 760px), (pointer: coarse)").matches;

/** Scroll length of a pinned scene, in % of the viewport. Phones use 55% of the desktop length. */
export const pinLen = (desktopPct: number) => `+=${Math.round(isPhone() ? desktopPct * 0.55 : desktopPct)}%`;

/** Scrub smoothing in seconds. Phones catch up faster. */
export const lag = (desktop: number) => (isPhone() ? Math.min(desktop, 0.25) : desktop);
