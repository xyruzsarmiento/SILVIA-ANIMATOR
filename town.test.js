import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { town } from "./town.js";
import { townPrompt, townStory } from "./townStory.js";
import sample from "./example.js";
import { parse } from "./story.js";

test("town prompt provides a pasteable starter", () => {
  const code = townPrompt.match(/const STORY=\{[\s\S]*?\};/)[0];
  assert.equal(parse(code).style, "roblox");
});
for (const source of [townStory, sample]) {
  test(
    "renders valid block rigs and camera transforms for " + source.kuwento,
    () => {
      const story = parse(JSON.stringify(source));
      const cam = new T.PerspectiveCamera();
      for (const s of story.shots) {
        const scene = new T.Scene();
        town.world(scene, s);
        const actors = s.chars.map((c) =>
          town.actor(scene, c, story.cast[c.id], s),
        );
        for (const [i, ratio] of [9 / 16, 1, 16 / 9].entries()) {
          const u = i / 2;
          actors.forEach((a) => a.tick(3 * u, u, 0.5));
          scene.userData.weather?.(3 * u);
          town.frame(cam, s, actors, ratio, 3 * u, u);
          cam.updateMatrixWorld();
          scene.updateMatrixWorld();
          assert.ok(cam.matrixWorld.elements.every(Number.isFinite));
          scene.traverse((o) =>
            assert.ok(o.matrixWorld.elements.every(Number.isFinite)),
          );
        }
      }
    },
  );
}
