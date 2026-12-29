import { getSession } from "../../app/session.js";
import { draftPreview } from "./demoDiagrams.js";
import { issues } from "./editor/validation/diagram.js";
import { COMPONENT_TYPES } from "./editor/componentTypes.js";

const examples = [
  { name: "Urban mobility testbed", status: "Under Review" },
  { name: "Core network baseline", status: "Published" },
];
const VALID_STATUSES = new Set(["Draft", "Under Review", "Published"]);

// Stable drawing IDs are local to this demo account, not server topology IDs.
function storageKey() {
  return "noc.drafts.v1." + getSession().username.toLowerCase();
}
let memory;
function validateNodes(nodes) {
  if (
    !Array.isArray(nodes) ||
    nodes.some(
      (n) =>
        !Number.isSafeInteger(n?.key) ||
        n.key < 1 ||
        !COMPONENT_TYPES.some((component) => component.kind === n.kind) ||
        typeof n.label !== "string" ||
        !Number.isFinite(n.x) ||
        !Number.isFinite(n.y) ||
        n.state !== undefined ||
        (n.group != null && !Number.isSafeInteger(n.group)) ||
        (n.servingCell != null && !Number.isSafeInteger(n.servingCell)),
    ) ||
    issues(nodes).some((i) => i.severity === "Error")
  ) {
    throw new Error(
      "Invalid local diagram. Check component labels and groups.",
    );
  }
}
function readDrafts() {
  const raw =
    typeof window === "undefined"
      ? memory
      : window.localStorage.getItem(storageKey());
  if (raw == null)
    return [
      {
        id: 1,
        name: "North campus LTE simulation",
        status: "Draft",
        nodes: draftPreview(),
      },
    ];
  const drafts = JSON.parse(raw);
  const ids = new Set();
  if (!Array.isArray(drafts)) throw new Error("Cannot read local drafts.");
  for (const draft of drafts) {
    if (
      !Number.isSafeInteger(draft?.id) ||
      draft.id < 1 ||
      ids.has(draft.id) ||
      typeof draft.name !== "string" ||
      draft.status !== "Draft"
    )
      throw new Error("Cannot read local draft details.");
    ids.add(draft.id);
    validateNodes(draft.nodes);
  }
  return drafts;
}
function writeDrafts(drafts) {
  const data = JSON.stringify(drafts);
  if (typeof window === "undefined") {
    memory = data;
    return;
  }
  try {
    window.localStorage.setItem(storageKey(), data);
  } catch {
    throw new Error(
      "Could not save this draft. Check browser storage space and permissions.",
    );
  }
}
export async function listTopologies() {
  await new Promise((resolve) => setTimeout(resolve, 240));
  return [...readDrafts(), ...structuredClone(examples)];
}

export function canEditTopology(topology) {
  return topology.status === "Draft";
}

export function filterTopologies(topologyList, { query = "", status = "All" }) {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  return topologyList.filter((topology) => {
    const matchesName = topology.name
      .toLocaleLowerCase()
      .includes(normalizedQuery);
    const matchesStatus = status === "All" || topology.status === status;
    return matchesName && matchesStatus;
  });
}

function uniqueName(drafts, value, except) {
  const name = value.trim();
  if (!name) throw new TypeError("Enter a topology name.");
  if (name.length > 100) throw new TypeError("Use at most 100 characters.");
  if (
    [...drafts, ...examples].some(
      (r) => r !== except && r.name.toLowerCase() === name.toLowerCase(),
    )
  )
    throw new Error("A topology with that name already exists.");
  return name;
}

export function createDraftTopology(value) {
  const drafts = readDrafts();
  const id = drafts.reduce((max, d) => Math.max(max, d.id), 0) + 1;
  const draft = {
    id,
    name: uniqueName(drafts, value),
    status: "Draft",
    nodes: [],
  };
  writeDrafts([draft, ...drafts]);
  return draft;
}

export function renameDraftTopology(currentName, nextName, id) {
  const drafts = readDrafts();
  const draft = drafts.find(
    (d) => d.name === currentName && (id == null || id === d.id),
  );
  if (!draft)
    throw new Error(
      "Only Draft topologies can be edited. Refresh to see current names.",
    );
  draft.name = uniqueName(drafts, nextName, draft);
  writeDrafts(drafts);
  return draft;
}

export function saveDrawing(id, nodes) {
  const drafts = readDrafts();
  const draft = drafts.find((d) => d.id === id);
  if (!draft)
    throw new Error(
      "This draft is unavailable. Reopen it from Topology management.",
    );
  validateNodes(nodes);
  draft.nodes = nodes;
  writeDrafts(drafts);
}

export function resetDemoTopologies() {
  if (typeof window === "undefined") memory = undefined;
  else window.localStorage.removeItem(storageKey());
}
export function isValidTopologyStatus(status) {
  return VALID_STATUSES.has(status);
}
