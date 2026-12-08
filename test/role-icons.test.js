import { test } from "node:test";
import assert from "node:assert/strict";
import * as site from "../public/data/site.js";
import { ROLE_ICONS, iconSvg } from "../public/js/role-icons.js";

test("every cast member has a role icon that exists", () => {
  for (const person of site.journeyCast) {
    assert.ok(person.icon, `${person.id}: no icon`);
    assert.ok(ROLE_ICONS[person.icon], `${person.id}: unknown icon ${person.icon}`);
  }
});

test("role icons are inline SVG and iconSvg falls back to empty", () => {
  for (const [name, markup] of Object.entries(ROLE_ICONS)) {
    assert.ok(markup.startsWith("<svg") && markup.endsWith("</svg>"), name);
    assert.ok(markup.includes('stroke="currentColor"'), name);
  }
  assert.equal(iconSvg("nope"), "");
  assert.equal(iconSvg(undefined), "");
});
