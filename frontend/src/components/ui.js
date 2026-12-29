import { escapeHtml as html, recordNotice } from "./AppShell.js";
export const button = (label, id, style = "secondary", disabled = false) =>
  `<button type="button" class="button button-${style}" id="${id}" ${disabled ? 'disabled title="Requires a connected service"' : ""}>${html(label)}</button>`;
export const heading = (title, description, actions = "") =>
  `<section class="page-heading"><div><h1>${html(title)}</h1><p>${html(description)}</p></div>${actions}</section>`;
export const panel = (title, content) =>
  `<section class="topology-panel block"><h2>${html(title)}</h2>${content}</section>`;
export const table = (headers, rows) =>
  `<div class="table-wrap"><table class="topology-table"><thead><tr>${headers.map((h) => `<th scope="col">${html(h)}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`;
export const loading =
  '<div class="loading-state" role="status"><span>Loading workspace…</span><b></b><b></b><b></b><b></b><i></i></div>';
export const empty = (text) =>
  `<div class="empty-state"><h3>${html(text)}</h3><p>Try a different search or clear the filters.</p>${button("Clear filters", "clear-filters", "quiet")}</div>`;
export const field = (label, value) =>
  `<label class="field-label">${html(label)} · Required<input class="text-input" name="label" required maxlength="100" value="${html(value)}"></label><p class="field-error" role="alert"></p>`;
export const select = (label, id, options) =>
  `<label class="status-filter">${label}<select class="select-input" id="${id}">${options.map((x) => `<option>${html(x)}</option>`).join("")}</select></label>`;
export function notify(message, error = false) {
  recordNotice(message);
  const el = document.querySelector("#notice");
  el.className = error ? "form-alert" : "feedback";
  el.textContent = message;
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => {
    el.textContent = "";
    el.className = "";
  }, 4500);
}
export function dialog(root, title, body) {
  const el = document.createElement("dialog");
  el.className = "app-dialog";
  el.setAttribute("aria-labelledby", "dialog-title");
  el.innerHTML = `<div class="dialog-content"><h2 id="dialog-title">${html(title)}</h2>${body}<div class="dialog-actions">${button("Cancel", "cancel")}</div></div>`;
  root.append(el);
  el.querySelector("#cancel").onclick = () => el.close();
  el.onclose = () => el.remove();
  el.showModal();
  return el;
}
export function confirmAction(root, title, description, action) {
  const el = dialog(root, title, `<p>${html(description)}</p>`);
  el.querySelector(".dialog-actions").insertAdjacentHTML(
    "beforeend",
    button(title, "confirm", "primary", !action),
  );
  if (action)
    el.querySelector("#confirm").onclick = () => {
      el.close();
      action();
    };
}
