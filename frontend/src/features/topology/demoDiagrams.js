// Display-only fixtures. Keys and coordinates belong to the drawing, never to LTE or an API.
function sample(prefix) {
  return [
    { key: 1, kind: "eNodeB", label: prefix + " West", x: 125, y: 70 },
    { key: 2, kind: "eNodeB", label: prefix + " East", x: 465, y: 70 },
    { key: 3, kind: "LTE Cell", label: "Sector A", group: 1, x: 85, y: 265 },
    { key: 4, kind: "LTE Cell", label: "Sector B", group: 1, x: 280, y: 265 },
    { key: 5, kind: "LTE Cell", label: "Sector C", group: 2, x: 475, y: 265 },
    {
      key: 6,
      kind: "UE",
      label: "Test UE 1",
      servingCell: 4,
      x: 280,
      y: 440,
    },
  ];
}
function revised(prefix) {
  const nodes = sample(prefix);
  nodes[1].label += " II";
  nodes[3].group = 2;
  nodes[5].servingCell = 3;
  nodes.splice(
    nodes.findIndex((node) => node.key === 5),
    1,
  );
  nodes.push({
    key: 7,
    kind: "LTE Cell",
    label: "Sector D",
    group: 2,
    x: 665,
    y: 265,
  });
  nodes.push({
    key: 8,
    kind: "UE",
    label: "Test UE 2",
    servingCell: 7,
    x: 665,
    y: 440,
  });
  return nodes;
}
export function draftPreview() {
  return sample("Campus");
}
export function reviewPreview() {
  return { published: sample("Urban"), proposed: revised("Urban") };
}
export function versionPreviews(record) {
  return [
    {
      ...record,
      version: "v2",
      date: Date.UTC(2026, 5, 12),
      nodes: revised("Core"),
    },
    {
      ...record,
      version: "v1",
      date: Date.UTC(2026, 4, 10),
      nodes: sample("Core"),
    },
  ];
}
