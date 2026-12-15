import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { INITIAL_STEP, STEP_COUNT, advance, clipAction, frameAt, nextStep, osView, viewAt } from "../public/openskydive/assets/demo-model.js";

const allSteps = Array.from({ length: STEP_COUNT }, (_, step) => step);

test("the thinking frame has the working tone and has no finished step", () => {
  const frame = frameAt(0);
  assert.equal(frame.tone, "working");
  assert.equal(frame.thinking, true);
  assert.deepEqual(frame.steps, ["current", "todo", "todo", "todo"]);
  assert.equal(frame.mailOpen, false);
});

test("the working frame names the step it is on", () => {
  const frame = frameAt(1);
  assert.equal(frame.tone, "working");
  assert.equal(frame.pill, "Clicking Export");
  assert.deepEqual(frame.steps, ["done", "current", "todo", "todo"]);
  assert.equal(frame.mailOpen, false);
});

test("the confirm frame has the needs-you tone, shows the mail and waits on the send step", () => {
  const frame = frameAt(2);
  assert.equal(frame.tone, "needsYou");
  assert.equal(frame.confirm, true);
  assert.equal(frame.mailOpen, true);
  assert.deepEqual(frame.steps, ["done", "done", "done", "current"]);
});

test("the done frame has the done tone with every step finished", () => {
  const frame = frameAt(3);
  assert.equal(frame.tone, "done");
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

test("the view of the confirm frame shows the question and hides the thinking dots", () => {
  const view = viewAt(2, true);
  assert.equal(view.tone, "needsYou");
  assert.deepEqual(view.vars, { "--cx": "62.6%", "--cy": "84.6%", "--mail-op": "1" });
  assert.equal(view.text.pill, "Send this report to Mara?");
  assert.equal(view.hidden.confirm, false);
  assert.equal(view.hidden.thinking, true);
  assert.equal(view.poseFile, "glide-hop.svg");
  assert.deepEqual(view.taskSteps, frameAt(2).steps);
});

test("the view of the thinking frame shows the dots and keeps the mail closed", () => {
  const view = viewAt(0, true);
  assert.equal(view.hidden.thinking, false);
  assert.equal(view.hidden.confirm, true);
  assert.equal(view.vars["--mail-op"], "0");
});

test("the view marks only the current frame's chip as pressed", () => {
  for (const step of allSteps) {
    assert.deepEqual(viewAt(step, true).chipPressed, allSteps.map((other) => other === step));
  }
});

test("while the demo plays the button offers pause, and while paused it offers play", () => {
  const playing = viewAt(1, true);
  assert.equal(playing.autoLabel, "Pause the demo");
  assert.deepEqual([playing.hidden.pause, playing.hidden.play], [false, true]);
  const paused = viewAt(1, false);
  assert.equal(paused.autoLabel, "Play the demo");
  assert.deepEqual([paused.hidden.pause, paused.hidden.play], [true, false]);
});

test("the shortcut list marks the chosen system and rejects an unknown one", () => {
  assert.deepEqual(osView("mac"), { mac: true, win: false });
  assert.deepEqual(osView("win"), { mac: false, win: true });
  assert.throws(() => osView("linux"), { name: "RangeError", message: /mac or win, got linux/ });
});

test("the timer advances a playing demo in a visible tab and leaves a paused or hidden one where it is", () => {
  assert.equal(advance(1, true, false), 2);
  assert.equal(advance(STEP_COUNT - 1, true, false), 0);
  assert.equal(advance(1, false, false), 1);
  assert.equal(advance(1, true, true), 1);
});

test("demo clips play when motion is allowed and stay paused under reduced motion", () => {
  assert.equal(clipAction(true), "play");
  assert.equal(clipAction(false), "pause");
});
