import test from 'node:test';
import assert from 'node:assert/strict';
import { OPENING_PORTION, PORTAL_FILM_END, PORTAL_REVEAL_END, PORTAL_REVEAL_START, studioAt } from '../src/studio.ts';

test('the scroll film begins at frame zero and stays inside decoded media bounds', () => {
  const duration = 10;
  assert.equal(studioAt(0, duration).videoTime, 0);
  let previous = 0;
  for (let i = 0; i <= 1000; i++) {
    const pose = studioAt(i / 1000, duration);
    assert.ok(pose.videoTime >= previous);
    assert.ok(pose.videoTime >= 0 && pose.videoTime < duration);
    previous = pose.videoTime;
  }
  assert.equal(studioAt(.9 * OPENING_PORTION, duration).videoTime, studioAt(1, duration).videoTime);
});
test('reversing the scroll reproduces the exact media and video reveal pose', () => {
  const positions = [0, .01, .15, .32, .45, PORTAL_REVEAL_START, .76, PORTAL_REVEAL_END, .92, PORTAL_FILM_END, 1];
  const forward = positions.map(p => studioAt(p));
  for (let i = positions.length - 1; i >= 0; i--) assert.deepEqual(studioAt(positions[i]), forward[i]);
});
test('headlines have distinct reading beats and contact controls wait for full reveal', () => {
  for (let i = 0; i <= 1000; i++) {
    const pose = studioAt(i / 1000);
    assert.ok(!(pose.introOpacity > 0 && pose.promiseOpacity > 0));
    if (pose.portalInteractive) assert.equal(pose.portalCopy, 1);
  }
  assert.equal(studioAt(.6 * OPENING_PORTION).promiseOpacity, 1);
  assert.equal(studioAt(0).portalVisible, false);
  assert.equal(studioAt(PORTAL_REVEAL_START).portalReveal, 0);
  assert.ok(studioAt(PORTAL_REVEAL_START + .01).portalReveal > 0 && studioAt(PORTAL_REVEAL_START + .01).portalReveal < .05);
  assert.equal(studioAt(PORTAL_REVEAL_END).portalReveal, 1);
  assert.equal(studioAt(1).portalReveal, 1);
});
test('short media cannot cause an out-of-range video seek', () => {
  for (const duration of [1, 3, 5, 15]) {
    for (const p of [-1, 0, .4, 1, 2]) {
      const { videoTime, puzzleTime } = studioAt(p, duration, duration);
      assert.ok(videoTime >= 0 && videoTime < duration);
      assert.ok(puzzleTime >= 0 && puzzleTime < duration);
    }
  }
});

test('scroll movement advances the film immediately and the return finishes before the portal covers it', () => {
  assert.ok(studioAt(.001).videoTime > 0);
  assert.ok(studioAt(.01 * OPENING_PORTION).videoTime < .12);
  assert.equal(studioAt(.9 * OPENING_PORTION).portalVisible, false);
  assert.equal(studioAt(.9 * OPENING_PORTION).videoTime, studioAt(1).videoTime);
  assert.equal(studioAt(0).glowOpacity, .24);
  assert.equal(studioAt(.84 * OPENING_PORTION).glowOpacity, 0);
});

test('the puzzle assembles during the reveal and the hands withdraw after it opens fully', () => {
  const growing = studioAt((PORTAL_REVEAL_START + PORTAL_REVEAL_END) / 2);
  const lock = studioAt(PORTAL_REVEAL_END);
  const withdrawing = studioAt((PORTAL_REVEAL_END + PORTAL_FILM_END) / 2);
  assert.equal(studioAt(PORTAL_REVEAL_START).puzzleTime, 0);
  assert.ok(growing.portalReveal > 0 && growing.portalReveal < 1);
  assert.ok(growing.puzzleTime > 0 && growing.puzzleTime < lock.puzzleTime);
  assert.equal(lock.puzzleTime, 3);
  assert.equal(withdrawing.portalReveal, 1);
  assert.ok(withdrawing.puzzleTime > lock.puzzleTime);
  assert.equal(studioAt(PORTAL_FILM_END).puzzleTime, studioAt(1).puzzleTime);
});
