import { describe, expect, it } from "vitest";
import type { TrackedMatch } from "../types/tracker";
import { YEAR_RECAP_MIN_MATCHES, buildYearRecap, hasYearRecap } from "./yearRecap";
import { yearRecapCaption } from "./communityShare";

let n = 0;
function match(day: string, result: TrackedMatch["result"], over: Partial<TrackedMatch> = {}): TrackedMatch {
  const t = new Date(`${day}T20:00:00`).getTime();
  n++;
  return {
    matchId: `m${n}`,
    startedAt: t - 600_000,
    endedAt: t,
    eventId: "Ladder",
    bestOf: 1,
    myTeamId: 1,
    games: [{}],
    result,
    deckName: "Izzet Prowess",
    deckId: "d-izzet",
    ...over,
  } as TrackedMatch;
}

describe("buildYearRecap", () => {
  const list: TrackedMatch[] = [
    match("2025-12-31", "win"), // previous year — excluded
    match("2026-03-02", "win", { myRank: "Platinum 2" }),
    match("2026-03-02", "win"),
    match("2026-03-03", "loss", { myRank: "Diamond 4" }),
    match("2026-03-04", "win"),
    match("2026-03-04", "win"),
    match("2026-03-04", "win"),
    match("2026-10-10", "loss", {
      deckName: "Golgari Midrange",
      deckId: "d-golgari",
      eventId: "Traditional_Explorer_Ladder",
      bestOf: 3,
      games: [{}, {}, {}],
    }),
    match("2026-10-11", "draw", { deckName: "Golgari Midrange", deckId: "d-golgari" }),
  ];
  const r = buildYearRecap(list, 2026);

  it("counts only that year", () => {
    expect(r.matches).toBe(8);
    expect(r.wins).toBe(5);
    expect(r.losses).toBe(2);
    expect(r.rate).toBeCloseTo(5 / 7);
  });

  it("counts Bo3 games individually and distinct days", () => {
    expect(r.games).toBe(10);
    expect(r.daysPlayed).toBe(5);
  });

  it("finds the longest win run, the peak rank and the busiest month", () => {
    expect(r.longestWinStreak).toBe(3);
    expect(r.peakRank).toBe("Diamond 4");
    expect(r.busiestMonth).toEqual({ month: 2, matches: 6 });
  });

  it("ranks decks by matches played", () => {
    expect(r.topDecks.map((d) => d.name)).toEqual(["Izzet Prowess", "Golgari Midrange"]);
    expect(r.topDecks[0]).toMatchObject({ matches: 6, wins: 5, losses: 1 });
  });

  it("splits by format", () => {
    expect(r.formats[0]).toMatchObject({ format: "standard", matches: 7 });
    expect(r.formats[1]).toMatchObject({ format: "pioneer", matches: 1 });
  });

  it("handles an empty year", () => {
    const empty = buildYearRecap(list, 2024);
    expect(empty).toMatchObject({ matches: 0, rate: null, peakRank: null, busiestMonth: null });
    expect(empty.topDecks).toEqual([]);
  });
});

describe("hasYearRecap", () => {
  it("needs the minimum number of matches in that year", () => {
    const few = Array.from({ length: YEAR_RECAP_MIN_MATCHES - 1 }, () => match("2026-05-01", "win"));
    expect(hasYearRecap(few, 2026)).toBe(false);
    expect(hasYearRecap([...few, match("2026-05-02", "loss")], 2026)).toBe(true);
    expect(hasYearRecap([...few, match("2025-05-02", "loss")], 2026)).toBe(false);
  });
});

describe("yearRecapCaption", () => {
  it("never names an opponent and links the download", () => {
    const c = yearRecapCaption({ year: 2026, wins: 5, losses: 2, topDeckName: "Izzet Prowess", peakRank: "Diamond 4" });
    expect(c).toContain("My 2026 on Arena: 5–2 (71%)");
    expect(c).toContain("Most played: Izzet Prowess");
    expect(c).toContain("filthy-net-deck.com");
  });
});
