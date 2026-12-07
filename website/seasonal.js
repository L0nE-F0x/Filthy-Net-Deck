/* Filthy Net Deck — seasonal extras for the site (snow + a dismissible note).
 *
 * Reads seasonal.json, the same calendar the desktop app polls
 * (src/services/seasonal.ts). Outside every window this script does nothing,
 * so the season ends on its own with no deploy. Mirrors the app's rules: only
 * known themes, windows under 45 days, civil dates in the visitor's local day.
 *
 * index.html carries a translated #season-note (data-i18n keys). The
 * /meta-web/ pages are English-only and get the same note built here.
 */
(function () {
  "use strict";

  var THEMES = ["winter"];
  var MAX_WINDOW_DAYS = 45;
  var DISMISS_KEY = "fnd.site.season.dismissed";
  var DAY = /^\d{4}-\d{2}-\d{2}$/;

  var self = document.currentScript;
  var base = self && self.src ? self.src : location.href;

  function today() {
    var d = new Date();
    var m = String(d.getMonth() + 1);
    var day = String(d.getDate());
    return d.getFullYear() + "-" + (m.length < 2 ? "0" + m : m) + "-" + (day.length < 2 ? "0" + day : day);
  }

  function dayNumber(s) {
    var p = s.split("-");
    return Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000;
  }

  function validWindow(a, b) {
    if (typeof a !== "string" || typeof b !== "string" || !DAY.test(a) || !DAY.test(b)) return false;
    var span = dayNumber(b) - dayNumber(a);
    return span >= 0 && span < MAX_WINDOW_DAYS;
  }

  function activeSeason(cal) {
    if (!cal || !Array.isArray(cal.seasons)) return null;
    var d = today();
    for (var i = 0; i < cal.seasons.length; i++) {
      var s = cal.seasons[i];
      if (!s || THEMES.indexOf(s.theme) < 0 || typeof s.id !== "string") continue;
      if (!validWindow(s.starts, s.ends)) continue;
      if (d >= s.starts && d <= s.ends) return s;
    }
    return null;
  }

  function dismissed(id) {
    try { return localStorage.getItem(DISMISS_KEY) === id; } catch (e) { return false; }
  }

  function dismiss(id) {
    try { localStorage.setItem(DISMISS_KEY, id); } catch (e) { /* private mode */ }
  }

  var CSS =
    ".fnd-snow{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:40}" +
    ".fnd-snow i{position:absolute;top:-10px;border-radius:50%;background:#fff;will-change:transform;" +
    "animation:fnd-snow linear infinite}" +
    "@keyframes fnd-snow{0%{transform:translate3d(0,0,0)}50%{transform:translate3d(16px,52vh,0)}" +
    "100%{transform:translate3d(-8px,104vh,0)}}" +
    "@media (prefers-reduced-motion:reduce){.fnd-snow{display:none}}" +
    ".season-note{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:60;" +
    "display:flex;align-items:center;gap:.7rem;max-width:min(640px,calc(100vw - 24px));" +
    "padding:.6rem .7rem .6rem .95rem;border-radius:14px;font:500 14px/1.4 system-ui,sans-serif;" +
    "color:#eef8ff;background:linear-gradient(110deg,rgba(165,216,255,.16),rgba(8,17,28,.94) 45%," +
    "rgba(224,71,91,.18));background-color:#08111c;border:1px solid rgba(165,216,255,.35);" +
    "box-shadow:0 12px 40px rgba(0,0,0,.45)}" +
    ".season-note[hidden]{display:none}" +
    ".season-note-flake{font-size:18px;color:#a5d8ff;text-shadow:0 0 10px rgba(165,216,255,.7)}" +
    ".season-note p{margin:0}" +
    ".season-note strong{color:#fff}" +
    ".season-note a{flex:none;color:#08111c;background:#a5d8ff;border-radius:999px;padding:.3rem .75rem;" +
    "font-weight:700;text-decoration:none;white-space:nowrap}" +
    ".season-note a:hover{background:#cfeaff}" +
    ".season-note button{flex:none;border:0;background:transparent;color:#8fa6bd;font-size:20px;" +
    "line-height:1;cursor:pointer;padding:2px 6px;border-radius:6px}" +
    ".season-note button:hover{color:#fff;background:rgba(255,255,255,.08)}" +
    "@media (max-width:560px){.season-note{font-size:13px;bottom:10px}}";

  function injectStyle() {
    var style = document.createElement("style");
    style.id = "fnd-season-style";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function snow(count) {
    var layer = document.createElement("div");
    layer.className = "fnd-snow";
    layer.setAttribute("aria-hidden", "true");
    for (var i = 0; i < count; i++) {
      var f = (i * 0.618034) % 1;
      var g = (i * 0.414214) % 1;
      var flake = document.createElement("i");
      var px = (2 + f * 3).toFixed(1) + "px";
      flake.style.left = (f * 100).toFixed(2) + "%";
      flake.style.width = px;
      flake.style.height = px;
      flake.style.opacity = String(0.3 + g * 0.45);
      flake.style.animationDuration = (11 + g * 10).toFixed(2) + "s";
      flake.style.animationDelay = (-g * 16).toFixed(2) + "s";
      layer.appendChild(flake);
    }
    document.body.appendChild(layer);
  }

  /* meta-web pages: same note, English, link back to the homepage download. */
  function buildNote() {
    var note = document.createElement("aside");
    note.className = "season-note";
    note.id = "season-note";
    note.innerHTML =
      '<span class="season-note-flake" aria-hidden="true">❄</span>' +
      "<p><strong>Happy holidays!</strong> The desktop app has a Winter theme and your " +
      "year-on-Arena recap, for the holidays only.</p>" +
      '<a href="../#download">Get the app</a>' +
      '<button type="button" aria-label="Dismiss">×</button>';
    document.body.appendChild(note);
    return note;
  }

  function show(season) {
    injectStyle();
    document.documentElement.classList.add("season-" + season.theme);
    snow(window.innerWidth < 560 ? 18 : 34);
    if (dismissed(season.id)) return;
    var note = document.getElementById("season-note") || buildNote();
    note.hidden = false;
    var close = note.querySelector("button");
    if (close) {
      close.addEventListener("click", function () {
        dismiss(season.id);
        note.hidden = true;
      });
    }
  }

  function start() {
    // Resolved against this script's own URL, so /meta-web/ pages that load
    // ../seasonal.js read the root calendar too.
    var url;
    try { url = new URL("seasonal.json", base); } catch (e) { return; }
    fetch(url.href, { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (cal) {
        var season = activeSeason(cal);
        if (season) show(season);
      })
      .catch(function () { /* no calendar, no snow */ });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
