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

// The cast entries for one step, in order. Unknown ids are skipped.
export function peopleFor(who, routeId, stepId, cast) {
  const ids = who?.[routeId]?.[stepId];
  if (!Array.isArray(ids) || !Array.isArray(cast)) return [];
  const people = [];
  ids.forEach((id) => {
    const person = cast.find((entry) => entry && entry.id === id);
    if (person) people.push(person);
  });
  return people;
}

// The ticket status at a step, or "In progress" when the data has none.
export function ticketStatus(detail, stepId) {
  const status = detail?.statusByStep?.[stepId];
  return typeof status === "string" && status ? status : "In progress";
}

// One color per tool, the same on every route. Null for an unknown tool.
export function toolColor(tool) {
  switch (tool) {
    case "Linear": return "orange";
    case "GitHub": return "blue";
    case "Your team": return "pink";
    case "Upsun Dispatch":
    case "Upsun Cloud": return "violet";
    default: return null;
  }
}

// The route named in the page address, for example "?route=dispatch", or undefined.
export function routeFromSearch(search) {
  if (typeof search !== "string" || search === "") return undefined;
  const id = new URLSearchParams(search).get("route");
  return id || undefined;
}
