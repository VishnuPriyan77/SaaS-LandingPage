export const range = (p: number, a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));
export const ease = (p: number) => p * p * (3 - 2 * p);

/** Absolute scroll pose: the complete AE film starts at frame zero, in either direction. */
export function studioAt(progress: number, duration = 10) {
  const p = Math.max(0, Math.min(1, progress));
  const end = Math.max(0, duration - 1 / 60);
  const reveal = ease(range(p, .91, .995));
  return {
    videoTime: Math.min(1, p / .9) * end,
    glowOpacity: .24 * (1 - ease(range(p, .1, .84))),
    introOpacity: 1 - ease(range(p, .08, .28)),
    promiseOpacity: ease(range(p, .39, .51)) * (1 - ease(range(p, .73, .81))),
    shade: .1 + ease(range(p, .32, .54)) * .57,
    portalVisible: p >= .91,
    portalInsetY: (1 - reveal) * 43,
    portalInsetX: (1 - reveal) * 44,
    portalCopy: ease(range(p, .96, .995)),
    portalInteractive: p >= .995,
  };
}
