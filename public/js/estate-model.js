// Pure model for the estate view. No DOM, no imports.

function list(value) {
  return Array.isArray(value) ? value : [];
}

function count(value) {
  const n = Math.trunc(Number(value));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function groupEstate(site) {
  const clouds = list(site && site.clouds);
  const regions = list(site && site.regions);
  const clients = list(site && site.clients);
  return clouds.map((cloud) => ({
    cloud,
    regions: regions
      .filter((region) => region.cloud === cloud.id)
      .map((region) => ({
        region,
        clients: clients.filter((client) => client.region === region.id),
      }))
      .filter((group) => group.clients.length > 0),
  }));
}

export function envDots(environments) {
  const env = environments || {};
  const dots = [];
  for (let i = 0; i < count(env.production); i += 1) dots.push("production");
  for (let i = 0; i < count(env.staging); i += 1) dots.push("staging");
  for (let i = 0; i < count(env.previews); i += 1) dots.push("preview");
  return dots;
}

export function cloudOf(site, regionId) {
  const region = list(site && site.regions).find((r) => r.id === regionId);
  if (!region) return undefined;
  return list(site && site.clouds).find((c) => c.id === region.cloud);
}
