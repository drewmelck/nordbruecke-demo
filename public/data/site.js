// All copy and figures for the Nordbrücke demo site.
// Nordbrücke Digital and its clients are fictional. Figures are illustrative.
// Upsun region ids, clouds and locations were checked against docs.upsun.com/development/regions on 2026-12-08.

export const meta = {
  siName: "Nordbrücke Digital",
  siShort: "Nordbrücke",
  disclaimer: "Nordbrücke Digital and its clients are fictional. Figures are illustrative.",
  repoUrl: "https://github.com/drewmelck/nordbruecke-demo",
  regionsCheckedOn: "2026-12-08",
};

export const copy = {
  nav: { estate: "Estate", journey: "One ticket", playbook: "Playbook", proof: "Built this way" },
  hero: {
    eyebrow: "Upsun for systems integrators",
    title: "Hundreds of clients. One way to ship.",
    sub: "Nordbrücke Digital runs every client on Upsun Cloud, across AWS, Google Cloud and Azure. Every pull request gets its own preview environment, and people approve each change before it ships.",
    cta: "Follow a ticket",
    stats: { clients: "clients", regions: "regions", clouds: "clouds", gates: "human gates per change" },
    // Shown instead of the counted figure: the estate below zooms in on twelve of these clients.
    statValues: { clients: "200+" },
  },
  labels: {
    production: "Production", staging: "Staging", previews: "Preview environments", stack: "Stack",
    openIssues: "Open issues", allClouds: "All clouds", close: "Close",
    back: "Back", next: "Next", restart: "Restart", stepOf: "Step {n} of {total}", gate: "Human gate",
    actors: { person: "Person", agent: "Agent", platform: "Platform" },
    rules: "Nordbrücke rules", repos: "Client repos",
    proofIssues: "Issues", proofMerged: "Merged pull requests", proofPending: "Pull request pending", viewRepo: "View the repo on GitHub",
    keys: "Arrows to move · R to reset · F for full screen · H to hide",
  },
  estate: {
    title: "The estate",
    sub: "Let's zoom in on 12 example clients on different stacks and regions. One config format, one workflow, one set of review rules.",
    legendUpsun: "Upsun Cloud services",
    legendHyperscaler: "Hyperscaler services the app calls",
    illustrative: "Illustrative",
    followTicket: "Follow a ticket for this client",
  },
  journey: {
    title: "One ticket, start to finish",
    sub: "Hafenlicht Logistik wants a delivery-window filter. Here is how the change moves from Linear to production.",
    simulated: "Simulated walkthrough, based on documented Dispatch and Upsun Cloud behavior.",
  },
  playbook: {
    title: "One playbook, every repo",
    sub: "Nordbrücke writes its rules once. Every agent run in every client repo follows them.",
  },
  proof: {
    title: "Built the same way",
    sub: "This site came out of the same pipeline. These are its Linear issues and pull requests.",
  },
  cta: {
    title: "Run your estate like this",
    sub: "Upsun works with systems integrators and agencies that build and run software for their clients. Bring us your estate.",
    button: "Talk to Upsun partnerships",
    href: "https://upsun.com/",
  },
};

export const clouds = [
  { id: "aws", name: "AWS" },
  { id: "gcp", name: "Google Cloud" },
  { id: "azure", name: "Microsoft Azure" },
];

export const regions = [
  { id: "eu", cloud: "aws", label: "Ireland" },
  { id: "us-2", cloud: "aws", label: "North America (east)" },
  { id: "de-2", cloud: "gcp", label: "Germany" },
  { id: "ch-1", cloud: "gcp", label: "Switzerland" },
  { id: "uk-1", cloud: "gcp", label: "United Kingdom" },
  { id: "fr-4", cloud: "azure", label: "France" },
  { id: "us-3", cloud: "azure", label: "North America (west)" },
];

// hyperscalerServices are illustrative: render with a dashed outline and the "Illustrative" label.
export const clients = [
  {
    id: "alpgrat", name: "Alpgrat Outdoor", industry: "Outdoor retail", region: "ch-1",
    stack: ["Pimcore (PHP)", "Next.js (Node.js)"], upsunServices: ["MariaDB", "Redis", "OpenSearch"],
    hyperscalerServices: [{ cloud: "gcp", name: "Vertex AI", use: "Product copy drafts" }],
    environments: { production: 1, staging: 1, previews: 3 }, openIssues: 6,
  },
  {
    id: "hafenlicht", name: "Hafenlicht Logistik", industry: "Logistics", region: "de-2",
    stack: ["Symfony (PHP)", "Python workers"], upsunServices: ["PostgreSQL", "RabbitMQ"],
    hyperscalerServices: [{ cloud: "gcp", name: "BigQuery", use: "Shipment analytics" }],
    environments: { production: 1, staging: 1, previews: 4 }, openIssues: 9,
  },
  {
    id: "rheinkant", name: "Rheinkant Maschinenbau", industry: "Manufacturing", region: "de-2",
    stack: ["Pimcore (PHP)"], upsunServices: ["MariaDB", "Redis"],
    hyperscalerServices: [
      { cloud: "gcp", name: "BigQuery", use: "Parts catalog analytics" },
      { cloud: "gcp", name: "Cloud Storage", use: "CAD file archive" },
    ],
    environments: { production: 1, staging: 1, previews: 2 }, openIssues: 4,
  },
  {
    id: "ostseeblick", name: "Ostseeblick Hotels", industry: "Hospitality", region: "de-2",
    stack: ["Drupal (PHP)"], upsunServices: ["MariaDB", "Redis", "Varnish"],
    hyperscalerServices: [{ cloud: "gcp", name: "Vertex AI", use: "Guest review translation" }],
    environments: { production: 1, staging: 1, previews: 1 }, openIssues: 3,
  },
  {
    id: "thamesgate", name: "Thamesgate Publishing", industry: "Publishing", region: "uk-1",
    stack: ["Next.js (Node.js)", "Strapi (Node.js)"], upsunServices: ["PostgreSQL"],
    hyperscalerServices: [{ cloud: "gcp", name: "Cloud Storage", use: "Media archive" }],
    environments: { production: 1, staging: 1, previews: 2 }, openIssues: 5,
  },
  {
    id: "fjellvind", name: "Fjellvind Energi", industry: "Energy", region: "eu",
    stack: ["Django (Python)"], upsunServices: ["PostgreSQL", "Redis"],
    hyperscalerServices: [
      { cloud: "aws", name: "Amazon S3", use: "Meter data exports" },
      { cloud: "aws", name: "Amazon Bedrock", use: "Support assistant" },
    ],
    environments: { production: 1, staging: 1, previews: 2 }, openIssues: 8,
  },
  {
    id: "nordkap", name: "Nordkap Ferries", industry: "Travel", region: "eu",
    stack: ["Laravel (PHP)"], upsunServices: ["MariaDB", "Redis"],
    hyperscalerServices: [{ cloud: "aws", name: "Amazon SES", use: "Booking emails" }],
    environments: { production: 1, staging: 1, previews: 3 }, openIssues: 5,
  },
  {
    id: "sjostrand", name: "Sjöstrand Möbler", industry: "Furniture retail", region: "eu",
    stack: ["Symfony (PHP)", "Next.js (Node.js)"], upsunServices: ["MariaDB", "OpenSearch"],
    hyperscalerServices: [{ cloud: "aws", name: "Amazon S3", use: "Product images" }],
    environments: { production: 1, staging: 1, previews: 2 }, openIssues: 6,
  },
  {
    id: "harborpine", name: "Harbor Pine Supply", industry: "Home goods", region: "us-2",
    stack: ["Next.js (Node.js)"], upsunServices: ["PostgreSQL"],
    hyperscalerServices: [{ cloud: "aws", name: "Amazon Bedrock", use: "Search suggestions" }],
    environments: { production: 1, staging: 1, previews: 1 }, openIssues: 2,
  },
  {
    id: "kronvall", name: "Kronvall Försäkring", industry: "Insurance", region: "fr-4",
    stack: ["Spring Boot (Java)"], upsunServices: ["PostgreSQL"],
    hyperscalerServices: [
      { cloud: "azure", name: "Microsoft Entra ID", use: "Staff sign-in" },
      { cloud: "azure", name: "Azure OpenAI", use: "Claims triage drafts" },
    ],
    environments: { production: 1, staging: 1, previews: 2 }, openIssues: 5,
  },
  {
    id: "vauclair", name: "Atelier Vauclair", industry: "Fashion", region: "fr-4",
    stack: ["Remix (Node.js)"], upsunServices: ["PostgreSQL", "Redis"],
    hyperscalerServices: [
      { cloud: "azure", name: "Azure OpenAI", use: "Size guide assistant" },
      { cloud: "azure", name: "Azure Blob Storage", use: "Lookbook media" },
    ],
    environments: { production: 1, staging: 1, previews: 2 }, openIssues: 4,
  },
  {
    id: "lakeshore", name: "Lakeshore Outfitters", industry: "Outdoor retail", region: "us-3",
    stack: ["Pimcore (PHP)", "Next.js (Node.js)"], upsunServices: ["MariaDB", "Redis"],
    hyperscalerServices: [{ cloud: "azure", name: "Azure OpenAI", use: "Product questions" }],
    environments: { production: 1, staging: 1, previews: 1 }, openIssues: 3,
  },
];

// actor: "person" | "agent" | "platform". gate: label of the human gate at this step, or null.
export const journey = {
  clientId: "hafenlicht",
  ticket: { id: "HAF-142", title: "Add a delivery-window filter to the shipment tracker" },
  steps: [
    {
      id: "define", tool: "Linear", actor: "person", title: "Write the ticket",
      body: "Nordbrücke's project lead writes the issue in Linear: what the filter does, the acceptance criteria and the repo.",
      detail: "HAF-142 · Add a delivery-window filter to the shipment tracker", gate: null,
    },
    {
      id: "trigger", tool: "Linear", actor: "person", title: "Hand it to Dispatch",
      body: "The developer delegates the issue to Upsun Dispatch in Linear, and a run starts. On GitHub, a comment with the trigger does the same.",
      detail: "Delegate · Upsun Dispatch", gate: null,
    },
    {
      id: "plan", tool: "Upsun Dispatch", actor: "agent", title: "Plan",
      body: "Dispatch posts a plan on the issue: summary, files affected, complexity, assumptions and risks. The team can read it while Dispatch writes the code.",
      detail: "Complexity: simple · Files: 3 · Risks: 1", gate: null,
    },
    {
      id: "build", tool: "Upsun Dispatch", actor: "agent", title: "Build and self-check",
      body: "Dispatch codes from a fresh clone of the repo. A critic step checks the change and blocks the pull request if it finds a fatal problem.",
      detail: "Critic: no fatal findings", gate: null,
    },
    {
      id: "pr", tool: "GitHub", actor: "agent", title: "Open the pull request",
      body: "Dispatch pushes a branch, opens a pull request and links it back to HAF-142 in Linear.",
      detail: "upsun-dispatch/issue-142", gate: null,
    },
    {
      id: "review", tool: "Upsun Dispatch", actor: "agent", title: "Review",
      body: "Dispatch code review adds inline comments and checks to the pull request. Nordbrücke's tech lead reviews it too.",
      detail: "2 comments · checks passing", gate: "Code review",
    },
    {
      id: "preview", tool: "Upsun Cloud", actor: "platform", title: "Preview environment",
      body: "Upsun Cloud builds an environment for the pull request, with data cloned from production, on Google Cloud in de-2. The client tests it on a real URL.",
      detail: "pr-142 · de-2 · Google Cloud", gate: "Client sign-off",
    },
    {
      id: "merge", tool: "GitHub", actor: "person", title: "Merge",
      body: "Nordbrücke's tech lead merges the pull request.",
      detail: "Merged into main", gate: "Merge",
    },
    {
      id: "deploy", tool: "Upsun Cloud", actor: "platform", title: "Deploy to production",
      body: "The merge deploys to production in de-2. HAF-142 in Linear links to the pull request that shipped it.",
      detail: "main · production · de-2", gate: null,
    },
  ],
};

export const playbook = {
  sources: [
    { id: "agents-md", title: "AGENTS.md in each repo", body: "Stack, test commands and the files agents must not touch, written per client." },
    { id: "org-instructions", title: "Dispatch organization instructions", body: "Nordbrücke's shared rules for every agent run, up to 8,000 bytes." },
    { id: "run-history", title: "Run history", body: "Every Dispatch run is recorded in the console and visible to the whole organization." },
  ],
  rules: [
    "Every change starts as a Linear issue.",
    "No merge without a tested preview environment.",
    "Payment and sign-in code needs a named reviewer.",
    "Client data stays in the client's region.",
  ],
};

// Three routes through the same ticket. The full route reuses journey.steps.
// Steps marked illustrative stand in for tools Nordbrücke would bring itself.
const [define, trigger, plan, build, pr, review, preview, merge, deploy] = journey.steps;

export const journeyRouteCopy = {
  label: "Route",
  illustrative: "Illustrative",
  keeps: "This route keeps",
  givesUp: "This route gives up",
};

export const journeyRoutes = [
  // Order of the tabs: Cloud only opens first.
  {
    id: "cloud", label: "Cloud only", status: "real",
    summary: "Nordbrücke keeps its own developers and coding agents. Upsun Cloud gives every pull request its own environment.",
    banner: "Set up in three steps: create a project in the client's region, add .upsun/config.yaml, connect GitHub. Pull request environments are on by default.",
    keeps: ["Your own developers, agents and review rules", "A preview environment per pull request, with cloned data", "One config format on every cloud"],
    givesUp: ["Dispatch's plan, critic check and code review on every change"],
    steps: [
      define,
      {
        id: "build", tool: "Your team", actor: "person", title: "Build the change",
        body: "A Nordbrücke developer, or Nordbrücke's own coding agent, writes the change on a branch.",
        detail: "feature/haf-142-delivery-window", gate: null,
      },
      {
        id: "pr", tool: "GitHub", actor: "person", title: "Open the pull request",
        body: "The developer opens a pull request and links it to HAF-142 in Linear.",
        detail: "Pull request for HAF-142", gate: null,
      },
      {
        id: "review", tool: "GitHub", actor: "person", title: "Review",
        body: "Nordbrücke's tech lead reviews the pull request.",
        detail: "Approved · checks passing", gate: "Code review",
      },
      preview,
      merge,
      deploy,
    ],
  },
  {
    id: "dispatch", label: "Dispatch only", status: "illustrative",
    summary: "Dispatch plans, builds and reviews. Nordbrücke's own pipeline tests and deploys to the client's cloud account.",
    banner: "Illustrative: Nordbrücke's own CI and hosting stand in for Upsun Cloud. The Dispatch steps are real.",
    keeps: ["Governed agent runs with a plan and a critic check", "Dispatch code review on every pull request"],
    givesUp: ["A preview environment per pull request, unless your pipeline builds one", "One config format across clients and clouds"],
    steps: [
      define, trigger, plan, build, pr, review,
      {
        id: "test", tool: "Your pipeline", actor: "platform", title: "Test in your pipeline",
        body: "Nordbrücke's own CI runs the tests. The client sees the change on a shared staging server, if there is one.",
        detail: "Your CI · shared staging", gate: "Client sign-off", illustrative: true,
      },
      merge,
      {
        id: "deploy", tool: "Your pipeline", actor: "platform", title: "Deploy with your pipeline",
        body: "Nordbrücke's pipeline deploys to the client's own AWS, Google Cloud or Azure account.",
        detail: "Your CI · client cloud account", gate: null, illustrative: true,
      },
    ],
  },
  {
    id: "full", label: "Dispatch and Cloud", status: "real",
    summary: "Agents do the work, people approve at each gate, and Upsun Cloud runs every pull request and every client.",
    banner: "Simulated walkthrough, based on documented Dispatch and Upsun Cloud behavior.",
    keeps: ["Governed agent runs with a plan and a critic check", "A preview environment per pull request, with cloned data", "One config format on every cloud"],
    givesUp: [],
    steps: journey.steps,
  },
];

// Who acts at each step. Fictional people; avatars show a role icon, never a photo.
export const journeyCast = [
  { id: "mara", name: "Mara Lindqvist", role: "Project lead", org: "Nordbrücke", kind: "person", initials: "ML", icon: "clipboard" },
  { id: "jonas", name: "Jonas Becker", role: "Developer", org: "Nordbrücke", kind: "person", initials: "JB", icon: "code" },
  { id: "elif", name: "Elif Aydın", role: "Tech lead", org: "Nordbrücke", kind: "person", initials: "EA", icon: "shield" },
  { id: "katrin", name: "Katrin Ahlers", role: "Product owner", org: "Hafenlicht Logistik", kind: "person", initials: "KA", icon: "target" },
  { id: "planner", name: "Dispatch planner", role: "Planning agent", org: "Upsun Dispatch", kind: "agent", initials: "PA", icon: "plan" },
  { id: "coder", name: "Dispatch coder", role: "Coding agent", org: "Upsun Dispatch", kind: "agent", initials: "CA", icon: "terminal" },
  { id: "critic", name: "Dispatch critic", role: "Critic", org: "Upsun Dispatch", kind: "agent", initials: "CR", icon: "search" },
  { id: "reviewer", name: "Dispatch reviewer", role: "Code review agent", org: "Upsun Dispatch", kind: "agent", initials: "RA", icon: "comment" },
  { id: "cloud", name: "Upsun Cloud", role: "Platform", org: "Upsun", kind: "platform", initials: "UC", icon: "cloud" },
  { id: "ownagent", name: "Nordbrücke coding agent", role: "Agent", org: "Nordbrücke", kind: "agent", initials: "NA", icon: "terminal" },
  { id: "ci", name: "Nordbrücke CI", role: "Pipeline", org: "Nordbrücke", kind: "platform", initials: "CI", icon: "gear" },
];

// For each route, who acts at each step (by step id). The first id is the one doing the work.
export const journeyWho = {
  full: {
    define: ["mara"], trigger: ["jonas"], plan: ["planner", "jonas"], build: ["coder", "critic"], pr: ["coder"],
    review: ["reviewer", "elif"], preview: ["cloud", "katrin"], merge: ["elif"], deploy: ["cloud"],
  },
  cloud: {
    define: ["mara"], build: ["jonas", "ownagent"], pr: ["jonas"], review: ["elif"],
    preview: ["cloud", "katrin"], merge: ["elif"], deploy: ["cloud"],
  },
  dispatch: {
    define: ["mara"], trigger: ["jonas"], plan: ["planner", "jonas"], build: ["coder", "critic"], pr: ["coder"],
    review: ["reviewer", "elif"], test: ["ci", "katrin"], merge: ["elif"], deploy: ["ci"],
  },
};

export const journeyTicketDetail = {
  client: "Hafenlicht Logistik",
  project: "Shipment tracker",
  repo: "hafenlicht/shipment-tracker",
  labels: ["Feature", "Frontend", "API"],
  priority: "High",
  estimate: "3 points",
  reporter: "mara",
  assignee: "jonas",
  description: "Dispatchers need to see which shipments will arrive inside the customer's delivery window, so they can call ahead when a delivery is going to be late.",
  acceptance: [
    "The shipment list has a filter: inside the window, at risk, late.",
    "At risk means the estimated arrival is less than 30 minutes before the window closes.",
    "The filter is kept in the URL, so a filtered view can be shared.",
  ],
  labelsCopy: { description: "Description", acceptance: "Acceptance criteria", priority: "Priority", estimate: "Estimate", repo: "Repo", reporter: "Reporter", assignee: "Assignee" },
  statusByStep: {
    define: "Todo", trigger: "In progress", plan: "In progress", build: "In progress",
    pr: "In review", review: "In review", preview: "In review", test: "In review",
    merge: "Done", deploy: "Done",
  },
};

// What the audience sees at each step: a log, a card or a comment thread.
// Keys are "route.step" for one route, or "step" for every route. Illustrative unless noted.
export const journeyArtifacts = {
  trigger: {
    kind: "comments", title: "Linear · HAF-142",
    items: [
      { who: "jonas", text: "Delegates HAF-142 to Upsun Dispatch.", code: "Delegate → Upsun Dispatch" },
      { who: "planner", text: "Linear opens an agent session with Upsun Dispatch." },
      { text: "On GitHub, the same trigger is a comment that holds only this:", code: "@upsun-dispatch implement" },
    ],
  },
  plan: {
    kind: "card", title: "Plan posted on HAF-142",
    rows: [
      ["Summary", "Filter shipments by delivery window, kept in the URL"],
      ["Complexity", "simple"],
      ["Assumptions", "Every shipment has an arrival estimate"],
      ["Risks", "Delivery windows in other time zones"],
    ],
    list: ["src/Shipment/DeliveryWindowFilter.php", "src/Controller/ShipmentListController.php", "templates/shipment/list.html.twig"],
  },
  build: {
    kind: "log", title: "Dispatch run · build and self-check",
    lines: [
      "Fresh clone of hafenlicht/shipment-tracker",
      "Write src/Shipment/DeliveryWindowFilter.php",
      "Update src/Controller/ShipmentListController.php",
      "Update templates/shipment/list.html.twig",
      "Critic: no fatal findings",
    ],
  },
  pr: {
    kind: "card", title: "Pull request #142",
    rows: [
      ["Branch", "upsun-dispatch/HAF-142 → main"],
      ["Changes", "3 files · +86 −12"],
      ["Linked", "HAF-142 in Linear"],
    ],
    comment: { who: "coder", text: "Opened a pull request for this issue." },
  },
  review: {
    kind: "comments", title: "Pull request #142 · review",
    items: [
      { who: "reviewer", text: "DeliveryWindowFilter.php line 42: compare times in the window's own time zone.", code: "Review · 2 comments" },
      { who: "jonas", text: "Asks Dispatch to apply the fix. The run reuses the same branch." },
      { who: "elif", text: "Approved." },
    ],
  },
  preview: {
    kind: "card", title: "Upsun Cloud · environment pr-142",
    rows: [
      ["Status", "Active"],
      ["Region", "de-2 · Google Cloud"],
      ["Data", "Cloned from production"],
    ],
    comment: { who: "katrin", text: "Tested on the preview link. The filter does what we asked. Approved." },
  },
  merge: {
    kind: "log", title: "GitHub · pull request #142",
    lines: [
      "$ Merge pull request #142 from upsun-dispatch/HAF-142",
      "Code review passed · 1 approval",
      "Branch upsun-dispatch/HAF-142 deleted",
    ],
  },
  deploy: {
    kind: "log", title: "Upsun Cloud · main",
    lines: [
      "Building application",
      "Deploying to production in de-2 (Google Cloud)",
      "Environment is live",
    ],
  },
  "cloud.build": {
    kind: "log", title: "Jonas Becker · terminal",
    lines: [
      "$ git checkout -b feature/haf-142-delivery-window",
      "Pairs with Nordbrücke's coding agent on the filter",
      "$ git commit -m \"Add delivery-window filter (HAF-142)\"",
      "$ git push origin feature/haf-142-delivery-window",
    ],
  },
  "cloud.pr": {
    kind: "card", title: "Pull request #142",
    rows: [
      ["Branch", "feature/haf-142-delivery-window → main"],
      ["Changes", "3 files · +79 −10"],
      ["Linked", "HAF-142 in Linear"],
    ],
  },
  "cloud.review": {
    kind: "comments", title: "Pull request #142 · review",
    items: [
      { who: "elif", text: "ShipmentListController.php: keep the filter in the URL, so a view can be shared." },
      { who: "jonas", text: "Done. Pushed a fix." },
      { who: "elif", text: "Approved." },
    ],
  },
  "cloud.merge": {
    kind: "log", title: "GitHub · pull request #142",
    lines: [
      "$ Merge pull request #142 from feature/haf-142-delivery-window",
      "Checks passed · 1 approval",
    ],
  },
  "dispatch.test": {
    kind: "log", title: "Nordbrücke CI", illustrative: true,
    lines: [
      "$ run test suite",
      "Tests passed",
      "Deployed to shared staging",
      "Katrin Ahlers checks it on staging and approves",
    ],
  },
  "dispatch.deploy": {
    kind: "log", title: "Nordbrücke pipeline", illustrative: true,
    lines: [
      "Building image",
      "Deploying to the client's cloud account",
      "Health check passed",
    ],
  },
};
