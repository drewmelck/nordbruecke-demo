import { test } from "node:test";
import assert from "node:assert/strict";
import { getPath, heroStats } from "../public/js/util.js";

test("getPath returns present values", () => {
  const obj = { a: { b: { c: "x" } }, list: ["y"] };
  assert.equal(getPath(obj, "a.b.c"), "x");
  assert.deepEqual(getPath(obj, "a.b"), { c: "x" });
  assert.equal(getPath(obj, "list.0"), "y");
});

test("getPath returns undefined for missing paths", () => {
  const obj = { a: { b: null, s: "str" } };
  assert.equal(getPath(obj, "a.x"), undefined);
  assert.equal(getPath(obj, "z.y.x"), undefined);
  assert.equal(getPath(obj, "a.b.c"), undefined);
  assert.equal(getPath(obj, "a.s.length"), undefined);
  assert.equal(getPath(undefined, "a"), undefined);
  assert.equal(getPath(obj, "toString"), undefined);
});

test("heroStats counts arrays, objects and gated steps", () => {
  const site = {
    clients: [{}, {}, {}],
    regions: { a: 1, b: 2 },
    clouds: ["aws", "gcp", "azure"],
    journey: {
      steps: [{ gate: "plan" }, { gate: null }, {}, { gate: "review" }],
    },
  };
  assert.deepEqual(heroStats(site), { clients: 3, regions: 2, clouds: 3, gates: 2 });
});

test("heroStats accepts journey as an array", () => {
  const site = { journey: [{ gate: "a" }, { gate: null }] };
  assert.equal(heroStats(site).gates, 1);
});

test("heroStats treats missing keys as zero", () => {
  assert.deepEqual(heroStats({}), { clients: 0, regions: 0, clouds: 0, gates: 0 });
  assert.deepEqual(heroStats(undefined), { clients: 0, regions: 0, clouds: 0, gates: 0 });
});
