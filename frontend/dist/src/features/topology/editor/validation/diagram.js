// Only checks drawing integrity. No radio configuration constraints are known.
import { componentTypeFor } from "../componentTypes.js";

export function issues(nodes) {
  const errors = [];
  const keys = new Set();
  for (const n of nodes) {
    const add = (field, message, severity = "Error") =>
      errors.push({ key: n.key, field, message, severity });
    if (keys.has(n.key)) add("Drawing key", "Duplicate drawing identifier.");
    keys.add(n.key);
    if (!componentTypeFor(n.kind))
      add("Component type", "Choose a supported topology component.");
    if (!n.label.trim()) add("Label", "Enter a display label.");
    if (
      nodes.some(
        (other) =>
          other !== n && other.label.toLowerCase() === n.label.toLowerCase(),
      )
    )
      add(
        "Label",
        "Repeated display label. Consider a distinct label.",
        "Warning",
      );
    if (n.group != null && !validGroup(nodes, n.key, n.group))
      add("Group", "Choose an existing eNodeB for this cell.");
    if (
      n.servingCell != null &&
      !validServingCell(nodes, n.key, n.servingCell)
    )
      add("Cell connection", "Choose an existing LTE Cell for this UE.");
  }
  return errors;
}
export function validGroup(nodes, key, group) {
  return (
    nodes.some((n) => n.key === key && n.kind === "LTE Cell") &&
    nodes.some((n) => n.key === group && n.kind === "eNodeB")
  );
}
export function validServingCell(nodes, ueKey, cellKey) {
  return (
    nodes.some((n) => n.key === ueKey && n.kind === "UE") &&
    nodes.some((n) => n.key === cellKey && n.kind === "LTE Cell")
  );
}
export function withoutNode(nodes, key) {
  const removedKeys = new Set(
    nodes
      .filter((n) => n.key === key || n.group === key)
      .map((n) => n.key),
  );
  return nodes
    .filter((n) => !removedKeys.has(n.key))
    .map((n) =>
      removedKeys.has(n.servingCell) ? { ...n, servingCell: null } : n,
    );
}
