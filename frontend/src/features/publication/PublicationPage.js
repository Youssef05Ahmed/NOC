import { icon } from "../../components/icons.js";
import { escapeHtml as html } from "../../components/AppShell.js";
import { heading, button, panel } from "../../components/ui.js";
import { recordList } from "../../components/RecordList.js";
import { renderStatusBadge } from "../../components/StatusBadge.js";
import { versionPreviews } from "../topology/demoDiagrams.js";
import { canvas } from "../topology/editor/canvas/Canvas.js";

export const date = (r) => new Date(r.date).toISOString().slice(0, 10);
export function handoffs(version) {
  return ["ROGUARD", "srsRAN"]
    .map(
      (name, i) => `<section class="consumer topology-panel">
 <div class="inline"><span class="tile">${icon(i ? "radio-tower" : "shield-check")}</span><h3>${name} consumer</h3><span class="chip pending" title="Receipt has no authoritative acknowledgement"><i class="dot"></i>Not confirmed</span></div>
 <dl><div><dt>Publication</dt><dd class="mono">${html(version)}</dd></div><div><dt>Last confirmation</dt><dd>Unavailable</dd></div><div><dt>Source</dt><dd>Unavailable</dd></div></dl>
 </section>`,
    )
    .join("");
}
export function publication(root, records) {
  const published = records.find((r) => r.status === "Published");
  root.innerHTML = heading(
    "Publication & versions",
    "Published snapshots are read-only. Consumer receipt requires separate confirmation.",
  );
  if (!published) {
    root.insertAdjacentHTML(
      "beforeend",
      "<p>No published topology available.</p>",
    );
    return;
  }
  const history = versionPreviews(published);
  const current = history[0];
  root.insertAdjacentHTML(
    "beforeend",
    `<section class="publication topology-panel">
 <div class="pub-title"><span class="tile">${icon("layers")}</span><div><div class="eyebrow">Current publication · Sample</div><h2>${html(current.name)}</h2></div>${renderStatusBadge(current.status)}</div>
 <div class="pub-data"><div><small>Version</small><strong class="mono">${current.version}</strong></div><div><small>Publication date</small><time>${date(current)}</time></div><div><small>eNodeBs / LTE cells</small><code>${current.nodes.filter((n) => n.kind === "eNodeB").length} / ${current.nodes.filter((n) => n.kind === "LTE Cell").length}</code></div><div><small>Publisher</small>Unavailable</div>
 <button class="button button-primary" id="view">${icon("network")}View published topology</button></div></section>` +
      '<div id="snapshot"></div><div class="consumers">' +
      handoffs(current.version) +
      '</div><div id="history"></div>',
  );
  function view(r) {
    const detail = root.querySelector("#snapshot");
    detail.innerHTML = panel(
      r.name + " · " + r.version,
      `<div class="toolbar">Sample · ${date(r)} · Read only ${button("Close", "close")}</div>
 <div class="viewer"><div class="drawing"></div><aside class="inspector">Select a node or line to inspect.</aside></div>`,
    );
    detail.querySelector("#close").onclick = () => detail.replaceChildren();
    canvas(detail.querySelector(".drawing"), {
      nodes: r.nodes,
      onSelect: (item) => {
        detail.querySelector(".inspector").textContent = item.key
          ? `${item.kind} #${item.key} · ${item.label}${item.servingCell == null ? "" : ` · Serving cell #${item.servingCell}`}`
          : `${item.type === "ue-cell" ? "UE serving-cell connection" : "eNodeB group"} #${item.from} → #${item.to}`;
      },
    });
    detail.scrollIntoView({ block: "nearest" });
  }
  root.querySelector("#view").onclick = () => view(current);
  const list = root.querySelector("#history");
  recordList(list, {
    title: "Version history",
    records: history,
    versions: true,
    statuses: ["Published"],
    headers: ["Version", "Topology", "Publication date", "Status", "Action"],
    row: (r, i) =>
      `<tr><td><code>${r.version}</code></td><td>${html(r.name)}</td><td><time>${date(r)}</time></td><td>${renderStatusBadge(r.status)}</td><td><button class="button button-secondary" data-view="${i}">${icon("eye")}View version</button></td></tr>`,
  });
  list.onclick = (e) => {
    const r = history[e.target.closest("[data-view]")?.dataset.view];
    if (r) view(r);
  };
}
