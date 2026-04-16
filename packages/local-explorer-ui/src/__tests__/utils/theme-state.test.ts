import { afterEach, beforeEach, describe, test, vi } from "vitest";
import {
	getNextThemeMode,
	loadThemeMode,
	saveThemeMode,
	THEME_MODES,
} from "../../utils/theme-state";
import type { ThemeMode } from "../../utils/theme-state";

const STORAGE_KEY = "local-explorer.theme.v1";

/**
 * Minimal localStorage stub scoped to each test.
 */
function createStorageStub(): Storage {
	const store = new Map<string, string>();
	return {
		getItem: (key: string) => store.get(key) ?? null,
		setItem: (key: string, value: string) => {
			store.set(key, value);
		},
		removeItem: (key: string) => {
			store.delete(key);
		},
		clear: () => {
			store.clear();
		},
		get length() {
			return store.size;
		},
		key: (_index: number) => null,
	};
}

describe("theme-state", () => {
	let storageStub: Storage;

	beforeEach(() => {
		storageStub = createStorageStub();
		vi.stubGlobal("localStorage", storageStub);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	describe("THEME_MODES", () => {
		test("contains exactly light, dark in cycle order", ({ expect }) => {
			expect(THEME_MODES).toEqual(["light", "dark"]);
		});
	});

	describe("getNextThemeMode", () => {
		test("cycles light -> dark", ({ expect }) => {
			expect(getNextThemeMode("light")).toBe("dark");
		});

		test("cycles dark -> light", ({ expect }) => {
			expect(getNextThemeMode("dark")).toBe("light");
		});

		test("full cycle returns to the starting mode", ({ expect }) => {
			let mode: ThemeMode = "light";
			for (let i = 0; i < THEME_MODES.length; i++) {
				mode = getNextThemeMode(mode);
			}
			expect(mode).toBe("light");
		});
	});

	describe("loadThemeMode", () => {
		test('returns "light" when nothing is stored', ({ expect }) => {
			expect(loadThemeMode()).toBe("light");
		});

		test('returns "light" for unrecognised stored value', ({ expect }) => {
			storageStub.setItem(STORAGE_KEY, "neon");
			expect(loadThemeMode()).toBe("light");
		});

		test('returns "light" for empty string', ({ expect }) => {
			storageStub.setItem(STORAGE_KEY, "");
			expect(loadThemeMode()).toBe("light");
		});

		test("returns stored mode when valid", ({ expect }) => {
			for (const mode of THEME_MODES) {
				storageStub.setItem(STORAGE_KEY, mode);
				expect(loadThemeMode()).toBe(mode);
			}
		});

		test('returns "light" when `localStorage.getItem` throws', ({
			expect,
		}) => {
			vi.spyOn(storageStub, "getItem").mockImplementation(() => {
				throw new Error("SecurityError");
			});
			expect(loadThemeMode()).toBe("light");
		});

		test('returns "light" for legacy "system" stored value', ({ expect }) => {
			storageStub.setItem(STORAGE_KEY, "system");
			expect(loadThemeMode()).toBe("light");
		});
	});

	describe("saveThemeMode", () => {
		test("persists mode to `localStorage`", ({ expect }) => {
			saveThemeMode("dark");
			expect(storageStub.getItem(STORAGE_KEY)).toBe("dark");
		});

		test("overwrites previous value", ({ expect }) => {
			saveThemeMode("light");
			saveThemeMode("dark");
			expect(storageStub.getItem(STORAGE_KEY)).toBe("dark");
		});

		test("does not throw when `localStorage.setItem` throws", ({ expect }) => {
			vi.spyOn(storageStub, "setItem").mockImplementation(() => {
				throw new Error("QuotaExceededError");
			});
			expect(() => saveThemeMode("dark")).not.toThrow();
		});
	});

	describe("round-trip", () => {
		test("`loadThemeMode` returns what saveThemeMode persisted", ({
			expect,
		}) => {
			for (const mode of THEME_MODES) {
				saveThemeMode(mode);
				expect(loadThemeMode()).toBe(mode);
			}
		});
	});
});
