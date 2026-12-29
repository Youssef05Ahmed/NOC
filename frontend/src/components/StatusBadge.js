import { escapeHtml } from "./AppShell.js";

const STATUS_CLASS = {
  Draft: "status-draft",
  "Under Review": "status-review",
  Published: "status-published",
};

export function renderStatusBadge(status) {
  const statusClass = STATUS_CLASS[status];
  if (!statusClass) {
    throw new TypeError(`Unsupported topology status: ${status}`);
  }
  return `<span class="status-badge ${statusClass}"><span class="status-dot" aria-hidden="true"></span>${escapeHtml(status)}</span>`;
}
