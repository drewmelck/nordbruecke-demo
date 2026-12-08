import { gateLabels, repoChips } from "/js/playbook-model.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const STACK_QUERY = "(max-width: 900px)";
const RESIZE_DELAY = 120;

// One set of listeners per mounted element, so a second mount() replaces the first.
const cleanups = new WeakMap();

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

// Adds the stylesheet once and resolves when it has loaded (or failed).
function ensureStyles() {
  let link = document.getElementById("playbook-css");
  if (!link) {
    link = document.createElement("link");
    link.id = "playbook-css";
    link.rel = "stylesheet";
    link.href = "/css/playbook.css";
    document.head.append(link);
  }
  if (link.sheet) return Promise.resolve();
  return new Promise((resolve) => {
    link.addEventListener("load", () => resolve(), { once: true });
    link.addEventListener("error", () => resolve(), { once: true });
  });
}

export function mount(el_, site) {
  const root = el_;
  const previous = cleanups.get(root);
  if (previous) previous();
  cleanups.delete(root);
  root.replaceChildren();

  const copy = (site && site.copy) || {};
  const text = copy.playbook || {};
  const labels = copy.labels || {};
  const data = (site && site.playbook) || {};
  const sources = Array.isArray(data.sources) ? data.sources : [];
  const rules = Array.isArray(data.rules) ? data.rules : [];
  const chips = repoChips(site);
  const gates = gateLabels(site && site.journey && site.journey.steps);

  const styles = ensureStyles();

  const wrap = el("div", "playbook");

  const head = el("div", "playbook-head");
  head.append(el("h2", "playbook-title", text.title));
  head.append(el("p", "playbook-sub", text.sub));
  wrap.append(head);

  // Columns plus the line layer share one positioned wrapper.
  const stage = el("div", "playbook-stage");

  const sourceCol = el("div", "playbook-sources");
  for (const source of sources) {
    const card = el("div", "playbook-source");
    card.append(el("h3", "playbook-source-title", source.title));
    card.append(el("p", "playbook-source-body", source.body));
    sourceCol.append(card);
  }

  const rulesCol = el("div", "playbook-rules-col");
  const rulesCard = el("div", "playbook-rules");
  rulesCard.append(el("h3", "playbook-rules-title", labels.rules));
  const list = el("ul", "playbook-rules-list");
  for (const rule of rules) list.append(el("li", "playbook-rule", rule));
  rulesCard.append(list);
  rulesCol.append(rulesCard);

  const repoCol = el("div", "playbook-repos");
  repoCol.append(el("h3", "playbook-repos-title", labels.repos));
  const chipList = el("ul", "playbook-chips");
  const chipNodes = chips.map((chip) => {
    const item = el("li", "playbook-chip");
    const dot = el("span", chip.cloud ? `playbook-dot playbook-dot-${chip.cloud}` : "playbook-dot");
    dot.setAttribute("aria-hidden", "true");
    item.append(dot, el("span", "playbook-chip-name", chip.name));
    chipList.append(item);
    return item;
  });
  repoCol.append(chipList);

  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "playbook-lines");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");

  stage.append(sourceCol, rulesCol, repoCol, svg);
  wrap.append(stage);

  // Gate row.
  const gateRow = el("div", "playbook-gates");
  gateRow.append(el("span", "playbook-gates-label", labels.gate));
  for (const gate of gates) gateRow.append(el("span", "playbook-gate", gate));
  wrap.append(gateRow);

  root.append(wrap);

  let disposed = false;
  let timer = null;
  let frame = null;

  function drawLines() {
    svg.replaceChildren();
    if (window.matchMedia(STACK_QUERY).matches) {
      svg.hidden = true;
      return;
    }
    svg.hidden = false;
    const box = stage.getBoundingClientRect();
    if (!box.width || !box.height) return;
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    const from = rulesCard.getBoundingClientRect();
    const x1 = from.right - box.left;
    const y1 = from.top + from.height / 2 - box.top;
    for (const node of chipNodes) {
      const to = node.getBoundingClientRect();
      const x2 = to.left - box.left;
      const y2 = to.top + to.height / 2 - box.top;
      const mid = x1 + (x2 - x1) / 2;
      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("class", "playbook-line");
      path.setAttribute("d", `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`);
      svg.append(path);
    }
  }

  function scheduleDraw() {
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      if (!disposed) drawLines();
    }, RESIZE_DELAY);
  }

  window.addEventListener("resize", scheduleDraw);

  // Draw once the stylesheet and fonts are ready, since both shift the layout.
  const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.all([styles, fonts.catch(() => {})]).then(() => {
    if (disposed) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      if (!disposed) drawLines();
    });
  });

  cleanups.set(root, () => {
    disposed = true;
    window.removeEventListener("resize", scheduleDraw);
    if (timer !== null) clearTimeout(timer);
    if (frame !== null) cancelAnimationFrame(frame);
  });
}
