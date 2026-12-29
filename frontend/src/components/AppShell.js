import { navigation } from "../app/roleRouting.js";
import { icon, brand, themeButton } from "./icons.js";
import { commandPalette } from "./CommandPalette.js";

let collapsed = false;
try {
  collapsed = window.localStorage.getItem("noc.compact") === "true";
} catch {}
const messages = [];
export function recordNotice(message) {
  messages.unshift(message);
  messages.splice(8);
  renderMessages();
}
function renderMessages() {
  const box = document.querySelector("#messages");
  if (!box) return;
  if (!messages.length) {
    box.textContent = "No local notifications yet.";
    return;
  }
  box.replaceChildren(
    ...messages.map((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      return p;
    }),
  );
}
export function mountShell(app, session, page, onLogout) {
  const pages = navigation(session.role);
  const links = pages
    .map(
      (p) =>
        `<a class="nav-link ${p.key === page.key ? "is-active" : ""}" href="#${p.path}" title="${p.title}" aria-label="${p.title}" ${p.key === page.key ? 'aria-current="page"' : ""}>${icon(p.icon)}<span>${p.title}</span></a>`,
    )
    .join("");
  document.title = page.title + " · ROGUARD NOC";
  const user = escapeHtml(session.username),
    role = escapeHtml(session.role);
  app.innerHTML = `<div class="app-shell">
 <aside class="sidebar" id="sidebar"><a class="brand" href="#${pages[0].path}" title="Dashboard home">${brand}</a>
 <div class="workspace-label">Workspace</div><nav class="primary-nav">${links}</nav>
 <div class="sidebar-footer" title="LTE simulation · Demo · v0.1.0">${icon("radio-tower")}<div>LTE simulation<small>Demo · v0.1.0</small></div></div></aside>
 <div class="main-column"><header class="topbar">
 <button class="icon-button" id="menu" title="Toggle navigation" aria-label="Toggle navigation" aria-controls="sidebar">${icon("panel-left")}</button>
 <nav class="breadcrumb" aria-label="Breadcrumb"><a href="#${pages[0].path}">Workspace</a>${icon("chevron-right")}<strong>${page.title}</strong></nav>
 <button class="search-trigger" id="search" title="Search workspace" aria-keyshortcuts="Control+k Meta+k">${icon("search")}<span>Search</span><kbd aria-hidden="true">${navigator.platform.includes("Mac") ? "⌘" : "Ctrl"} K</kbd></button>
 <details class="environment"><summary class="env" title="Demo environment details">${icon("flask-conical")}<span>LTE simulation · </span>Demo</summary><div class="profile-menu">Demo workspace. Drafts stay in this browser. No services connected.</div></details>
 ${themeButton}
 <details><summary class="icon-button" aria-label="Notifications" title="Notifications">${icon("bell")}</summary><div class="profile-menu"><h2>Local notifications</h2><div id="messages"></div></div></details>
 <details class="profile"><summary class="account" title="User profile"><span aria-hidden="true" class="avatar">${escapeHtml(session.username[0]?.toUpperCase() ?? "")}</span><span class="account-copy">${user}<small>${role}</small></span>${icon("chevron-down")}</summary>
 <div class="profile-menu">${user}<p>${role}</p><button id="logout-button" class="button button-secondary">${icon("log-out")} Sign out</button></div></details></header>
 <main class="main-content"><div id="notice" role="status"></div><div id="page" data-page="${page.key}"></div></main></div></div>`;
  const shell = app.firstElementChild,
    menu = shell.querySelector("#menu"),
    small = matchMedia("(max-width:900px)");
  renderMessages();
  function update(open = false) {
    shell.classList.toggle("drawer", open);
    shell.classList.toggle("compact", collapsed);
    menu.setAttribute(
      "aria-expanded",
      String(small.matches ? open : !collapsed),
    );
  }
  update();
  const resize = () => update();
  small.addEventListener("change", resize);
  window.addEventListener(
    "hashchange",
    () => small.removeEventListener("change", resize),
    { once: true },
  );
  menu.onclick = () => {
    if (!small.matches) {
      collapsed = !collapsed;
      try {
        localStorage.setItem("noc.compact", collapsed);
      } catch {}
    }
    update(small.matches && !shell.classList.contains("drawer"));
    if (shell.classList.contains("drawer"))
      shell.querySelector(".nav-link").focus();
  };
  shell.onkeydown = (e) => {
    if (e.key !== "Escape") return;
    const dropdown = shell.querySelector(".topbar details[open]");
    if (dropdown) {
      dropdown.open = false;
      dropdown.querySelector("summary").focus();
    } else if (shell.classList.contains("drawer")) {
      update();
      menu.focus();
    }
  };
  shell.onclick = (e) => {
    shell.querySelectorAll(".topbar details").forEach((d) => {
      if (!d.contains(e.target)) d.open = false;
    });
    if (!e.target.closest("#menu")) update();
  };
  shell.querySelector("#logout-button").onclick = () => {
    messages.length = 0;
    onLogout();
  };
  commandPalette(shell, pages);
  return shell.querySelector("#page");
}
export function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
