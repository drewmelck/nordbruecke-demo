import { clampStep, stepStates, toolBands, formatStepOf } from "/js/journey-model.js";

const VIOLET_TOOLS = new Set(["Upsun Dispatch", "Upsun Cloud"]);
const ROTATION = ["orange", "blue", "pink"];

// One set of listeners per mounted element, so a second mount() replaces the first.
const cleanups = new WeakMap();

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function ensureStyles() {
  if (document.getElementById("journey-css")) return;
  const link = document.createElement("link");
  link.id = "journey-css";
  link.rel = "stylesheet";
  link.href = "/css/journey.css";
  document.head.append(link);
}

function bandColors(bands) {
  const byTool = new Map();
  return bands.map((band) => {
    if (VIOLET_TOOLS.has(band.tool)) return "violet";
    if (!byTool.has(band.tool)) byTool.set(band.tool, ROTATION[byTool.size % ROTATION.length]);
    return byTool.get(band.tool);
  });
}

export function mount(el_, site) {
  const root = el_;
  const previous = cleanups.get(root);
  if (previous) previous();
  cleanups.delete(root);
  root.replaceChildren();

  const copy = (site && site.copy) || {};
  const text = copy.journey || {};
  const labels = copy.labels || {};
  const actors = labels.actors || {};
  const data = (site && site.journey) || {};
  const steps = Array.isArray(data.steps) ? data.steps : [];
  const ticket = data.ticket || {};
  const total = steps.length;
  if (total === 0) return;

  ensureStyles();

  let i = 0;

  const wrap = el("div", "journey");
  wrap.style.setProperty("--journey-cols", String(total));

  // Header: heading, subline, simulated banner and ticket card.
  const head = el("div", "journey-head");
  const intro = el("div", "journey-intro");
  intro.append(el("h2", "journey-title", text.title));
  intro.append(el("p", "journey-sub", text.sub));
  head.append(intro);

  const side = el("div", "journey-side");
  side.append(el("p", "journey-banner", text.simulated));
  const card = el("div", "journey-ticket");
  card.append(el("span", "journey-ticket-id", ticket.id));
  card.append(el("span", "journey-ticket-title", ticket.title));
  side.append(card);
  head.append(side);
  wrap.append(head);

  // Bands above the track.
  const bands = toolBands(steps);
  const colors = bandColors(bands);
  const bandRow = el("div", "journey-bands");
  bands.forEach((band, index) => {
    const node = el("div", `journey-band journey-band-${colors[index]}`, band.tool);
    node.style.gridColumn = `${band.from + 1} / ${band.to + 2}`;
    bandRow.append(node);
  });
  wrap.append(bandRow);

  // Track: stations plus the token layer, all on the same grid.
  const track = el("div", "journey-track");
  const stations = steps.map((step, index) => {
    const button = el("button", "journey-station");
    button.type = "button";
    button.style.gridColumn = String(index + 1);
    button.style.gridRow = "1";
    button.append(el("span", "journey-node", index + 1));
    button.append(el("span", "journey-station-title", step.title));
    if (step.gate) {
      button.classList.add("journey-station-gated");
      button.append(el("span", "journey-gate-marker", step.gate));
    }
    button.addEventListener("click", () => go(index));
    track.append(button);
    return button;
  });

  const tokenLayer = el("div", "journey-token-layer");
  tokenLayer.setAttribute("aria-hidden", "true");
  tokenLayer.append(el("span", "journey-token", ticket.id));
  track.append(tokenLayer);
  wrap.append(track);

  // Detail panel.
  const panel = el("div", "journey-panel");
  panel.setAttribute("aria-live", "polite");
  const panelHead = el("div", "journey-panel-head");
  const panelTitle = el("h3", "journey-panel-title");
  const badge = el("span", "journey-actor");
  const chip = el("span", "journey-chip");
  panelHead.append(panelTitle, badge, chip);
  const panelBody = el("p", "journey-panel-body");
  const panelDetail = el("code", "journey-detail");
  panel.append(panelHead, panelBody, panelDetail);
  wrap.append(panel);

  // Controls.
  const controls = el("div", "journey-controls");
  const back = el("button", "journey-button", labels.back);
  back.type = "button";
  const next = el("button", "journey-button journey-button-primary", labels.next);
  next.type = "button";
  const restart = el("button", "journey-button", labels.restart);
  restart.type = "button";
  const counter = el("span", "journey-counter");
  controls.append(back, next, restart, counter);
  wrap.append(controls);

  root.append(wrap);

  function render() {
    const states = stepStates(steps, i);
    stations.forEach((button, index) => {
      button.classList.remove("journey-done", "journey-current", "journey-todo");
      button.classList.add(`journey-${states[index]}`);
      if (states[index] === "current") button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    tokenLayer.style.setProperty("--journey-i", String(i));

    const step = steps[i];
    panelTitle.textContent = step.title || "";
    badge.textContent = actors[step.actor] || "";
    badge.hidden = !actors[step.actor];
    if (step.gate) {
      chip.textContent = `${labels.gate}: ${step.gate}`;
      chip.hidden = false;
    } else {
      chip.textContent = "";
      chip.hidden = true;
    }
    panelBody.textContent = step.body || "";
    panelDetail.textContent = step.detail || "";
    panelDetail.hidden = !step.detail;

    back.disabled = i <= 0;
    next.disabled = i >= total - 1;
    counter.textContent = formatStepOf(labels.stepOf, i + 1, total);
  }

  function go(index) {
    i = clampStep(index, total);
    render();
  }

  back.addEventListener("click", () => go(i - 1));
  next.addEventListener("click", () => go(i + 1));
  restart.addEventListener("click", () => go(0));

  // Presenter contract: consume the step only when this section can move.
  const section = root.closest("section") || root;
  const onStep = (event) => {
    const dir = event.detail && event.detail.dir;
    if (dir !== 1 && dir !== -1) return;
    const target = i + dir;
    if (clampStep(target, total) !== target) return;
    i = target;
    render();
    event.preventDefault();
  };
  const onReset = () => go(0);
  section.addEventListener("deck:step", onStep);
  section.addEventListener("deck:reset", onReset);
  cleanups.set(root, () => {
    section.removeEventListener("deck:step", onStep);
    section.removeEventListener("deck:reset", onReset);
  });

  render();
}
