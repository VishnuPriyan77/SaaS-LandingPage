export const range = (p: number, a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));
export const ease = (p: number) => p * p * (3 - 2 * p);
export const OPENING_PORTION = .7;
export const PORTAL_REVEAL_START = .91 * OPENING_PORTION;
export const PORTAL_REVEAL_END = .84;
export const PORTAL_FILM_END = .99;
const PUZZLE_LOCK_TIME = 3;

/** Both films use absolute scroll time so the same position works in either direction. */
export function studioAt(progress: number, openingDuration = 10, puzzleDuration = 5.4) {
  const p = Math.max(0, Math.min(1, progress));
  const opening = range(p, 0, OPENING_PORTION);
  const openingEnd = Math.max(0, (Number.isFinite(openingDuration) ? openingDuration : 10) - 1 / 60);
  const puzzleEnd = Math.max(0, (Number.isFinite(puzzleDuration) ? puzzleDuration : 5.4) - 1 / 60);
  const lockTime = Math.min(PUZZLE_LOCK_TIME, puzzleEnd);
  const assembly = range(p, PORTAL_REVEAL_START, PORTAL_REVEAL_END);
  const withdrawal = range(p, PORTAL_REVEAL_END, PORTAL_FILM_END);
  return {
    openingProgress: opening,
    videoTime: Math.min(1, opening / .9) * openingEnd,
    puzzleTime: assembly * lockTime + withdrawal * (puzzleEnd - lockTime),
    glowOpacity: .24 * (1 - ease(range(opening, .1, .84))),
    introOpacity: 1 - ease(range(opening, .08, .28)),
    promiseOpacity: ease(range(opening, .39, .51)) * (1 - ease(range(opening, .73, .81))),
    shade: .1 + ease(range(opening, .32, .54)) * .57,
    portalVisible: p >= PORTAL_REVEAL_START,
    portalReveal: ease(assembly),
    portalCopy: ease(range(p, .8, PORTAL_REVEAL_END)),
    portalInteractive: p >= PORTAL_REVEAL_END,
  };
}
