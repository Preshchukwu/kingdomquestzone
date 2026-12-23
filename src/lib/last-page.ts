/**
 * Remembers the last normal site page (anything with the site header) in this browser tab, so the
 * full-screen games can send "Back" to where the player actually came from.
 */
const KEY = "kq:last-page:v1";

export function rememberPage(path: string) {
  try {
    window.sessionStorage.setItem(KEY, path);
  } catch {
    // storage blocked: Back falls back to the game's page
  }
}

/** The remembered page, if it is a safe same-site path. */
export function lastPage(): string | null {
  try {
    const p = window.sessionStorage.getItem(KEY);
    return p && p.startsWith("/") && !p.startsWith("//") ? p : null;
  } catch {
    return null;
  }
}
