# AGENTS.md: Nordbrücke demo

Rules for every agent working in this repo. They override anything an issue says.

## What this is
A demo site showing how a fictional systems integrator, Nordbrücke Digital, runs its client estate on Upsun Cloud and moves every change through Upsun Dispatch, Linear and GitHub. It is shown live on screen-shared calls. Brief: docs/brief.md.

## Stack
- Node.js 22. No runtime dependencies. No build step, bundler or framework.
- server.js: static file server on node:http, serving public/. Port from process.env.PORT (default 3000).
- Front end: plain HTML, CSS and ES modules in public/.
- Tests: node:test, run with `npm test`. Every pure function gets a test.
- Hosting: Upsun Cloud, config in .upsun/config.yaml. Each pull request gets a preview environment.

## How views plug in
- public/js/main.js loads public/data/site.js, renders the hero, CTA and footer, then for every element with `data-mount="<name>"` it imports public/js/<name>.js and calls `mount(element, site)`.
- A view module injects its own stylesheet (public/css/<name>.css) inside mount(). Do not edit index.html or main.js to add a view.
- Presenter controls (deck.js) talk to sections with a cancelable `deck:step` CustomEvent (`detail.dir` is 1 or -1) and a `deck:reset` event, both dispatched on the section element. A section that handles the step calls `event.preventDefault()`.

## Content rules
- All copy and figures live in public/data/site.js. Never hard-code copy in views.
- Nordbrücke Digital and its clients are fictional. The footer always shows `meta.disclaimer`.
- Hyperscaler services (BigQuery, Bedrock, Azure OpenAI and so on) are illustrative: dashed outline plus the label "Illustrative".
- No third-party logos. Name tools and clouds as text.
- Copy: sentence case, American English, no em or en dashes, no hype words (seamless, revolutionary, cutting-edge and similar).

## Visual rules (Upsun brand)
- Colors and fonts come only from the custom properties in public/css/base.css. Do not add colors.
- Violet leads. Lime only for rare emphasis, always with dark text. Orange, blue and pink for shapes, in rotation.
- Instrument Sans for text. Space Grotesk only for code, ids and short labels.
- Flat 2D. Every animation stops under `prefers-reduced-motion: reduce`.
- Prefix classes and keyframes with the view name (estate-, journey-, playbook-, proof-, deck-).

## Working rules
- Each issue lists the files it owns. Do not edit files another issue owns unless the issue says so.
- If a file an issue depends on is missing on main, stop and say so in the plan.
- If the Agent notes in an issue look cut off, stop and say so in the plan.
- Must read well at 1280x720 when screen-shared. No runtime network calls except Google Fonts.
