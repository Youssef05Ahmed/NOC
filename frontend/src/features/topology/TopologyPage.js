import { icon } from "../../components/icons.js";
import { reviewPreview, versionPreviews } from "./demoDiagrams.js";
import { escapeHtml as html } from "../../components/AppShell.js";
import { renderStatusBadge } from "../../components/StatusBadge.js";
import { recordList } from "../../components/RecordList.js";
import { button, heading, dialog, field, notify } from "../../components/ui.js";
import {
  createDraftTopology,
  canEditTopology,
  renameDraftTopology,
} from "./topologyDataSource.js";

export function renderTopologyPage(root, records, links) {
  root.innerHTML =
    heading(
      "Topology management",
      "Review and manage authorized network topology drafts.",
      button("+ Create new topology", "create-topology", "primary"),
    ) + '<div id="list"></div>';
  root.querySelector("#create-topology").onclick = () => {
    openCreation(root, links);
  };
  const list = root.querySelector("#list");
  const refresh = recordList(list, {
    title: "Topologies",
    records,
    statuses: ["Draft", "Under Review", "Published"],
    headers: [
      "Topology name",
      "eNodeBs",
      "LTE cells",
      "UEs",
      "Version",
      "Status",
      "Actions",
    ],
    row: (r, i) => {
      const snapshot = r.status === "Published" ? versionPreviews(r)[0] : null;
      const nodes =
        snapshot?.nodes ??
        (canEditTopology(r) ? r.nodes : reviewPreview().proposed);
      return `<tr><td><div class="topology-name-cell"><span class="topology-symbol">${icon("network")}</span><span><strong>${html(r.name)}</strong><small>LTE simulation</small></span></div></td>
 <td class="mono">${nodes.filter((n) => n.kind === "eNodeB").length}</td><td class="mono">${nodes.filter((n) => n.kind === "LTE Cell").length}</td><td class="mono">${nodes.filter((n) => n.kind === "UE").length}</td><td class="mono">${snapshot?.version ?? "—"}</td><td>${renderStatusBadge(r.status)}</td><td>${
   canEditTopology(r)
     ? `<button class="button button-secondary button-small" data-edit="${i}">Edit draft</button> <a class="button button-quiet" href="${links.editor}?draft=${r.id}">Open editor</a>`
     : `<a class="button button-secondary button-small" href="${r.status === "Published" ? links.publication : links.review}">View · Read only</a>`
 }</td></tr>`;
    },
  });
  list.onclick = (e) => {
    const r = records[e.target.dataset.edit];
    if (!r || !canEditTopology(r)) return;
    const el = dialog(
      root,
      "Edit draft",
      `<p>This changes the draft name in this browser.</p><form>${field("Topology name", r.name)}<button class="button button-primary">Save demo change</button></form>`,
    );
    el.querySelector("form").onsubmit = (event) => {
      event.preventDefault();
      try {
        r.name = renameDraftTopology(
          r.name,
          el.querySelector("input").value,
          r.id,
        ).name;
        el.close();
        refresh();
        notify("Draft renamed in this browser.");
      } catch (error) {
        el.querySelector(".field-error").textContent = error.message;
      }
    };
  };
}

export function openCreation(root, links) {
  const el = dialog(
    root,
    "Create new topology",
    `
    <p>Start with a blank LTE diagram. Your draft stays in this browser under your demo account.</p>
    <form id="new-topology" novalidate>${field("Topology name", "")}</form>`,
  );
  const input = el.querySelector("input"),
    error = el.querySelector(".field-error");
  input.placeholder = "e.g. East campus LTE";
  error.id = "creation-error";
  input.setAttribute("aria-describedby", error.id);
  el.querySelector(".dialog-actions").insertAdjacentHTML(
    "beforeend",
    '<button class="button button-primary" form="new-topology">Create and open editor</button>',
  );
  input.focus();
  el.querySelector("#new-topology").onsubmit = (event) => {
    event.preventDefault();
    try {
      const draft = createDraftTopology(input.value);
      el.close();
      location.hash = links.editor + "?draft=" + draft.id;
    } catch (err) {
      error.textContent = err.message;
      input.setAttribute("aria-invalid", "true");
      input.focus();
    }
  };
}
