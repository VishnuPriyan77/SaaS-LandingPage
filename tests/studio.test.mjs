import test from 'node:test';
import assert from 'node:assert/strict';
import { CURSOR_CHECKPOINT, OPENING_PORTION, PORTAL_BLEND_END, PORTAL_BLEND_START, PORTAL_FILM_END, PUZZLE_ASSEMBLY_END, PUZZLE_ASSEMBLY_START, studioAt } from '../src/studio.ts';

test('scroll starts on the repeated center pose after autoplay and stays inside decoded media bounds', () => {
  const duration = 4.6;
  const rest = studioAt(0, duration).videoTime;
  assert.equal(CURSOR_CHECKPOINT, 2.2);
  assert.equal(rest, 2.5);
  let previous = rest;
  for (let i = 0; i <= 1000; i++) {
    const pose = studioAt(i / 1000, duration);
    assert.ok(pose.videoTime >= previous);
    assert.ok(pose.videoTime >= 0 && pose.videoTime < duration);
    previous = pose.videoTime;
  }
  assert.equal(studioAt(.9 * OPENING_PORTION, duration).videoTime, studioAt(1, duration).videoTime);
});
test('reversing the scroll reproduces the media, smoke tint and puzzle blend', () => {
  const positions = [0, .01, .15, .32, .45, PORTAL_BLEND_START, .66, .76, PUZZLE_ASSEMBLY_END, .92, PORTAL_FILM_END, 1];
  const forward = positions.map(p => studioAt(p));
  for (let i = positions.length - 1; i >= 0; i--) assert.deepEqual(studioAt(positions[i]), forward[i]);
});
test('headlines have distinct reading beats and contact controls wait for assembly', () => {
  for (let i = 0; i <= 1000; i++) {
    const pose = studioAt(i / 1000);
    assert.ok(!(pose.introOpacity > 0 && pose.promiseOpacity > 0));
    if (pose.portalInteractive) assert.equal(pose.portalCopy, 1);
  }
  assert.equal(studioAt(.6 * OPENING_PORTION).promiseOpacity, 1);
  assert.equal(studioAt(0).portalOpacity, 0);
  assert.equal(studioAt(PUZZLE_ASSEMBLY_END - .01).portalInteractive, false);
  assert.equal(studioAt(PUZZLE_ASSEMBLY_END).portalInteractive, true);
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

test('scroll drives the departure, then tints the smoke before the puzzle plate blends in', () => {
  const departure = studioAt(0).videoTime;
  assert.ok(studioAt(.001).videoTime > departure);
  assert.ok(studioAt(.01 * OPENING_PORTION).videoTime - departure < .12);
  assert.equal(studioAt(.41).smokeTint, 0);
  assert.ok(studioAt(.52).smokeTint > 0 && studioAt(.52).smokeTint < studioAt(PORTAL_BLEND_START).smokeTint);
  assert.ok(studioAt(PORTAL_BLEND_START).smokeTint > 0);
  assert.equal(studioAt(PORTAL_BLEND_START).portalOpacity, 0);
  const midpoint = studioAt((PORTAL_BLEND_START + PORTAL_BLEND_END) / 2);
  assert.ok(midpoint.portalOpacity > 0 && midpoint.portalOpacity < 1);
  assert.equal(studioAt(PORTAL_BLEND_END).portalOpacity, 1);
  assert.equal(studioAt(.9 * OPENING_PORTION).videoTime, studioAt(1).videoTime);
  assert.ok(studioAt(.9 * OPENING_PORTION).shade < studioAt(.6 * OPENING_PORTION).shade);
  assert.equal(studioAt(0).glowOpacity, .24);
  assert.equal(studioAt(.84 * OPENING_PORTION).glowOpacity, 0);
});

test('hands begin during the dissolve, lock the puzzle, then withdraw', () => {
  const entering = studioAt((PORTAL_BLEND_START + PORTAL_BLEND_END) / 2);
  const lock = studioAt(PUZZLE_ASSEMBLY_END);
  const withdrawing = studioAt((PUZZLE_ASSEMBLY_END + PORTAL_FILM_END) / 2);
  assert.equal(studioAt(PUZZLE_ASSEMBLY_START).puzzleTime, 0);
  assert.ok(entering.portalOpacity > 0 && entering.portalOpacity < 1);
  assert.ok(entering.puzzleTime > 0 && entering.puzzleTime < lock.puzzleTime);
  assert.equal(lock.puzzleTime, 3);
  assert.equal(withdrawing.portalOpacity, 1);
  assert.ok(withdrawing.puzzleTime > lock.puzzleTime);
  assert.equal(studioAt(PORTAL_FILM_END).puzzleTime, studioAt(1).puzzleTime);
});

test('hands are already visible as the promise finishes fading', () => {
  const overlap = studioAt(.632);
  assert.ok(overlap.promiseOpacity > 0 && overlap.portalOpacity > .75);
  assert.ok(overlap.puzzleTime >= .78);
  const gone = studioAt(.64);
  assert.equal(gone.promiseOpacity, 0);
  assert.ok(gone.portalOpacity > .85 && gone.puzzleTime >= .85);
});
