import { mountShell } from "../components/AppShell.js";
import { renderLoginPage } from "../features/auth/LoginPage.js";
import { validateCredentials } from "../features/auth/authValidation.js";
import {
  authenticate,
  InvalidCredentialsError,
} from "../features/auth/mockAuthAdapter.js";
import { getSession, saveSession, clearSession } from "./session.js";
import { navigation, topologyRouteForRole } from "./roleRouting.js";
import { renderTopologyPage } from "../features/topology/TopologyPage.js";

import { icon } from "../components/icons.js";
import { dashboard } from "../features/Dashboard.js";
import { loading, button } from "../components/ui.js";
import { listTopologies } from "../features/topology/topologyDataSource.js";
import { editor } from "../features/topology/editor/EditorPage.js";
import { review } from "../features/review/ReviewPage.js";
import { publication } from "../features/publication/PublicationPage.js";

const app = document.querySelector("#app");

function currentPath() {
  return window.location.hash.slice(1) || "/login";
}

function navigate(path) {
  window.location.hash = path;
}

function render() {
  const [path, query] = currentPath().split("?");
  const session = getSession();

  if (path === "/login") {
    if (session) {
      navigate(topologyRouteForRole(session.role));
      return;
    }

    document.title = "Sign in · ROGUARD NOC";
    app.innerHTML = renderLoginPage();
    wireLoginPage();
    return;
  }

  if (!session) {
    navigate("/login");
    return;
  }

  const page = navigation(session.role).find((p) => p.path === path);
  if (!page) {
    navigate(topologyRouteForRole(session.role));
    return;
  }

  const root = mountShell(app, session, page, () => {
    clearSession();
    navigate("/login");
  });
  const links = Object.fromEntries(
    navigation(session.role).map((p) => [p.key, "#" + p.path]),
  );
  root.dataset.draft = new URLSearchParams(query).get("draft") ?? "";
  loadPage(root, page.key, links);
}

async function loadPage(root, key, links) {
  root.innerHTML = loading;
  try {
    const rows = await listTopologies();
    if (!root.isConnected) return;
    const pages = {
      topologies: renderTopologyPage,
      editor,
      review,
      publication,
      dashboard,
    };
    root.records = rows;
    pages[key](root, rows, links);
    document.dispatchEvent(new CustomEvent("noc-page", { detail: key }));
  } catch (error) {
    root.innerHTML =
      '<div class="error-state" role="alert"><h3>Could not open workspace</h3><p></p>' +
      button("Try again", "retry") +
      "</div>";
    root.querySelector("p").textContent = error.message;
    root.querySelector("#retry").onclick = () => loadPage(root, key, links);
  }
}
function wireLoginPage() {
  const form = app.querySelector("#login-form");
  const passwordInput = app.querySelector("#password");
  const visibilityButton = app.querySelector("#toggle-password");
  const errorSummary = app.querySelector("#login-error");
  const submitButton = app.querySelector("#login-submit");

  visibilityButton.addEventListener("click", () => {
    const showing = passwordInput.type === "text";
    passwordInput.type = showing ? "password" : "text";
    visibilityButton.setAttribute("aria-pressed", String(!showing));
    visibilityButton.innerHTML = icon(showing ? "eye" : "eye-off");
    visibilityButton.setAttribute(
      "aria-label",
      showing ? "Show password" : "Hide password",
    );
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorSummary.hidden = true;
    errorSummary.textContent = "";
    form.querySelectorAll("[data-field-error]").forEach((element) => {
      element.textContent = "";
    });
    form.querySelectorAll("[aria-invalid='true']").forEach((element) => {
      element.removeAttribute("aria-invalid");
    });

    const formData = new FormData(form);
    const credentials = {
      username: String(formData.get("username") ?? "").trim(),
      password: String(formData.get("password") ?? ""),
    };
    const errors = validateCredentials(credentials);

    for (const [field, message] of Object.entries(errors)) {
      const errorElement = form.querySelector(`[data-field-error="${field}"]`);
      errorElement.textContent = message;
      form.querySelector(`#${field}`).setAttribute("aria-invalid", "true");
    }
    if (Object.keys(errors).length > 0) {
      form.querySelector("[aria-invalid='true']")?.focus();
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Signing in…";

    try {
      const authenticatedSession = await authenticate(credentials);
      saveSession(authenticatedSession);
      navigate(topologyRouteForRole(authenticatedSession.role));
    } catch (error) {
      if (error instanceof InvalidCredentialsError) {
        errorSummary.textContent =
          "Those credentials were not recognized. Check them and try again.";
        errorSummary.hidden = false;
      } else {
        errorSummary.textContent =
          "Sign-in is unavailable. Please try again later.";
        errorSummary.hidden = false;
      }
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Sign in";
    }
  });
}

document.addEventListener("click", (e) => {
  if (!e.target.closest("#theme")) return;
  const theme =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("noc.theme", theme);
  } catch {}
});
document.addEventListener("keydown", (e) => {
  if (
    (e.ctrlKey || e.metaKey) &&
    e.key.toLowerCase() === "k" &&
    document.querySelector("#search")
  ) {
    e.preventDefault();
    if (!document.querySelector("dialog[open]"))
      document.querySelector("#search").click();
  }
});
window.addEventListener("hashchange", render);
render();
