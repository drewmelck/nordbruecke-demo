// What happens at each journey step: a log, a card or a comment thread.
// artifactFor is pure and tested; renderArtifact builds DOM in the browser.

// The artifact for a step: "route.step" first, then "step". Null when there is none.
export function artifactFor(artifacts, routeId, stepId) {
  if (!artifacts || !stepId) return null;
  const own = artifacts[`${routeId}.${stepId}`];
  if (own) return own;
  return artifacts[stepId] || null;
}

// Splits a log line into a command (starts with "$ ") or plain output.
export function logLine(text) {
  const value = String(text ?? "");
  return value.startsWith("$ ") ? { command: true, text: value.slice(2) } : { command: false, text: value };
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

// options.person(id) returns the cast entry; options.avatar(entry, size) returns an avatar node.
export function renderArtifact(artifact, options = {}) {
  if (!artifact) return null;
  const { person = () => null, avatar = () => null, illustrativeLabel = "" } = options;
  const kind = artifact.kind === "log" || artifact.kind === "card" || artifact.kind === "comments" ? artifact.kind : "card";
  const root = el("div", `journey-artifact journey-artifact-is-${kind}`);
  if (artifact.illustrative) root.classList.add("journey-artifact-illustrative");

  const head = el("div", "journey-artifact-title", artifact.title);
  if (artifact.illustrative && illustrativeLabel) head.append(el("span", "journey-artifact-tag", illustrativeLabel));
  root.append(head);

  const who = (id) => {
    const entry = id ? person(id) : null;
    const row = el("span", "journey-artifact-who");
    if (entry) {
      const pic = avatar(entry, "sm");
      if (pic) row.append(pic);
      row.append(el("span", "journey-artifact-name", entry.name));
    }
    return row;
  };

  if (kind === "log") {
    const pre = el("div", "journey-artifact-log");
    for (const raw of artifact.lines || []) {
      const { command, text } = logLine(raw);
      const lineNode = el("div", command ? "journey-log-line journey-log-command" : "journey-log-line");
      if (command) lineNode.append(el("span", "journey-log-prompt", "$"));
      lineNode.append(el("span", null, text));
      pre.append(lineNode);
    }
    root.append(pre);
  }

  if (kind === "card") {
    const body = el("div", "journey-artifact-card");
    const grid = el("dl", "journey-artifact-rows");
    for (const [label, value] of artifact.rows || []) {
      grid.append(el("dt", null, label), el("dd", null, value));
    }
    body.append(grid);
    if (Array.isArray(artifact.list) && artifact.list.length > 0) {
      const files = el("ul", "journey-artifact-files");
      for (const item of artifact.list) files.append(el("li", null, item));
      body.append(files);
    }
    root.append(body);
    if (artifact.comment) {
      const note = el("div", "journey-artifact-comment");
      note.append(who(artifact.comment.who), el("span", "journey-artifact-text", artifact.comment.text));
      root.append(note);
    }
  }

  if (kind === "comments") {
    const list = el("div", "journey-artifact-thread");
    for (const item of artifact.items || []) {
      const row = el("div", "journey-artifact-comment");
      if (item.who) row.append(who(item.who));
      row.append(el("span", "journey-artifact-text", item.text));
      if (item.code) row.append(el("code", "journey-artifact-code", item.code));
      list.append(row);
    }
    root.append(list);
  }

  return root;
}
