// The hero demo's frames: one task shown at four moments.

const RING = { working: "#9bd8ff", needsYou: "#ffc566", done: "#8be6a8" };

// `finished` counts the task's steps that are complete; the next one is current.
const FRAMES = [
  { name: "Thinking", tone: "working", pill: "Thinking", meta: "", pose: "left", cursor: { x: 50, y: 62 }, finished: 0, thinking: true, confirm: false, mailOpen: false, caption: "You said or typed the task. The agent reads the app before its first step." },
  { name: "Working", tone: "working", pill: "Clicking Export", meta: "Step 2 of 4", pose: "laptop", cursor: { x: 59.6, y: 23.4 }, finished: 1, thinking: false, confirm: false, mailOpen: false, caption: "The edge of the screen glows blue while the agent works. The pill names the current step." },
  { name: "Confirm", tone: "needsYou", pill: "Send this report to Mara?", meta: "", pose: "hop", cursor: { x: 62.6, y: 84.6 }, finished: 3, thinking: false, confirm: true, mailOpen: true, caption: "Amber means the agent needs you. The agent waits for Allow or Skip before it sends." },
  { name: "Done", tone: "done", pill: "Done", meta: "Report sent to Mara", pose: "happy", cursor: { x: 78, y: 74 }, finished: 4, thinking: false, confirm: false, mailOpen: true, caption: "Green means finished. The panel has a box for a follow-up." },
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
  const { tone, finished, ...frame } = FRAMES[checked(step)];
  return {
    ...frame,
    ring: RING[tone],
    steps: Array.from({ length: TASK_STEPS }, (_, index) => stepState(index, finished)),
  };
}

export function nextStep(step) {
  return (checked(step) + 1) % STEP_COUNT;
}
