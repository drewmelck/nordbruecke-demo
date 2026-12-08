import {
  clampStep, stepStates, toolBands, formatStepOf,
  routeById, routeFromSearch, routeForKey, isLastStep, sectionInView,
  peopleFor, ticketStatus, toolColor,
} from "/js/journey-model.js";
import { iconNode } from "/js/role-icons.js";
import { figureNode } from "/js/figures.js";
import { artifactFor, renderArtifact } from "/js/journey-artifacts.js";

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
    const fixed = toolColor(band.tool);
    if (fixed) return fixed;
    if (!byTool.has(band.tool)) byTool.set(band.tool, ROTATION[byTool.size % ROTATION.length]);
    return byTool.get(band.tool);
  });
}

function slug(value) {
  return String(value ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function avatar(person, size) {
  const kind = slug(person && person.kind) || "person";
  // A little character first, then the role icon, then initials. All built as DOM nodes.
  const figure = figureNode(person);
  const icon = figure ? null : iconNode(person && person.icon);
  const node = el("span", `journey-avatar journey-avatar-${kind}${size ? ` journey-avatar-${size}` : ""}`, figure || icon ? null : person && person.initials);
  if (figure) {
    node.append(figure);
    node.classList.add("journey-avatar-figure");
  } else if (icon) {
    node.append(icon);
    node.classList.add("journey-avatar-icon");
  }
  if (person && person.name) node.title = person.role ? `${person.name}, ${person.role}` : person.name;
  node.setAttribute("aria-hidden", "true");
  return node;
}

// An avatar with a bold name, used for the ticket assignee and overview rows.
function personChip(person, className) {
  const row = el("span", className);
  row.append(avatar(person, "sm"), el("span", "journey-person-name", person.name));
  return row;
}

function isTypingTarget(target) {
  if (!target || typeof target.closest !== "function") return false;
  if (target.isContentEditable) return true;
  return Boolean(target.closest("input, textarea, select, [contenteditable]:not([contenteditable='false'])"));
}

function listBlock(heading, items) {
  const block = el("div", "journey-route-list");
  block.append(el("h4", "journey-route-list-title", heading));
  const list = el("ul", "journey-route-items");
  items.forEach((item) => list.append(el("li", "", item)));
  block.append(list);
  return block;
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
  const routeCopy = (site && site.journeyRouteCopy) || {};
  const data = (site && site.journey) || {};
  const ticket = data.ticket || {};
  const cast = Array.isArray(site && site.journeyCast) ? site.journeyCast : [];
  const who = (site && site.journeyWho) || null;
  const detail = (site && site.journeyTicketDetail) || null;
  const castById = (id) => cast.find((entry) => entry && entry.id === id) || null;
  const artifacts = (site && site.journeyArtifacts) || null;
  const assignee = detail ? castById(detail.assignee) : null;

  // Routes: the data's routes with steps, or today's single journey.
  const dataRoutes = Array.isArray(site && site.journeyRoutes)
    ? site.journeyRoutes.filter((r) => r && Array.isArray(r.steps) && r.steps.length > 0)
    : [];
  const hasRoutes = dataRoutes.length > 0;
  const fallbackSteps = Array.isArray(data.steps) ? data.steps : [];
  const routes = hasRoutes
    ? dataRoutes
    : fallbackSteps.length > 0
      ? [{ id: "full", steps: fallbackSteps, banner: text.simulated }]
      : [];
  if (routes.length === 0) return;

  ensureStyles();

  // The first route opens, unless the address names one: ?route=cloud, dispatch or full.
  const startId = routeFromSearch(globalThis.location ? globalThis.location.search : "");
  let route = routeById(routes, startId);
  let steps = route.steps;
  let total = steps.length;
  let stations = [];
  let i = 0;

  const wrap = el("div", "journey");

  // Header: heading, subline, route banner and ticket card.
  const head = el("div", "journey-head");
  const intro = el("div", "journey-intro");
  intro.append(el("h2", "journey-title", text.title));
  intro.append(el("p", "journey-sub", text.sub));
  head.append(intro);

  const side = el("div", "journey-side");
  const banner = el("p", "journey-banner");
  side.append(banner);
  const card = el("div", "journey-ticket");
  const cardTop = el("div", "journey-ticket-top");
  cardTop.append(el("span", "journey-ticket-id", ticket.id));
  const statusPill = el("span", "journey-status");
  if (detail && detail.statusByStep) cardTop.append(statusPill);
  card.append(cardTop);
  card.append(el("span", "journey-ticket-title", ticket.title));
  const metaLine = [detail && detail.client, detail && detail.repo].filter(Boolean).join(" · ");
  if (metaLine) card.append(el("span", "journey-ticket-meta", metaLine));
  const labelList = detail && Array.isArray(detail.labels) ? detail.labels : [];
  if (labelList.length > 0) {
    const labelRow = el("span", "journey-ticket-labels");
    labelList.forEach((label) => labelRow.append(el("span", "journey-label", label)));
    card.append(labelRow);
  }
  if (assignee) card.append(personChip(assignee, "journey-ticket-assignee"));
  side.append(card);
  head.append(side);
  wrap.append(head);

  // Route switcher: one button per route, built once so focus survives a switch.
  const summary = el("p", "journey-route-summary");
  const switchButtons = [];
  if (hasRoutes) {
    const switchRow = el("div", "journey-switch-row");
    const group = el("div", "journey-switch");
    group.setAttribute("role", "group");
    if (routeCopy.label) group.setAttribute("aria-label", routeCopy.label);
    routes.forEach((item) => {
      const button = el("button", "journey-switch-button", item.label || item.id);
      button.type = "button";
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => selectRoute(item));
      group.append(button);
      switchButtons.push(button);
    });
    switchRow.append(group, summary);
    wrap.append(switchRow);
  }

  // Bands above the track, rebuilt per route.
  const bandRow = el("div", "journey-bands");
  wrap.append(bandRow);

  // Track: stations plus the token layer, all on the same grid.
  const track = el("div", "journey-track");
  const tokenLayer = el("div", "journey-token-layer");
  tokenLayer.setAttribute("aria-hidden", "true");
  tokenLayer.append(el("span", "journey-token", ticket.id));
  wrap.append(track);

  // Detail panel.
  const panel = el("div", "journey-panel");
  panel.setAttribute("aria-live", "polite");
  const panelHead = el("div", "journey-panel-head");
  const panelTitle = el("h3", "journey-panel-title");
  const badge = el("span", "journey-actor");
  const chip = el("span", "journey-chip");
  const illustrativeChip = el("span", "journey-chip journey-chip-illustrative", routeCopy.illustrative);
  const panelPeople = el("div", "journey-people");
  panelHead.append(panelTitle, badge, chip, illustrativeChip, panelPeople);
  const panelBody = el("p", "journey-panel-body");
  const panelDetail = el("code", "journey-detail");
  const overview = el("div", "journey-overview");
  const routeLists = el("div", "journey-route-lists");
  const artifactSlot = el("div", "journey-artifact-slot");
  const panelRow = el("div", "journey-panel-row");
  panelRow.append(artifactSlot, routeLists);
  panel.append(panelHead, panelBody, panelDetail, overview, panelRow);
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

  function buildBands() {
    const bands = toolBands(steps);
    const illustrative = bands.map((band) =>
      steps.slice(band.from, band.to + 1).every((step) => step.illustrative === true));
    // Illustrative bands stay out of the rotation, so other colors do not shift.
    const solid = bandColors(bands.filter((_, index) => !illustrative[index]));
    let used = 0;
    bandRow.replaceChildren();
    bands.forEach((band, index) => {
      const style = illustrative[index] ? "illustrative" : solid[used++];
      const node = el("div", `journey-band journey-band-${style}`, band.tool);
      node.style.gridColumn = `${band.from + 1} / ${band.to + 2}`;
      bandRow.append(node);
    });
  }

  function buildTrack() {
    track.replaceChildren();
    stations = steps.map((step, index) => {
      const button = el("button", "journey-station");
      button.type = "button";
      button.style.gridColumn = String(index + 1);
      button.style.gridRow = "1";
      button.append(el("span", "journey-node", index + 1));
      button.append(el("span", "journey-station-title", step.title));
      if (step.illustrative === true) button.classList.add("journey-station-illustrative");
      if (step.gate) {
        button.classList.add("journey-station-gated");
        button.append(el("span", "journey-gate-marker", step.gate));
      }
      const here = peopleFor(who, route.id, step.id, cast);
      if (here.length > 0) {
        const row = el("span", "journey-avatars");
        row.setAttribute("role", "img");
        row.setAttribute("aria-label", here.map((person) => person.name).join(", "));
        here.forEach((person) => row.append(avatar(person)));
        button.append(row);
      }
      button.addEventListener("click", () => go(index));
      track.append(button);
      return button;
    });
    track.append(tokenLayer);
  }

  function selectRoute(next_) {
    route = next_;
    steps = route.steps;
    total = steps.length;
    i = 0;
    wrap.style.setProperty("--journey-cols", String(total));
    banner.textContent = route.banner || text.simulated || "";
    summary.textContent = route.summary || "";
    summary.hidden = !route.summary;
    switchButtons.forEach((button, index) => {
      button.setAttribute("aria-pressed", String(routes[index] === route));
    });
    buildBands();
    buildTrack();
    render();
  }

  function renderPeople(list) {
    panelPeople.replaceChildren();
    list.forEach((person, index) => {
      const row = el("div", index === 0 ? "journey-person journey-person-lead" : "journey-person");
      row.append(avatar(person, "lg"));
      const info = el("span", "journey-person-info");
      info.append(el("span", "journey-person-name", person.name));
      info.append(el("span", "journey-person-role", [person.role, person.org].filter(Boolean).join(" · ")));
      row.append(info);
      panelPeople.append(row);
    });
    panelPeople.hidden = list.length === 0;
  }

  // The ticket overview for "Write the ticket". Returns false when there is nothing to show.
  function renderOverview() {
    overview.replaceChildren();
    if (!detail) return false;
    const copyLabels = detail.labelsCopy || {};
    const acceptance = Array.isArray(detail.acceptance) ? detail.acceptance : [];

    const left = el("div", "journey-overview-main");
    if (detail.description) {
      const block = el("div", "journey-overview-block");
      if (copyLabels.description) block.append(el("h4", "journey-overview-label", copyLabels.description));
      block.append(el("p", "journey-overview-text", detail.description));
      left.append(block);
    }
    if (acceptance.length > 0) {
      const block = el("div", "journey-overview-block");
      if (copyLabels.acceptance) block.append(el("h4", "journey-overview-label", copyLabels.acceptance));
      const list = el("ul", "journey-checklist");
      acceptance.forEach((item) => list.append(el("li", "", item)));
      block.append(list);
      left.append(block);
    }

    const right = el("dl", "journey-overview-facts");
    const fact = (key, value) => {
      if (!value) return;
      const row = el("div", "journey-fact");
      row.append(el("dt", "journey-fact-label", copyLabels[key] || key));
      const dd = el("dd", "journey-fact-value");
      if (typeof value === "string") dd.textContent = value;
      else dd.append(personChip(value, "journey-fact-person"));
      row.append(dd);
      right.append(row);
    };
    fact("priority", detail.priority);
    fact("estimate", detail.estimate);
    fact("repo", detail.repo);
    fact("reporter", castById(detail.reporter));
    fact("assignee", castById(detail.assignee));

    if (left.childElementCount > 0) overview.append(left);
    if (right.childElementCount > 0) overview.append(right);
    return overview.childElementCount > 0;
  }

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
    illustrativeChip.hidden = !(step.illustrative === true && routeCopy.illustrative);
    panelBody.textContent = step.body || "";

    const status = ticketStatus(detail, step.id);
    statusPill.textContent = status;
    statusPill.className = `journey-status journey-status-${slug(status)}`;

    renderPeople(peopleFor(who, route.id, step.id, cast));
    const showOverview = step.id === "define" && renderOverview();
    overview.hidden = !showOverview;
    // On "Write the ticket" the overview replaces the detail line, which repeats the card.
    // Every other step shows what is happening: a log, a card or a comment thread.
    const artifact = showOverview ? null : artifactFor(artifacts, route.id, step.id);
    const artifactNode = artifact
      ? renderArtifact(artifact, { person: castById, avatar, illustrativeLabel: routeCopy.illustrative })
      : null;
    artifactSlot.replaceChildren(...(artifactNode ? [artifactNode] : []));
    artifactSlot.hidden = !artifactNode;
    panelDetail.textContent = step.detail || "";
    panelDetail.hidden = !step.detail || showOverview || Boolean(artifactNode);

    routeLists.replaceChildren();
    const keeps = Array.isArray(route.keeps) ? route.keeps : [];
    const givesUp = Array.isArray(route.givesUp) ? route.givesUp : [];
    if (isLastStep(i, total)) {
      if (routeCopy.keeps && keeps.length > 0) routeLists.append(listBlock(routeCopy.keeps, keeps));
      if (routeCopy.givesUp && givesUp.length > 0) routeLists.append(listBlock(routeCopy.givesUp, givesUp));
    }
    routeLists.hidden = routeLists.childElementCount === 0;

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
  const onReset = () => selectRoute(routeById(routes, startId));
  // Keys 1 to 3 pick a route, only while this section is on screen.
  const onKey = (event) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (isTypingTarget(event.target)) return;
    const picked = routeForKey(routes, event.key);
    if (!picked) return;
    if (!sectionInView(section.getBoundingClientRect(), window.innerHeight)) return;
    event.preventDefault();
    selectRoute(picked);
  };
  section.addEventListener("deck:step", onStep);
  section.addEventListener("deck:reset", onReset);
  if (hasRoutes) document.addEventListener("keydown", onKey);
  cleanups.set(root, () => {
    section.removeEventListener("deck:step", onStep);
    section.removeEventListener("deck:reset", onReset);
    document.removeEventListener("keydown", onKey);
  });

  selectRoute(route);
}
