import test from "node:test";
import assert from "node:assert/strict";
import { parse } from "./story.js";
import shop from "./shop.js";
import { frameTimes } from "./export.js";
test("3D demo loads as an ordinary Claude story", () => {
  const data = parse(JSON.stringify(shop));
  assert.equal(data.shots.length, 5);
  assert.ok(data.shots.some((s) => s.ulan && s.set === "eskinita"));
  assert.ok(data.shots.some((s) => s.set === "tindahan"));
});
test("60 FPS inserts samples between 30 FPS frames without retiming the story", () => {
  const slow = [...frameTimes(2.5, 30)],
    fast = [...frameTimes(2.5, 60)];
  assert.equal(fast.length, 150);
  assert.deepEqual(
    fast.filter((_, i) => i % 2 === 0),
    slow,
  );
  assert.ok(fast.every((t, i) => t < 2.5 && (!i || t > fast[i - 1])));
});
test("partial final frames cover the audio tail", () => {
  for (const fps of [30, 60]) {
    const duration = 2.013;
    const times = [...frameTimes(duration, fps)];
    assert.ok(times.at(-1) < duration && times.at(-1) + 1 / fps >= duration);
  }
});
