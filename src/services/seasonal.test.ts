// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import {
  BUILTIN_SEASONAL,
  SEASONAL_CACHE_KEY,
  activeRecap,
  activeSeason,
  bootSeasonalCalendar,
  dismissSeasonalStrip,
  isSeasonalStripDismissed,
  isSeasonalThemeActive,
  parseSeasonalCalendar,
  seasonalStripKey,
} from "./seasonal";
import { availableSkins, effectiveSkin, isSkinAvailable } from "./theme";

const at = (day: string, hour = 12) => new Date(`${day}T${String(hour).padStart(2, "0")}:00:00`);

const winter = (over: Record<string, unknown> = {}) => ({
  id: "winter-2026",
  theme: "winter",
  starts: "2026-12-14",
  ends: "2026-12-28",
  recap: { year: 2026, starts: "2026-12-20", ends: "2026-12-28" },
  ...over,
});

beforeEach(() => localStorage.clear());

describe("parseSeasonalCalendar", () => {
  it("keeps a well-formed season", () => {
    const cal = parseSeasonalCalendar({ seasons: [winter()] });
    expect(cal?.seasons).toHaveLength(1);
    expect(cal?.seasons[0].recap?.year).toBe(2026);
  });

  it("rejects a bad envelope", () => {
    expect(parseSeasonalCalendar(null)).toBeNull();
    expect(parseSeasonalCalendar({ seasons: "nope" })).toBeNull();
  });

  it("drops unknown themes — the file cannot invent an extra", () => {
    const cal = parseSeasonalCalendar({ seasons: [winter({ theme: "halloween" })] });
    expect(cal?.seasons).toEqual([]);
  });

  it("drops windows of 45+ days so a year typo cannot leave snow on", () => {
    const cal = parseSeasonalCalendar({ seasons: [winter({ ends: "2027-12-28" })] });
    expect(cal?.seasons).toEqual([]);
  });

  it("drops reversed windows and bad ids", () => {
    expect(parseSeasonalCalendar({ seasons: [winter({ ends: "2026-12-01" })] })?.seasons).toEqual([]);
    expect(parseSeasonalCalendar({ seasons: [winter({ id: "<script>" })] })?.seasons).toEqual([]);
  });

  it("keeps the season but drops an invalid recap", () => {
    const cal = parseSeasonalCalendar({ seasons: [winter({ recap: { year: "2026" } })] });
    expect(cal?.seasons[0].recap).toBeNull();
  });
});

describe("windows", () => {
  const cal = parseSeasonalCalendar({ seasons: [winter()] });

  it("is on from the first to the last day inclusive, local time", () => {
    expect(activeSeason(cal, at("2026-12-13", 23))).toBeNull();
    expect(activeSeason(cal, at("2026-12-14", 0))?.id).toBe("winter-2026");
    expect(activeSeason(cal, at("2026-12-28", 23))?.id).toBe("winter-2026");
    expect(activeSeason(cal, at("2026-12-29", 0))).toBeNull();
  });

  it("opens the recap later than the theme", () => {
    expect(activeRecap(cal, at("2026-12-19"))).toBeNull();
    expect(activeRecap(cal, at("2026-12-20"))).toMatchObject({ year: 2026, seasonId: "winter-2026" });
    expect(activeRecap(cal, at("2026-12-29"))).toBeNull();
  });
});

describe("calendar sources", () => {
  it("falls back to the built-in calendar", () => {
    expect(bootSeasonalCalendar()).toEqual(BUILTIN_SEASONAL);
    expect(isSeasonalThemeActive("winter", at("2026-12-24"))).toBe(true);
    expect(isSeasonalThemeActive("winter", at("2027-01-05"))).toBe(false);
  });

  it("prefers the last fetched calendar — the site can cancel early", () => {
    localStorage.setItem(SEASONAL_CACHE_KEY, JSON.stringify({ seasons: [] }));
    expect(isSeasonalThemeActive("winter", at("2026-12-24"))).toBe(false);
  });

  it("ships the same calendar in the app, the dev feed and the site", () => {
    const root = join(__dirname, "..", "..");
    const site = JSON.parse(readFileSync(join(root, "website", "seasonal.json"), "utf8"));
    const dev = JSON.parse(readFileSync(join(root, "public", "seasonal.json"), "utf8"));
    expect(dev).toEqual(site);
    expect(parseSeasonalCalendar(site)).toEqual(BUILTIN_SEASONAL);
  });
});

describe("winter skin", () => {
  it("is offered only in season", () => {
    expect(availableSkins(at("2026-12-24")).some((s) => s.id === "winter")).toBe(true);
    expect(availableSkins(at("2027-01-05")).some((s) => s.id === "winter")).toBe(false);
    expect(isSkinAvailable("kaito", at("2027-01-05"))).toBe(true);
  });

  it("hands back the skin worn before it once the season closes", () => {
    expect(effectiveSkin("winter", "kaito", at("2026-12-24"))).toBe("winter");
    expect(effectiveSkin("winter", "kaito", at("2026-12-29"))).toBe("kaito");
    expect(effectiveSkin("winter", null, at("2026-12-29"))).toBe("classic");
    expect(effectiveSkin("jace", null, at("2026-12-29"))).toBe("jace");
  });
});

describe("strip dismissal", () => {
  it("dismissing the greeting does not hide the recap phase", () => {
    dismissSeasonalStrip(seasonalStripKey("winter-2026", false));
    expect(isSeasonalStripDismissed(seasonalStripKey("winter-2026", false))).toBe(true);
    expect(isSeasonalStripDismissed(seasonalStripKey("winter-2026", true))).toBe(false);
  });
});
