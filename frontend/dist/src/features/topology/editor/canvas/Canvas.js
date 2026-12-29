import { icon } from "../../../../components/icons.js";
import { escapeHtml as html } from "../../../../components/AppShell.js";
import { button } from "../../../../components/ui.js";
import { componentTypeFor } from "../componentTypes.js";

export function canvas(root, { nodes, lines, onSelect, onMove, selected }) {
  root.innerHTML = `<div class="stage" aria-label="Topology diagram">
 <div class="world"><svg width="1" height="1" overflow="visible"></svg><div class="nodes"></div></div>
 </div><div class="zoom">${button("−", "out")}<output></output>${button("+", "in")}<button class="icon-button" title="Fit to screen" aria-label="Fit to screen" id="fit">${icon("maximize")}</button><button class="icon-button" id="reset-view" aria-label="Reset view" title="Reset to 100%">${icon("rotate-ccw")}</button></div>`;
  const find = (s) => root.querySelector(s);
  const stage = find(".stage"),
    world = find(".world"),
    svg = find("svg");
  const edges =
    lines ??
    nodes.flatMap((n) => [
      ...(n.group == null
        ? []
        : [{ from: n.group, to: n.key, type: "group" }]),
      ...(n.servingCell == null
        ? []
        : [{ from: n.key, to: n.servingCell, type: "ue-cell" }]),
    ]);
  let scale = 1,
    x = 0,
    y = 0,
    drag;
  function transform() {
    world.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
    find("output").textContent = Math.round(scale * 100) + "%";
  }
  function fit() {
    const xs = nodes.map((n) => n.x),
      ys = nodes.map((n) => n.y);
    const left = nodes.length ? Math.min(...xs) - 90 : 0,
      top = nodes.length ? Math.min(...ys) - 50 : 0;
    const w = nodes.length ? Math.max(...xs) + 90 - left : 1,
      h = nodes.length ? Math.max(...ys) + 50 - top : 1;
    scale = Math.min(1, stage.clientWidth / w, stage.clientHeight / h);
    x = (stage.clientWidth - w * scale) / 2 - left * scale;
    y = (stage.clientHeight - h * scale) / 2 - top * scale;
    transform();
  }
  function zoom(factor) {
    const next = Math.min(3, Math.max(0.15, scale * factor));
    x = stage.clientWidth / 2 + ((x - stage.clientWidth / 2) * next) / scale;
    y = stage.clientHeight / 2 + ((y - stage.clientHeight / 2) * next) / scale;
    scale = next;
    transform();
  }
  function position() {
    nodes.forEach((n, i) => {
      find(".nodes").children[i].style.transform =
        `translate(${n.x - 75}px,${n.y - 32}px)`;
    });
    edges.forEach(({ from, to }, i) => {
      const a = nodes.find((n) => n.key === from),
        b = nodes.find((n) => n.key === to);
      if (!a || !b) return;
      const mid = (a.y + b.y) / 2;
      svg.children[i].setAttribute(
        "d",
        `M${a.x} ${a.y} C${a.x} ${mid} ${b.x} ${mid} ${b.x} ${b.y}`,
      );
    });
  }
  function pick(item, element) {
    root
      .querySelectorAll(".chosen")
      .forEach((el) => el.classList.remove("chosen"));
    element.classList.add("chosen");
    onSelect(item);
  }
  svg.innerHTML = edges
    .map(
      (edge) => {
        const relationship =
          edge.type === "ue-cell"
            ? "UE serving-cell connection"
            : "eNodeB visual group";
        return `<path tabindex="0" role="button" aria-label="${edge.state ?? ""} ${relationship} ${edge.from} to ${edge.to}" class="wire ${edge.type ?? "group"} ${edge.state ?? ""}"/>`;
      },
    )
    .join("");
  edges.forEach((edge, i) => {
    const path = svg.children[i];
    path.onclick = () => pick(edge, path);
    path.onkeydown = (e) => {
      if (["Enter", " "].includes(e.key)) {
        e.preventDefault();
        pick(edge, path);
      }
    };
  });
  find(".nodes").innerHTML = nodes
    .map(
      (
        n,
      ) => {
        const component = componentTypeFor(n.kind);
        return `<button data-key="${n.key}" class="node ${component.className} ${n.state ?? ""} ${selected === n.key ? "chosen" : ""}" title="${html(n.label)}">
 <span>${icon(component.icon)}${n.kind} <code>#${n.key}</code></span>${n.state && n.state !== "Unchanged" ? "<small>" + n.state + "</small>" : ""}<strong>${html(n.label)}</strong></button>`;
      },
    )
    .join("");
  nodes.forEach((n, i) => {
    const el = find(".nodes").children[i];
    el.onclick = () => pick(n, el);
    el.onkeydown = (e) => {
      if (!onMove || !e.key.startsWith("Arrow")) return;
      e.preventDefault();
      n.x += { ArrowRight: 10, ArrowLeft: -10 }[e.key] || 0;
      n.y += { ArrowDown: 10, ArrowUp: -10 }[e.key] || 0;
      position();
      onMove(nodes);
    };
  });
  stage.onpointerdown = (e) => {
    if (e.button !== 0 || e.target.closest("path")) return;
    const el = e.target.closest("button");
    if (el && !onMove) return;
    const node = el && nodes.find((n) => n.key === Number(el.dataset.key));
    drag = {
      id: e.pointerId,
      node,
      startX: node ? node.x : x,
      startY: node ? node.y : y,
      px: e.clientX,
      py: e.clientY,
    };
    (el || stage).setPointerCapture(e.pointerId);
  };
  stage.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.px,
      dy = e.clientY - drag.py;
    if (drag.node) {
      drag.node.x = drag.startX + dx / scale;
      drag.node.y = drag.startY + dy / scale;
      position();
    } else {
      x = drag.startX + dx;
      y = drag.startY + dy;
      transform();
    }
  };
  stage.onlostpointercapture = () => {
    if (drag?.node) onMove(nodes);
    drag = null;
  };
  find("#out").onclick = () => zoom(0.8);
  find("#in").onclick = () => zoom(1.25);
  find("#out").ariaLabel = "Zoom out";
  find("#in").ariaLabel = "Zoom in";
  find("#fit").onclick = fit;
  find("#reset-view").onclick = () => {
    fit();
    zoom(1 / scale);
  };
  position();
  fit();
  const observer = new ResizeObserver(() => {
    if (stage.isConnected) fit();
    else observer.disconnect();
  });
  observer.observe(stage);
}
