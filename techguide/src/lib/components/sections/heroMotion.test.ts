import assert from 'node:assert/strict';
import test from 'node:test';
import { heroMotion } from './heroMotion.ts';

void test('横移動の途中で最初の言葉が消え、写真が切り替わってから次の言葉を出す', () => {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const at = (progress: number) => heroMotion(width, height, progress, false);
    assert.equal(at(0).fade, 0);
    assert.equal(at(0).slide, 0);
    assert.equal(at(0.5).fade, 1);
    assert.ok(at(0.5).slide > 0 && at(0.5).slide < 1);
    assert.equal(at(1).slide, 1);
    assert.equal(at(1).fade, 1);

    let previous = 0;
    for (let step = 0; step <= 100; step++) {
      const { slide, fade } = at(step / 100);
      assert.ok(slide >= previous && slide <= 1);
      if (slide === 1) assert.equal(fade, 1);
      previous = slide;
    }
  }
});

void test('動きを止めたときはカメラを固定し、写真と言葉を同時に切り替える', () => {
  const still = (progress: number) => heroMotion(390, 844, progress, true);
  const start = still(0);
  const end = still(1);
  assert.equal(start.slide, 0);
  assert.equal(end.slide, 1);
  assert.deepEqual(still(0.4), start);
  assert.deepEqual(still(0.6), end);
  assert.equal(start.fade, start.slide);
  assert.equal(end.fade, end.slide);
  assert.equal(start.people, end.people);
  assert.equal(start.future, end.future);
});
