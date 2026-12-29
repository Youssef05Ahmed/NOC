import test from "node:test";
import assert from "node:assert/strict";
import { validateCredentials } from "./authValidation.js";

test("requires a username and password", () => {
  assert.deepEqual(validateCredentials({ username: " ", password: "" }), {
    username: "Enter your username or email.",
    password: "Enter your password.",
  });
});

test("rejects malformed email and username values", () => {
  assert.equal(
    validateCredentials({ username: "not-an-email@", password: "x" }).username,
    "Enter a valid email address.",
  );
  assert.equal(
    validateCredentials({ username: "ab", password: "x" }).username,
    "Enter a username with at least 3 valid characters.",
  );
});

test("accepts a valid email or username without requiring a selected role", () => {
  assert.deepEqual(
    validateCredentials({ username: "engineer@roguard.test", password: "x" }),
    {},
  );
  assert.deepEqual(
    validateCredentials({ username: "noc_operator", password: "x" }),
    {},
  );
});
