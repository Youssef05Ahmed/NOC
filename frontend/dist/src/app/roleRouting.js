const ROLE_TOPOLOGY_ROUTES = new Map([
  ["NOC Admin", "/admin/topologies"],
  ["Network Engineer", "/engineer/topologies"],
]);

export function topologyRouteForRole(role) {
  const route = ROLE_TOPOLOGY_ROUTES.get(role);
  if (!route) throw new TypeError(`Unsupported NOC role: ${role}`);
  return route;
}

export function roleForTopologyRoute(route) {
  for (const [role, roleRoute] of ROLE_TOPOLOGY_ROUTES) {
    if (roleRoute === route) return role;
  }
  return null;
}

const pages = [
  ["dashboard", "Dashboard", "layout-dashboard"],
  ["topologies", "Topology management", "layers"],
  ["editor", "Topology editor", "network"],
  ["review", "Change review", "clipboard-check"],
  ["publication", "Publication & versions", "history"],
];

// Both existing roles have access to the demo workspace. No service permissions are implied.
export function navigation(role) {
  const base = topologyRouteForRole(role).split("/topologies")[0];
  return pages.map(([key, title, icon]) => ({
    key,
    title,
    icon,
    path: base + "/" + key,
  }));
}
