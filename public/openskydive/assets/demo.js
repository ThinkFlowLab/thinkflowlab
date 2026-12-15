import { INITIAL_STEP, advance, osView, viewAt } from "./demo-model.js";

const AUTO_MS = 3600;
const root = document.querySelector(".th");
const part = (name) => root.querySelector(`[data-demo="${name}"]`);
const taskSteps = [...root.querySelectorAll("[data-demo-task-step]")];
const chips = [...root.querySelectorAll("[data-demo-step]")];
const autoButton = part("auto");
const osButtons = [...root.querySelectorAll("[data-os]")];
const combos = [...root.querySelectorAll("[data-mac]")];
const clips = [...root.querySelectorAll("[data-clip]")];

let step = INITIAL_STEP;
const motionAllowed = !matchMedia("(prefers-reduced-motion: reduce)").matches;
let auto = motionAllowed;
let timer;

function render() {
  const view = viewAt(step, auto);
  root.dataset.tone = view.tone;
  for (const [name, value] of Object.entries(view.vars)) root.style.setProperty(name, value);
  for (const [name, value] of Object.entries(view.text)) part(name).textContent = value;
  for (const [name, value] of Object.entries(view.hidden)) part(name).toggleAttribute("hidden", value);
  part("pose").src = new URL(view.poseFile, import.meta.url).href;
  taskSteps.forEach((row, index) => { row.dataset.state = view.taskSteps[index]; });
  chips.forEach((chip, index) => chip.setAttribute("aria-pressed", String(view.chipPressed[index])));
  autoButton.setAttribute("aria-label", view.autoLabel);
}

function showKeys(os) {
  const pressed = osView(os);
  for (const button of osButtons) button.setAttribute("aria-pressed", String(pressed[button.dataset.os]));
  for (const combo of combos) combo.textContent = combo.dataset[os];
}

chips.forEach((chip, index) => {
  chip.addEventListener("click", () => {
    step = index;
    auto = false;
    render();
  });
});
autoButton.addEventListener("click", () => {
  auto = !auto;
  restartTimer();
  render();
});
for (const button of osButtons) button.addEventListener("click", () => showKeys(button.dataset.os));

// Starting again on Play gives the first frame its full time.
function restartTimer() {
  clearInterval(timer);
  timer = setInterval(() => {
    step = advance(step, auto, document.hidden);
    render();
  }, AUTO_MS);
}

// A clip starts when it first scrolls into view. A blocked autoplay leaves its poster and controls.
const clipWatcher = new IntersectionObserver((entries) => {
  for (const entry of entries.filter((e) => e.isIntersecting)) {
    clipWatcher.unobserve(entry.target);
    entry.target.play().catch((error) => {
      if (error.name !== "NotAllowedError") throw error;
    });
  }
});
if (motionAllowed) for (const clip of clips) clipWatcher.observe(clip);
restartTimer();
render();
