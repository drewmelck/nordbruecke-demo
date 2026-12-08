// Pure helpers. No DOM access.

export function getPath(obj, dotted) {
  let cur = obj;
  for (const key of String(dotted).split(".")) {
    if (cur === null || cur === undefined) return undefined;
    if (typeof cur !== "object") return undefined;
    if (!Object.prototype.hasOwnProperty.call(cur, key)) return undefined;
    cur = cur[key];
  }
  return cur;
}

function count(value) {
  if (Array.isArray(value)) return value.length;
  if (value && typeof value === "object") return Object.keys(value).length;
  return 0;
}

function journeySteps(site) {
  const journey = site && site.journey;
  if (journey && Array.isArray(journey.steps)) return journey.steps;
  if (Array.isArray(journey)) return journey;
  return [];
}

export function heroStats(site) {
  const s = site || {};
  const gates = journeySteps(s).filter(
    (step) => step && step.gate !== null && step.gate !== undefined,
  ).length;
  return {
    clients: count(s.clients),
    regions: count(s.regions),
    clouds: count(s.clouds),
    gates,
  };
}
