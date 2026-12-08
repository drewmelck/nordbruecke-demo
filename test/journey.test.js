import { test } from "node:test";
import assert from "node:assert/strict";
import {
  clampStep, stepStates, toolBands, formatStepOf,
  routeById, routeFromSearch, routeForKey, gateCount, isLastStep, sectionInView,
  peopleFor, ticketStatus, toolColor,
} from "../public/js/journey-model.js";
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
    { tool: "GitHub", from: 4, to: 4 },
    { tool: "Upsun Dispatch", from: 5, to: 5 },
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

test("the journey has nine steps and three gates, none on the plan", () => {
  assert.equal(site.journey.steps.length, 9);
  assert.equal(site.journey.steps.filter((s) => s.gate).length, 3);
  assert.equal(site.journey.steps.find((s) => s.id === "plan").gate, null);
});

test("routeById returns the match, else the first route, else null", () => {
  const routes = site.journeyRoutes;
  assert.equal(routeById(routes, "cloud"), routes[0]);
  assert.equal(routeById(routes, "dispatch"), routes[1]);
  assert.equal(routeById(routes, "full"), routes[2]);
  assert.equal(routeById(routes, "nope"), routes[0]);
  assert.equal(routeById(routes, undefined), routes[0]);
  assert.equal(routeById([], "full"), null);
  assert.equal(routeById(undefined, "full"), null);
  assert.equal(routeById("full", "full"), null);
});

test("routeForKey maps 1 to 9 onto the routes", () => {
  const routes = site.journeyRoutes;
  assert.equal(routeForKey(routes, "1"), routes[0]);
  assert.equal(routeForKey(routes, "2"), routes[1]);
  assert.equal(routeForKey(routes, "3"), routes[2]);
  assert.equal(routeForKey(routes, "4"), null);
  assert.equal(routeForKey(routes, "9"), null);
  assert.equal(routeForKey(routes, "0"), null);
  assert.equal(routeForKey(routes, "10"), null);
  assert.equal(routeForKey(routes, "a"), null);
  assert.equal(routeForKey(routes, ""), null);
  assert.equal(routeForKey(routes, 1), null);
  assert.equal(routeForKey(routes, undefined), null);
  assert.equal(routeForKey(routes.slice(0, 2), "3"), null);
  assert.equal(routeForKey(undefined, "1"), null);
});

test("gateCount counts steps with a gate", () => {
  assert.deepEqual(site.journeyRoutes.map((r) => gateCount(r.steps)), [3, 3, 3]);
  assert.equal(gateCount([]), 0);
  assert.equal(gateCount(undefined), 0);
  assert.equal(gateCount([{ gate: null }, { gate: "Merge" }, {}]), 1);
});

test("isLastStep is true only on the final step", () => {
  assert.equal(isLastStep(8, 9), true);
  assert.equal(isLastStep(7, 9), false);
  assert.equal(isLastStep(0, 9), false);
  assert.equal(isLastStep(99, 9), true);
  assert.equal(isLastStep(0, 1), true);
  assert.equal(isLastStep(0, 0), false);
  assert.equal(isLastStep(NaN, 3), false);
});

test("sectionInView: top in the top half, or covering half the viewport", () => {
  const vh = 720;
  assert.equal(sectionInView({ top: 64, bottom: 900 }, vh), true);
  assert.equal(sectionInView({ top: 0, bottom: 800 }, vh), true);
  assert.equal(sectionInView({ top: 360, bottom: 1200 }, vh), true);
  assert.equal(sectionInView({ top: 361, bottom: 1200 }, vh), false);
  assert.equal(sectionInView({ top: 900, bottom: 1700 }, vh), false);
  assert.equal(sectionInView({ top: -200, bottom: 600 }, vh), true);
  assert.equal(sectionInView({ top: -700, bottom: 100 }, vh), false);
  assert.equal(sectionInView({ top: -100, bottom: 1000 }, vh), true);
  assert.equal(sectionInView(null, vh), false);
  assert.equal(sectionInView({ top: 0, bottom: 800 }, 0), false);
});

test("toolBands for the cloud and dispatch routes", () => {
  const [cloud, dispatch] = site.journeyRoutes;
  assert.deepEqual(toolBands(cloud.steps), [
    { tool: "Linear", from: 0, to: 0 },
    { tool: "Your team", from: 1, to: 1 },
    { tool: "GitHub", from: 2, to: 3 },
    { tool: "Upsun Cloud", from: 4, to: 4 },
    { tool: "GitHub", from: 5, to: 5 },
    { tool: "Upsun Cloud", from: 6, to: 6 },
  ]);
  assert.deepEqual(toolBands(dispatch.steps), [
    { tool: "Linear", from: 0, to: 1 },
    { tool: "Upsun Dispatch", from: 2, to: 3 },
    { tool: "GitHub", from: 4, to: 4 },
    { tool: "Upsun Dispatch", from: 5, to: 5 },
    { tool: "Your pipeline", from: 6, to: 6 },
    { tool: "GitHub", from: 7, to: 7 },
    { tool: "Your pipeline", from: 8, to: 8 },
  ]);
});

test("peopleFor returns cast entries in order and skips unknown ids", () => {
  const cast = site.journeyCast;
  const names = (list) => list.map((p) => p.id);
  assert.deepEqual(names(peopleFor(site.journeyWho, "full", "plan", cast)), ["planner", "jonas"]);
  assert.deepEqual(names(peopleFor(site.journeyWho, "cloud", "build", cast)), ["jonas", "ownagent"]);
  assert.equal(peopleFor(site.journeyWho, "full", "plan", cast)[0], cast.find((p) => p.id === "planner"));
  assert.deepEqual(names(peopleFor({ r: { s: ["x", "mara", "nope"] } }, "r", "s", cast)), ["mara"]);
  assert.deepEqual(peopleFor(site.journeyWho, "nope", "plan", cast), []);
  assert.deepEqual(peopleFor(site.journeyWho, "full", "nope", cast), []);
  assert.deepEqual(peopleFor({ r: { s: "mara" } }, "r", "s", cast), []);
  assert.deepEqual(peopleFor(site.journeyWho, "full", "plan", undefined), []);
  assert.deepEqual(peopleFor(undefined, "full", "plan", cast), []);
  assert.deepEqual(peopleFor(null, undefined, undefined, null), []);
});

test("ticketStatus maps a step to a status, else In progress", () => {
  const d = site.journeyTicketDetail;
  assert.equal(ticketStatus(d, "define"), "Todo");
  assert.equal(ticketStatus(d, "build"), "In progress");
  assert.equal(ticketStatus(d, "review"), "In review");
  assert.equal(ticketStatus(d, "merge"), "Done");
  assert.equal(ticketStatus(d, "nope"), "In progress");
  assert.equal(ticketStatus(undefined, "define"), "In progress");
  assert.equal(ticketStatus({}, "define"), "In progress");
  assert.equal(ticketStatus({ statusByStep: { a: "" } }, "a"), "In progress");
});

test("toolColor gives one color per tool", () => {
  assert.equal(toolColor("Linear"), "orange");
  assert.equal(toolColor("GitHub"), "blue");
  assert.equal(toolColor("Your team"), "pink");
  assert.equal(toolColor("Upsun Dispatch"), "violet");
  assert.equal(toolColor("Upsun Cloud"), "violet");
  assert.equal(toolColor("Your pipeline"), null);
  assert.equal(toolColor(undefined), null);
  assert.equal(toolColor(""), null);
});

test("routes open in tab order, Cloud only first", () => {
  assert.deepEqual(site.journeyRoutes.map((r) => r.label), ["Cloud only", "Dispatch only", "Dispatch and Cloud"]);
  assert.equal(routeById(site.journeyRoutes, routeFromSearch("")).id, "cloud");
});

test("routeFromSearch reads ?route= from the page address", () => {
  assert.equal(routeFromSearch("?route=dispatch"), "dispatch");
  assert.equal(routeFromSearch("?x=1&route=full"), "full");
  assert.equal(routeFromSearch("?route="), undefined);
  assert.equal(routeFromSearch(""), undefined);
  assert.equal(routeFromSearch(undefined), undefined);
  assert.equal(routeById(site.journeyRoutes, routeFromSearch("?route=nope")).id, "cloud");
});
