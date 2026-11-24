import test from 'node:test';
import assert from 'node:assert/strict';
import { approachAt } from '../src/approach-motion.ts';

test('the first image is fully visible at entry and later images use a center-out reveal', () => {
  assert.equal(approachAt(0)[0].imageReveal, 1);
  assert.equal(approachAt(0)[1].imageReveal, 0);
  for (const [p, i] of [[.37, 1], [.74, 2]]) {
    const pose = approachAt(p);
    assert.equal(pose[i - 1].imageReveal, 1);
    assert.equal(pose[i - 1].imageOpacity, 1);
    assert.ok(pose[i].imageReveal > 0 && pose[i].imageReveal < 1);
    assert.ok(pose[i].backgroundOpacity > 0 && pose[i].backgroundOpacity < 1);
    assert.ok(pose[i].copyY > 0);
    assert.ok(pose[i - 1].copyY < 0);
  }
});
test('backdrop, image and copy move on distinct scroll ranges', () => {
  const before = approachAt(.25);
  assert.ok(before[1].backgroundOpacity > 0);
  assert.equal(before[1].imageReveal, 0);
  assert.ok(before[0].copyY < 0);
  const after = approachAt(.48);
  assert.equal(after[1].imageReveal, 1);
  assert.equal(after[0].imageOpacity, 0);
  assert.ok(after[1].backgroundOpacity < 1);
  assert.ok(after[1].backgroundY < before[1].backgroundY);
});
test('all chapters have an unobscured reading hold and one keyboard-accessible action', () => {
  for (const [p, i] of [[.18, 0], [.55, 1], [.93, 2]]) {
    const pose = approachAt(p);
    assert.equal(pose[i].copyOpacity, 1);
    assert.equal(pose[i].copyY, 0);
    assert.equal(pose[i].imageReveal, 1);
    assert.equal(pose[i].imageOpacity, 1);
    assert.equal(pose.filter(item => item.active).length, 1);
    assert.ok(pose[i].active);
  }
});
test('reverse scroll yields identical bounded states without accumulated transforms', () => {
  const points = Array.from({length: 501}, (_, i) => i / 500);
  const forward = points.map(approachAt);
  for (let i = 500; i >= 0; i--) {
    assert.deepEqual(approachAt(points[i]), forward[i]);
    for (const pose of forward[i]) {
      assert.ok(pose.imageReveal >= 0 && pose.imageReveal <= 1);
      assert.ok(pose.imageOpacity >= 0 && pose.imageOpacity <= 1);
      assert.ok(pose.backgroundOpacity >= 0 && pose.backgroundOpacity <= 1);
      assert.ok(pose.copyOpacity >= 0 && pose.copyOpacity <= 1);
    }
  }
  assert.deepEqual(approachAt(-1), approachAt(0));
  assert.deepEqual(approachAt(2), approachAt(1));
});
