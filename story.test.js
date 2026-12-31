import test from "node:test";
import assert from "node:assert/strict";
import { parse, parseImport, soundCues, timeline } from "./story.js";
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

test("new narration replaces the old timeline and accepts multiple effects", () => {
  const script = `const STORY={part:1,kuwento:'Dito Na Lang Po, Tay',shots:[
 {say:'Dito na lang po, Tay.',sfx:'suspense'},
 {say:'Pero noon, hindi ganito si Lyka.'},
 {say:'Walong taon siya noon.',sfx:['ibon','my_kariton']},
 {say:'Naglalakad lang siya.',sfx:['hakbang',{id:'my_kariton',sa:.5,lakas:.4}]}
 ]};`;
  const { story, reset } = parseImport(script, sample);
  assert.equal(reset, true);
  assert.equal(timeline(story)[0].start, 0);
  assert.deepEqual(soundCues(story.shots[2].sfx), [
    { id: "ibon" },
    { id: "my_kariton" },
  ]);
  assert.deepEqual(soundCues(story.shots[3].sfx)[1], {
    id: "my_kariton",
    sa: 0.5,
    lakas: 0.4,
  });
  assert.equal(
    parseImport(script.replace("part:1", "part:2"), story).reset,
    true,
  );
  assert.equal(
    parseImport(script.replace("Tay.", "Tatay."), story).reset,
    true,
  );
});
test("visual edits and incremental blocks keep loaded recordings", () => {
  const original = parse(code);
  for (const source of [
    code.replace("lolo", "magsasaka"),
    "const PALIT={shot:1,changes:{say:'Iba'}}",
    "const TULOY={shots:[{say:'Isa pa'}]}",
  ]) {
    assert.equal(parseImport(source, original).reset, false);
  }
});
test("invalid sound lists fail before a story replacement", () => {
  const original = parse(code);
  assert.throws(
    () =>
      parseImport(
        "const STORY={shots:[{say:'invalid',sfx:['ding',{}]}]}",
        original,
      ),
    /shot 1/,
  );
  assert.deepEqual(original, parse(code));
});
