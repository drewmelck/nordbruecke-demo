import { getPath, heroStats } from "/js/util.js";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function text(site, path) {
  const value = getPath(site, path);
  return value === undefined || value === null ? "" : String(value);
}

async function loadSite() {
  try {
    const mod = await import("/data/site.js");
    return mod.default ?? mod;
  } catch {
    return null;
  }
}

function renderHero(site) {
  const hero = document.getElementById("hero");
  if (!hero) return;
  hero.replaceChildren();

  hero.append(el("p", "site-eyebrow", text(site, "copy.hero.eyebrow")));
  hero.append(el("h1", "site-hero-title", text(site, "copy.hero.title")));
  hero.append(el("p", "site-subline", text(site, "copy.hero.sub")));

  const stats = heroStats(site);
  // A figure in copy.hero.statValues replaces the counted one, for example "200+" clients.
  const values = (site && site.copy && site.copy.hero && site.copy.hero.statValues) || {};
  const row = el("div", "site-stats");
  for (const key of ["clients", "regions", "clouds", "gates"]) {
    const item = el("div", "site-stat");
    item.append(el("span", "site-stat-value", values[key] ?? stats[key]));
    item.append(el("span", "site-stat-label", text(site, `copy.hero.stats.${key}`)));
    row.append(item);
  }
  hero.append(row);

  const button = el("a", "site-button", text(site, "copy.hero.cta"));
  button.href = "#journey";
  hero.append(button);

  // Decorative illustration: the SVG carries its own title, so the image itself is silent.
  const art = el("img", "site-hero-art");
  art.src = "/img/hero-office.svg";
  art.alt = "";
  art.width = 560;
  art.height = 400;
  hero.append(art);
}

function renderCta(site) {
  const cta = document.getElementById("cta");
  if (!cta) return;
  cta.replaceChildren();

  cta.append(el("h2", "site-cta-title", text(site, "copy.cta.title")));
  cta.append(el("p", "site-subline", text(site, "copy.cta.sub")));

  const label = text(site, "copy.cta.label") || text(site, "copy.cta.button");
  const button = el("a", "site-button", label);
  const href = text(site, "copy.cta.href");
  if (href) button.href = href;
  cta.append(button);
}

async function mountView(node, site) {
  const name = node.getAttribute("data-mount") || "";
  if (!/^[a-z][a-z0-9-]*$/.test(name)) return;

  let mod;
  try {
    mod = await import(`/js/${name}.js`);
  } catch (err) {
    // Only a missing file is an unbuilt view; any other failure is a real bug.
    let missing = false;
    try {
      const probe = await fetch(`/js/${name}.js`, { method: "HEAD" });
      missing = probe.status === 404;
    } catch {
      missing = false;
    }
    if (missing) {
      if (name !== "deck") {
        node.append(el("p", "site-placeholder", `Coming in the next wave: ${name}`));
      }
    } else {
      console.error(`Loading view "${name}" failed`, err);
    }
    return;
  }

  try {
    await mod.mount(node, site);
  } catch (err) {
    console.error(`Mounting view "${name}" failed`, err);
  }
}

async function main() {
  const site = await loadSite();
  if (!site) {
    const hero = document.getElementById("hero");
    if (hero) hero.append(el("p", "site-placeholder", "Content file not on main yet."));
    return;
  }

  for (const node of document.querySelectorAll("[data-text]")) {
    node.textContent = text(site, node.getAttribute("data-text"));
  }

  renderHero(site);
  renderCta(site);

  const mounts = Array.from(document.querySelectorAll("[data-mount]"));
  await Promise.allSettled(mounts.map((node) => mountView(node, site)));
}

main();
