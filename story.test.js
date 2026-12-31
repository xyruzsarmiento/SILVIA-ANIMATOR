import test from "node:test";
import assert from "node:assert/strict";
import { parse, timeline } from "./story.js";
import sample from "./example.js";
const code = String.raw`const STORY={cast:{j:{base:'lolo'}},shots:[{say:'Ako \'yan.',chars:[{id:'j'}],gamit:[{id:'cake',at:[-.5,0,.7]}],},],};`;
test("Claude object literals and escaped dialogue", () => {
  assert.equal(parse(code).shots[0].say, "Ako 'yan.");
});
test("edits and continuation preserve existing story", () => {
  const story = parse(code + "const TULOY={shots:[{say:'Hello'}]};");
  const edit = parse("const PALIT={shot:2,changes:{say:'World'}}", story);
  assert.equal(edit.shots[1].say, "World");
  assert.equal(story.shots[1].say, "Hello");
});
test("rejects executable input and missing cast", () => {
  for (const text of [
    code + "alert(1)",
    "const STORY={shots:[{say:alert(1)}]}",
    code.replace("id:'j'", "id:'missing'"),
    "{}",
  ])
    assert.throws(() => parse(text));
});
test("40-shot example syncs to recording", () => {
  const shots = timeline(parse(JSON.stringify(sample)), 133);
  assert.equal(shots.length, 40);
  assert.ok(Math.abs(shots.at(-1).start + shots.at(-1).len - 133) < 0.00001);
});
