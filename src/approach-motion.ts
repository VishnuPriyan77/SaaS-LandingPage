import { ease, range } from './studio.ts';

/** One pinned scene with a center-out image reveal and independently timed copy and backdrops. */
export function approachAt(progress: number) {
  const p = Math.max(0, Math.min(1, progress));
  const starts = [0, .26, .63];
  const ends = [0, .48, .85];
  return starts.map((start, i) => {
    const imageReveal = i === 0 ? 1 : ease(range(p, start, ends[i]));
    const nextReveal = i < 2 ? ease(range(p, starts[i + 1], ends[i + 1])) : 0;
    const copyEnter = i === 0 ? 1 : ease(range(p, start + .065, ends[i]));
    const copyLeave = i < 2 ? ease(range(p, starts[i + 1] - .02, ends[i + 1] - .045)) : 0;
    return {
      backgroundOpacity: i === 0 ? 1 : ease(range(p, start - .045, ends[i] + .045)),
      backgroundY: 4 - 8 * p,
      imageReveal,
      // Fade the exposed edges as the incoming frame completes, including when its aspect ratio differs.
      imageOpacity: 1 - ease(range(nextReveal, .75, 1)),
      copyY: (1 - copyEnter) * 80 - copyLeave * 85,
      copyOpacity: copyEnter * (1 - ease(range(copyLeave, .35, .95))),
      active: (i === 0 || p >= ends[i] - .035) && (i === 2 || p < starts[i + 1] + .07),
    };
  });
}
