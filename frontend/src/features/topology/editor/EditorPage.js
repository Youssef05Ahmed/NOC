import { icon } from "../../../components/icons.js";
import { escapeHtml as html } from "../../../components/AppShell.js";
import {
  button,
  heading,
  field,
  notify,
  confirmAction,
  select,
} from "../../../components/ui.js";
import { renderStatusBadge } from "../../../components/StatusBadge.js";
import { saveDrawing } from "../topologyDataSource.js";
import {
  issues,
  withoutNode,
  validGroup,
  validServingCell,
} from "./validation/diagram.js";
import { COMPONENT_TYPES, componentTypeFor } from "./componentTypes.js";
import { canvas } from "./canvas/Canvas.js";

export function editor(root, records, links) {
  const drafts = records.filter((r) => r.status === "Draft");
  const draft = root.dataset.draft
    ? drafts.find((r) => String(r.id) === root.dataset.draft)
    : drafts[0];
  if (!draft) {
    root.innerHTML = heading(
      "Draft unavailable",
      "Choose an existing draft from Topology management.",
      `<a class="button button-secondary" href="${links.topologies}">View topologies</a>`,
    );
    return;
  }
  let nodes = draft.nodes,
    selected = nodes[0];
  root.innerHTML =
    heading(
      draft.name,
      "Topology editor · Autosaved in this browser",
      `<div class="actions">${renderStatusBadge(draft.status)}${button("Check diagram", "check")}${button("Save draft", "save")}${button("Preview submission", "submit", "primary")}</div>`,
    ) +
    `
 ${drafts.length > 1 ? `<label class="draft-switch">Open draft<select class="select-input">${drafts.map((d) => `<option value="${d.id}" ${d.id === draft.id ? "selected" : ""}>${html(d.name)}</option>`).join("")}</select></label>` : ""}
 <div class="form-alert" role="alert" id="storage-error" hidden></div>
 <div class="workspace topology-panel"><section class="palette"><h2>Components</h2>
 ${COMPONENT_TYPES.map((component) => `<button id="${component.paletteId}" data-add-kind="${html(component.kind)}">${icon(component.icon)}<span>${html(component.kind)}<small>${html(component.description)}</small></span>${icon("plus")}</button>`).join("")}
 <p>Drag nodes or use arrow keys. Drag the grid to pan.</p></section>
 <div class="drawing"></div><aside class="inspector"></aside></div>
 <details open class="topology-panel diagnostics"><summary id="checks">Diagnostics</summary><div class="actions" id="tabs"></div><div id="issues"></div>
 <p>Groups are visual only. LTE validation and submission need the schema and service.</p></details>`;
  const find = (s) => root.querySelector(s);
  const picker = find(".draft-switch select");
  if (picker)
    picker.onchange = () => {
      location.hash = links.editor + "?draft=" + picker.value;
    };
  function persist(drawing) {
    const error = find("#storage-error");
    try {
      saveDrawing(draft.id, drawing);
      error.hidden = true;
      return true;
    } catch (err) {
      error.textContent =
        err.message + " Changes are unsaved. Retry Save draft before leaving.";
      error.hidden = false;
      return false;
    }
  }
  find("#save").onclick = () => {
    const form = find(".inspector form");
    if (form) {
      form.requestSubmit();
      return;
    }
    if (persist(nodes)) notify("Draft saved in this browser.");
  };
  let active = "Error";
  function check() {
    const results = issues(nodes);
    const counts = (severity) =>
      results.filter((i) => i.severity === severity).length;
    const tabs = ["Error", "Warning", "LTE / Schema checks"];
    find("#checks").textContent =
      "Diagnostics · " +
      counts("Error") +
      " errors · " +
      counts("Warning") +
      " warnings";
    find("#tabs").innerHTML = tabs
      .map((label, i) =>
        button(
          (i === 2 ? label : label + "s") + " (" + counts(label) + ")",
          "tab" + i,
          "quiet",
        ),
      )
      .join("");
    function show(tab) {
      active = tab;
      tabs.forEach((name, i) =>
        find("#tab" + i).setAttribute("aria-pressed", String(tab === name)),
      );
      const visible = results.filter((i) => i.severity === tab);
      find("#issues").innerHTML =
        visible
          .map((i, index) =>
            button(
              `${i.severity} · #${i.key} · ${i.field} · ${i.message}`,
              "issue" + index,
              "quiet",
            ),
          )
          .join("") ||
        `<p>${tab === tabs[2] ? "No LTE schema connected." : "No drawing " + tab.toLowerCase() + "s."}</p>`;
      visible.forEach(
        (i, index) =>
          (find("#issue" + index).onclick = () => {
            selected = nodes.find((n) => n.key === i.key);
            draw();
            find("input").focus();
          }),
      );
    }
    tabs.forEach((tab, i) => (find("#tab" + i).onclick = () => show(tab)));
    show(active);
    return results;
  }
  find("#check").onclick = () => {
    find("details").open = true;
    active = issues(nodes).some((i) => i.severity === "Error")
      ? "Error"
      : (issues(nodes)[0]?.severity ?? "Error");
    const errors = check().some((i) => i.severity === "Error");
    notify(
      errors
        ? "Fix the listed drawing errors."
        : "Drawing checked. LTE validation unavailable.",
      errors,
    );
  };
  find("#submit").onclick = () => {
    if (check().some((issue) => issue.severity === "Error")) {
      find("details").open = true;
      notify("Resolve drawing errors before previewing submission.", true);
      return;
    }
    confirmAction(
      root,
      "Submit for review",
      draft.name +
        " would enter review without publication. Submission is disabled until LTE validation and the review service are connected.",
    );
  };
  function apply(next, key) {
    nodes = next;
    selected = nodes.find((n) => n.key === key);
    const saved = persist(nodes);
    draw();
    if (saved) notify("Diagram saved in this browser.");
  }
  function inspect(item) {
    selected = item;
    const box = find(".inspector");
    box.innerHTML = "<h2>Properties</h2>";
    if (!item) {
      box.insertAdjacentHTML(
        "beforeend",
        "<p>Select a component or group line.</p>",
      );
      return;
    }
    if (item.from != null) {
      const parent = nodes.find((n) => n.key === item.from),
        child = nodes.find((n) => n.key === item.to);
      if (item.type === "ue-cell") {
        const ue = parent;
        const cell = child;
        box.insertAdjacentHTML(
          "beforeend",
          `<p>UE serving-cell connection</p><strong>${html(ue.label)} → ${html(cell.label)}</strong>${button("Remove connection", "unlink")}`,
        );
        find("#unlink").onclick = () =>
          apply(
            nodes.map((n) =>
              n === ue ? { ...n, servingCell: null } : n,
            ),
            ue.key,
          );
        return;
      }
      box.insertAdjacentHTML(
        "beforeend",
        `<p>Visual group</p><strong>${html(parent.label)} → ${html(child.label)}</strong>${button("Change group", "change")}${button("Remove line", "unlink")}`,
      );
      find("#change").onclick = () => {
        inspect(child);
        find("#group").focus();
      };
      find("#unlink").onclick = () =>
        confirmAction(
          root,
          "Remove line",
          "Both shapes will remain on the drawing.",
          () =>
            apply(
              nodes.map((n) => (n === child ? { ...n, group: null } : n)),
              child.key,
            ),
        );
      return;
    }
    const component = componentTypeFor(item.kind);
    const cells = nodes.filter((n) => n.group === item.key);
    const bases = nodes.filter((n) => n.kind === "eNodeB");
    const servingCells = nodes.filter((n) => n.kind === "LTE Cell");
    const cell = item.kind === "LTE Cell";
    const ue = item.kind === "UE";
    box.insertAdjacentHTML(
      "beforeend",
      `<p class="inline">${icon(component.icon)}${item.kind} <code>#${item.key}</code></p>
 <form>${field("Display label", item.label)}
 ${
   cell
     ? select("Visual group · Optional", "group", [
         "Ungrouped",
         ...bases.map((n) => "#" + n.key + " " + n.label),
       ])
     : item.kind === "eNodeB"
       ? `<div class="field-label">Grouped cells · ${cells.length}</div>` +
       cells.map((n) => button(n.label, "child" + n.key, "quiet")).join("")
       : `<label class="status-filter">Serving LTE cell · Optional<select class="select-input" id="serving-cell"><option value="">Not connected</option>${servingCells.map((n) => `<option value="${n.key}" ${n.key === item.servingCell ? "selected" : ""}>#${n.key} · ${html(n.label)}</option>`).join("")}</select></label>`
 }
 <div class="actions"><button class="button button-primary">Apply</button>${button("Cancel", "reset")}</div></form>
 ${button("Remove " + item.kind, "remove", "quiet")}`,
    );
    cells.forEach(
      (n) =>
        (find("#child" + n.key).onclick = () => {
          selected = n;
          draw();
        }),
    );
    const group = find("#group");
    if (group)
      group.selectedIndex = bases.findIndex((b) => b.key === item.group) + 1;
    const servingCell = find("#serving-cell");
    find("#reset").onclick = () => inspect(item);
    find("form").onsubmit = (e) => {
      e.preventDefault();
      const label = find("input").value.trim();
      const parent = group ? bases[group.selectedIndex - 1]?.key : null;
      const cellKey =
        servingCell?.value === "" || !servingCell
          ? null
          : Number(servingCell.value);
      if (
        !label ||
        (parent != null && !validGroup(nodes, item.key, parent)) ||
        (ue && cellKey != null && !validServingCell(nodes, item.key, cellKey))
      ) {
        find(".field-error").textContent = !label
          ? "Enter a display label."
          : ue
            ? "Select an existing LTE Cell."
            : "Select an existing group.";
        return;
      }
      const change = () =>
        apply(
          nodes.map((n) =>
            n === item
              ? {
                  ...n,
                  label,
                  ...(cell ? { group: parent } : {}),
                  ...(ue ? { servingCell: cellKey } : {}),
                }
              : n,
          ),
          item.key,
        );
      if (item.group != null && parent == null)
        confirmAction(
          root,
          "Remove line",
          "Keep both shapes and apply the label change.",
          change,
        );
      else change();
    };
    find("#remove").onclick = () =>
      confirmAction(
        root,
        "Remove " + item.kind,
        `Remove ${item.label} and its lines from this drawing? ${cells.length ? "Also removes " + cells.map((n) => n.label).join(", ") + "." : ""}`,
        () => apply(withoutNode(nodes, item.key)),
      );
  }
  function draw() {
    canvas(find(".drawing"), {
      nodes,
      selected: selected?.key,
      onSelect: inspect,
      onMove: persist,
    });
    if (!nodes.length)
      find(".stage").insertAdjacentHTML(
        "beforeend",
        '<div class="blank-diagram"><h2>Start your topology</h2><p>Add an eNodeB, LTE Cell, or UE from Components.</p></div>',
      );
    inspect(selected);
    check();
  }
  function add(kind) {
    const key = Math.max(0, ...nodes.map((n) => n.key)) + 1;
    let x = 125,
      y = kind === "eNodeB" ? 70 : kind === "LTE Cell" ? 265 : 430;
    while (
      nodes.some((n) => Math.abs(n.x - x) < 156 && Math.abs(n.y - y) < 80)
    ) {
      x += 175;
      if (x > 800) {
        x = 125;
        y += 100;
      }
    }
    apply([...nodes, { kind, key, label: kind + " " + key, x, y }], key);
    find("input").select();
  }
  find(".palette").onclick = (event) => {
    const kind = event.target.closest("[data-add-kind]")?.dataset.addKind;
    if (kind) add(kind);
  };
  draw();
}
