import {
  icon,
  brand,
  lettermark,
  themeButton,
} from "../../components/icons.js";
export function renderLoginPage() {
  return `
    <main class="login-layout">
      <section class="login-brand-panel" aria-label="ROGUARD Network Operations Center">
        <div class="monogram" aria-hidden="true">${lettermark}</div>
        <a class="brand brand-on-dark" href="#/login" title="ROGUARD NOC">
          ${brand}
        </a>
        <div class="login-intro">
          <h1>Network infrastructure.<br><span>Under control.</span></h1>
          <p>A controlled environment for LTE topology management, configuration governance, and network publication.</p>
          <ul class="capabilities">
            <li>Topology management</li>
            <li>Configuration governance</li>
            <li>Publication tracking</li>
          </ul>
        </div>
        <div class="login-panel-footer">LTE simulation <span>/</span> Network operations <span>/</span> Demo environment</div>
      </section>
      <section class="login-form-panel">
        ${themeButton}
        <div class="login-form-wrap">
          <div class="mobile-login-brand brand">${brand}</div>
          <h2>Welcome back</h2>
          <p class="form-intro">Sign in to your network operations workspace.</p>
          <div class="form-alert" id="login-error" role="alert" hidden></div>
          <form id="login-form" novalidate>
            <label class="field-label" for="username">Username or email</label>
            <input
              class="text-input"
              id="username"
              name="username"
              type="text"
              autocomplete="username"
              placeholder="name@organization.test"
              required
              aria-describedby="username-error"
            />
            <p class="field-error" id="username-error" data-field-error="username"></p>

            <label class="field-label password-label" for="password">Password</label>
            <div class="password-field">
              <input
                class="text-input"
                id="password"
                name="password"
                type="password"
                autocomplete="current-password"
                placeholder="Enter your password"
                required
                aria-describedby="password-error"
              />
              <button
                class="password-toggle"
                id="toggle-password"
                type="button"
                aria-label="Show password"
                aria-pressed="false"
              >${icon("eye")}</button>
            </div>
            <p class="field-error" id="password-error" data-field-error="password"></p>
            <button class="button button-primary login-submit" id="login-submit" type="submit">
              Sign in
            </button>
          </form>
          <div class="demo-notice">
            <strong>Demo sign-in</strong>
            <p>Demo drafts are stored only in this browser.</p>
            <details class="credentials">
              <summary>View demo credentials ${icon("chevron-down")}</summary>
              <div><p>Admin <code>admin@roguard.test</code></p><p>Engineer <code>engineer@roguard.test</code></p><p>Password <code>NocDemo!2026</code></p></div>
            </details>
          </div>
        </div>
        <footer class="login-copyright">ROGUARD NOC <span>/</span> LTE topology operations</footer>
      </section>
    </main>
  `;
}
