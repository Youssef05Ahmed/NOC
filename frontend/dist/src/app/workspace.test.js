import test from "node:test";
import assert from "node:assert/strict";
import { navigation } from "./roleRouting.js";
import { compare } from "../features/review/comparison/diff.js";
import {
  draftPreview,
  reviewPreview,
  versionPreviews,
} from "../features/topology/demoDiagrams.js";
import {
  issues,
  validGroup,
  validServingCell,
  withoutNode,
} from "../features/topology/editor/validation/diagram.js";
import { handoffs } from "../features/publication/PublicationPage.js";

test("each role sees its own demo routes only", () => {
  const admin = navigation("NOC Admin"),
    engineer = navigation("Network Engineer");
  assert.deepEqual(
    admin.map((p) => p.key),
    ["dashboard", "topologies", "editor", "review", "publication"],
  );
  assert(admin.every((p) => p.path.startsWith("/admin/")));
  assert(engineer.every((p) => p.path.startsWith("/engineer/")));
  assert.throws(() => navigation("unknown"));
});
test("drawing checks distinguish required labels, duplicate keys, warnings and broken references", () => {
  const nodes = draftPreview();
  assert.deepEqual(issues(nodes), []);
  nodes[0].label = " ";
  nodes[1].label = nodes[2].label;
  nodes[2].group = 100;
  nodes.push({ ...nodes[3] });
  const results = issues(nodes);
  assert.deepEqual(
    results.filter((r) => r.severity === "Error").map((r) => r.field),
    ["Label", "Group", "Drawing key"],
  );
  assert(results.some((r) => r.severity === "Warning"));
});
test("group lines use existing drawing nodes and cascade removal leaves no dangling references", () => {
  const nodes = draftPreview();
  assert(validGroup(nodes, 3, 1));
  assert(!validGroup(nodes, 3, 4));
  assert(!validGroup(nodes, 1, 2));
  assert(!validGroup(nodes, 3, 8));
  assert.deepEqual(
    withoutNode(nodes, 1).map((n) => n.key),
    [2, 5, 6],
  );
  assert.equal(withoutNode(nodes, 4).length, 5);
});
test("paired sample compares stable drawing keys and line endpoints, ignoring position", () => {
  const { published, proposed } = reviewPreview();
  proposed[0].x += 10;
  const before = structuredClone([published, proposed]);
  const { nodes, lines } = compare(published, proposed);
  assert.deepEqual(
    nodes.map((n) => n.state),
    [
      "Unchanged",
      "Modified",
      "Unchanged",
      "Unchanged",
      "Removed",
      "Modified",
      "Added",
      "Added",
    ],
  );
  assert.deepEqual(
    lines
      .filter((l) => l.type === "group" && l.state === "Added")
      .map((l) => l.to),
    [4, 7],
  );
  assert.deepEqual(
    lines
      .filter((l) => l.type === "group" && l.state === "Removed")
      .map((l) => l.to),
    [4, 5],
  );
  assert.deepEqual(
    lines
      .filter((l) => l.type === "ue-cell" && l.state === "Added")
      .map((l) => [l.from, l.to]),
    [[6, 3], [8, 7]],
  );
  assert.deepEqual([published, proposed], before);
});

test("UE serving-cell connections validate separately from eNodeB group lines", () => {
  const nodes = draftPreview();
  assert(validServingCell(nodes, 6, 4));
  assert(!validServingCell(nodes, 4, 6));
  assert(!issues(nodes).some((issue) => issue.severity === "Error"));

  nodes[5].servingCell = 2;
  assert(
    issues(nodes).some(
      (issue) => issue.key === 6 && issue.field === "Cell connection",
    ),
  );
  const withoutCell = withoutNode(draftPreview(), 4);
  assert.equal(withoutCell.find((node) => node.key === 6).servingCell, null);
});
test("sample versions are isolated and publication provides no confirmation for either consumer", () => {
  const versions = versionPreviews({ name: "Example", status: "Published" });
  assert(versions[0].date > versions[1].date);
  versions[0].nodes[0].label = "changed";
  assert.notEqual(versions[1].nodes[0].label, "changed");
  const markup = handoffs("v1");
  assert.match(markup, /ROGUARD/);
  assert.match(markup, /srsRAN/);
  assert.equal(markup.match(/Not confirmed/g).length, 2);
  assert.doesNotMatch(markup, /delivered|applied|success/i);
});

import { dashboard } from "../features/Dashboard.js";
import { renderLoginPage } from "../features/auth/LoginPage.js";

test("dashboard derives counts from rows and versions, including the empty workspace", () => {
  const root = { querySelector: () => ({}) };
  const links = Object.fromEntries(
    navigation("Network Engineer").map((page) => [page.key, "#" + page.path]),
  );
  const counts = (rows) => {
    dashboard(root, rows, links);
    return Array.from(
      root.innerHTML.matchAll(/<strong class="mono">(\d+)<\/strong>/g),
      (match) => Number(match[1]),
    );
  };
  assert.deepEqual(counts([]), [0, 0, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(
    counts([
      { status: "Under Review", name: "A" },
      { status: "Published", name: "<demo>" },
    ]),
    [0, 1, 2, 1, 2, 0, 1, 1],
  );
  assert.match(root.innerHTML, /&lt;demo&gt;/);
  assert.match(
    root.innerHTML,
    /href="#\/engineer\/review">[^]*Review pending changes/,
  );
  assert.doesNotMatch(root.innerHTML, /undefined/);
  assert.doesNotMatch(root.innerHTML, /#\/admin/);
  assert.equal(root.innerHTML.match(/Not confirmed/g).length, 2);
});

test("sign-in still exposes both credential fields and no role selector", () => {
  const page = renderLoginPage();
  assert.match(page, /autocomplete="username"/);
  assert.match(page, /autocomplete="current-password"/);
  assert.match(page, /id="toggle-password"/);
  assert.doesNotMatch(page, /<select/);
});
