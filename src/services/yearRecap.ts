/**
 * Year-in-review recap ("Your 2026 on Arena"). Pure, local, unit-tested.
 *
 * Only facts the tracker recorded on this PC: results, games, deck names,
 * the rank Arena stamped, dates. No opponent identity and no inferred
 * opponent archetypes — a year-old opponent read against today's meta would
 * be a guess dressed up as a stat.
 */
import type { TrackedMatch } from "../types/tracker";
import { longestStreak } from "./climbStats";
import { arenaFormatOf, arenaFormatLabel, type ArenaFormat } from "./arenaFormat";
import { formatRank, parseRank } from "./ranks";
import { deckKey } from "./tracker";

/** Below this many matches in the year the recap is not offered. */
export const YEAR_RECAP_MIN_MATCHES = 10;

export interface YearRecapDeck {
  name: string;
  matches: number;
  wins: number;
  losses: number;
  rate: number | null;
}

export interface YearRecap {
  year: number;
  matches: number;
  wins: number;
  losses: number;
  /** wins / (wins + losses), null when nothing was decided. */
  rate: number | null;
  /** Individual games inside those matches (Bo3 counts 2–3). */
  games: number;
  /** Distinct local calendar days with at least one match. */
  daysPlayed: number;
  longestWinStreak: number;
  /** Best rank Arena stamped this year, e.g. "Mythic #812" / "Diamond 2". */
  peakRank: string | null;
  /** Most-played decks, at most three. */
  topDecks: YearRecapDeck[];
  /** Busiest month: 0–11 local, null when empty. */
  busiestMonth: { month: number; matches: number } | null;
  /** Matches by format, most played first. */
  formats: { format: ArenaFormat; label: string; matches: number }[];
}

function localDayKey(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export function matchesInYear(matches: TrackedMatch[], year: number): TrackedMatch[] {
  return matches.filter((m) => new Date(m.endedAt).getFullYear() === year);
}

export function buildYearRecap(matches: TrackedMatch[], year: number): YearRecap {
  const list = matchesInYear(matches, year);
  const wins = list.filter((m) => m.result === "win").length;
  const losses = list.filter((m) => m.result === "loss").length;
  const decided = wins + losses;

  const games = list.reduce((n, m) => n + Math.max(1, m.games?.length ?? 0), 0);
  const daysPlayed = new Set(list.map((m) => localDayKey(m.endedAt))).size;

  let peak: ReturnType<typeof parseRank> = null;
  for (const m of list) {
    const r = parseRank(m.myRank);
    if (r && (!peak || r.score > peak.score)) peak = r;
  }

  const byDeck = new Map<string, TrackedMatch[]>();
  for (const m of list) {
    const k = deckKey(m);
    const arr = byDeck.get(k) ?? [];
    arr.push(m);
    byDeck.set(k, arr);
  }
  const topDecks: YearRecapDeck[] = [...byDeck.values()]
    .map((arr) => {
      const w = arr.filter((m) => m.result === "win").length;
      const l = arr.filter((m) => m.result === "loss").length;
      return {
        name: arr.find((m) => m.deckName)?.deckName ?? "Unknown deck",
        matches: arr.length,
        wins: w,
        losses: l,
        rate: w + l > 0 ? w / (w + l) : null,
      };
    })
    .sort(
      (a, b) =>
        b.matches - a.matches || (b.rate ?? 0) - (a.rate ?? 0) || a.name.localeCompare(b.name),
    )
    .slice(0, 3);

  const months = new Array<number>(12).fill(0);
  for (const m of list) months[new Date(m.endedAt).getMonth()]++;
  let busiest: YearRecap["busiestMonth"] = null;
  for (let month = 0; month < 12; month++) {
    const n = months[month];
    if (n > 0 && (!busiest || n > busiest.matches)) busiest = { month, matches: n };
  }

  const byFormat = new Map<ArenaFormat, number>();
  for (const m of list) {
    const f = arenaFormatOf(m.eventId);
    byFormat.set(f, (byFormat.get(f) ?? 0) + 1);
  }
  const formats = [...byFormat.entries()]
    .map(([format, n]) => ({ format, label: arenaFormatLabel(format), matches: n }))
    .sort((a, b) => b.matches - a.matches || a.label.localeCompare(b.label));

  return {
    year,
    matches: list.length,
    wins,
    losses,
    rate: decided ? wins / decided : null,
    games,
    daysPlayed,
    longestWinStreak: longestStreak(list, "win"),
    peakRank: peak ? formatRank(peak) : null,
    topDecks,
    busiestMonth: busiest,
    formats,
  };
}

/** Whether there is enough play in `year` to offer the recap at all. */
export function hasYearRecap(matches: TrackedMatch[], year: number): boolean {
  let n = 0;
  for (const m of matches) {
    if (new Date(m.endedAt).getFullYear() === year && ++n >= YEAR_RECAP_MIN_MATCHES) return true;
  }
  return false;
}

/** Localised month name, e.g. "October" / "Oktober". */
export function monthName(month: number, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, { month: "long" }).format(new Date(2000, month, 15));
  } catch {
    return new Intl.DateTimeFormat("en", { month: "long" }).format(new Date(2000, month, 15));
  }
}
