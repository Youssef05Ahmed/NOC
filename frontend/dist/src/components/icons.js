export const icon = (name) =>
  `<svg class="icon" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><use href="./public/lucide.svg#${name}"/></svg>`;
export const lettermark = `<svg class="brand-mark" aria-hidden="true" viewBox="0 0 36 36" fill="currentColor"><path d="M4 4h17a10 10 0 0 1 4 19l8 9h-8L13 18h8a4 4 0 0 0 0-8H4Z"/><path fill="var(--accent)" d="M4 13h6v19H4z"/></svg>`;
export const brand = `${lettermark}<span class="brand-copy"><strong>ROGUARD</strong><small>Network Operations</small></span>`;
export const themeButton = `<button class="icon-button" id="theme" type="button" aria-label="Toggle light and dark theme" title="Toggle light and dark theme">${icon("sun")}${icon("moon")}</button>`;
