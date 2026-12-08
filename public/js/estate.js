import { groupEstate, envDots, cloudOf } from "/js/estate-model.js";

// One set of listeners and observers per mounted element, so a second mount() replaces the first.
const cleanups = new WeakMap();

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function ensureStyles() {
  if (document.getElementById("estate-css")) return;
  const link = document.createElement("link");
  link.id = "estate-css";
  link.rel = "stylesheet";
  link.href = "/css/estate.css";
  document.head.append(link);
}

function prefersReducedMotion() {
  return typeof window.matchMedia === "function"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function unique(values) {
  return [...new Set(values)];
}

function pill(text, className) {
  return el("span", `estate-pill ${className}`, text);
}

function pillRow(names) {
  const row = el("div", "estate-pills");
  names.forEach((name) => row.append(pill(name, "estate-pill-solid")));
  return row;
}

export function mount(el_, site) {
  const root = el_;
  const previous = cleanups.get(root);
  if (previous) previous();
  cleanups.delete(root);
  root.replaceChildren();

  const copy = (site && site.copy) || {};
  const text = copy.estate || {};
  const labels = copy.labels || {};
  const clients = Array.isArray(site && site.clients) ? site.clients : [];
  const groups = groupEstate(site);
  if (groups.length === 0) return;

  ensureStyles();

  const wrap = el("div", "estate");
  wrap.append(el("h2", "estate-title", text.title));
  wrap.append(el("p", "estate-sub", text.sub));

  // Filter chips.
  const chipRow = el("div", "estate-filters");
  const chips = [];
  const lanes = [];
  let filter = "all";

  function addChip(id, label) {
    const chip = el("button", "estate-chip", label);
    chip.type = "button";
    chip.setAttribute("aria-pressed", id === filter ? "true" : "false");
    chip.addEventListener("click", () => setFilter(id));
    chips.push({ id, chip });
    chipRow.append(chip);
  }
  addChip("all", labels.allClouds);
  groups.forEach((group) => addChip(group.cloud.id, group.cloud.name));
  wrap.append(chipRow);

  function setFilter(id) {
    filter = id;
    chips.forEach((item) => item.chip.setAttribute("aria-pressed", item.id === id ? "true" : "false"));
    lanes.forEach((item) => {
      item.lane.classList.toggle("estate-lane-dim", id !== "all" && item.id !== id);
    });
  }

  // Lanes and tiles.
  const laneGrid = el("div", "estate-lanes");
  laneGrid.style.setProperty("--estate-lane-count", String(groups.length));
  const tiles = [];
  let tileIndex = 0;

  groups.forEach((group) => {
    const lane = el("div", "estate-lane");
    lane.setAttribute("role", "group");
    lane.style.setProperty("--estate-cloud", `var(--nb-cloud-${group.cloud.id})`);
    lane.setAttribute("aria-label", group.cloud.name);
    lane.append(el("h3", "estate-lane-name", group.cloud.name));

    group.regions.forEach(({ region, clients: regionClients }) => {
      const block = el("div", "estate-region");
      const head = el("div", "estate-region-head");
      head.append(el("span", "estate-region-id", region.id));
      head.append(el("span", "estate-region-label", region.label));
      block.append(head);

      regionClients.forEach((client) => {
        const env = client.environments || {};
        const tile = el("button", "estate-tile");
        tile.type = "button";
        tile.setAttribute("aria-expanded", "false");
        tile.setAttribute(
          "aria-label",
          `${client.name}, ${client.industry}. ${labels.production}: ${env.production ?? 0}. `
          + `${labels.staging}: ${env.staging ?? 0}. ${labels.previews}: ${env.previews ?? 0}.`,
        );
        tile.style.setProperty("--estate-i", String(tileIndex));
        tileIndex += 1;
        tile.append(el("span", "estate-tile-name", client.name));
        const meta = el("span", "estate-tile-meta");
        meta.append(el("span", "estate-tile-industry", client.industry));
        const dots = el("span", "estate-dots");
        dots.setAttribute("aria-hidden", "true");
        envDots(client.environments).forEach((kind) => {
          dots.append(el("span", `estate-dot estate-dot-${kind}`));
        });
        meta.append(dots);
        tile.append(meta);
        tile.addEventListener("click", () => toggle(client, tile));
        block.append(tile);
        tiles.push(tile);
      });
      lane.append(block);
    });

    lanes.push({ id: group.cloud.id, lane });
    laneGrid.append(lane);
  });
  wrap.append(laneGrid);

  // Legend, built from the data so no service name is hard-coded.
  const legend = el("div", "estate-legend");
  const upsunNames = unique(clients.flatMap((c) => (Array.isArray(c.upsunServices) ? c.upsunServices : [])));
  const hyperNames = unique(
    clients.flatMap((c) => (Array.isArray(c.hyperscalerServices) ? c.hyperscalerServices : []))
      .map((s) => s.name),
  );
  const upsunGroup = el("div", "estate-legend-group");
  upsunGroup.append(el("span", "estate-legend-label", text.legendUpsun));
  upsunGroup.append(pillRow(upsunNames));
  const hyperGroup = el("div", "estate-legend-group");
  const hyperHead = el("span", "estate-legend-label", text.legendHyperscaler);
  hyperHead.append(el("span", "estate-tag", text.illustrative));
  hyperGroup.append(hyperHead);
  const hyperRow = el("div", "estate-pills");
  hyperNames.forEach((name) => hyperRow.append(pill(name, "estate-pill-dashed")));
  hyperGroup.append(hyperRow);
  legend.append(upsunGroup, hyperGroup);
  wrap.append(legend);

  // Detail panel: one, shared by every tile.
  const panel = el("aside", "estate-panel");
  panel.tabIndex = -1;
  panel.hidden = true;
  wrap.append(panel);

  root.append(wrap);

  let openTile = null;

  function fact(label, value) {
    const row = el("div", "estate-fact");
    row.append(el("dt", "estate-fact-label", label));
    row.append(el("dd", "estate-fact-value", value));
    return row;
  }

  function section(title) {
    const block = el("div", "estate-panel-block");
    block.append(el("h4", "estate-panel-heading", title));
    return block;
  }

  function fillPanel(client) {
    const env = client.environments || {};
    const region = (Array.isArray(site.regions) ? site.regions : []).find((r) => r.id === client.region);
    const cloud = cloudOf(site, client.region);
    panel.replaceChildren();
    panel.setAttribute("aria-label", client.name);

    const head = el("div", "estate-panel-head");
    const titles = el("div", "estate-panel-titles");
    titles.append(el("h3", "estate-panel-title", client.name));
    titles.append(el("p", "estate-panel-industry", client.industry));
    const where = el("p", "estate-panel-where");
    where.append(el("span", "estate-region-id", client.region));
    const place = [region && region.label, cloud && cloud.name].filter(Boolean).join(", ");
    if (place) where.append(el("span", "estate-region-label", place));
    titles.append(where);
    const close = el("button", "estate-close", labels.close);
    close.type = "button";
    close.addEventListener("click", () => closePanel(true));
    head.append(titles, close);
    panel.append(head);

    const stack = Array.isArray(client.stack) ? client.stack : [];
    if (stack.length) {
      const block = section(labels.stack);
      const row = el("div", "estate-pills");
      stack.forEach((item) => row.append(pill(item, "estate-pill-chip")));
      block.append(row);
      panel.append(block);
    }

    const upsun = Array.isArray(client.upsunServices) ? client.upsunServices : [];
    if (upsun.length) {
      const block = section(text.legendUpsun);
      block.append(pillRow(upsun));
      panel.append(block);
    }

    const hyper = Array.isArray(client.hyperscalerServices) ? client.hyperscalerServices : [];
    if (hyper.length) {
      const block = section(text.legendHyperscaler);
      const list = el("div", "estate-hyper-list");
      hyper.forEach((service) => {
        const item = el("div", "estate-pill estate-pill-dashed estate-hyper");
        const top = el("span", "estate-hyper-top");
        top.append(el("span", "estate-hyper-name", service.name));
        top.append(el("span", "estate-tag", text.illustrative));
        item.append(top);
        item.append(el("span", "estate-hyper-use", service.use));
        list.append(item);
      });
      block.append(list);
      panel.append(block);
    }

    const facts = el("dl", "estate-facts");
    facts.append(fact(labels.production, env.production ?? 0));
    facts.append(fact(labels.staging, env.staging ?? 0));
    facts.append(fact(labels.previews, env.previews ?? 0));
    facts.append(fact(labels.openIssues, client.openIssues ?? 0));
    panel.append(facts);

    const journeyId = site.journey && site.journey.clientId;
    if (journeyId && client.id === journeyId) {
      const follow = el("button", "estate-follow", text.followTicket);
      follow.type = "button";
      follow.addEventListener("click", () => {
        closePanel(false);
        const target = document.getElementById("journey");
        if (target) target.scrollIntoView();
      });
      panel.append(follow);
    }
  }

  function openPanel(client, tile) {
    if (openTile && openTile !== tile) openTile.setAttribute("aria-expanded", "false");
    openTile = tile;
    tile.setAttribute("aria-expanded", "true");
    fillPanel(client);
    panel.hidden = false;
    panel.scrollTop = 0;
    panel.focus();
  }

  function closePanel(restoreFocus) {
    if (!openTile) return;
    const tile = openTile;
    openTile = null;
    tile.setAttribute("aria-expanded", "false");
    panel.hidden = true;
    panel.replaceChildren();
    if (restoreFocus) tile.focus();
  }

  function toggle(client, tile) {
    if (openTile === tile) closePanel(true);
    else openPanel(client, tile);
  }

  // Tiles fade in once, staggered, the first time the section scrolls into view.
  const observers = [];
  const animate = !prefersReducedMotion() && typeof IntersectionObserver === "function";
  if (animate) {
    tiles.forEach((tile) => tile.classList.add("estate-tile-hidden"));
    const reveal = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      tiles.forEach((tile) => tile.classList.add("estate-tile-in"));
      reveal.disconnect();
    }, { threshold: 0.1 });
    reveal.observe(wrap);
    observers.push(reveal);
  }

  // Close the panel when the section scrolls out of view.
  const section_ = root.closest("section") || root;
  if (typeof IntersectionObserver === "function") {
    const leave = new IntersectionObserver((entries) => {
      if (entries.some((entry) => !entry.isIntersecting)) closePanel(false);
    });
    leave.observe(section_);
    observers.push(leave);
  }

  const onKey = (event) => {
    if (event.key === "Escape" && openTile) closePanel(true);
  };
  document.addEventListener("keydown", onKey);

  cleanups.set(root, () => {
    document.removeEventListener("keydown", onKey);
    observers.forEach((observer) => observer.disconnect());
  });
}
