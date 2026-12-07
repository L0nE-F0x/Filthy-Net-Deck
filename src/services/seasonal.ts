import { localDateISO } from "./spotlight";

/**
 * Seasonal calendar — when festive extras (a seasonal skin, snow, the
 * year-in-review recap) are on. Dates are civil days (YYYY-MM-DD), inclusive,
 * compared to the viewer's local date, same as the spotlight.
 *
 * Two sources, newest wins:
 *  1. `seasonal.json` on the site (the same file the marketing site reads), so
 *     dates can move, a season can be cancelled early, or next year's can be
 *     added WITHOUT an app release.
 *  2. `BUILTIN_SEASONAL` below, so a machine that never reaches the site still
 *     switches the season off on its own.
 *
 * The file only picks dates and *which built-in* extras are on. It cannot
 * inject copy, colours or code: an unknown `theme` is dropped, and so is any
 * window longer than `MAX_WINDOW_DAYS` (a typo like 2027-12-28 must not leave
 * snow on for a year).
 */

export type SeasonalTheme = "winter";

export const SEASONAL_THEMES: readonly SeasonalTheme[] = ["winter"];

export interface SeasonalRecapWindow {
  /** Calendar year the recap covers (local time). */
  year: number;
  starts: string;
  ends: string;
}

export interface SeasonalEntry {
  id: string;
  theme: SeasonalTheme;
  starts: string;
  ends: string;
  recap: SeasonalRecapWindow | null;
}

export interface SeasonalCalendar {
  seasons: SeasonalEntry[];
}

export const MAX_WINDOW_DAYS = 45;

/** Shipped fallback. Keep in step with `public/seasonal.json` + `website/seasonal.json`. */
export const BUILTIN_SEASONAL: SeasonalCalendar = {
  seasons: [
    {
      id: "winter-2026",
      theme: "winter",
      starts: "2026-12-14",
      ends: "2026-12-28",
      recap: { year: 2026, starts: "2026-12-20", ends: "2026-12-28" },
    },
  ],
};

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[a-z0-9][a-z0-9-]{0,47}$/;

function dayNumber(day: string): number {
  const [y, m, d] = day.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

function validWindow(starts: unknown, ends: unknown): starts is string {
  if (typeof starts !== "string" || typeof ends !== "string") return false;
  if (!DAY.test(starts) || !DAY.test(ends)) return false;
  const span = dayNumber(ends) - dayNumber(starts);
  return Number.isFinite(span) && span >= 0 && span < MAX_WINDOW_DAYS;
}

function isTheme(v: unknown): v is SeasonalTheme {
  return typeof v === "string" && (SEASONAL_THEMES as readonly string[]).includes(v);
}

function parseRecap(raw: unknown): SeasonalRecapWindow | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (!validWindow(r.starts, r.ends)) return null;
  const year = r.year;
  if (typeof year !== "number" || !Number.isInteger(year) || year < 2020 || year > 2100) {
    return null;
  }
  return { year, starts: r.starts as string, ends: r.ends as string };
}

/** Validate a calendar. Bad entries are dropped; a bad envelope is null. */
export function parseSeasonalCalendar(raw: unknown): SeasonalCalendar | null {
  if (!raw || typeof raw !== "object") return null;
  const list = (raw as { seasons?: unknown }).seasons;
  if (!Array.isArray(list)) return null;
  const seasons: SeasonalEntry[] = [];
  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const e = item as Record<string, unknown>;
    if (typeof e.id !== "string" || !ID.test(e.id)) continue;
    if (!isTheme(e.theme)) continue;
    if (!validWindow(e.starts, e.ends)) continue;
    seasons.push({
      id: e.id,
      theme: e.theme,
      starts: e.starts as string,
      ends: e.ends as string,
      recap: parseRecap(e.recap),
    });
  }
  return { seasons };
}

function within(day: string, starts: string, ends: string): boolean {
  return day >= starts && day <= ends;
}

/** The season whose window holds today, or null. First match wins. */
export function activeSeason(
  cal: SeasonalCalendar | null | undefined,
  now: Date = new Date(),
): SeasonalEntry | null {
  if (!cal) return null;
  const day = localDateISO(now);
  return cal.seasons.find((s) => within(day, s.starts, s.ends)) ?? null;
}

/** The recap window open today (independent of the theme window), or null. */
export function activeRecap(
  cal: SeasonalCalendar | null | undefined,
  now: Date = new Date(),
): (SeasonalRecapWindow & { seasonId: string }) | null {
  if (!cal) return null;
  const day = localDateISO(now);
  for (const s of cal.seasons) {
    if (s.recap && within(day, s.recap.starts, s.recap.ends)) {
      return { ...s.recap, seasonId: s.id };
    }
  }
  return null;
}

export const SEASONAL_CACHE_KEY = "bbi.seasonal.last";

/** Last calendar fetched from the site, if any. */
export function readCachedSeasonal(): SeasonalCalendar | null {
  try {
    const store = globalThis.localStorage;
    if (!store || typeof store.getItem !== "function") return null;
    const raw = store.getItem(SEASONAL_CACHE_KEY);
    if (!raw) return null;
    return parseSeasonalCalendar(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

export function writeCachedSeasonal(cal: SeasonalCalendar): void {
  try {
    const store = globalThis.localStorage;
    if (!store || typeof store.setItem !== "function") return;
    store.setItem(SEASONAL_CACHE_KEY, JSON.stringify(cal));
  } catch {
    /* quota — the next launch refetches */
  }
}

/** Best calendar available without a network round trip. */
export function bootSeasonalCalendar(): SeasonalCalendar {
  return readCachedSeasonal() ?? BUILTIN_SEASONAL;
}

/**
 * Synchronous check used before React mounts (skin boot, overlay window), so a
 * seasonal skin never paints for a frame after its season has closed.
 */
export function isSeasonalThemeActive(
  theme: SeasonalTheme,
  now: Date = new Date(),
  cal: SeasonalCalendar = bootSeasonalCalendar(),
): boolean {
  return activeSeason(cal, now)?.theme === theme;
}

const DISMISSED_KEY = "bbi.seasonal.dismissed";

function readDismissed(): Set<string> {
  try {
    const raw = localStorage.getItem(DISMISSED_KEY);
    const arr = raw ? (JSON.parse(raw) as unknown) : [];
    return new Set(Array.isArray(arr) ? arr.filter((x): x is string => typeof x === "string") : []);
  } catch {
    return new Set();
  }
}

/**
 * The greeting strip is dismissed per phase: closing the plain greeting does
 * not hide the recap when its window opens later — that surfaces once more.
 */
export function seasonalStripKey(seasonId: string, recapOpen: boolean): string {
  return recapOpen ? `${seasonId}:recap` : seasonId;
}

export function isSeasonalStripDismissed(key: string): boolean {
  return readDismissed().has(key);
}

export function dismissSeasonalStrip(key: string): void {
  const s = readDismissed();
  s.add(key);
  try {
    localStorage.setItem(DISMISSED_KEY, JSON.stringify([...s]));
  } catch {
    /* ignore */
  }
}
