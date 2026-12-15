import { INITIAL_STEP, frameAt, nextStep } from "./demo-model.js";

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
  const frame = frameAt(step);
  root.style.setProperty("--ring", frame.ring);
  root.style.setProperty("--cx", `${frame.cursor.x}%`);
  root.style.setProperty("--cy", `${frame.cursor.y}%`);
  root.style.setProperty("--mail-op", frame.mailOpen ? "1" : "0");
  part("pill").textContent = frame.pill;
  part("meta").textContent = frame.meta;
  part("caption").textContent = frame.caption;
  part("thinking").hidden = !frame.thinking;
  part("confirm").hidden = !frame.confirm;
  part("pose").src = new URL(`glide-${frame.pose}.svg`, import.meta.url).href;
  taskSteps.forEach((row, index) => { row.dataset.state = frame.steps[index]; });
  for (const chip of chips) chip.setAttribute("aria-pressed", String(Number(chip.dataset.demoStep) === step));
  autoButton.setAttribute("aria-label", auto ? "Pause the demo" : "Play the demo");
  autoButton.querySelector('[data-icon="pause"]').toggleAttribute("hidden", !auto);
  autoButton.querySelector('[data-icon="play"]').toggleAttribute("hidden", auto);
}

function showKeys(os) {
  for (const button of osButtons) button.setAttribute("aria-pressed", String(button.dataset.os === os));
  for (const combo of combos) combo.textContent = combo.dataset[os];
}

for (const chip of chips) {
  chip.addEventListener("click", () => {
    step = Number(chip.dataset.demoStep);
    auto = false;
    render();
  });
}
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
