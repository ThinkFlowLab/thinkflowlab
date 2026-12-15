import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { INITIAL_STEP, STEP_COUNT, frameAt, nextStep } from "../public/openskydive/assets/demo-model.js";

const BLUE = "#9bd8ff";
const AMBER = "#ffc566";
const GREEN = "#8be6a8";
const allSteps = Array.from({ length: STEP_COUNT }, (_, step) => step);

test("the thinking frame is blue and has no finished step", () => {
  const frame = frameAt(0);
  assert.equal(frame.ring, BLUE);
  assert.equal(frame.thinking, true);
  assert.deepEqual(frame.steps, ["current", "todo", "todo", "todo"]);
  assert.equal(frame.mailOpen, false);
});

test("the working frame names the step it is on", () => {
  const frame = frameAt(1);
  assert.equal(frame.ring, BLUE);
  assert.equal(frame.pill, "Clicking Export");
  assert.deepEqual(frame.steps, ["done", "current", "todo", "todo"]);
  assert.equal(frame.mailOpen, false);
});

test("the confirm frame is amber, shows the mail and waits on the send step", () => {
  const frame = frameAt(2);
  assert.equal(frame.ring, AMBER);
  assert.equal(frame.confirm, true);
  assert.equal(frame.mailOpen, true);
  assert.deepEqual(frame.steps, ["done", "done", "done", "current"]);
});

test("the done frame is green with every step finished", () => {
  const frame = frameAt(3);
  assert.equal(frame.ring, GREEN);
  assert.deepEqual(frame.steps, ["done", "done", "done", "done"]);
  assert.equal(frame.confirm, false);
});

test("exactly one frame thinks and exactly one frame asks", () => {
  const frames = allSteps.map(frameAt);
  assert.equal(frames.filter((frame) => frame.thinking).length, 1);
  assert.equal(frames.filter((frame) => frame.confirm).length, 1);
});

test("auto-play visits every frame and then starts again", () => {
  const visited = [];
  let step = INITIAL_STEP;
  for (let i = 0; i < STEP_COUNT; i += 1) {
    visited.push(step);
    step = nextStep(step);
  }
  assert.deepEqual([...visited].sort(), allSteps);
  assert.equal(step, INITIAL_STEP);
});

test("a step outside the demo is an error", () => {
  const outOfRange = { name: "RangeError", message: new RegExp(`from 0 to ${STEP_COUNT - 1}, got`) };
  for (const bad of [-1, STEP_COUNT, 1.5, "1"]) {
    assert.throws(() => frameAt(bad), outOfRange);
    assert.throws(() => nextStep(bad), outOfRange);
  }
});

test("every frame's mascot pose has an image file", () => {
  for (const step of allSteps) {
    const file = fileURLToPath(new URL(`../public/openskydive/assets/glide-${frameAt(step).pose}.svg`, import.meta.url));
    assert.ok(existsSync(file), `${file} is missing`);
  }
});

test("every frame has a caption, a pill label and a cursor position inside the screen", () => {
  for (const step of allSteps) {
    const frame = frameAt(step);
    assert.ok(frame.caption.length > 0);
    assert.ok(frame.pill.length > 0);
    for (const percent of [frame.cursor.x, frame.cursor.y]) {
      assert.ok(percent >= 0 && percent <= 100, `${percent} is outside 0 to 100`);
    }
  }
});
