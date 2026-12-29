import { escapeHtml as html } from "../../components/AppShell.js";
import {
  button,
  heading,
  panel,
  table,
  confirmAction,
} from "../../components/ui.js";
import { recordList } from "../../components/RecordList.js";
import { renderStatusBadge } from "../../components/StatusBadge.js";
import { reviewPreview } from "../topology/demoDiagrams.js";
import { canvas } from "../topology/editor/canvas/Canvas.js";
import { compare } from "./comparison/diff.js";

export function review(root, records) {
  const requests = records.filter((r) => r.status === "Under Review");
  root.innerHTML =
    heading(
      "Change review",
      "Inspect sample changes before a separate publication decision.",
      requests.length ? renderStatusBadge("Under Review") : "",
    ) + '<div id="list"></div><div id="detail"></div>';
  const list = root.querySelector("#list");
  recordList(list, {
    records: requests,
    title: "Submitted requests",
    statuses: ["Under Review"],
    headers: ["Topology", "Status", "Action"],
    row: (r, i) =>
      `<tr><td>${html(r.name)}</td><td>${renderStatusBadge(r.status)}</td><td><button class="button button-secondary" data-open="${i}">Open review</button></td></tr>`,
  });
  list.onclick = (e) => {
    const request = requests[e.target.dataset.open];
    if (request) details(root.querySelector("#detail"), request);
  };
}
function details(root, request) {
  const { published, proposed } = reviewPreview();
  const diff = compare(published, proposed);
  const counts = (items, states) =>
    states
      .map(
        (state) =>
          `<span class="chip ${state}">${state} <b>${items.filter((item) => item.state === state).length}</b></span>`,
      )
      .join("");
  const modes = [
    "Published topology",
    "Proposed topology",
    "Changes comparison",
  ];
  root.innerHTML = panel(
    request.name,
    `
 <p>Read-only sample comparison · Live baseline and submission details unavailable.</p>
 <div class="review-totals">
 <div class="inline">Components ${counts(diff.nodes, ["Added", "Modified", "Removed"])}</div>
 <div class="inline">Connections ${counts(diff.lines, ["Added", "Removed"])}</div></div>
 <div class="actions review-modes">${modes.map((mode, i) => button(mode, "mode" + i)).join("")}</div>
 <div class="viewer"><div class="drawing"></div><aside class="inspector"></aside></div>
 <p>Preview only. Publication requires separate approval and creates an immutable snapshot.</p>
 <div class="actions">${["Approve", "Reject", "Publish"].map((label, i) => button("Preview " + label.toLowerCase(), "action" + i)).join("")}</div>`,
  );
  const previews = [
    ["Approve", "Approval would leave publication as a separate step."],
    [
      "Reject",
      "Rejection would decline this request. Reason requirements are unavailable.",
    ],
    [
      "Publish",
      "Publication would create an immutable snapshot. An approved revision and proposed version are required and unavailable.",
    ],
  ];
  previews.forEach(([label, description], i) => {
    root.querySelector("#action" + i).onclick = () =>
      confirmAction(
        root,
        label,
        request.name +
          " · " +
          description +
          " This preview cannot send a decision.",
      );
  });
  const side = root.querySelector(".inspector");
  function show(mode) {
    modes.forEach((_, i) =>
      root
        .querySelector("#mode" + i)
        .setAttribute("aria-pressed", String(i === mode)),
    );
    const nodes = [published, proposed, diff.nodes][mode];
    side.innerHTML =
      "<h2>Properties</h2><p>Select a component or grouping line.</p>";
    canvas(root.querySelector(".drawing"), {
      nodes,
      lines: mode === 2 ? diff.lines : undefined,
      onSelect: (item) => {
        if (item.from != null) {
          const name = (key) => html(nodes.find((n) => n.key === key).label);
          side.innerHTML = `<h2>${item.type === "ue-cell" ? "UE serving-cell connection" : "eNodeB visual group"}</h2><p>${name(item.from)} → ${name(item.to)}</p>${item.state ?? ""}`;
          return;
        }
        if (mode !== 2) {
          side.innerHTML = `<h2>${item.kind} · #${item.key}</h2><p>${html(item.label)}</p>Group ${item.group ?? "—"}`;
          return;
        }
        const lookup = (items) => items.find((n) => n.key === item.key);
        const a = lookup(published),
          b = lookup(proposed);
        side.innerHTML = `<h2>${item.kind} · #${item.key}</h2><p>${item.state}</p><label><input type="checkbox"> All properties</label><div id="properties"></div>`;
        const toggle = side.querySelector("input");
        function render() {
          const rows = [
            ["Label", "label"],
            ["Type", "kind"],
            ["Group", "group"],
            ["Serving LTE cell", "servingCell"],
          ]
            .filter(([, key]) => toggle.checked || a?.[key] !== b?.[key])
            .map(
              ([title, key]) =>
                `<tr class="${a?.[key] !== b?.[key] ? "changed" : ""}"><td>${title}</td><td>${html(displayProperty(a?.[key], key, published))}</td><td>${html(displayProperty(b?.[key], key, proposed))}</td></tr>`,
            )
            .join("");
          side.querySelector("#properties").innerHTML = rows
            ? table(["Property", "Published", "Proposed"], rows)
            : "<p>No property changes.</p>";
        }

        function displayProperty(value, key, nodes) {
          if (value == null) return "—";
          if (key !== "servingCell") return String(value);
          const cell = nodes.find((node) => node.key === value);
          return cell ? `#${cell.key} · ${cell.label}` : `#${value}`;
        }
        toggle.onchange = render;
        render();
      },
    });
  }
  show(2);
  root.scrollIntoView({ block: "nearest" });
}
