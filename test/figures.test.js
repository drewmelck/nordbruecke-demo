import { test } from "node:test";
import assert from "node:assert/strict";
import * as site from "../public/data/site.js";
import { figureShapes } from "../public/js/figures.js";

test("every cast member gets a little character", () => {
  for (const entry of site.journeyCast) {
    const shapes = figureShapes(entry);
    assert.ok(Array.isArray(shapes) && shapes.length > 0, entry.id);
    for (const [tag, attrs] of shapes) {
      assert.ok(["path", "rect", "circle"].includes(tag), `${entry.id}: ${tag}`);
      assert.equal(typeof attrs, "object");
    }
  }
});

test("Dispatch bots and Nordbrücke's own agent look different", () => {
  const find = (id) => site.journeyCast.find((p) => p.id === id);
  const head = (shapes) => shapes.find(([tag, a]) => tag === "rect" && a.width === "16").at(1).fill;
  assert.notEqual(head(figureShapes(find("coder"))), head(figureShapes(find("ownagent"))));
});

test("figureShapes returns null for unknown entries", () => {
  assert.equal(figureShapes(null), null);
  assert.equal(figureShapes({ kind: "person", icon: "nope" }), null);
});
