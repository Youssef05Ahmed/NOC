import { icon } from "./icons.js";
import { select, table, empty } from "./ui.js";
import { filterTopologies } from "../features/topology/topologyDataSource.js";

export function recordList(
  root,
  { title, records, headers, row, statuses, versions = false },
) {
  root.innerHTML = `<section class="topology-panel">
 <div class="panel-heading"><h2>${title}</h2><span class="result-count" aria-live="polite"></span></div>
 <div class="filter-row"><div class="search-field">${icon("search")}
 <input type="search" class="text-input" id="topology-search" aria-label="Search by topology${versions ? " or version" : ""}" placeholder="Search by topology${versions ? " or version" : ""}"></div>
 ${select("Status", "status-filter", ["All", ...statuses])}
 ${select("Order", "order", versions ? ["Newest first", "Oldest first"] : ["Default", "Name A–Z", "Name Z–A"])}</div>
 <div class="topology-content"></div></section>`;
  const search = root.querySelector("input"),
    status = root.querySelector("#status-filter"),
    order = root.querySelector("#order"),
    content = root.querySelector(".topology-content");
  function update() {
    const query = search.value.trim().toLowerCase();
    const results = filterTopologies(records, {
      status: status.value,
      query: versions ? "" : query,
    }).filter(
      (r) =>
        !versions ||
        [r.name, r.version].some((s) => s.toLowerCase().includes(query)),
    );
    if (versions)
      results.sort(
        (a, b) => (b.date - a.date) * (order.selectedIndex ? -1 : 1),
      );
    else if (order.selectedIndex)
      results.sort(
        (a, b) =>
          a.name.localeCompare(b.name) * (order.selectedIndex === 1 ? 1 : -1),
      );
    root.querySelector(".result-count").textContent =
      results.length + " of " + records.length;
    content.innerHTML = results.length
      ? table(headers, results.map((r) => row(r, records.indexOf(r))).join(""))
      : empty(records.length ? "No matching records" : "No records available");
    const clear = content.querySelector("#clear-filters");
    if (clear)
      clear.onclick = () => {
        search.value = "";
        status.selectedIndex = 0;
        update();
        search.focus();
      };
  }
  search.oninput = status.onchange = order.onchange = update;
  update();
  return update;
}
