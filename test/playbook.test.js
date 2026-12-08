import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gateLabels, repoChips, summarizeProof, groupByWave } from "../public/js/playbook-model.js";
import * as site from "../public/data/site.js";

const seed = JSON.parse(
  readFileSync(new URL("../public/data/proof.json", import.meta.url), "utf8"),
);

test("gateLabels returns the non-null gates in order", () => {
  assert.deepEqual(gateLabels(site.journey.steps), [
    "Plan review",
    "Code review",
    "Client sign-off",
    "Merge",
  ]);
  assert.equal(gateLabels(site.journey.steps).length, 4);
});

test("gateLabels tolerates empty and non-array input", () => {
  assert.deepEqual(gateLabels([]), []);
  assert.deepEqual(gateLabels(undefined), []);
  assert.deepEqual(gateLabels(null), []);
  assert.deepEqual(gateLabels("steps"), []);
  assert.deepEqual(gateLabels([null, { gate: null }, { title: "x" }]), []);
});

test("repoChips lists every client in order with its cloud", () => {
  const chips = repoChips(site);
  assert.equal(chips.length, 12);
  assert.deepEqual(chips.map((c) => c.id), site.clients.map((c) => c.id));
  assert.equal(chips.find((c) => c.id === "fjellvind").cloud, "aws");
  assert.equal(chips.find((c) => c.id === "hafenlicht").cloud, "gcp");
  for (const chip of chips) {
    assert.ok(chip.cloud, `${chip.id} has a cloud`);
    assert.ok(chip.name);
  }
});

test("repoChips gives a null cloud for an unknown region and does not throw", () => {
  const chips = repoChips({
    clients: [{ id: "a", name: "A", region: "nowhere" }],
    regions: site.regions,
  });
  assert.deepEqual(chips, [{ id: "a", name: "A", cloud: null }]);
  assert.deepEqual(repoChips(undefined), []);
  assert.deepEqual(repoChips({}), []);
});

test("summarizeProof counts issues, pull requests and merges", () => {
  assert.deepEqual(summarizeProof(seed), { issues: 6, withPr: 0, merged: 0 });
  const items = seed.items.map((item, index) =>
    index === 0
      ? { ...item, pr: "https://github.com/drewmelck/nordbruecke-demo/pull/1", merged: true }
      : index === 1
        ? { ...item, pr: "https://github.com/drewmelck/nordbruecke-demo/pull/2" }
        : item,
  );
  assert.deepEqual(summarizeProof({ ...seed, items }), { issues: 6, withPr: 2, merged: 1 });
});

test("summarizeProof returns zeros for empty or missing input", () => {
  const zeros = { issues: 0, withPr: 0, merged: 0 };
  assert.deepEqual(summarizeProof({ items: [] }), zeros);
  assert.deepEqual(summarizeProof({}), zeros);
  assert.deepEqual(summarizeProof(null), zeros);
  assert.deepEqual(summarizeProof(undefined), zeros);
});

test("groupByWave groups the seed into three ascending waves", () => {
  const groups = groupByWave(seed.items);
  assert.deepEqual(groups.map((g) => g.wave), [1, 2, 3]);
  assert.deepEqual(groups.map((g) => g.items.length), [1, 1, 4]);
  assert.deepEqual(groups[2].items.map((i) => i.issue), ["DRE-14", "DRE-15", "DRE-16", "DRE-17"]);
});

test("groupByWave sorts unsorted input and does not mutate it", () => {
  const input = [
    { issue: "c", wave: 3 },
    { issue: "a", wave: 1 },
    { issue: "d", wave: 3 },
    { issue: "b", wave: 2 },
  ];
  const copy = JSON.parse(JSON.stringify(input));
  const groups = groupByWave(input);
  assert.deepEqual(groups.map((g) => g.wave), [1, 2, 3]);
  assert.deepEqual(groups[2].items.map((i) => i.issue), ["c", "d"]);
  assert.deepEqual(input, copy);
  assert.deepEqual(groupByWave([]), []);
  assert.deepEqual(groupByWave(undefined), []);
});

test("the seed proof.json has the expected shape", () => {
  assert.equal(seed.repo, site.meta.repoUrl);
  assert.ok(Array.isArray(seed.items));
  for (const item of seed.items) {
    assert.equal(typeof item.issue, "string");
    assert.equal(typeof item.title, "string");
    assert.equal(typeof item.url, "string");
    assert.ok(Number.isInteger(item.wave));
    assert.ok(item.pr === null || typeof item.pr === "string");
    assert.equal(typeof item.merged, "boolean");
  }
});
