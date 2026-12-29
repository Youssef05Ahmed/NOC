import { icon } from "./icons.js";
import { versionPreviews } from "../features/topology/demoDiagrams.js";

export function commandPalette(shell, pages) {
  const modal = document.createElement("dialog");
  modal.className = "command";
  modal.setAttribute("aria-label", "Search workspace");
  modal.innerHTML = `<div class="inline">${icon("search")}<input aria-label="Search workspace" placeholder="Search pages, topologies and versions" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="matches"><button class="icon-button" aria-label="Close search">${icon("x")}</button></div><div id="matches" role="listbox" aria-label="Results"></div><small>↑ ↓ Navigate &nbsp; Enter Open &nbsp; Esc Close</small>`;
  shell.append(modal);
  const input = modal.querySelector("input"),
    list = modal.querySelector("#matches");
  modal.querySelector("button").onclick = () => modal.close();
  let index = 0;
  function highlight(next) {
    if (!list.children.length) return;
    index = (next + list.children.length) % list.children.length;
    Array.from(list.children).forEach((el, i) =>
      el.setAttribute("aria-selected", i === index),
    );
    input.setAttribute("aria-activedescendant", list.children[index].id);
    list.children[index].scrollIntoView({ block: "nearest" });
  }
  function filter() {
    const commands = pages.map((p) => ({
      ...p,
      label: "Open " + p.title,
      kind: "Page",
    }));
    const page = shell.querySelector("#page");
    for (const r of page.records ?? []) {
      commands.push({
        ...pages.find((p) => p.key === "topologies"),
        label: r.name,
        kind: r.status,
        query: r.name,
      });
      if (r.status === "Published")
        for (const v of versionPreviews(r))
          commands.push({
            ...pages.find((p) => p.key === "publication"),
            label: r.name + " · " + v.version,
            kind: "Version",
            query: v.version,
          });
    }
    list.replaceChildren();
    input.removeAttribute("aria-activedescendant");
    commands
      .filter((c) =>
        c.label.toLowerCase().includes(input.value.toLowerCase().trim()),
      )
      .forEach((c) => {
        const el = document.createElement("button");
        el.id = "match-" + list.children.length;
        el.tabIndex = -1;
        el.setAttribute("role", "option");
        el.innerHTML = icon(c.icon) + "<span></span><small></small>";
        el.querySelector("span").textContent = c.label;
        el.querySelector("small").textContent = c.kind;
        el.onclick = () => {
          modal.close();
          if (c.query) {
            const fill = () => {
              const search = document.querySelector("#topology-search");
              if (!search) return;
              document.querySelector("#status-filter").selectedIndex = 0;
              search.value = c.query;
              search.dispatchEvent(new Event("input"));
              search.focus();
              search.scrollIntoView({ block: "center" });
            };
            if (location.hash === "#" + c.path) fill();
            else
              document.addEventListener(
                "noc-page",
                (e) => {
                  if (e.detail === c.key) fill();
                },
                { once: true },
              );
          }
          location.hash = c.path;
        };
        list.append(el);
      });
    if (!list.children.length)
      list.textContent = "No matches. Try a page name or version.";
    highlight(0);
  }
  input.oninput = filter;
  input.onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      list.children[index]?.click();
    }
    if (["ArrowDown", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
      highlight(index + (e.key === "ArrowDown" ? 1 : -1));
    }
  };
  shell.querySelector("#search").onclick = () => {
    input.value = "";
    modal.showModal();
    filter();
    input.focus();
  };
}
