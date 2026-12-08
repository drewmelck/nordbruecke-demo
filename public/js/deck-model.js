// Pure model for the presenter controls. No DOM, no imports.

const ACTIONS = {
  ArrowRight: "next",
  PageDown: "next",
  " ": "next",
  ArrowLeft: "prev",
  PageUp: "prev",
  Home: "first",
  r: "reset",
  R: "reset",
  f: "fullscreen",
  F: "fullscreen",
  h: "hud",
  H: "hud",
};

export function keyToAction(key) {
  if (typeof key !== "string") return null;
  return Object.prototype.hasOwnProperty.call(ACTIONS, key) ? ACTIONS[key] : null;
}

export function nextIndex(i, total, dir) {
  const n = Math.trunc(Number(total));
  if (!Number.isFinite(n) || n <= 0) return 0;
  const v = Math.trunc(Number(i));
  if (!Number.isFinite(v)) return 0;
  const d = Math.trunc(Number(dir));
  const step = Number.isFinite(d) ? d : 0;
  return Math.min(Math.max(v + step, 0), n - 1);
}

export function hudLabel(index, total, navLabel) {
  const counter = `${Number(index) + 1} / ${Number(total)}`;
  return navLabel ? `${counter} ${navLabel}` : counter;
}
