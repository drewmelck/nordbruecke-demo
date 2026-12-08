import { test } from "node:test";
import assert from "node:assert/strict";
import { keyToAction, nextIndex, hudLabel } from "../public/js/deck-model.js";

test("keyToAction maps every presenter key", () => {
  assert.equal(keyToAction("ArrowRight"), "next");
  assert.equal(keyToAction("PageDown"), "next");
  assert.equal(keyToAction(" "), "next");
  assert.equal(keyToAction("ArrowLeft"), "prev");
  assert.equal(keyToAction("PageUp"), "prev");
  assert.equal(keyToAction("Home"), "first");
});

test("keyToAction accepts r, f and h in either case", () => {
  assert.equal(keyToAction("r"), "reset");
  assert.equal(keyToAction("R"), "reset");
  assert.equal(keyToAction("f"), "fullscreen");
  assert.equal(keyToAction("F"), "fullscreen");
  assert.equal(keyToAction("h"), "hud");
  assert.equal(keyToAction("H"), "hud");
});

test("keyToAction returns null for anything else", () => {
  assert.equal(keyToAction("a"), null);
  assert.equal(keyToAction("Enter"), null);
  assert.equal(keyToAction("ArrowUp"), null);
  assert.equal(keyToAction(""), null);
  assert.equal(keyToAction("toString"), null);
  assert.equal(keyToAction(undefined), null);
  assert.equal(keyToAction(null), null);
  assert.equal(keyToAction(39), null);
  assert.equal(keyToAction({}), null);
});

test("nextIndex steps forward and back", () => {
  assert.equal(nextIndex(0, 6, 1), 1);
  assert.equal(nextIndex(3, 6, 1), 4);
  assert.equal(nextIndex(3, 6, -1), 2);
  assert.equal(nextIndex(3, 6, 0), 3);
});

test("nextIndex clamps at both ends", () => {
  assert.equal(nextIndex(0, 6, -1), 0);
  assert.equal(nextIndex(5, 6, 1), 5);
  assert.equal(nextIndex(2, 6, 99), 5);
  assert.equal(nextIndex(2, 6, -99), 0);
  assert.equal(nextIndex(9, 6, 0), 5);
  assert.equal(nextIndex(-4, 6, 0), 0);
});

test("nextIndex handles empty and single decks", () => {
  assert.equal(nextIndex(0, 0, 1), 0);
  assert.equal(nextIndex(3, -2, 1), 0);
  assert.equal(nextIndex(0, 1, 1), 0);
  assert.equal(nextIndex(0, 1, -1), 0);
});

test("nextIndex survives non-finite input", () => {
  assert.equal(nextIndex(NaN, 6, 1), 0);
  assert.equal(nextIndex(Infinity, 6, 1), 0);
  assert.equal(nextIndex(2, NaN, 1), 0);
  assert.equal(nextIndex(2, 6, NaN), 2);
  assert.equal(nextIndex(2, 6, Infinity), 2);
  assert.equal(nextIndex(1.9, 6, 1), 2);
});

test("hudLabel shows the position and the label", () => {
  assert.equal(hudLabel(1, 6, "Estate"), "2 / 6 Estate");
  assert.equal(hudLabel(0, 6, ""), "1 / 6");
  assert.equal(hudLabel(5, 6, undefined), "6 / 6");
});
