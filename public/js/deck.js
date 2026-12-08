import { keyToAction, nextIndex, hudLabel } from "/js/deck-model.js";

const HUD_IDLE_MS = 4000;
const SCROLL_LOCK_MS = 900;
const THRESHOLDS = [0, 0.25, 0.5, 0.75, 1];

// One set of listeners per mounted element, so a second mount() replaces the first.
const cleanups = new WeakMap();

function node(tag, className, text) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text !== undefined && text !== null) item.textContent = String(text);
  return item;
}

function ensureStyles() {
  if (document.getElementById("deck-css")) return;
  const link = document.createElement("link");
  link.id = "deck-css";
  link.rel = "stylesheet";
  link.href = "/css/deck.css";
  document.head.append(link);
}

function isTypingTarget(target) {
  if (!target || typeof target.closest !== "function") return false;
  if (target.isContentEditable) return true;
  return Boolean(target.closest("input, textarea, select, [contenteditable]:not([contenteditable='false'])"));
}

function isActivatable(target) {
  return Boolean(target && typeof target.closest === "function" && target.closest("button, a[href]"));
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    // The browser refused full screen. Nothing to do.
  }
}

export function mount(root, site) {
  const previous = cleanups.get(root);
  if (previous) previous();
  cleanups.delete(root);
  root.replaceChildren();

  const sections = Array.from(document.querySelectorAll("section[data-deck]"));
  const total = sections.length;
  if (total === 0) return;

  ensureStyles();

  const copy = (site && site.copy) || {};
  const nav = copy.nav || {};
  const labels = copy.labels || {};
  const siName = (site && site.meta && site.meta.siName) || "";

  let current = 0;
  let pinnedHidden = false;
  let hudTimer = null;
  let locked = false;
  let lockTimer = null;
  const ratios = new Map();

  // HUD. No aria-live: it would chatter in screen readers.
  const hud = node("div", "deck-hud");
  const top = node("div", "deck-top");
  const counter = node("span", "deck-counter");
  const label = node("span", "deck-label");
  top.append(counter, label);
  const keys = node("p", "deck-keys", labels.keys);
  hud.append(top, keys);
  root.append(hud);

  function sectionLabel(index) {
    if (index === 0 || index === total - 1) return siName;
    const section = sections[index];
    return nav[section.id] || section.id || "";
  }

  function renderHud() {
    counter.textContent = hudLabel(current, total, "");
    label.textContent = sectionLabel(current);
  }

  function hideHud() {
    hud.classList.add("deck-hud-hidden");
  }

  function wakeHud() {
    clearTimeout(hudTimer);
    hudTimer = null;
    if (pinnedHidden) return;
    hud.classList.remove("deck-hud-hidden");
    hudTimer = setTimeout(hideHud, HUD_IDLE_MS);
  }

  function setCurrent(index) {
    if (index === current) return;
    current = index;
    renderHud();
  }

  function unlock() {
    clearTimeout(lockTimer);
    lockTimer = null;
    if (!locked) return;
    locked = false;
    syncFromRatios();
  }

  function lockObserver() {
    locked = true;
    clearTimeout(lockTimer);
    lockTimer = setTimeout(unlock, SCROLL_LOCK_MS);
  }

  function scrollTo(index) {
    const reduced = typeof matchMedia === "function"
      && matchMedia("(prefers-reduced-motion: reduce)").matches;
    lockObserver();
    sections[index].scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  function syncFromRatios() {
    let best = current;
    let bestRatio = -1;
    sections.forEach((section, index) => {
      const ratio = ratios.get(section) || 0;
      if (ratio > bestRatio) {
        best = index;
        bestRatio = ratio;
      }
    });
    if (bestRatio > 0) setCurrent(best);
  }

  function step(dir) {
    const event = new CustomEvent("deck:step", { detail: { dir }, cancelable: true, bubbles: false });
    const handled = !sections[current].dispatchEvent(event);
    if (handled) return;
    const target = nextIndex(current, total, dir);
    if (target === current) return;
    setCurrent(target);
    scrollTo(target);
  }

  function first() {
    setCurrent(0);
    scrollTo(0);
  }

  function reset() {
    sections.forEach((section) => {
      section.dispatchEvent(new CustomEvent("deck:reset", { bubbles: false }));
    });
    first();
  }

  function onKeydown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (isTypingTarget(event.target)) return;
    const action = keyToAction(event.key);
    if (!action) return;
    // Space on a focused button or link is left to the browser.
    if (event.key === " " && isActivatable(event.target)) return;
    event.preventDefault();

    const once = action === "reset" || action === "fullscreen" || action === "hud";
    if (once && event.repeat) return;

    if (action === "hud") {
      const onScreen = !hud.classList.contains("deck-hud-hidden");
      if (onScreen) {
        pinnedHidden = true;
        clearTimeout(hudTimer);
        hudTimer = null;
        hideHud();
      } else {
        pinnedHidden = false;
        wakeHud();
      }
      return;
    }

    wakeHud();
    if (action === "next") step(1);
    else if (action === "prev") step(-1);
    else if (action === "first") first();
    else if (action === "reset") reset();
    else if (action === "fullscreen") toggleFullscreen();
  }

  let observer = null;
  if (typeof IntersectionObserver === "function") {
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => ratios.set(entry.target, entry.intersectionRatio));
      if (!locked) syncFromRatios();
    }, { threshold: THRESHOLDS });
    sections.forEach((section) => observer.observe(section));
  }

  document.addEventListener("keydown", onKeydown);
  window.addEventListener("scrollend", unlock);

  renderHud();
  wakeHud();

  cleanups.set(root, () => {
    document.removeEventListener("keydown", onKeydown);
    window.removeEventListener("scrollend", unlock);
    if (observer) observer.disconnect();
    clearTimeout(hudTimer);
    clearTimeout(lockTimer);
  });
}
