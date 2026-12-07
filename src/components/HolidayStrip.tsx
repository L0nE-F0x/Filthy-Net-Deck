import { useCallback, useMemo, useState } from "react";
import { useAppStore } from "../store/useAppStore";
import { useLocale } from "../i18n";
import { useSeasonal } from "../services/seasonalFeed";
import {
  activeRecap,
  activeSeason,
  dismissSeasonalStrip,
  isSeasonalStripDismissed,
  seasonalStripKey,
} from "../services/seasonal";
import { SKINS } from "../services/theme";
import { buildYearRecap, hasYearRecap, monthName } from "../services/yearRecap";
import { renderYearRecapPng } from "../services/shareCards";
import {
  communityShareOptions,
  deliverShare,
  yearRecapCaption,
  type ShareDestination,
} from "../services/communityShare";
import { ShareMenu } from "./ShareMenu";
import { Snowfall } from "./Snowfall";

/**
 * Seasonal greeting + Winter theme toggle + year-in-review recap.
 * Renders nothing outside the window in `seasonal.json` (or the built-in
 * fallback), so it leaves on its own without a release.
 */
export function HolidayStrip() {
  const { t, locale } = useLocale();
  const { calendar, checkedAt } = useSeasonal();
  const matches = useAppStore((s) => s.trackerMatches);
  const skin = useAppStore((s) => s.prefs.skin);
  const before = useAppStore((s) => s.prefs.skinBeforeSeasonal);
  const setSkin = useAppStore((s) => s.setSkin);
  const [tick, setTick] = useState(0);
  const [open, setOpen] = useState(false);

  const now = useMemo(() => new Date(checkedAt), [checkedAt]);
  const season = activeSeason(calendar, now);
  const recapWindow = activeRecap(calendar, now);
  const recapYear = recapWindow && hasYearRecap(matches, recapWindow.year) ? recapWindow.year : null;
  const recap = useMemo(
    () => (recapYear != null ? buildYearRecap(matches, recapYear) : null),
    [matches, recapYear],
  );

  const seasonId = season?.id ?? recapWindow?.seasonId ?? null;
  const stripKey = seasonId ? seasonalStripKey(seasonId, recap != null) : null;
  const dismissed = useMemo(
    () => (stripKey ? isSeasonalStripDismissed(stripKey) : true),
    // tick re-reads after a dismiss
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stripKey, tick],
  );

  const onDismiss = useCallback(() => {
    if (!stripKey) return;
    dismissSeasonalStrip(stripKey);
    setTick((n) => n + 1);
  }, [stripKey]);

  if (!seasonId || !stripKey || dismissed) return null;
  if (!season && !recap) return null;

  const winterOn = skin === "winter";
  const winterAvailable = season?.theme === "winter";
  const beforeName = SKINS.find((s) => s.id === (before ?? "classic"))?.name ?? "Classic";
  const endsLabel = season
    ? new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(
        new Date(`${season.ends}T12:00:00`),
      )
    : null;

  return (
    <section className="holiday-strip" role="status">
      <Snowfall count={14} />
      <div className="holiday-strip-row">
        <span className="holiday-strip-flake" aria-hidden="true">
          ❄
        </span>
        <div className="holiday-strip-copy">
          <strong>{t("seasonal.greeting")}</strong>
          {endsLabel && <small>{t("seasonal.greetingBody", { date: endsLabel })}</small>}
        </div>
        <div className="holiday-strip-actions">
          {winterAvailable && (
            <button
              type="button"
              className={`btn btn-sm ${winterOn ? "btn-ghost" : "btn-primary"}`}
              onClick={() => setSkin(winterOn ? (before ?? "classic") : "winter")}
            >
              {winterOn ? t("seasonal.restoreTheme", { name: beforeName }) : t("seasonal.tryTheme")}
            </button>
          )}
          {recap && (
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? t("seasonal.recapHide") : t("seasonal.recapOpen", { year: recap.year })}
            </button>
          )}
          <button
            type="button"
            className="holiday-strip-close"
            aria-label={t("seasonal.dismiss")}
            title={t("seasonal.dismiss")}
            onClick={onDismiss}
          >
            ×
          </button>
        </div>
      </div>

      {recap && open && (
        <div className="holiday-recap">
          <p className="eyebrow m-0">{t("seasonal.recapKicker")}</p>
          <h3 className="holiday-recap-title">{t("seasonal.cardTitle", { year: recap.year })}</h3>
          <p className="text-xs text-muted m-0">
            {t("seasonal.matches", { n: recap.matches, games: recap.games })}
          </p>
          <div className="holiday-recap-tiles">
            <div>
              <span>{t("seasonal.record")}</span>
              <strong>
                {recap.wins}–{recap.losses}
                {recap.rate != null && <em> · {Math.round(recap.rate * 100)}%</em>}
              </strong>
            </div>
            <div>
              <span>{t("seasonal.streak")}</span>
              <strong>W ×{recap.longestWinStreak}</strong>
            </div>
            <div>
              <span>{t("seasonal.peak")}</span>
              <strong>{recap.peakRank ?? "—"}</strong>
            </div>
            <div>
              <span>{t("seasonal.days")}</span>
              <strong>{recap.daysPlayed}</strong>
            </div>
          </div>
          {recap.topDecks.length > 0 && (
            <div className="holiday-recap-decks">
              <span className="eyebrow">{t("seasonal.topDecks")}</span>
              <ol>
                {recap.topDecks.map((d) => (
                  <li key={d.name}>
                    <span className="truncate">{d.name}</span>
                    <b>
                      {d.wins}–{d.losses}
                      {d.rate != null && ` · ${Math.round(d.rate * 100)}%`}
                    </b>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {recap.busiestMonth && (
            <p className="text-xs text-muted m-0">
              {t("seasonal.busiest", {
                month: monthName(recap.busiestMonth.month, locale),
                n: recap.busiestMonth.matches,
              })}
            </p>
          )}
          <div className="holiday-recap-foot">
            <ShareMenu
              label={t("seasonal.share", { year: recap.year })}
              hint={t("seasonal.shareHint")}
              variant="primary"
              options={communityShareOptions(String(recap.year))}
              onPick={async (id) => {
                const blob = await renderYearRecapPng(recap);
                const result = await deliverShare({
                  destination: id as ShareDestination,
                  blob,
                  filename: `filthy-net-deck-${recap.year}-recap.png`,
                  caption: yearRecapCaption({
                    year: recap.year,
                    wins: recap.wins,
                    losses: recap.losses,
                    topDeckName: recap.topDecks[0]?.name ?? null,
                    peakRank: recap.peakRank,
                  }),
                });
                if (!result.ok) throw new Error(result.message);
                return result.message;
              }}
            />
            <small className="text-muted">{t("seasonal.localOnly")}</small>
          </div>
        </div>
      )}
    </section>
  );
}
