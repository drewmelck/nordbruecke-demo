import { test } from "node:test";
import assert from "node:assert/strict";
import * as site from "../public/data/site.js";

const ids = (list) => list.map((x) => x.id);
const unique = (list) => new Set(list).size === list.length;

test("ids are unique", () => {
  for (const list of [site.clouds, site.regions, site.clients, site.journey.steps, site.playbook.sources]) {
    assert.ok(unique(ids(list)), "duplicate id");
  }
});

test("every region points at a known cloud", () => {
  const cloudIds = ids(site.clouds);
  for (const r of site.regions) assert.ok(cloudIds.includes(r.cloud), r.id);
});

test("every client sits in a known region and calls services on known clouds", () => {
  const regionIds = ids(site.regions);
  const cloudIds = ids(site.clouds);
  for (const c of site.clients) {
    assert.ok(regionIds.includes(c.region), c.id);
    for (const s of c.hyperscalerServices) assert.ok(cloudIds.includes(s.cloud), `${c.id}: ${s.name}`);
    assert.ok(c.environments.production >= 1, c.id);
  }
});

test("headline figures match the data", () => {
  assert.equal(site.clients.length, 12);
  assert.equal(site.regions.length, 7);
  assert.equal(site.clouds.length, 3);
  assert.equal(site.journey.steps.filter((s) => s.gate).length, 4);
});

test("journey client exists and every step is complete", () => {
  assert.ok(ids(site.clients).includes(site.journey.clientId));
  for (const s of site.journey.steps) {
    for (const key of ["id", "tool", "actor", "title", "body", "detail"]) assert.ok(s[key], `${s.id}.${key}`);
    assert.ok(["person", "agent", "platform"].includes(s.actor), s.id);
  }
});

test("copy follows the brand rules: no em or en dashes", () => {
  const text = JSON.stringify(site);
  assert.ok(!text.includes("—"), "em dash found");
  assert.ok(!text.includes("–"), "en dash found");
});
