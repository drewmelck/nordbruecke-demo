import { test } from "node:test";
import assert from "node:assert/strict";
import * as site from "../public/data/site.js";
import { artifactFor, logLine } from "../public/js/journey-artifacts.js";

test("artifactFor prefers the route's own artifact, then the shared one", () => {
  const a = { build: { title: "shared" }, "cloud.build": { title: "cloud" } };
  assert.equal(artifactFor(a, "cloud", "build").title, "cloud");
  assert.equal(artifactFor(a, "full", "build").title, "shared");
  assert.equal(artifactFor(a, "full", "nope"), null);
  assert.equal(artifactFor(null, "full", "build"), null);
});

test("logLine splits commands from output", () => {
  assert.deepEqual(logLine("$ git push"), { command: true, text: "git push" });
  assert.deepEqual(logLine("Environment is live"), { command: false, text: "Environment is live" });
});

test("every step except Write the ticket shows something, and names real people", () => {
  const castIds = site.journeyCast.map((p) => p.id);
  for (const route of site.journeyRoutes) {
    for (const step of route.steps) {
      if (step.id === "define") continue;
      const art = artifactFor(site.journeyArtifacts, route.id, step.id);
      assert.ok(art, `${route.id}.${step.id}: nothing to show`);
      assert.ok(["log", "card", "comments"].includes(art.kind), `${route.id}.${step.id}`);
      const people = [...(art.items || []).map((i) => i.who), art.comment && art.comment.who].filter(Boolean);
      for (const id of people) assert.ok(castIds.includes(id), `${route.id}.${step.id}: unknown ${id}`);
      if (step.illustrative) assert.equal(art.illustrative, true, `${route.id}.${step.id} must be marked illustrative`);
    }
  }
});
