export function compare(before, after) {
  const index = (nodes) => new Map(nodes.map((n) => [n.key, n]));
  const old = index(before),
    next = index(after);
  const nodes = [],
    lines = [];
  for (const key of new Set([...old.keys(), ...next.keys()])) {
    const a = old.get(key),
      b = next.get(key);
    const state = !a
      ? "Added"
      : !b
        ? "Removed"
        : a.label !== b.label ||
            a.kind !== b.kind ||
            a.servingCell !== b.servingCell
          ? "Modified"
          : "Unchanged";
    nodes.push({ ...(b ?? a), state });
    if (a?.group != null)
      lines.push({
        from: a.group,
        to: key,
        type: "group",
        state: a.group === b?.group ? "Unchanged" : "Removed",
      });
    if (b?.group != null && b.group !== a?.group)
      lines.push({ from: b.group, to: key, type: "group", state: "Added" });
    if (a?.servingCell != null)
      lines.push({
        from: key,
        to: a.servingCell,
        type: "ue-cell",
        state:
          a.servingCell === b?.servingCell ? "Unchanged" : "Removed",
      });
    if (b?.servingCell != null && b.servingCell !== a?.servingCell)
      lines.push({
        from: key,
        to: b.servingCell,
        type: "ue-cell",
        state: "Added",
      });
  }
  return { nodes, lines };
}
