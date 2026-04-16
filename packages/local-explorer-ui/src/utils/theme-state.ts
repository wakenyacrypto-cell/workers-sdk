const STORAGE_KEY = "local-explorer.theme.v1";

/**
 * The user-selectable theme modes.
 */
export type ThemeMode = "dark" | "light";

/**
 * Ordered cycle: light -> dark -> light
 */
export const THEME_MODES: readonly ThemeMode[] = ["light", "dark"] as const;

/**
 * Return the next mode in the cycle.
 *
 * light -> dark -> light ...
 */
export function getNextThemeMode(current: ThemeMode): ThemeMode {
	return current === "light" ? "dark" : "light";
}

/**
 * Read the persisted theme mode from `localStorage`.
 *
 * Returns `"light"` when:
 * - `localStorage` is unavailable (e.g. SSR, security restrictions)
 * - the stored value is missing or not a recognised mode string
 */
export function loadThemeMode(): ThemeMode {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (raw !== null && isThemeMode(raw)) {
			return raw;
		}

		return "light";
	} catch {
		return "light";
	}
}

/**
 * Persist the selected theme mode to `localStorage`.
 *
 * Silently swallows errors (e.g. quota exceeded, security restrictions)
 * so the UI never breaks due to storage failures.
 */
export function saveThemeMode(mode: ThemeMode): void {
	try {
		localStorage.setItem(STORAGE_KEY, mode);
	} catch {
		// Silently ignore storage errors
	}
}

/**
 * Apply the effective theme to the document root element.
 *
 * Sets `data-mode` on `<html>` which Kumo's CSS uses for dark/light theming.
 */
export function applyThemeMode(mode: ThemeMode): void {
	document.documentElement.dataset.mode = mode;
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function isThemeMode(value: string): value is ThemeMode {
	return (THEME_MODES as readonly string[]).includes(value);
}
