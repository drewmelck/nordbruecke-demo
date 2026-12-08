// Little characters for the journey: people and bots, each holding what they work with.
// Flat 32x32 drawings made for this site, in the Upsun palette. No photos, no third-party logos.
// A figure is chosen from the cast entry's kind (person, agent, platform) and its role icon.

const SVG_NS = "http://www.w3.org/2000/svg";
const INK = "#0C0F10";
const PANEL = "#252D31";
const WHITE = "#FFFFFF";
const VIOLET = "#6046FF";
const VIOLET_LIGHT = "#BFB5FF";
const LIME = "#D5F800";
const ORANGE = "#FF4A11";
const BLUE = "#00D0EC";
const PINK = "#E81CEC";
const GREY = "#646F75";

const line = (d, stroke, width = 1.3) => ["path", { d, fill: "none", stroke, "stroke-width": String(width), "stroke-linecap": "round", "stroke-linejoin": "round" }];
const shape = (tag, attrs) => [tag, attrs];

// Props: what each role holds.
const PROPS = {
  clipboard: [
    shape("rect", { x: "19", y: "17", width: "9", height: "12", rx: "1.5", fill: WHITE, stroke: INK, "stroke-width": "1.2" }),
    line("M21 21h5M21 24h4", VIOLET, 1.2),
  ],
  laptop: [
    shape("rect", { x: "8", y: "21", width: "16", height: "9", rx: "1.5", fill: PANEL }),
    line("M11 24.5h5M11 27h8", LIME, 1.2),
    shape("rect", { x: "6", y: "29.5", width: "20", height: "2", rx: "1", fill: INK }),
  ],
  shield: [
    shape("path", { d: "M24 16.5l5 2v3.6c0 3-2 5.2-5 6.5-3-1.3-5-3.5-5-6.5v-3.6z", fill: LIME, stroke: INK, "stroke-width": "1.2" }),
    line("M21.8 22.4l1.5 1.5 3-3", INK, 1.3),
  ],
  signoff: [
    shape("circle", { cx: "24.5", cy: "23.5", r: "5", fill: LIME, stroke: INK, "stroke-width": "1.2" }),
    line("M22.3 23.6l1.6 1.6 3-3.2", INK, 1.4),
  ],
  plan: [
    shape("rect", { x: "19.5", y: "16", width: "9", height: "12", rx: "1.5", fill: WHITE, stroke: INK, "stroke-width": "1.2" }),
    shape("circle", { cx: "21.8", cy: "19.6", r: "0.8", fill: VIOLET }),
    shape("circle", { cx: "21.8", cy: "22.4", r: "0.8", fill: VIOLET }),
    shape("circle", { cx: "21.8", cy: "25.2", r: "0.8", fill: VIOLET }),
    line("M23.6 19.6h3M23.6 22.4h3M23.6 25.2h3", VIOLET, 1),
  ],
  magnifier: [
    shape("circle", { cx: "23", cy: "22", r: "4", fill: VIOLET_LIGHT, stroke: INK, "stroke-width": "1.4" }),
    line("M26 25l3.5 3.5", INK, 2.2),
  ],
  bubble: [
    shape("path", { d: "M18 15.5h11a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5h-6l-3 2.5v-2.5h-2a1.5 1.5 0 0 1-1.5-1.5v-6a1.5 1.5 0 0 1 1.5-1.5z", fill: WHITE, stroke: INK, "stroke-width": "1.2" }),
    line("M20.8 20l1.4 1.4 2.8-2.8", VIOLET, 1.3),
  ],
};

function person(bodyColor, prop) {
  return [
    shape("path", { d: "M6 32c0-8 4.5-12 10-12s10 4 10 12z", fill: bodyColor }),
    shape("circle", { cx: "16", cy: "12", r: "5.5", fill: INK }),
    ...PROPS[prop],
  ];
}

function bot(headColor, prop) {
  return [
    line("M16 4.5v3", INK, 1.4),
    shape("circle", { cx: "16", cy: "3.5", r: "1.6", fill: LIME }),
    shape("rect", { x: "8", y: "7", width: "16", height: "11", rx: "3.5", fill: headColor }),
    shape("rect", { x: "11.5", y: "10.5", width: "3", height: "4", rx: "1.2", fill: VIOLET_LIGHT }),
    shape("rect", { x: "17.5", y: "10.5", width: "3", height: "4", rx: "1.2", fill: VIOLET_LIGHT }),
    shape("rect", { x: "10", y: "19", width: "12", height: "10", rx: "2.5", fill: PANEL }),
    ...PROPS[prop],
  ];
}

const CLOUD = [
  shape("path", { d: "M9 24h14a5 5 0 0 0 .8-9.9 7.5 7.5 0 0 0-14.3 1.9A4 4 0 0 0 9 24z", fill: VIOLET }),
  line("M12 18.5h7M12 21h4", WHITE, 1.3),
  shape("circle", { cx: "21.5", cy: "19.8", r: "1.1", fill: LIME }),
];

const PIPELINE = [
  line("M16 6.5v3M16 22.5v3M6.5 16h3M22.5 16h3M9.3 9.3l2.1 2.1M20.6 20.6l2.1 2.1M9.3 22.7l2.1-2.1M20.6 11.4l2.1-2.1", GREY, 2.6),
  shape("circle", { cx: "16", cy: "16", r: "5.5", fill: GREY }),
  shape("circle", { cx: "16", cy: "16", r: "2.2", fill: WHITE }),
];

// Person colors and props by role icon.
const PEOPLE = {
  clipboard: [ORANGE, "clipboard"], // project lead
  code: [VIOLET, "laptop"], // developer
  shield: [PINK, "shield"], // tech lead
  target: [BLUE, "signoff"], // product owner
};

// Bot props by role icon.
const BOTS = {
  plan: "plan",
  terminal: "laptop",
  search: "magnifier",
  comment: "bubble",
};

// The shapes for a cast entry, or null when no figure fits.
export function figureShapes(entry) {
  if (!entry) return null;
  const { kind, icon, org } = entry;
  if (kind === "person" && PEOPLE[icon]) return person(...PEOPLE[icon]);
  if (kind === "agent" && BOTS[icon]) return bot(org === "Upsun Dispatch" ? INK : PINK, BOTS[icon]);
  if (kind === "platform" && icon === "cloud") return CLOUD;
  if (kind === "platform" && icon === "gear") return PIPELINE;
  return null;
}

// The figure as an SVG element, or null. Browser only.
export function figureNode(entry) {
  const shapes = figureShapes(entry);
  if (!shapes) return null;
  const root = document.createElementNS(SVG_NS, "svg");
  root.setAttribute("viewBox", "0 0 32 32");
  root.setAttribute("aria-hidden", "true");
  root.setAttribute("focusable", "false");
  for (const [tag, attrs] of shapes) {
    const child = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) child.setAttribute(k, v);
    root.append(child);
  }
  return root;
}
