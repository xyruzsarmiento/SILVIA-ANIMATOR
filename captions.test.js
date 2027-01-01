import test from "node:test";
import assert from "node:assert/strict";
import { phrases, subtitles } from "./captions.js";
const measure = (text) => text.length;

test("2D holds white triplets and stops at quoted sentence boundaries", () => {
  const pages = phrases(
    'Nakalimutan ni Mang Jose ang batang hindi nakalimot sa kanya. "Tay!" Anak.'.split(
      " ",
    ),
    "flat",
    measure,
    24,
  );
  assert.deepEqual(
    [...new Set(pages)].map((p) => p.lines[0].join(" ")),
    [
      "Nakalimutan ni Mang",
      "Jose ang batang",
      "hindi nakalimot sa",
      "kanya.",
      '"Tay!"',
      "Anak.",
    ],
  );
  assert.ok(pages.every((p) => p.accent === -1));
});
test("3D balances the reference phrase and holds its accent through the last cue", () => {
  const pages = phrases(
    "Tuwing alas-tres ng madaling araw...".split(" "),
    "solid",
    measure,
    21,
  );
  assert.deepEqual(pages[0], {
    lines: [
      ["Tuwing", "alas-tres"],
      ["ng", "madaling", "araw..."],
    ],
    accent: 1,
  });
  assert.equal(pages[0], pages[4]);
});
test("switching styles and resizing reflows the same cues without losing long words", () => {
  const cues = ["in", "this", "town", "napakahabangsalitangwalangpuwang"].map(
    (word, time) => ({ word, time }),
  );
  const rendered = [];
  let scale;
  const ctx = {
    canvas: { width: 432, height: 768 },
    measureText: (text) => ({ width: text.length * 20 }),
    scale: (x) => (scale = x),
    save() {},
    restore() {},
    translate() {},
    strokeText: (text) => rendered.push([text, text.length * 20 * scale]),
    fillText() {},
  };
  subtitles(ctx, cues, 0, "flat");
  subtitles(ctx, cues, 1, "roblox");
  ctx.canvas.width = 180;
  subtitles(ctx, cues, 2, "flat");
  subtitles(ctx, cues, 3, "roblox");
  assert.deepEqual(
    rendered.map(([text]) => text),
    ["in this town", "this", "town", cues[3].word],
  );
  assert.ok(rendered.at(-1)[1] < 180);
});
