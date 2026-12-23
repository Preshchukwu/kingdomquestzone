/**
 * TEAM TESTING SWITCH. While true, both full games (/play/truth-or-dare, /play/kingdom-match) are open to
 * everyone, on every deployment including production, and "My games" shows a Play button for each.
 *
 * TODO(owner): set this to `false` before launch. The games then lock again until sign-in, Flutterwave
 * checkout and entitlements are built (architecture §3), and the pages show "coming soon".
 */
export const GAMES_OPEN_FOR_TESTING = true;
