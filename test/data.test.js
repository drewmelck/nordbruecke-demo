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
  assert.equal(site.journey.steps.filter((s) => s.gate).length, 3);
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

test("journey routes: three routes, complete steps, right gates and tools", () => {
  const routes = site.journeyRoutes;
  assert.deepEqual(routes.map((r) => r.id), ["cloud", "dispatch", "full"]);
  assert.equal(routes[2].steps, site.journey.steps);
  const gates = (r) => r.steps.filter((s) => s.gate).length;
  assert.deepEqual(routes.map(gates), [3, 3, 3]);
  for (const r of routes) {
    assert.ok(r.label && r.summary && r.banner, r.id);
    assert.ok(["real", "illustrative"].includes(r.status), r.id);
    assert.ok(unique(ids(r.steps)), `${r.id}: duplicate step id`);
    for (const s of r.steps) {
      for (const key of ["id", "tool", "actor", "title", "body", "detail"]) assert.ok(s[key], `${r.id}.${s.id}.${key}`);
    }
    const illustrative = r.steps.some((s) => s.illustrative);
    assert.equal(illustrative, r.status === "illustrative", `${r.id}: illustrative steps must match the route status`);
  }
  const tools = (r) => new Set(r.steps.map((s) => s.tool));
  assert.ok(!tools(routes[0]).has("Upsun Dispatch"), "cloud route must not use Dispatch");
  assert.ok(!tools(routes[1]).has("Upsun Cloud"), "dispatch route must not use Upsun Cloud");
});

test("journey cast and people: every step names someone who exists", () => {
  const castIds = ids(site.journeyCast);
  assert.ok(unique(castIds));
  for (const c of site.journeyCast) {
    for (const key of ["id", "name", "role", "org", "kind", "initials"]) assert.ok(c[key], `${c.id}.${key}`);
    assert.ok(["person", "agent", "platform"].includes(c.kind), c.id);
  }
  for (const r of site.journeyRoutes) {
    const who = site.journeyWho[r.id];
    assert.ok(who, `${r.id}: no people`);
    for (const s of r.steps) {
      assert.ok(Array.isArray(who[s.id]) && who[s.id].length > 0, `${r.id}.${s.id}: nobody`);
      for (const id of who[s.id]) assert.ok(castIds.includes(id), `${r.id}.${s.id}: unknown ${id}`);
      assert.ok(site.journeyTicketDetail.statusByStep[s.id], `${s.id}: no ticket status`);
    }
  }
  const d = site.journeyTicketDetail;
  assert.ok(castIds.includes(d.reporter) && castIds.includes(d.assignee));
  assert.ok(d.description && d.acceptance.length >= 1 && d.labels.length >= 1);
});

test("the hero speaks for the whole agency, the estate zooms in on twelve", () => {
  assert.match(site.copy.hero.title, /^Hundreds of clients/);
  assert.equal(site.copy.hero.statValues.clients, "200+");
  assert.ok(site.copy.estate.sub.includes(`${site.clients.length} example clients`));
});
