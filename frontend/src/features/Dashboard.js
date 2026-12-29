import { icon } from "../components/icons.js";
import { heading, panel } from "../components/ui.js";
import { escapeHtml as html } from "../components/AppShell.js";
import { versionPreviews } from "./topology/demoDiagrams.js";
import { openCreation } from "./topology/TopologyPage.js";
import { handoffs, date } from "./publication/PublicationPage.js";

export function dashboard(root, rows, links) {
  const count = (status) => rows.filter((r) => r.status === status).length;
  const history = rows
    .filter((r) => r.status === "Published")
    .flatMap(versionPreviews)
    .sort((a, b) => b.date - a.date);
  const metrics = [
    ["Draft topologies", count("Draft"), "warning", "editor"],
    ["Under review", count("Under Review"), "info", "review"],
    ["Published versions", history.length, "success", "publication"],
    ["Pending reviews", count("Under Review"), "link", "review"],
  ];
  const distribution = [
    ["Draft", "warning"],
    ["Under Review", "info"],
    ["Published", "success"],
  ];
  root.innerHTML =
    heading("Dashboard", "LTE simulation overview · Local demo data") +
    `<div class="metrics">${metrics.map(([label, value, color, key]) => `<a href="${links[key]}" class="metric" style="--tone:var(--${color})"><i class="dot"></i>${label}<strong class="mono">${value}</strong></a>`).join("")}</div>
 <div class="dashboard"><div>${panel(
   "Topology status overview",
   `<div class="total"><strong class="mono">${rows.length}</strong> total topologies</div><div class="distribution" aria-hidden="true">${distribution.map(([status, color]) => `<i style="flex:${count(status)};background:var(--${color})"></i>`).join("")}</div>
 <div class="legend">${distribution.map(([status, color]) => `<div><i class="dot" style="color:var(--${color})"></i> ${status} <strong class="mono">${count(status)}</strong></div>`).join("")}</div>`,
 )}
 ${panel("Recent publication activity", history.map((r) => `<a class="activity" href="${links.publication}"><i class="dot"></i><div><strong>${html(r.name)}</strong> <code>${r.version}</code><p>Published · Sample snapshot</p></div><time>${date(r)}</time></a>`).join("") || "<p>No publication activity available.</p>")}</div>
 <div>${panel("Consumer synchronization", handoffs(history[0]?.version ?? "Unavailable"))}
 ${panel(
   "Quick actions",
   `<div class="quick-links"><button id="create-topology">${icon("plus")}Create topology</button>` +
     [
       ["editor", "network", "Open topology editor"],
       ["review", "clipboard-check", "Review pending changes"],
       ["publication", "history", "View publication history"],
     ]
       .map(
         ([key, symbol, label]) =>
           `<a href="${links[key]}">${icon(symbol)}${label}${icon("chevron-right")}</a>`,
       )
       .join("") +
     "</div>",
 )}</div></div>`;
  root.querySelector("#create-topology").onclick = () =>
    openCreation(root, links);
}
