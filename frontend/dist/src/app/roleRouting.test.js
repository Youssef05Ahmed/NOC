import test from "node:test";
import assert from "node:assert/strict";
import {
  roleForTopologyRoute,
  topologyRouteForRole,
} from "./roleRouting.js";

test("maps each authenticated role to its own topology route", () => {
  assert.equal(topologyRouteForRole("NOC Admin"), "/admin/topologies");
  assert.equal(
    topologyRouteForRole("Network Engineer"),
    "/engineer/topologies",
  );
  assert.equal(roleForTopologyRoute("/admin/topologies"), "NOC Admin");
  assert.equal(
    roleForTopologyRoute("/engineer/topologies"),
    "Network Engineer",
  );
});

test("does not map unknown roles or routes into an authorized role", () => {
  assert.throws(() => topologyRouteForRole("Visitor"), /Unsupported NOC role/);
  assert.equal(roleForTopologyRoute("/admin/users"), null);
});
