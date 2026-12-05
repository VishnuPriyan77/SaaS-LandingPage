export const range = (p: number, a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));
export const ease = (p: number) => p * p * (3 - 2 * p);
export const OPENING_PORTION = .7;
export const PORTAL_BLEND_START = .57;
export const PORTAL_BLEND_END = .66;
export const PUZZLE_ASSEMBLY_START = .55;
export const PUZZLE_ASSEMBLY_END = .86;
export const PORTAL_FILM_END = .99;
export const CURSOR_CHECKPOINT = 66 / 30;
const CURSOR_DEPARTURE = 75 / 30;
const CURSOR_FRAME = 1 / 30;
const PUZZLE_LOCK_TIME = 3;

/** The clip repeats the center pose between the autoplay stop and scroll departure. */
export function studioAt(progress: number, openingDuration = 4.6, puzzleDuration = 5.4) {
  const p = Math.max(0, Math.min(1, progress));
  const opening = range(p, 0, OPENING_PORTION);
  const openingEnd = Math.max(0, (Number.isFinite(openingDuration) ? openingDuration : 4.6) - CURSOR_FRAME);
  const departure = Math.min(CURSOR_DEPARTURE, openingEnd);
  const puzzleEnd = Math.max(0, (Number.isFinite(puzzleDuration) ? puzzleDuration : 5.4) - 1 / 60);
  const lockTime = Math.min(PUZZLE_LOCK_TIME, puzzleEnd);
  const assembly = range(p, PUZZLE_ASSEMBLY_START, PUZZLE_ASSEMBLY_END);
  const withdrawal = range(p, PUZZLE_ASSEMBLY_END, PORTAL_FILM_END);
  const smokeCover = ease(range(opening, .73, .9));
  return {
    openingProgress: opening,
    videoTime: departure + Math.min(1, opening / .9) * (openingEnd - departure),
    puzzleTime: assembly * lockTime + withdrawal * (puzzleEnd - lockTime),
    glowOpacity: .24 * (1 - ease(range(opening, .1, .84))),
    introOpacity: 1 - ease(range(opening, .08, .28)),
    promiseOpacity: ease(range(opening, .39, .51)) * (1 - ease(range(p, .575, .64))),
    shade: .1 + ease(range(opening, .32, .54)) * .57 - smokeCover * .39,
    smokeTint: ease(range(p, .42, .70)),
    portalOpacity: ease(range(p, PORTAL_BLEND_START, PORTAL_BLEND_END)),
    portalCopy: ease(range(p, .8, PUZZLE_ASSEMBLY_END)),
    portalInteractive: p >= PUZZLE_ASSEMBLY_END,
  };
}
