export function validateCredentials({ username, password }) {
  const errors = {};
  const normalizedUsername = username.trim();

  if (!normalizedUsername) {
    errors.username = "Enter your username or email.";
  } else if (
    normalizedUsername.includes("@") &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedUsername)
  ) {
    errors.username = "Enter a valid email address.";
  } else if (
    !normalizedUsername.includes("@") &&
    !/^[a-zA-Z0-9._-]{3,}$/.test(normalizedUsername)
  ) {
    errors.username = "Enter a username with at least 3 valid characters.";
  }

  if (!password) errors.password = "Enter your password.";
  return errors;
}
