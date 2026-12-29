import test from "node:test";
import assert from "node:assert/strict";
import {
  authenticate,
  InvalidCredentialsError,
} from "./mockAuthAdapter.js";

test("returns the role assigned by the demo authentication adapter", async () => {
  const admin = await authenticate({
    username: "admin@roguard.test",
    password: "NocDemo!2026",
  });
  const engineer = await authenticate({
    username: "engineer@roguard.test",
    password: "NocDemo!2026",
  });

  assert.equal(admin.role, "NOC Admin");
  assert.equal(engineer.role, "Network Engineer");
});

test("rejects credentials that do not match a demo account", async () => {
  await assert.rejects(
    authenticate({ username: "admin@roguard.test", password: "wrong" }),
    InvalidCredentialsError,
  );
});
