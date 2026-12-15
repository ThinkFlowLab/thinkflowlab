// The hero demo's frames: one task shown at four moments.

// `finished` counts the task's steps that are complete; the next one is current.
const FRAMES = [
  { tone: "working", pill: "Thinking", meta: "", pose: "left", cursor: { x: 50, y: 62 }, finished: 0, thinking: true, confirm: false, mailOpen: false, caption: "You said or typed the task. The agent reads the app before its first step." },
  { tone: "working", pill: "Clicking Export", meta: "Step 2 of 4", pose: "laptop", cursor: { x: 59.6, y: 23.4 }, finished: 1, thinking: false, confirm: false, mailOpen: false, caption: "The edge of the screen glows blue while the agent works. The pill names the current step." },
  { tone: "needsYou", pill: "Send this report to Mara?", meta: "", pose: "hop", cursor: { x: 62.6, y: 84.6 }, finished: 3, thinking: false, confirm: true, mailOpen: true, caption: "Amber means the agent needs you. The agent waits for Allow or Skip before it sends." },
  { tone: "done", pill: "Done", meta: "Report sent to Mara", pose: "happy", cursor: { x: 78, y: 74 }, finished: 4, thinking: false, confirm: false, mailOpen: true, caption: "Green means finished. The panel has a box for a follow-up." },
];

const TASK_STEPS = 4;

export const STEP_COUNT = FRAMES.length;
export const INITIAL_STEP = 1;

function checked(step) {
  if (!Number.isInteger(step) || step < 0 || step >= STEP_COUNT) {
    throw new RangeError(`demo step must be an integer from 0 to ${STEP_COUNT - 1}, got ${String(step)}`);
  }
  return step;
}

function stepState(index, finished) {
  if (index < finished) return "done";
  return index === finished ? "current" : "todo";
}

export function frameAt(step) {
  const { finished, ...frame } = FRAMES[checked(step)];
  return {
    ...frame,
    steps: Array.from({ length: TASK_STEPS }, (_, index) => stepState(index, finished)),
  };
}

export function nextStep(step) {
  return (checked(step) + 1) % STEP_COUNT;
}

// The step after one timer tick: a paused demo or a hidden tab stays where it is.
export function advance(step, auto, tabHidden) {
  return auto && !tabHidden ? nextStep(step) : checked(step);
}

// Everything the page shows for one frame, keyed by what the script writes: tone, CSS variables, text and hidden flags.
export function viewAt(step, auto) {
  const frame = frameAt(step);
  return {
    tone: frame.tone,
    vars: { "--cx": `${frame.cursor.x}%`, "--cy": `${frame.cursor.y}%`, "--mail-op": frame.mailOpen ? "1" : "0" },
    text: { pill: frame.pill, meta: frame.meta, caption: frame.caption },
    hidden: { thinking: !frame.thinking, confirm: !frame.confirm, pause: !auto, play: auto },
    poseFile: `glide-${frame.pose}.svg`,
    taskSteps: frame.steps,
    chipPressed: FRAMES.map((_, index) => index === step),
    autoLabel: auto ? "Pause the demo" : "Play the demo",
  };
}

// The video method the page calls on each demo clip at load.
export function clipAction(motionAllowed) {
  return motionAllowed ? "play" : "pause";
}

const SYSTEMS = ["mac", "win"];

export function osView(os) {
  if (!SYSTEMS.includes(os)) throw new RangeError(`shortcut system must be mac or win, got ${String(os)}`);
  return Object.fromEntries(SYSTEMS.map((name) => [name, name === os]));
}
