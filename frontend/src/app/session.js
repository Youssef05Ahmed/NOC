const SESSION_KEY = "roguard-noc-demo-session";
const ALLOWED_ROLES = new Set(["NOC Admin", "Network Engineer"]);

export function getSession() {
  const value = window.sessionStorage.getItem(SESSION_KEY);
  if (!value) return null;

  try {
    const session = JSON.parse(value);
    if (
      typeof session?.username !== "string" ||
      typeof session?.role !== "string" ||
      !ALLOWED_ROLES.has(session.role)
    ) {
      clearSession();
      return null;
    }
    return { username: session.username, role: session.role };
  } catch (error) {
    clearSession();
    return null;
  }
}

export function saveSession(session) {
  if (!session || !ALLOWED_ROLES.has(session.role)) {
    throw new TypeError("Cannot store a session with an unsupported role.");
  }

  window.sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ username: session.username, role: session.role }),
  );
}

export function clearSession() {
  window.sessionStorage.removeItem(SESSION_KEY);
}
