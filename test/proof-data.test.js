import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { prLabel } from "../public/js/playbook-model.js";

const proof = JSON.parse(readFileSync(new URL("../public/data/proof.json", import.meta.url), "utf8"));

test("prLabel shortens pull request links to their number", () => {
  assert.equal(prLabel("https://github.com/drewmelck/nordbruecke-demo/pull/13"), "#13");
  assert.equal(prLabel("https://github.com/drewmelck/nordbruecke-demo/pull/7/"), "#7");
  assert.equal(prLabel("https://example.com/x"), "example.com/x");
  assert.equal(prLabel(undefined), "");
});

test("proof.json: every wave has a name, issues and pull requests are unique", () => {
  const waves = new Set(proof.items.map((i) => String(i.wave)));
  for (const wave of waves) assert.ok(proof.waves && proof.waves[wave], `wave ${wave} has no name`);
  const issues = proof.items.map((i) => i.issue);
  assert.equal(new Set(issues).size, issues.length, "duplicate issue");
  const prs = proof.items.map((i) => i.pr).filter(Boolean);
  assert.equal(new Set(prs).size, prs.length, "duplicate pull request");
});
