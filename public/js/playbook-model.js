// Pure helpers for the playbook and proof views. No DOM access.

export function gateLabels(steps) {
  if (!Array.isArray(steps)) return [];
  return steps
    .filter((step) => step && step.gate !== null && step.gate !== undefined)
    .map((step) => step.gate);
}

export function repoChips(site) {
  const clients = site && Array.isArray(site.clients) ? site.clients : [];
  const regions = site && Array.isArray(site.regions) ? site.regions : [];
  return clients.map((client) => {
    const region = regions.find((r) => r && r.id === client.region);
    return {
      id: client.id,
      name: client.name,
      cloud: region && region.cloud ? region.cloud : null,
    };
  });
}

function proofItems(proof) {
  return proof && Array.isArray(proof.items) ? proof.items : [];
}

export function summarizeProof(proof) {
  const items = proofItems(proof);
  return {
    issues: items.length,
    withPr: items.filter((item) => item && item.pr).length,
    merged: items.filter((item) => item && item.merged === true).length,
  };
}

export function groupByWave(items) {
  const list = Array.isArray(items) ? items : [];
  const groups = new Map();
  for (const item of list) {
    const wave = item ? item.wave : undefined;
    if (!groups.has(wave)) groups.set(wave, []);
    groups.get(wave).push(item);
  }
  return [...groups.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([wave, grouped]) => ({ wave, items: grouped }));
}

// "#13" for a GitHub pull request link, else the link without its scheme.
export function prLabel(url) {
  const value = String(url ?? "");
  const match = value.match(/\/pull\/(\d+)\/?$/);
  return match ? `#${match[1]}` : value.replace(/^https?:\/\/(www\.)?/, "");
}
