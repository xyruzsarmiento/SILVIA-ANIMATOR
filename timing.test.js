import test from "node:test";
import assert from "node:assert/strict";
import { analyze, align } from "./timing.js";
function fixture(ranges) {
  const data = new Float32Array(6000);
  for (const [start, end] of ranges) data.fill(0.55, start * 1000, end * 1000);
  return analyze({ duration: 6, sampleRate: 1000, getChannelData: () => data });
}
test("speech boundaries can move a cut away from the duration midpoint", () => {
  const voice = fixture([
    [0.1, 1.9],
    [2.6, 5.7],
  ]);
  const shots = align(
    [{ say: "Ako si Jose." }, { say: "Ikaw si Mira." }],
    voice,
  );
  assert.ok(shots[1].start > 1.9 && shots[1].start < 2.6);
  assert.equal(voice.level(2.2), 0);
  assert.ok(voice.level(1) > 0.5);
  assert.ok(shots[1].cues[0].time >= 2.58);
});
test("locked cuts stay fixed when other shots are fitted again", () => {
  const voice = fixture([
    [0.1, 2.3],
    [3.1, 5.6],
  ]);
  const shots = align(
    [{ say: "Isa" }, { say: "Dalawa" }, { say: "Tatlo", cap: "3" }],
    voice,
    { 1: 1.42 },
  );
  assert.equal(shots[1].start, 1.42);
  assert.equal(shots[2].cues[0].word, "3");
  assert.equal(shots.at(-1).start + shots.at(-1).len, 6);
});
test("silent audio fallback has ordered cuts, captions and a closed mouth", () => {
  const voice = fixture([]);
  const shots = align(
    Array.from({ length: 100 }, () => ({ say: "Tuloy tayo" })),
    voice,
  );
  assert.ok(
    shots.every(
      (s) =>
        s.len > 0 &&
        s.cues[1].time >= s.start &&
        s.cues[1].time < s.start + s.len,
    ),
  );
  assert.equal(voice.level(1), 0);
});
