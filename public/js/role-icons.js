// Role icons for the journey avatars: flat 24x24 line drawings made for this site.
// No third-party logos. Each icon draws in currentColor, so the avatar style sets the color.
//
// Each icon is a list of [tag, attributes] shapes. ROLE_ICONS holds them as inline SVG markup
// (for tests and any text use); iconNode() builds the same drawing as DOM nodes, so views never
// need to set innerHTML.
const SVG_NS = "http://www.w3.org/2000/svg";
const SVG_ATTRS = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": "2",
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
  "aria-hidden": "true",
  focusable: "false",
};

const SHAPES = {
  // Project lead: clipboard with a check.
  clipboard: [
    ["rect", { x: "6", y: "4", width: "12", height: "17", rx: "2" }],
    ["path", { d: "M9.5 4h5v3h-5z" }],
    ["path", { d: "M9 13.5l2 2 4-4" }],
  ],
  // Developer: code brackets.
  code: [
    ["path", { d: "M8 8l-4 4 4 4" }],
    ["path", { d: "M16 8l4 4-4 4" }],
    ["path", { d: "M13.5 6l-3 12" }],
  ],
  // Tech lead: shield with a check.
  shield: [
    ["path", { d: "M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" }],
    ["path", { d: "M9 12l2 2 4-4" }],
  ],
  // Product owner: target.
  target: [
    ["circle", { cx: "12", cy: "12", r: "8" }],
    ["circle", { cx: "12", cy: "12", r: "4" }],
    ["circle", { cx: "12", cy: "12", r: "1", fill: "currentColor" }],
  ],
  // Planning agent: a numbered plan.
  plan: [
    ["path", { d: "M10 7h9M10 12h9M10 17h9" }],
    ["circle", { cx: "5.5", cy: "7", r: "1.2" }],
    ["circle", { cx: "5.5", cy: "12", r: "1.2" }],
    ["circle", { cx: "5.5", cy: "17", r: "1.2" }],
  ],
  // Coding agent: terminal prompt.
  terminal: [
    ["rect", { x: "3", y: "5", width: "18", height: "14", rx: "2" }],
    ["path", { d: "M7 10l3 2-3 2" }],
    ["path", { d: "M12 15h5" }],
  ],
  // Critic: magnifying glass.
  search: [
    ["circle", { cx: "11", cy: "11", r: "6" }],
    ["path", { d: "M20 20l-4.5-4.5" }],
  ],
  // Code review agent: comment with a check.
  comment: [
    ["path", { d: "M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-9l-4 3v-3H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" }],
    ["path", { d: "M9 10.5l2 2 4-4" }],
  ],
  // Platform: cloud.
  cloud: [
    ["path", { d: "M7 18h10a4 4 0 0 0 .6-8 6 6 0 0 0-11.4 1.5A3.3 3.3 0 0 0 7 18z" }],
  ],
  // Pipeline: gear.
  gear: [
    ["circle", { cx: "12", cy: "12", r: "3" }],
    ["path", { d: "M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" }],
  ],
};

const attrString = (attrs) =>
  Object.entries(attrs).map(([k, v]) => ` ${k}="${v}"`).join("");

const toMarkup = (shapes) =>
  `<svg${attrString(SVG_ATTRS)}>${shapes.map(([tag, attrs]) => `<${tag}${attrString(attrs)}/>`).join("")}</svg>`;

export const ROLE_ICONS = Object.fromEntries(
  Object.entries(SHAPES).map(([name, shapes]) => [name, toMarkup(shapes)]),
);

export function iconSvg(name) {
  return (name && ROLE_ICONS[name]) || "";
}

// The same icon as an SVG element, or null when the name is unknown. Browser only.
export function iconNode(name) {
  const shapes = name && Object.hasOwn(SHAPES, name) ? SHAPES[name] : null;
  if (!shapes) return null;
  const root = document.createElementNS(SVG_NS, "svg");
  for (const [k, v] of Object.entries(SVG_ATTRS)) root.setAttribute(k, v);
  for (const [tag, attrs] of shapes) {
    const child = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) child.setAttribute(k, v);
    root.append(child);
  }
  return root;
}
