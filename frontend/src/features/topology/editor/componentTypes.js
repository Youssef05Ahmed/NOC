export const COMPONENT_TYPES = [
  {
    kind: "eNodeB",
    paletteId: "base",
    description: "Base station",
    icon: "radio-tower",
    className: "tower",
  },
  {
    kind: "LTE Cell",
    paletteId: "cell",
    description: "Radio cell",
    icon: "radio",
    className: "cell",
  },
  {
    kind: "UE",
    paletteId: "ue",
    description: "User equipment",
    icon: "smartphone",
    className: "ue",
  },
];

export function componentTypeFor(kind) {
  return COMPONENT_TYPES.find((component) => component.kind === kind) ?? null;
}
