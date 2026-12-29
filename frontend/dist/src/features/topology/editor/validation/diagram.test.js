import test from "node:test";
import assert from "node:assert/strict";
import {
  issues,
  validGroup,
  validServingCell,
  withoutNode,
} from "./diagram.js";

test("accepts a standalone UE without LTE-cell grouping errors", () => {
  const nodes = [
    { key: 1, kind: "eNodeB", label: "Base station", x: 100, y: 100 },
    { key: 2, kind: "LTE Cell", label: "Sector A", group: 1, x: 120, y: 240 },
    {
      key: 3,
      kind: "UE",
      label: "Mobile UE 1",
      servingCell: 2,
      x: 300,
      y: 240,
    },
  ];

  assert.deepEqual(issues(nodes), []);
  assert.equal(validGroup(nodes, 3, 1), false);
  assert.equal(validServingCell(nodes, 3, 2), true);
  assert.equal(validServingCell(nodes, 3, 1), false);
  assert.deepEqual(
    withoutNode(nodes, 3).map((node) => node.key),
    [1, 2],
  );
  assert.equal(withoutNode(nodes, 2)[1].servingCell, null);
});

test("reports unsupported component kinds", () => {
  const result = issues([
    { key: 1, kind: "Unknown", label: "Invalid node", x: 0, y: 0 },
  ]);
  assert.equal(result[0].field, "Component type");
});
