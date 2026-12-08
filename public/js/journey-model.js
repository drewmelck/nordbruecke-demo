// Pure model for the ticket journey. No DOM, no imports.

export function clampStep(i, total) {
  const n = Math.trunc(Number(total));
  if (!Number.isFinite(n) || n <= 0) return 0;
  const v = Math.trunc(Number(i));
  if (!Number.isFinite(v)) return 0;
  return Math.min(Math.max(v, 0), n - 1);
}

export function stepStates(steps, i) {
  const list = Array.isArray(steps) ? steps : [];
  const current = clampStep(i, list.length);
  return list.map((_, index) => {
    if (index < current) return "done";
    if (index === current) return "current";
    return "todo";
  });
}

export function toolBands(steps) {
  const list = Array.isArray(steps) ? steps : [];
  const bands = [];
  list.forEach((step, index) => {
    const last = bands[bands.length - 1];
    if (last && last.tool === step.tool) {
      last.to = index;
    } else {
      bands.push({ tool: step.tool, from: index, to: index });
    }
  });
  return bands;
}

export function formatStepOf(template, n, total) {
  return String(template ?? "")
    .split("{n}").join(String(n))
    .split("{total}").join(String(total));
}

export function routeById(routes, id) {
  if (!Array.isArray(routes) || routes.length === 0) return null;
  return routes.find((route) => route && route.id === id) || routes[0];
}

export function routeForKey(routes, key) {
  if (!Array.isArray(routes) || typeof key !== "string" || !/^[1-9]$/.test(key)) return null;
  return routes[Number(key) - 1] || null;
}

export function gateCount(steps) {
  if (!Array.isArray(steps)) return 0;
  return steps.filter((step) => step && step.gate).length;
}

export function isLastStep(i, total) {
  const n = Math.trunc(Number(total));
  if (!Number.isFinite(n) || n <= 0) return false;
  return clampStep(i, n) === n - 1;
}

// True when the section's top is in the top half of the viewport, or the
// section covers at least half of the viewport height.
export function sectionInView(rect, viewportHeight) {
  const vh = Number(viewportHeight);
  if (!rect || !Number.isFinite(vh) || vh <= 0) return false;
  const { top, bottom } = rect;
  if (!Number.isFinite(top) || !Number.isFinite(bottom)) return false;
  if (top >= 0 && top <= vh / 2) return true;
  const visible = Math.min(bottom, vh) - Math.max(top, 0);
  return visible >= vh / 2;
}
