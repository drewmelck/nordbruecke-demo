import { test } from "node:test";
import assert from "node:assert/strict";
import { groupEstate, envDots, cloudOf } from "../public/js/estate-model.js";
import * as site from "../public/data/site.js";

test("groupEstate follows clouds order", () => {
  const groups = groupEstate(site);
  assert.deepEqual(groups.map((g) => g.cloud.id), site.clouds.map((c) => c.id));
});

test("groupEstate groups regions and clients", () => {
  const groups = groupEstate(site);
  const gcp = groups.find((g) => g.cloud.id === "gcp");
  assert.equal(gcp.regions.length, 3);
  assert.deepEqual(gcp.regions.map((r) => r.region.id), ["de-2", "ch-1", "uk-1"]);
  const de2 = gcp.regions.find((r) => r.region.id === "de-2");
  assert.equal(de2.clients.length, 3);
  assert.deepEqual(de2.clients.map((c) => c.id), ["hafenlicht", "rheinkant", "ostseeblick"]);
  const regionCount = groups.reduce((n, g) => n + g.regions.length, 0);
  const clientCount = groups.reduce((n, g) => n + g.regions.reduce((m, r) => m + r.clients.length, 0), 0);
  assert.equal(regionCount, 7);
  assert.equal(clientCount, 12);
});

test("groupEstate omits empty regions and tolerates missing arrays", () => {
  const synthetic = {
    clouds: [{ id: "a", name: "A" }, { id: "b", name: "B" }],
    regions: [
      { id: "r1", cloud: "a", label: "One" },
      { id: "r2", cloud: "a", label: "Two" },
    ],
    clients: [{ id: "c1", region: "r1" }],
  };
  const groups = groupEstate(synthetic);
  assert.equal(groups.length, 2);
  assert.deepEqual(groups[0].regions.map((r) => r.region.id), ["r1"]);
  assert.deepEqual(groups[1].regions, []);
  assert.deepEqual(groupEstate({}), []);
  assert.deepEqual(groupEstate(undefined), []);
});

test("envDots orders production, staging, preview", () => {
  assert.deepEqual(envDots({ production: 1, staging: 1, previews: 3 }), [
    "production", "staging", "preview", "preview", "preview",
  ]);
  assert.deepEqual(envDots({ production: 2, staging: 0, previews: 1 }), [
    "production", "production", "preview",
  ]);
});

test("envDots coerces missing and invalid values to zero", () => {
  assert.deepEqual(envDots({}), []);
  assert.deepEqual(envDots(null), []);
  assert.deepEqual(envDots(undefined), []);
  assert.deepEqual(envDots({ production: "x", staging: -2, previews: null }), []);
});

test("envDots matches every client's environment totals", () => {
  for (const client of site.clients) {
    const e = client.environments;
    assert.equal(envDots(e).length, e.production + e.staging + e.previews);
  }
});

test("cloudOf returns the cloud for a region", () => {
  assert.equal(cloudOf(site, "de-2").id, "gcp");
  assert.equal(cloudOf(site, "fr-4").id, "azure");
  assert.equal(cloudOf(site, "eu").id, "aws");
  assert.equal(cloudOf(site, "nope"), undefined);
  assert.equal(cloudOf({}, "de-2"), undefined);
});

test("every client's region resolves to a cloud", () => {
  for (const client of site.clients) {
    assert.ok(cloudOf(site, client.region), client.id);
  }
});
