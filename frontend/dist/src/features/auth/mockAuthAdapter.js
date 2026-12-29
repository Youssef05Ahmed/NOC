const DEMO_ACCOUNTS = new Map([
  [
    "admin@roguard.test",
    { password: "NocDemo!2026", role: "NOC Admin" },
  ],
  [
    "engineer@roguard.test",
    { password: "NocDemo!2026", role: "Network Engineer" },
  ],
]);

export class InvalidCredentialsError extends Error {
  constructor() {
    super("The supplied demo credentials were not recognized.");
    this.name = "InvalidCredentialsError";
  }
}

export async function authenticate({ username, password }) {
  await new Promise((resolve) => setTimeout(resolve, 350));
  const account = DEMO_ACCOUNTS.get(username.trim().toLowerCase());

  if (!account || account.password !== password) {
    throw new InvalidCredentialsError();
  }

  return { username: username.trim(), role: account.role };
}
