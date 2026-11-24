export const range = (p: number, a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));
export const ease = (p: number) => p * p * (3 - 2 * p);
export const PORTAL_REVEAL_END = .995;

/** Absolute scroll pose: the complete AE film starts at frame zero, in either direction. */
export function studioAt(progress: number, duration = 10) {
  const p = Math.max(0, Math.min(1, progress));
  const end = Math.max(0, duration - 1 / 60);
  const reveal = ease(range(p, .91, PORTAL_REVEAL_END));
  return {
    videoTime: Math.min(1, p / .9) * end,
    glowOpacity: .24 * (1 - ease(range(p, .1, .84))),
    introOpacity: 1 - ease(range(p, .08, .28)),
    promiseOpacity: ease(range(p, .39, .51)) * (1 - ease(range(p, .73, .81))),
    shade: .1 + ease(range(p, .32, .54)) * .57,
    portalVisible: p >= .91,
    portalScale: reveal,
    portalCopy: ease(range(p, .96, PORTAL_REVEAL_END)),
    portalInteractive: p >= PORTAL_REVEAL_END,
  };
}
