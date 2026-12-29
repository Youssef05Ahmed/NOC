import test from "node:test";
import assert from "node:assert/strict";
import { renderStatusBadge } from "./StatusBadge.js";

test("renders accessible text and consistent visual classes for each status", () => {
  assert.match(renderStatusBadge("Draft"), /status-draft.*Draft/);
  assert.match(renderStatusBadge("Under Review"), /status-review.*Under Review/);
  assert.match(renderStatusBadge("Published"), /status-published.*Published/);
});

test("rejects status values outside the supported lifecycle", () => {
  assert.throws(() => renderStatusBadge("Rejected"), /Unsupported topology status/);
});
