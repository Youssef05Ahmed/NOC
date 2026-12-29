import test from "node:test";
import assert from "node:assert/strict";
import {
  canEditTopology,
  createDraftTopology,
  saveDrawing,
  filterTopologies,
  isValidTopologyStatus,
  listTopologies,
  renameDraftTopology,
  resetDemoTopologies,
} from "./topologyDataSource.js";

test("provides the supported demo topology statuses", async () => {
  resetDemoTopologies();
  const topologies = await listTopologies();

  assert.deepEqual(
    topologies.map((topology) => topology.status),
    ["Draft", "Under Review", "Published"],
  );
  assert.equal(isValidTopologyStatus("Published"), true);
  assert.equal(isValidTopologyStatus("Rejected"), false);
});

test("only Draft topologies can be edited", () => {
  assert.equal(canEditTopology({ status: "Draft" }), true);
  assert.equal(canEditTopology({ status: "Under Review" }), false);
  assert.equal(canEditTopology({ status: "Published" }), false);
});

test("combines case-insensitive name search with a status filter", async () => {
  resetDemoTopologies();
  const topologies = await listTopologies();

  assert.deepEqual(
    filterTopologies(topologies, {
      query: "URBAN",
      status: "Under Review",
    }).map((topology) => topology.name),
    ["Urban mobility testbed"],
  );
  assert.deepEqual(
    filterTopologies(topologies, { query: "urban", status: "Published" }),
    [],
  );
});

test("renames a draft in demo memory and rejects non-draft changes", async () => {
  resetDemoTopologies();
  renameDraftTopology("North campus LTE simulation", "Updated simulation");
  assert.equal((await listTopologies())[0].name, "Updated simulation");
  assert.throws(
    () => renameDraftTopology("Core network baseline", "Changed baseline"),
    /Only Draft topologies can be edited/,
  );
});

test("creation opens an independent blank draft and preserves the original drawing by value", async () => {
  resetDemoTopologies();
  const [original] = await listTopologies();
  const draft = createDraftTopology("  East campus ");
  assert.equal(draft.name, "East campus");
  assert.equal(draft.status, "Draft");
  assert.deepEqual(draft.nodes, []);
  assert.notEqual(draft.id, original.id);
  const changed = structuredClone(original.nodes);
  changed[0].label = "New";
  changed[0].x = 300;
  saveDrawing(draft.id, changed);
  changed.pop();
  renameDraftTopology("East campus", "East campus II", draft.id);
  const rows = await listTopologies();
  const saved = rows.find((r) => r.id === draft.id);
  assert.equal(saved.nodes.length, original.nodes.length);
  assert.equal(saved.nodes[0].label, "New");
  assert.equal(saved.nodes[0].x, 300);
  assert.equal(saved.name, "East campus II");
  assert.deepEqual(
    rows.find((r) => r.id === original.id),
    original,
  );
  assert.throws(() => saveDrawing(999, []), /unavailable/);
  assert.throws(() => saveDrawing(draft.id, [{ key: 4 }]), /Invalid/);
  resetDemoTopologies();
});

test("saves UE serving-cell connections in a draft and rejects invalid links", async () => {
  resetDemoTopologies();
  const draft = createDraftTopology("UE topology");
  const drawing = [
    { key: 1, kind: "LTE Cell", label: "Sector A", x: 120, y: 180 },
    {
      key: 2,
      kind: "UE",
      label: "Mobile UE 1",
      servingCell: 1,
      x: 320,
      y: 180,
    },
  ];
  saveDrawing(draft.id, drawing);

  const saved = (await listTopologies()).find((topology) => topology.id === draft.id);
  assert.deepEqual(saved.nodes, drawing);
  assert.throws(
    () =>
      saveDrawing(draft.id, [
        drawing[0],
        { ...drawing[1], servingCell: 99 },
      ]),
    /Invalid local diagram/,
  );
  assert.throws(
    () =>
      saveDrawing(draft.id, [
        { key: 2, kind: "Unknown", label: "Unsupported", x: 0, y: 0 },
      ]),
    /Invalid local diagram/,
  );
  resetDemoTopologies();
});

test("invalid and duplicate draft names leave inventory unchanged", async () => {
  resetDemoTopologies();
  const initial = await listTopologies();
  for (const value of [
    "   ",
    "a".repeat(101),
    " CORE NETWORK baseline ",
    "north campus LTE simulation",
  ]) {
    assert.throws(() => createDraftTopology(value));
  }
  assert.deepEqual(await listTopologies(), initial);
});
