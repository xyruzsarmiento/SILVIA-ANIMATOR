import test from "node:test";
import assert from "node:assert/strict";
import { analyze, align, timeShot, speechLevel } from "./timing.js";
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

test("a speaker stops at the pause even when narration is loud and cap differs", () => {
  const voice = fixture([
    [0.1, 1.7],
    [2.3, 5.8],
  ]);
  const [shot] = align(
    [
      {
        say: '"Dito na lang po, Tay." Araw-araw niya itong naririnig.',
        cap: "Dito na lang…",
        talk: "lyka",
      },
    ],
    voice,
  );
  assert.ok(shot.dialogue[0][1] > 1.7 && shot.dialogue[0][1] < 2.3);
  assert.ok(speechLevel(shot, 1, voice) > 0.5);
  assert.ok(voice.level(3) > 0.5);
  assert.equal(speechLevel(shot, 3, voice), 0);
  assert.equal(shot.cues.length, 3);
});
test("introductory narration stays silent until the quoted reply", () => {
  const voice = fixture([
    [0.1, 2.2],
    [2.9, 5.9],
  ]);
  const [shot] = align(
    [
      {
        say: "Natawa si Nilo. “Hindi po. Napag-utusan lang siguro.”",
        talk: "nilo",
      },
    ],
    voice,
  );
  assert.equal(speechLevel(shot, 1, voice), 0);
  assert.ok(speechLevel(shot, 3.5, voice) > 0.5);
  assert.ok(shot.cues[3].time >= 2.88);
  assert.ok(shot.cues[3].breakBefore);
});
test("two quotes with an intervening narrator work without a voice track", () => {
  const shot = timeShot({
    start: 10,
    len: 6,
    say: '"Ako," sabi niya, "ako."',
    talk: "nilo",
  });
  assert.equal(speechLevel(shot, 10.1), undefined);
  assert.equal(speechLevel(shot, 13), 0);
  assert.equal(speechLevel(shot, 15.8), undefined);
});
test("unquoted dialogue still speaks and offscreen quotes never animate a character", () => {
  const voice = fixture([[0, 6]]);
  const shots = align(
    [{ say: "Kumusta ka?", talk: "jose" }, { say: '"Ayos lang."' }],
    voice,
  );
  assert.ok(speechLevel(shots[0], 1, voice) > 0.5);
  assert.equal(speechLevel(shots[1], 5, voice), 0);
});
