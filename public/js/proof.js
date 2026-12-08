import { summarizeProof, groupByWave, prLabel } from "/js/playbook-model.js";

// One render per mounted element, so a second mount() replaces the first.
const tokens = new WeakMap();

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function link(className, href, text) {
  const a = el("a", className, text);
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}

function ensureStyles() {
  if (document.getElementById("proof-css")) return;
  const sheet = document.createElement("link");
  sheet.id = "proof-css";
  sheet.rel = "stylesheet";
  sheet.href = "/css/proof.css";
  document.head.append(sheet);
}

async function loadProof() {
  try {
    const res = await fetch("/data/proof.json", { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || !Array.isArray(data.items)) return null;
    return data;
  } catch {
    return null;
  }
}

function figure(value, label) {
  const node = el("div", "proof-figure");
  node.append(el("span", "proof-figure-value", value));
  node.append(el("span", "proof-figure-label", label));
  return node;
}

function row(item, pendingLabel) {
  const li = el("li", "proof-item");
  const dot = el("span", item.merged === true ? "proof-dot proof-dot-merged" : "proof-dot");
  dot.setAttribute("aria-hidden", "true");
  li.append(dot);
  li.append(link("proof-issue", item.url, item.issue));
  li.append(el("span", "proof-item-title", item.title));
  if (item.pr) li.append(link("proof-pr", item.pr, prLabel(item.pr)));
  else li.append(el("span", "proof-pending", pendingLabel));
  return li;
}

export async function mount(el_, site) {
  const root = el_;
  const token = Symbol("proof");
  tokens.set(root, token);
  root.replaceChildren();

  const copy = (site && site.copy) || {};
  const text = copy.proof || {};
  const labels = copy.labels || {};
  const metaRepo = site && site.meta && site.meta.repoUrl;

  ensureStyles();

  const proof = await loadProof();
  if (tokens.get(root) !== token) return;

  const wrap = el("div", "proof");

  if (!proof) {
    if (metaRepo) wrap.append(link("proof-repo", metaRepo, labels.viewRepo));
    root.replaceChildren(wrap);
    return;
  }

  const head = el("div", "proof-head");
  head.append(el("h2", "proof-title", text.title));
  head.append(el("p", "proof-sub", text.sub));
  wrap.append(head);

  const summary = summarizeProof(proof);
  const figures = el("div", "proof-figures");
  figures.append(figure(summary.issues, labels.proofIssues));
  figures.append(figure(summary.merged, labels.proofMerged));
  wrap.append(figures);

  const waves = el("div", "proof-waves");
  for (const group of groupByWave(proof.items)) {
    const section = el("div", "proof-wave");
    const waveName = proof.waves && proof.waves[group.wave];
    section.append(el("h3", "proof-wave-title", waveName || group.wave));
    const list = el("ul", "proof-list");
    for (const item of group.items) list.append(row(item, labels.proofPending));
    section.append(list);
    waves.append(section);
  }
  wrap.append(waves);

  const repo = proof.repo || metaRepo;
  if (repo) wrap.append(link("proof-repo", repo, labels.viewRepo));

  root.replaceChildren(wrap);
}
