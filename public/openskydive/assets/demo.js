import { INITIAL_STEP, nextStep, osView, viewAt } from "./demo-model.js";

const AUTO_MS = 3600;
const root = document.querySelector(".th");
const part = (name) => root.querySelector(`[data-demo="${name}"]`);
const taskSteps = [...root.querySelectorAll("[data-demo-task-step]")];
const chips = [...root.querySelectorAll("[data-demo-step]")];
const autoButton = part("auto");
const osButtons = [...root.querySelectorAll("[data-os]")];
const combos = [...root.querySelectorAll("[data-mac]")];

let step = INITIAL_STEP;
let auto = !matchMedia("(prefers-reduced-motion: reduce)").matches;

function render() {
  const view = viewAt(step, auto);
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
  render();
});
for (const button of osButtons) button.addEventListener("click", () => showKeys(button.dataset.os));

setInterval(() => {
  if (!auto || document.hidden) return;
  step = nextStep(step);
  render();
}, AUTO_MS);

render();
