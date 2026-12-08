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
