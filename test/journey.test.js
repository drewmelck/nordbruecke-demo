import { test } from "node:test";
import assert from "node:assert/strict";
import { clampStep, stepStates, toolBands, formatStepOf } from "../public/js/journey-model.js";
import * as site from "../public/data/site.js";

test("clampStep keeps the index in range", () => {
  assert.equal(clampStep(3, 9), 3);
  assert.equal(clampStep(-2, 9), 0);
  assert.equal(clampStep(20, 9), 8);
  assert.equal(clampStep(5, 1), 0);
  assert.equal(clampStep(2, 0), 0);
  assert.equal(clampStep(NaN, 9), 0);
  assert.equal(clampStep(Infinity, 9), 0);
  assert.equal(clampStep(2.7, 9), 2);
});

test("stepStates marks done, current and todo", () => {
  const steps = site.journey.steps;
  const first = stepStates(steps, 0);
  assert.equal(first.length, steps.length);
  assert.deepEqual(first.slice(0, 2), ["current", "todo"]);

  const mid = stepStates([{}, {}, {}, {}], 2);
  assert.deepEqual(mid, ["done", "done", "current", "todo"]);

  const last = stepStates([{}, {}, {}], 2);
  assert.deepEqual(last, ["done", "done", "current"]);

  assert.deepEqual(stepStates([{}, {}, {}], 99), ["done", "done", "current"]);
  assert.deepEqual(stepStates([{}, {}, {}], -4), ["current", "todo", "todo"]);
  assert.deepEqual(stepStates([], 0), []);
});

test("toolBands groups consecutive tools", () => {
  assert.deepEqual(toolBands([]), []);
  assert.deepEqual(toolBands([{ tool: "A" }]), [{ tool: "A", from: 0, to: 0 }]);
  assert.deepEqual(toolBands([{ tool: "A" }, { tool: "B" }, { tool: "A" }]), [
    { tool: "A", from: 0, to: 0 },
    { tool: "B", from: 1, to: 1 },
    { tool: "A", from: 2, to: 2 },
  ]);
});

test("toolBands for the real journey data", () => {
  assert.deepEqual(toolBands(site.journey.steps), [
    { tool: "Linear", from: 0, to: 1 },
    { tool: "Upsun Dispatch", from: 2, to: 3 },
    { tool: "GitHub", from: 4, to: 5 },
    { tool: "Upsun Cloud", from: 6, to: 6 },
    { tool: "GitHub", from: 7, to: 7 },
    { tool: "Upsun Cloud", from: 8, to: 8 },
  ]);
});

test("formatStepOf replaces placeholders", () => {
  assert.equal(formatStepOf("Step {n} of {total}", 3, 9), "Step 3 of 9");
  assert.equal(formatStepOf("{n}/{total} {n}", 1, 2), "1/2 1");
  assert.equal(formatStepOf("No placeholders", 3, 9), "No placeholders");
  assert.equal(formatStepOf(site.copy.labels.stepOf, 1, site.journey.steps.length), "Step 1 of 9");
});

test("the journey has nine steps and four gates", () => {
  assert.equal(site.journey.steps.length, 9);
  assert.equal(site.journey.steps.filter((s) => s.gate).length, 4);
});
