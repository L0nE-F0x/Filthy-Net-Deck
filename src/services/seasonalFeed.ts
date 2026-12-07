/**
 * Fetch `seasonal.json` — the shared calendar the marketing site reads too.
 * Dev reads the Vite public file; the installed app reads the site.
 * See `seasonal.ts` for why a remote file can only move dates, never add copy.
 */
import { useSyncExternalStore } from "react";
import { fetchWithTimeout } from "./http";
import { SITE_ORIGINS } from "./site";
import {
  bootSeasonalCalendar,
  parseSeasonalCalendar,
  writeCachedSeasonal,
  type SeasonalCalendar,
} from "./seasonal";

export interface SeasonalState {
  calendar: SeasonalCalendar;
  /** Bumped on every poll so date-window checks re-run past midnight. */
  checkedAt: number;
}

let state: SeasonalState = { calendar: bootSeasonalCalendar(), checkedAt: Date.now() };
const listeners = new Set<() => void>();
let inflight: Promise<void> | null = null;
let started = false;

function emit(next: SeasonalState) {
  state = next;
  for (const listener of listeners) listener();
}

export function getSeasonalState(): SeasonalState {
  return state;
}

export function subscribeSeasonal(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function feedUrls(): string[] {
  const stamp = Date.now();
  if (import.meta.env.DEV) return [`/seasonal.json?t=${stamp}`];
  return SITE_ORIGINS.map((origin) => `${origin}/seasonal.json?t=${stamp}`);
}

async function pull(): Promise<void> {
  for (const url of feedUrls()) {
    try {
      const res = await fetchWithTimeout(url, { cache: "no-cache" });
      if (!res.ok) continue;
      const parsed = parseSeasonalCalendar((await res.json()) as unknown);
      if (!parsed) continue;
      writeCachedSeasonal(parsed);
      emit({ calendar: parsed, checkedAt: Date.now() });
      return;
    } catch {
      /* try the next host */
    }
  }
  // Offline: keep what we have, but still re-evaluate today's date.
  emit({ calendar: state.calendar, checkedAt: Date.now() });
}

export function refreshSeasonal(): Promise<void> {
  if (inflight) return inflight;
  inflight = pull().finally(() => {
    inflight = null;
  });
  return inflight;
}

/** Pull on launch, reconnect, and hourly. Idempotent. */
export function startSeasonalSync(): () => void {
  if (started) return () => {};
  started = true;
  void refreshSeasonal();
  const onWake = () => {
    void refreshSeasonal();
  };
  window.addEventListener("online", onWake);
  const timer = window.setInterval(onWake, 60 * 60 * 1000);
  return () => {
    started = false;
    window.removeEventListener("online", onWake);
    window.clearInterval(timer);
  };
}

export function useSeasonal(): SeasonalState {
  return useSyncExternalStore(subscribeSeasonal, getSeasonalState, getSeasonalState);
}
