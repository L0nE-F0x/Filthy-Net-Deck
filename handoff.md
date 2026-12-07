# Filthy Net Deck — handoff

**Read this first.** Live top-of-todo across model/agent handoffs
(Claude / Opus / Grok / Kimi).

**Live product version: v3.9.16 on all three platforms**
(Windows signed updater · macOS universal dmg rolled · Linux home-folder self-update)
· repo `L0nE-F0x/Filthy-Net-Deck` · local checkout
`~/Projects/ApexForge/Filthy Net Deck` (the only one — see 2026-10-10)
· **Parked:** AUR publish — AUR is not accepting new account registrations
after a security incident (owner, 2026-11-04); nothing to do until it reopens.

Windows signed updater is the ship path. macOS is a homepage dmg roll from
the GitHub Release — do not leave visitors on the previous dmg after CI
attaches the new one. Linux since 3.9.15 is the home-folder installer
(`website/install.sh`) plus signed `linux-x86_64-local` updates. Never
publish a plain `linux-x86_64` updater key. The PKGBUILD stays for the AUR.

This Omarchy box **can** produce the signed NSIS + updater `.sig` (key in
`~/.tauri`, cargo-xwin, local NSIS). Authenticode is skipped on Linux;
that is expected and does not block auto-update.

---

# ▶ START HERE — next session

### 2026-12-07 — v3.9.17 Holiday season + updater KEY ROTATION

**The updater signing key changed.** The old key (`67FCA9900F523D49`) and the cargo-xwin/NSIS cross toolchain were gone after a reinstall of this box, and the owner could not find a backup. New key `3DE5F671AC92C4DD` in `~/.tauri/filthy-net-deck.key`; the passphrase file is unchanged. **The owner must keep an off-machine backup.**

- 3.9.17+ read `updater/latest-v2.json` (new pubkey). **All future releases publish there.**
- `updater/latest.json` is frozen *without platforms* for ≤3.9.16 copies. Their signed check hits `TargetNotFound` and falls back to the `version.json` download prompt, whose notes explain the one-time manual install. Bump its `version`/`notes` each release; never add platforms. Details: `docs/DATA-AND-UPDATES.md` → "Key rotation (3.9.17)".
- Windows NSIS is built by `.github/workflows/windows-build.yml` on the tag (updater artifacts off), downloaded, then signed and verified here. The "Signed Windows build on this Linux box" recipe further down is stale: the toolchain is gone.

**Feature (PR #4):** `website/seasonal.json` drives a Winter skin, snow, a holiday strip, and "Your 2026 on Arena" recap + share PNG in the app, plus snow and a note on the site. Theme Dec 14–28, recap Dec 20–28. It switches off by date with no release; editing the JSON moves or ends it. Next winter: add a row and bump `BUILTIN_SEASONAL`. Docs: `docs/DATA-AND-UPDATES.md` → "Seasonal calendar".

**First real test of the new key is 3.9.18:** a 3.9.17 copy must offer Update & restart from `latest-v2.json`. Until then the new-key path is verified only by signature checks against the pubkey, not end to end in a running app.

### 2026-11-14 — v3.9.16 Worlds spotlight is shipped

macOS `Filthy-Net-Deck-3.9.16-universal.dmg` (38,315,662 bytes, from the `v3.9.16` GitHub Release) is in `website/downloads/`. Both homepage Mac buttons and `downloads.macos` in both `version.json` files point at it.

Windows NSIS is signed (key `67FCA9900F523D49`, signature verified). Linux tarball sha256 `b8709e7d307a6e8c73882a3c8930339b1e2b2ddd399d7349b0d4652210bddf13` matches `website/install.sh` and the PKGBUILD. `latest.json` has `windows-x86_64` and `linux-x86_64-local` only. The raw binary and the tarball must be on the GitHub release before this commit is what Netlify serves.

Do not kill the home-folder process. Do not launch `tauri:dev` while it is running. A 3.9.15 Linux copy updates itself to this build with Update & restart. That click is the first real Linux in-app update — if it fails, read `journalctl --user` around the click.

`npm run spotlight` writes `public/spotlight.json` and `website/spotlight.json` from `SPOTLIGHT_CALENDAR` in `pipeline/sources/spotlight.mjs`. World Championship 32 (Standard, Nov 13–15, top 8 through Nov 22) is the only row. Day-one round 7: 128 lists, 128/128 names matched, Yuuki Ichikawa on 19. The app polls that file, shows a chip above the 1–8 nav while the local date is inside the window, and keeps rank ≤ 8 for the showcase week. `.github/workflows/spotlight.yml` runs it hourly from `starts` through the UTC day after `ends` and commits only when standings or lists change. The panel says the file is behind after 3 hours. Dev preview was checked in Chrome against `npm run dev` on port 1420 (chip, Yuuki's 60+15, search, Boros Pixie filter of 24). Do not launch `tauri:dev` while the home-folder copy is running — same single-instance id, it would surface the old window.

### 2026-11-13 (night) — v3.9.15: Linux updates itself (no password)

**▶ Next release (3.9.16) is the first real Linux in-app update.** The owner
will click Update & restart on their own machine and report back. Ship it with
the AGENTS.md checklist's Linux rows (`linux:tarball` → `linux:update`, upload
tarball **and** raw binary before the flip). If it fails, read
`journalctl --user` around the click: the old unit should stop and a
`run-*.service` "Filthy Net Deck (restarted after an update)" should start.
Hosting the Linux files on Netlify too is parked as the owner's call — only
revisit if that update or a user's install is slow (see below).

**Owner's ask:** stop needing the pacman recipe for every update — "my other
apps don't need that" (VibeForge, Stones to Stars). Both live in a folder the
user owns and replace themselves; FND was a pacman package in root-owned
`/usr/bin`, which nothing can overwrite without sudo.

**What shipped.** `curl -fsSL https://filthy-net-deck.com/install.sh | bash`
(`website/install.sh`) installs into `~/.local/share/filthy-net-deck/`, pinned
to the release tarball by sha256, no root. From there Tauri's own signed
updater replaces the binary in place — its Linux path for a non-deb/rpm build
writes the signature-checked download over the running executable. Same
**Update & restart** as Windows. Details and the three rules (own platform key
`linux-x86_64-local`; raw binary on the GitHub release; `relaunch_after_update`
instead of `relaunch()`) are in `docs/DATA-AND-UPDATES.md` → "Linux".

**Measured, not assumed:** a child process of a systemd user *service* dies
when the service's main process exits (KillMode=control-group) — autostart
runs FND as exactly such a service, so `relaunch()` would have killed the
updated copy on the owner's box. One started via `systemd-run --user` lives.

**End-to-end test (passed):** debug build compiled as "3.9.14" with
`TAURI_CONFIG` pointing the updater at a local server, installed in the
install.sh layout under a scratch HOME, run as a user service with
`--hidden`; probe ran the real store actions. Result: route self /
`linux-x86_64-local`, offer signed, `/fnd-b` fetched (decoy under the plain
key never), file at the install path = the real 3.9.15 binary byte for byte,
mode 755, old unit inactive, new copy in its own `run-*.service`, visible
window, no `--hidden`, sandbox HOME kept. The shipped Linux binary is that
exact file (sha256 `e377989a…`).

**Pacman copies (every ≤3.9.14 Linux install) are untouched:** they look up
the plain `linux-x86_64` key, which is never published. 3.9.15 pacman copies
skip the signed check entirely (`update_route` = package) and Settings names
the switch: run the one line, then `sudo pacman -R filthy-net-deck-bin`.
The PKGBUILD stays for the AUR.

**Release record.** Tag `v3.9.15` → `3f698ec6` (feature `cb1dd1e0`). Windows
NSIS signed, sig verified (3.9.14 exe vs new sig fails). Linux tarball
19,376,185 bytes, `0070c77b…5102ed8db0` = PKGBUILD = install.sh = release
asset. Linux self-update binary 39,574,720, `e377989a…` = the e2e-tested file
= release asset; its signature verified twice (script + independent verifier;
3.9.14 binary fails against it). macOS CI run 43434272867, dmg 38,262,490,
`5f00d477…958107b8` = release digest. latest.json platforms:
`windows-x86_64` + `linux-x86_64-local` only. Downloads: 3.9.14 + 3.9.15. OG
"LINUX UPDATES ITSELF", `?v=3.9.15`; `/meta-web/` 369 pages on 3.9.15.

**Live check after the flip (passed):** the real one-liner from the live site
into a scratch HOME installed 3.9.15; a build claiming 3.9.14 with the *live*
update URL found it in the live manifest, pulled the 40 MB binary from the
GitHub release in 44 s, replaced itself and restarted visible in its own unit.

**Found on the way, fixed (`ea09924d`):** one GitHub file server
(185.199.110.133) gives this network ~4–65 KB/s while its neighbours give
~1 MB/s, so the installer sat silent for 9–16 min twice. It now shows a
progress bar and drops/retries a connection under 4 KB/s for 30 s. If that
server stays bad, the alternative is to also host the tarball on Netlify
(costs ~19 MB of git per release, like the exe and dmg) — owner's call.

**Owner's machine, 2026-11-13 22:10:** switched to the home-folder install
with the live one-liner. Autostart and the launcher point at
`~/.local/share/filthy-net-deck/filthy-net-deck`; `~/.config/hypr/hyprland.lua`
line 32 now loads the rules from there (backup `hyprland.lua.bak.1794579336`;
verified the line loads by showing a missing path *does* raise a config
error). Running copy swapped via tray quit + `uwsm app -t service`. Owner then
removed the package (`pkexec pacman -R --noconfirm filthy-net-deck-bin` — `!`
commands have no TTY, so `sudo` can't prompt; Omarchy's shell provides the
polkit dialog). Verified after: /usr/bin and /usr/share copies gone, FND still
running from the home folder, Hyprland reload clean. Left alone, deliberately:
the stale Sep-21 `~/.local/bin/filthy-net-deck` (shadows the new link on
PATH), and `fnd://` → `filthy-net-deck-handler.desktop`, a dev override that
launches the repo's *debug* build for sign-in links.

### 2026-11-13 (evening) — v3.9.14: the runaway's ROOT CAUSE found and fixed

**It was a CSS blur.** `.diff-art-badge` — the +/− badge on every swapped card
in a deck's *Version history* (My Stats → a deck) — had
`backdrop-filter: blur(6px)`. Every element with a backdrop filter is its own
compositor layer, and WebKitGTK 2.54 does not survive many on one page: the
owner's Azorius Control has 20, and opening it sent the main renderer up at
~800 MB/s. The badge fill is opaque, so the blur was never even visible. Fix
`4e52ef4c`: the blur is gone there and on `.set-status` (one pill per set card,
same pattern), and `src/test/backdropFilter.test.ts` allowlists the selectors
that may use a backdrop filter (window chrome, full-screen scrims, the three
Daily hero tiles) — it fails against the old stylesheet naming both.

**This supersedes both entries below.** Fullscreen, time hidden, the reopen
resize sequence, WebAudio, the match-end flow — none of it was involved. Every
case today was the same thing: the owner opened FND and clicked that deck. The
owner said so twice ("it always happens when I click the same thing"); the
afternoon's sandbox clicked through pages and *meta* decks but never a tracked
deck's stats, so it never reproduced. The watchdog (3.9.12/3.9.13) stays as a
safety net; it did its job three more times tonight (18:48, 18:50, 19:02).

**How it was found (≈50 s per trial, recipe in the `sandbox-replay` memory):**
a debug build loads the Vite dev server, so a temporary probe module could
click the real deck row and frontend edits needed no rebuild. Sandbox = fake
HOME with the owner's matches, no `auth.json`, private bus + runtime dir,
`systemd-run` memory cap. a11y socket untouched on every run (checked).
- full page, 20 blurred badges → runaway, killed at 2.1–3.4 GB (4 of 4)
- Version history panel removed → flat ~780 MB
- blur off, all else on → flat ~840–870 MB (2 of 2)
- blur on only the newest build's 4 badges → flat ~820 MB
- blur on, cut cards' image `filter` off → runaway (so it is the blur)
- the committed stylesheet, four decks (20 / 5 / 2 / 0 badges) → flat
- Sets page: 2 blurred pills, Daily: 3 tiles — both flat
Partial page heights gave a ~1.3 GB plateau rather than a runaway, so the
failure scales with badge count × page size; no symbols, so not understood
further than that. The rule the test enforces is "never on a repeated element".

**Release record.** Tag `v3.9.14` → `c159c0b0`. Windows NSIS 15,502,076
bytes, sig verified (3.9.13 exe vs new sig fails). Linux tarball 19,376,726,
`3a791dc2…e0ce791c` = PKGBUILD = release asset (re-downloaded and hashed).
macOS CI run 43429052997, dmg 38,251,930 bytes, sha256 `83573a36…41022e05` =
release digest. Downloads: 3.9.13 + 3.9.14. OG "DECK STATS FIXED ON LINUX",
`?v=3.9.14`; `/meta-web/` 369 pages on 3.9.14. Upload payload unchanged.

**Owner's machine:** the installed package is still 3.9.13. At 20:59 the
running FND was tray-quit and replaced by the 3.9.14 release binary run from
the session scratchpad (`NO_AT_BRIDGE=1`, a11y bus still broken) so the fix
could be tried at once — that copy disappears at reboot, and autostart then
runs `/usr/bin` 3.9.13 again until the package is updated with the site's
pacman recipe (`sudo pacman -U` — agents cannot).

**Still open from the afternoon (unrelated to the runaway, lower priority):**
each reopen grows the main renderer ~8 MB; an app-process thread uses ~4% CPU
at idle. The session a11y bus is still broken until the owner re-logs in
(uptime shows no reboot yet).

### 2026-11-13 (afternoon) — v3.9.13 SHIPPED: faster watchdog; the trigger found, the cause not

**Correction to the morning entry below.** The runaway is not tied to a
match end or to time hidden alone. All four today came **within seconds of
reopening the main window from the tray in fullscreen**, after it had sat
hidden 15–40 min: ~11:12 (25 GB, froze the box, 3.9.11), ~12:52 (21.8 GB,
found at quit), 13:28 (3.9.12 watchdog killed it at 10.7 GB), 14:49
(instrumented build, faster watchdog killed it at 4.7 GB in 4 s). The
morning's "started 10:57" came from extrapolating the 22 MB/s *swap-bound*
rate; the real rate is ~280 MB/s, so 25 GB is ~90 s after the 11:12 open.

**Mechanism (seen live, 1 s sampling + a core dump):** `ThreadedCompositor`
pegged at 100% allocating anon memory; the page's main thread blocked in
`WTF::WorkQueueBase::dispatchSync` (futex); a Mesa iris thread in an ioctl.
libwebkit2gtk/JSC/gallium are stripped and debuginfod.archlinux.org has no
entry for their build-ids (404), so no symbols.

**What every reopen does on Wayland:** the hidden window is unmapped, so a
show maps it fresh: own size (1920x1832 px) → tiled (3152x2000 incl. CSD
shadow, at 40,40) → fullscreen (3072x1920). Five or six resizes in <100 ms,
on *every* open. Removing the Windows-only extra `set_fullscreen` calls and
keeping fullscreen through the hide (tried, not shipped) changes nothing —
same sequence. 40 quick open/close cycles in a sandbox (owner's data, prefs
incl. `fullscreen: true`, owner's dconf so dpr is 1.818 from the 0.9091
text-scaling-factor, plus page clicking) never ran away. Untested: a reopen
after **15+ minutes hidden** — the one thing all four real cases share. One
trial per ~20 min, needs the owner's screen.

**Ruled out today:** WebAudio left running; match-end flow; YouTube or any
other app going fullscreen (the "fullscreen" events that lined up were FND's
own reopens); a fullscreen window on an invisible workspace; JS refresh
stress while hidden (rAF/min = 0 when hidden, as it should be).

**Shipped in 3.9.13 (`538fdb0f`):** watchdog checks every 3 s; over the
limit *and* +512 MB since the last check = kill at once. Tag `v3.9.13` →
`01bb5b2d`. Windows NSIS 15,491,445 bytes, sig verified (3.9.12 exe vs new
sig fails). Linux tarball 19,375,426, `b0986140…795ccc98` = PKGBUILD =
release asset. macOS CI run 43386926679, dmg 38,252,789 bytes, sha256
`27148bf2…9481cbb0` = release digest. Downloads: 3.9.12 + 3.9.13. OG
"STEADIER ON LINUX", `?v=3.9.13`; `/meta-web/` 369 pages on 3.9.13.

**Damage I did, owner action needed:** my private-bus sandboxes overwrote
`/run/user/1000/at-spi/bus_0` three times, leaving the session's a11y bus
unreachable for new apps until **re-login**. A watchdog reload with that
bus broken segfaulted the instrumented FND in atk-bridge
(`spi_register_object_to_path`). The owner's FND was relaunched with
`NO_AT_BRIDGE=1` as a precaution; a normal restart after re-login drops it.
How to sandbox safely now: `sandbox-replay` agent memory.

**Next session starts with the owner's report.** Owner is rebooting (clears
the broken a11y socket; FND autostarts on 3.9.13 without `NO_AT_BRIDGE`) and
will try to reproduce by hand. Owner's own observation: **it always hangs
when they click the same thing in the same place** — consistent with 14:49,
where the store log shows `page` then `page,selectedDeckId` (an `openDeck`)
in the seconds before the runaway, and with the original report ("clicked
to see the stats on one of my decks"). Ask exactly which click; my sandbox
cycles clicked through pages and opened meta decks, but never the owner's
own tracked-deck stats view. Evidence to read afterwards:
`journalctl --user -t filthy-net-deck | grep renderer-watchdog` (GB
milestones, growth per 3 s, thread dump, reload line). Possible outcomes:
the window reloads within seconds (watchdog caught it — bug still there);
nothing happens (inconclusive unless they waited 15+ min hidden first); a
freeze (the watchdog failed — top priority).

**Open:**
- Root cause. Next experiment: launch hidden, wait 20 min, reopen
  fullscreen, click the owner's exact target, repeat. If it reproduces, test windowed reopen and
  `WEBKIT_DISABLE_DMABUF_RENDERER=1`.
- Each reopen grows the main renderer ~8 MB (425 → 592 MB over 20 opens).
- An app-process thread uses ~4% CPU at idle (likely the 4 s `arena.rs`
  sysinfo scan — unconfirmed).

### 2026-11-13 — v3.9.12 SHIPPED: runaway renderer watchdog + the 11-06 leak fix

**What happened.** Owner's FND (v3.9.11, started `--hidden` 10:35) froze on
a deck-stats click at ~11:12. The **main window's** `WebKitWebProcess` held
25.7 GB (RSS + swap), growing a steady 22 MB/s; back-extrapolated start
≈10:57, the first match end of the session. Its main thread sat in
`futex_wait` at 0 % CPU; compositor, GPU and WebAudio threads ran. The app
process was healthy (its tray still worked). Owner quit FND before a stack
could be taken (ptrace is yama scope 1 → `sudo eu-stack -p <pid>` needed).

**Cause: unknown.** Ruled out the same day, each with a check that the test
actually exercised the thing:
- WebAudio alone (sfx.ts leaves one `AudioContext` running forever): flat in
  a bare WebKitGTK 2.54.1 view, visible and never-shown. (First probe never
  started audio — autoplay policy; fixed with `WebsitePolicies` ALLOW.)
- "Frozen since 10:57": no — `bbi.cloud.uploadedThrough` was written at
  11:11:48 by the window's JS, so it ran while it grew. The freeze came last.
- The match-end flow: a sandboxed release build (fake HOME, copied state
  without `auth.json`, install-id kept) fed the real Player.log through the
  10:57 match end, with a GTK window titled `MTGA` so overlay + alert fired:
  main renderer flat at ~305 MB for 5 min. Recipe: `sandbox-replay` memory.

**Shipped instead (`0acb3ac5`): `renderer_watchdog.rs`, Linux only.** Every
15 s, each child renderer's RSS + swap; logs each new GB; >4 GB on two checks
→ logs the 10 busiest threads (state, ticks, wchan) and SIGKILLs it. The main
window reloads on `web-process-terminated` (≤ once a minute; ignores
`TerminatedByApi` so `drop_secondary_webview` is unaffected).
`FND_RENDERER_LIMIT_MB` overrides the limit for testing. Tested at 250 MB:
kill → working reload (local records rendered) → second kill not reloaded →
tray Quit clean, no core dumps.

**If it happens again:** `journalctl --user -t filthy-net-deck | grep
renderer-watchdog` gives the GB milestones (when growth started) and the
thread dump. If the window is frozen and FND still open, get
`sudo eu-stack -p <main renderer pid>` before anything is killed.

**v3.9.12 release facts.** Tag `v3.9.12` → `d0e2f67c` (verified: four
version files, PKGBUILD sha, watchdog + terminate_web_process in tree), then
merged origin's 10 bot commits (`8d026bea`, app/packaging untouched) and
pushed. Windows NSIS 15,509,550 bytes, sha256 `4d8ae31e…fdf9705f3`, 428-byte
`.sig`; minisign check vs app pubkey `67FCA9900F523D49`: pass; 3.9.11 exe vs
new sig fails; 3.9.11's own pair passes. `latest.json` signature = `.sig`
bytes. Linux tarball 19,373,566 bytes, `9cf31ac6…5a33db395ef` = PKGBUILD =
release asset digest; binary byte-identical to the build. macOS CI run
43365137923, dmg 38,240,547 bytes, sha256 `11a2cee4…c98a1362` = release
digest. Downloads: 3.9.11 + 3.9.12. OG "STEADIER ON LINUX", `?v=3.9.12`;
`/meta-web/` 369 pages on 3.9.12. Tests: 876 frontend, 98 Rust, 148
pipeline; tsc, eslint, clippy clean. Upload payload unchanged.

**Build gotcha:** the NSIS step needs the *full* env block below ("Signed
Windows build on this Linux box") — `PATH` with `~/bin` (makensis wrapper)
and `NSISDIR`. The short recipe in DATA-AND-UPDATES.md fails with
`makensis.exe: No such file or directory`.

**Still open:** the meta feed date on `/meta-web/` is 2026-11-02 (see the
11-04 note about the goldfish 403).

### 2026-11-06 — Linux renderer leak fixed (shipped in v3.9.12 on 2026-11-13)

**Commit `32f0606c`** — parked 11-06, shipped in v3.9.12. Ship it with the next version bump; release-notes line: *Linux —
FND no longer grows in memory over a long session.* Also listed in the
`pending-next-bump` agent memory.

**The bug (v3.9.x on Linux).** Every secondary webview — match alert,
overlay HUD, presence badge, presence menu — left its `WebKitWebProcess`
running after `destroy()`. One ~180 MB renderer per match alert, two per
Arena launch. The owner's 37-hour session had 92 (73 alerts + 9×2 + main),
~2.2 GB PSS (the "16 GB" another agent quoted double-counted shared pages).

**Proven, not guessed.** An env-gated probe build cycled the alert and
counted child renderers: one leaked per cycle with `FND_LAYER_SHELL=0` and
with layer-shell on, so the overlay layer is *not* the cause. The
`WebKitWebView`'s destroy signal and finalize both fired — FND, Tauri and
wry release the view; WebKitGTK 2.54.1 keeps the process. Fix:
`drop_secondary_webview` calls `terminate_web_process()` before
`destroy()` on Linux → back to one renderer after every cycle, zero core
dumps over 15 cycles. The 2026-09-10 "destroy left none" note predates
this OS install (2026-09-15) and the WebKit 2.54.1 upgrade (2026-10-20),
the likely trigger — unconfirmed. Windows/macOS untouched.

**Owner's machine.** The leaking instance was quit cleanly and v3.9.11
relaunched. It will leak again until the fix ships; restarting FND every
day or two is the stopgap. Clean quit/relaunch recipe is in the
`restart-fnd-cleanly` agent memory.

### 2026-11-04 — v3.9.11 SHIPPED; Netlify deploys were dead for 36 h

**Netlify outage, found and fixed before the release.** Every deploy from
`3578e4ea` (2026-11-02 15:29 UTC) to `4b7399f4` failed — five in a row,
"Failed during stage 'building site': Build script returned non-zero exit
code: 2". The live site sat on the v3.9.10 roll (`c0721694`). Worst effect:
the sets bot added the 540 Star Trek names to `arena-names.json` at
2026-11-03 21:42 UTC (mtgajson had 447 TRK cards from 11-03 19:29), but
both hosts kept serving the old 2,153-entry map, hours before the early
access. Cause: the Netlify **UI** build command was `node
pipeline/build-meta.mjs` — the whole scraper on every deploy. It passed on
this desktop on the same commit; the deploy log is only in the dashboard,
so the exact error is unconfirmed. Fix (owner OK): UI build command set to
a no-op `echo` via `netlify api updateSite`; Netlify now publishes the
committed `website/`. Re-deploy of `4b7399f4` went `ready`; both hosts
served 2,693 names incl. Star Trek. Root `netlify.toml` comment records
it. Previous command, for the record: `node pipeline/build-meta.mjs`.

**Still open — meta feed is stale since 11-02.** daily-meta run
41648428015 (11-03) aborted: `mtggoldfish.com/metagame/standard → 403`
from GitHub Actions. The pipeline kept the 11-02 data live, as designed.
`npm run meta` from this box works (verified 11-04, 79 decks). Not fixed:
dodging a 403 aimed at cloud IPs is not something to automate. Owner to
decide: run locally and commit until it clears, or wait.

The Netlify CLI on this box is logged in (`netlify api …` with
`site_id` `9f18b64c-41ec-4439-ba09-428619c7400e`; the folder is not
linked). `listSiteDeploys` shows deploy state + error per commit — check
it when "pushed" doesn't mean "live".

**v3.9.11 release facts (owner: "push out the latest version today").**
Tag `v3.9.11` → `83ddc62f` (annotated `fdee75e3`), checked before push:
four version files 3.9.11, PKGBUILD pkgver 3.9.11 + `fac21f81…`, old Help
wording absent. `main` merged origin's five bot commits (`a859b8d7`,
merge, no rebase) and pushed. GitHub Release created with the Linux
tarball (19,290,722 bytes) and published as latest; macOS CI run
41788439292 green, dmg 38,137,705 bytes, sha256 `2b2d1008…c5e5847d` =
the release asset's digest. Windows NSIS 15,424,760 + 428-byte `.sig`
(the parked 11-02 build, checksums re-matched), re-verified with a Node
minisign check against the app pubkey `67FCA9900F523D49`: file + global
sig pass; 3.9.10 exe vs 3.9.11 sig fails; 3.9.10's own pair passes.
`latest.json` signature is the `.sig` byte for byte. Downloads: 3.9.10 +
3.9.11. Aetherfield 118,276 → 120,019 in index.html ×2, seven catalogs,
README, AETHERFIELD-EMBED. OG card "STAR TREK IN AETHERFIELD", `?v=3.9.11`.
`/meta-web/` regenerated (369 pages on 3.9.11). Pipeline tests 148/148
(vitest — `node --test` can't run them and fails at import).
Not checked: in-app Update & restart on real Windows; X card cache.

`gh` moved: `~/.local/share/mise/installs/gh/2.103.3/gh_2.103.3_linux_amd64/bin/gh`
(2.102.0 is gone).

### 2026-11-02 (evening) — session closed: social trailer + Help wording

- **Marketing trailer made, not posted.** `~/Videos/Filthy-Net-Deck-Trailer/`:
  50 s 16:9 (1080p60) + 9:16 cut, two thumbnails, the synthesized score, and
  a re-renderable `source/` (README inside). Real app captures — My Stats /
  Climb / Matchups use the owner's tracker data with opponent names scrubbed.
  Footage is the 3.9.11 build (sidebar "v3.9.11", Aetherfield 120,019), so it
  is best posted after 3.9.11 ships. Kept out of git on purpose (binary bloat).
- **Help privacy wording** fixed and folded into the parked 3.9.11 — see the
  next section; tag `83ddc62f`.
- Nothing pushed; local `main` is ahead of origin until release day.

### 2026-11-02 (later) — v3.9.11 parked (shipped 2026-11-04, see above): Aetherfield is Star Trek ready

**Live is still 3.9.10.** Owner: "get it started … we'll see whether I'll
keep that for a couple of days"; likely released around the 2026-11-04
early access. **Do not push `main` or the tag until the owner says ship.**
Local `main` is ahead of origin: `7531c332` (vendored Aetherfield),
`57f5d91d` (release v3.9.11), `1b276292` (this runbook), `83ddc62f` (Help
privacy wording, folded into 3.9.11 — **tag this one**), plus the docs
commit after it. Upload payload unchanged.

**Folded in later the same day (`83ddc62f`):** the Help guide's welcome
("Nothing you play is ever uploaded") and Data & privacy ("never uploaded
anywhere") were false since v2.7.5 for anyone with Share my matches on. Both
now say nothing leaves the PC unless you turn sharing on, and Data & privacy
names the switch and links the field list. One line added to the 3.9.11
notes. Windows and Linux were rebuilt and re-signed; the table below is the
rebuild.

**Aetherfield's own site is already live with it** (its repo `ef70646`,
pushed; Netlify verified): mtg-multiverse.netlify.app and the
filthy-net-deck.com/aetherfield/ proxy both serve 120,019 printings, trk
581 / trc 556 / sds 30, new og.jpg. Only the *in-app* copy waits on
3.9.11. Same session there: verify-universe's art_series pin (2,650) now
reads the dump (2,841); the boot pulse moved off a one-card April 2027
Darkhold Destiny Commander preview onto Star Trek. Suite 71/71.

`npm run aetherfield` now finds `~/Projects/Aetherfield` from the
ApexForge path (it only searched siblings).

**Prebuilt artifacts (verify sha256 before use; rebuild from the tag if
anything differs):**

| File | Bytes | sha256 |
|---|---|---|
| `src-tauri/target/x86_64-pc-windows-msvc/release/bundle/nsis/Filthy Net Deck_3.9.11_x64-setup.exe` | 15,424,760 | `52981698…9b30bbf8a8` |
| `… _3.9.11_x64-setup.exe.sig` | 428 | `293ec822…04cd43c0` |
| `dist-linux/filthy-net-deck-3.9.11-x86_64.tar.gz` | 19,290,722 | `fac21f81…01c485bc7c` (= PKGBUILD) |

The first 3.9.11 build (`fb6e7326…` exe, `ab18b86f…` tarball) is
superseded — it lacks the Help wording. Windows sig verified against the
app pubkey, 3.9.10 exe as negative control. Both binaries reference
`App-BLxmrZah.js` (the chunk with the new wording) and the Linux binary
still embeds `aetherfield/assets/index-DelKVrKU.js` (120,019 / trk 581);
its tarball copy is byte-identical to the build.

**Release-day runbook (owner says ship):**
1. `git tag -a v3.9.11 83ddc62f -m "v3.9.11 — Aetherfield is Star Trek
   ready"` (**not** `57f5d91d` — that tree lacks the Help fix), then `git fetch && git merge origin/main` (merge, never rebase),
   push `main`, push the tag → macOS CI.
2. `gh` = `~/.local/share/mise/installs/gh/2.102.0/gh_2.102.0_linux_amd64/bin/gh`
   (the PATH one hangs). Wrap in `timeout`. `release create v3.9.11` with
   the Linux tarball + notes; if it times out it leaves an empty **draft** —
   `release upload --clobber`, then `release edit --draft=false --latest`
   **before** CI's attach step (~12 min after the tag push).
3. After CI: download the dmg into `website/downloads/`, size-check.
4. Site roll, one commit: exe + `.sig`; `updater/latest.json` (signature =
   `.sig` bytes, fresh `pub_date`); `website/version.json` =
   `public/version.json`; `npm run linux:recipe`; prune downloads to 3.9.10 +
   3.9.11; `index.html` 3.9.10 → 3.9.11 everywhere + new title/OG/Twitter
   copy; **Aetherfield count 118,276 → 120,019** in `index.html` (×2: body
   line ~270, `stats-pill` ~288) and `aether.body` in all seven catalogs —
   `118.276` de/es/it/pt-BR, `118 276` fr (plain space), `118,276` ja/ko;
   README.md line 5 and `docs/AETHERFIELD-EMBED.md` line 3; `_gen_og.py`
   badge + lines (`uv run --no-project --with pillow` if Pillow is missing),
   `?v=3.9.11`; `npm run meta:site`; pipeline tests (`site-i18n`). Push,
   then verify live like 3.9.10 (both hosts, signature, byte-identical
   downloads, OG, homepage has no 3.9.10 left).
5. Owner updates this box (homepage install line).

### 2026-11-02 — Star Trek (`trk`) readiness

Owner plays the **streamer early-access event, Wed 2026-11-04 10 a.m. PST
= 18:00 UTC = Thu 02:00 WITA**. Arena release **2026-11-10**, paper 11-13,
prereleases 11-06..12. Sources: WotC
`/news/mtg-arena/star-trek-event-schedule` (updated 10-30) and
`/news/mtg-arena/announcements-october-26-2026`. The event's format is not
published. The tracker records any event id and labels `EarlyAccess`;
cloud sync files it under the deck's format (owner's 3.9.7 decision stands).

**Shipped through the feed (no app change):** `881a2ec5`. `trk` override
in `set-calendar-overrides.json` (Arena 11-10, now "official"). The
fresh-spoiler self-heal now reads the set's Scryfall descendants
(`trc` Commander, `sds` Stardates, `ttrc`), flavour names, folds accents,
and allows two edits on 10+ letter slugs. Live strip 231 → 21; the 21 are
MythicSpoiler pre-reveal names (Neelix "Pillar of Support" = "Moral
Support"), left alone on purpose.

**Card names — the Nov 4 risk.** On 11-02, mtgajson `cards.json`
(Last-Modified 2026-10-22) had **0 TRK cards** and Scryfall had **0 trk
arena_ids**. Same shape as FRA (mtgajson had FRA ~a week before release).
When Arena's patch adds TRK, mtgajson republishes and the sets job adds the
names to `arena-names.json` on its own — **if** Arena's code lowercases to
Scryfall's `trk`. Expected (FRA/HOB/MSH all matched; WotC's preorder link
tags it `TRK`) but unconfirmed until the patch. `buildArenaNameGap` skips
any mtgajson set whose code is not a recent Scryfall code, silently; if
Arena ships another code, count by that code and add the mapping. Do not
invent ids. Check before the event:

```
curl -s https://mtgajson.untapped.gg/v1/latest/cards.json | python3 -c \
 "import json,sys,collections;print(collections.Counter(c['set'] for c in json.load(sys.stdin))['TRK'])"
```

Non-zero and `arena-names.json` not yet carrying them → `gh workflow run
sets-refresh.yml`. Then the owner **restarts FND** before playing (3.9.9
holds the name map for the whole session — see below).

**v3.9.10 shipped the same day (owner: "ship it") — live version is now
3.9.10 on all three platforms.** It carries `9cb2d555`: through 3.9.9 the
gap map was fetched once per session and `arenaMeta` cached a miss for the
session. Scryfall still has no arena_id for any FRA card, so nearly every
running FND has the map loaded already, without Star Trek; anyone who left
FND in the tray across the moment the names publish would see `Card #…`
for every Star Trek card until restart. Now a miss on a copy older than
10 min refetches it; `arenaMeta` nulls retry on the same clock. Tests fail
with the refresh disabled, pass with it. 876 frontend / 148 pipeline;
tsc, eslint clean; Rust unchanged since 3.9.9. **Owner on 3.9.9 or older
still needs the restart before the Nov 5 event** unless updated first.

Release facts: tag `v3.9.10` on `037bbf02`. Windows NSIS 15,374,485
bytes + 428-byte `.sig`, key `67FCA9900F523D49`, verified against the
app pubkey with a Node minisign check (3.9.9 exe vs 3.9.10 sig fails,
3.9.9's own pair passes); `latest.json` signature is the `.sig` byte for
byte. Linux tarball 19,236,132 bytes, sha256 `70255163…a4ef38f8`,
re-downloaded from the PKGBUILD URL and matched; its binary is
byte-identical to the build and references the 3.9.10 frontend chunk.
macOS universal dmg 38,030,667 bytes (sha256 `bf1592e1…3e479e91`), CI run
41410860914 green, size-checked against the release asset. OG card "STAR
TREK READY". Downloads pruned to 3.9.9 + 3.9.10. `/meta-web/` regenerated
(361 pages). No body copy changed → i18n catalogs untouched.

Verified live 2026-11-02 ~08:45 UTC, both hosts: `version.json` and
`updater/latest.json` 3.9.10 (signature == `.sig`; the served exe verifies
against it), dmg / `.sig` / recipe byte-identical to local,
`og-image.png?v=3.9.10` identical, homepage 3.9.10 ×19 and no 3.9.9,
`/meta-web/` hub on 3.9.10. Sets feed (manual `sets-refresh` run
41413792440): `trk` Arena 2026-11-10 **official**, fresh strip **21**.

**Open at session close (2026-11-02):**
1. Owner updates this box to 3.9.10 (homepage install line; pacman needs
   their password). On 3.9.10 no restart is needed before the event.
2. Before Thu 02:00 WITA: run the mtgajson TRK count above. Still 0 → the
   names are not out yet; tracking still records grpIds, names fill in
   once published. Do not invent ids.
3. X post drafted in chat (three options, not saved to a file); owner posts
   it. OG card already markets "STAR TREK READY".
4. Not checked: in-app Update & restart on real Windows; X share-card cache.
5. Still waiting on the 3.9.9 overlay reporter (section below).
6. AUR publish still parked.

Gotcha: `~/.local/bin/gh` is a mise wrapper that runs `mise use -g gh`
first and hangs (even `gh auth status`). Call the real binary:
`~/.local/share/mise/installs/gh/2.102.0/gh_2.102.0_linux_amd64/bin/gh`.
`git push` is unaffected. api.github.com also dropped one upload with
"error connecting"; a retry worked — a timed-out `gh release create` leaves
a **draft** with no assets, invisible to the public API.

### 2026-10-11 — v3.9.9: the Windows overlay was broken since 3.7.0

**Live product version is now v3.9.9 on all three platforms.**

A Windows 11 user reported the match HUD never showing on 3.9.8 while
tracking and stats worked. The follow-up checks found it: the Settings test
alert, the corner badge **and the opaque companion window** all failed to
appear too — so no secondary webview was ever being built, not a z-order
or transparency problem. He dated it to "beginning of September".

**Cause:** `7af5c41a` (2026-09-05, shipped in 3.7.0) gave the main window
`additionalBrowserArgs` in `tauri.conf.json`. The four secondary builders
(overlay, presence + menu, toast) set none, so they got wry's defaults.
WebView2 shares one browser process per data folder and refuses a webview
whose args differ — Tauri documents it on `additional_browser_args`. Every
Windows user lost the overlay, companion, badge and alerts from 3.7.0 to
3.9.8; nobody else reported it. Linux/macOS ignore browser args.

**Fix (`744c54ff`):** `with_main_browser_args()` in `lib.rs` copies the main
window's args from the config onto every secondary builder; a test reads
the shipped `tauri.conf.json`. **Rule: any new secondary webview must go
through that helper.** **Not verified on Windows hardware** — none was
available; owner chose to ship since the worst case is the status quo.

Also shipped: `4e435258`, an `"overlay"` section in Export diagnostic (mode,
window exists/visible/on-screen, saved position reachable, show-requested /
shows-completed / build-error counters). If the fix did not take, a fresh
diagnostic shows `buildErrors > 0` — that is the next clue.

Release facts: tag `v3.9.9` on `9592607f`. Windows NSIS 14,352,145 bytes,
`.sig` verified against the app pubkey (key `67FCA9900F523D49`) with a Node
minisign check — 3.9.8 exe vs 3.9.9 sig fails, 3.9.8's own sig passes;
`latest.json` signature is the `.sig` byte for byte. Linux tarball
18,194,101 bytes, sha256 `a13483a0…b6b6b0`, re-downloaded from the release
and matched; PKGBUILD 3.9.9-1 keeps the gst codec depends. macOS universal dmg
35,945,826 bytes (sha256 `98619afd…9f5110`), size-checked against the
release asset; CI green. OG card "WINDOWS OVERLAY FIX". Downloads pruned to 3.9.8 +
3.9.9. Tests 867 frontend / 93 Rust / 142 pipeline.

**Open:**
1. **Waiting on the reporter.** Owner emailed him 2026-10-11 that 3.9.9 is
   out: update, press Settings → Send test alert, play a game, report back;
   if nothing shows, send a fresh Export diagnostic. His reply is the first
   real-Windows test of the fix. Works → close this out. Still broken →
   read `overlay.buildErrors` / `showRequests` / `showsCompleted` in his
   diagnostic before touching code.
2. Live checks done 2026-10-11: updater + version.json at 3.9.9, live exe
   identical to the build and its signature valid, dmg / sig / recipe /
   OG image all 200. Not checked: in-app Update & restart on Windows, the
   X share preview.

### 2026-10-10 — v3.9.8 on all three platforms

Owner asked for the bump that ships everything parked. That was the
trailer player fix (`3f437996`, `a0bb9d92`: Linux/macOS framed
`yt-embed.html` so YouTube gets a Referer, no more error 153) and MDD
in the client `BY_CODE` map. Nothing else was waiting: the
2026-09-01 stash (`-webkit-user-select`) already landed as
`6bf3628e`; `spike/layer-shell` and both `backup/*` branches are
patch-equivalent to `main`.

Release facts: tag `v3.9.8` on `03dd8cae`. Windows NSIS 14,258,582
bytes + 428-byte `.sig`, key `67FCA9900F523D49`, verified against the
app pubkey with a Python minisign check (control: 3.9.7 exe fails);
`latest.json` signature byte-identical to the `.sig`. Linux tarball
18,075,259 bytes, sha256 `0d06ac39…bab3b9`, re-downloaded from the
PKGBUILD URL, matched. macOS universal dmg 35,748,856 bytes
(sha256 `c40e0a29…f7e172`), size-checked against the release asset. CI
green on `03dd8cae`. Homepage: version labels, OG/Twitter copy,
`og-image.png?v=3.9.8`, Set Radar blurb's trailer example
Nauctis → Marvel: Darkhold Destiny in all eight languages.
`/meta-web/` regenerated. Downloads pruned to 3.9.7 + 3.9.8.
Tests 866 frontend; tsc/eslint clean. Rust unchanged since 3.9.7.

**After 3.9.8 the trailer still did not play on Linux — fixed in the
package, `filthy-net-deck-bin 3.9.8-2`.** Error 153 was gone (the
Referer fix works) but YouTube said "Your browser can't play this
video". The 2026-09-30 note's assumption that "the real app has codecs"
was wrong. Measured with a WebKitGTK 2.52 probe on the owner's box:
every video codec passes `MediaSource.isTypeSupported`, but **no audio
codec does** — AAC has no decoder (`gst-libav`) and Opus has no parser
for MSE (`opusparse`, in `gst-plugins-bad`). With both, the real trailer
played (clock advancing), without them the exact error showed. Both
moved from `optdepends` to `depends`, `pkgrel=2`, recipe repacked; the
binary tarball and its sha are unchanged. Installed users get the
codecs by re-running the homepage install line. Windows (WebView2) and
macOS (WKWebView) ship their own codecs.

Trailers added the same day, feed now + client map next bump:
Star Trek `trk` and Reality Fracture `fra` (see known trailer ids).

**Open at session close (2026-10-10):**
1. Owner to re-run the homepage install line (pulls `3.9.8-2` with
   `gst-libav` + `gst-plugins-bad`), restart FND, and play the MDD or
   Star Trek trailer. Not yet confirmed in the real app; the probe
   result is strong but it was a standalone WebKitGTK window.
2. X post about Darkhold Destiny drafted in chat (three options), not
   saved to a file; owner posts it. OG card already markets MDD.
3. The `trk`/`fra` client-map entries ship with the next bump; the feed
   already carries them, so nothing waits on that.
4. AUR publish still parked (Arch registration).

Gotcha found this session: in Claude Code's Bash, `grep` is a shell
function wrapping ugrep with `--ignore-files`, so it **skips
gitignored paths like `dist/`** and reports "not found". Use
`command grep` when inspecting build output.

### 2026-10-10 — Marvel: Darkhold Destiny (MDD) on the Sets Radar

Announced at NYCC. No app change, no version bump: data-only.

- Scryfall `mdd` (Universes Beyond expansion, Standard). Tabletop
  `2027-04-09`, Arena estimated `2027-04-06`. The hourly sets job picked
  it up on its own (`7e14bb10`). The `mdc` Commander companion stays off
  the radar on purpose.
- `future-sets.json`: removed the April 2027 "Universes Beyond
  (unannounced)" row. Name-based self-healing could not match it to MDD,
  so the radar showed both.
- Trailer `srkVFoW4t08` (official @mtg announce, checked via oEmbed),
  in `set-trailers.json` `byCode.mdd` (ships through the feed now) and
  in `setTrailers.ts` `BY_CODE` (ships with the next bump).
- Done by Antigravity in an old v3.2.0 clone, then ported by Claude.

### 2026-10-10 — the repo lives at `~/Projects/ApexForge/Filthy Net Deck`

That is the owner's chosen home and the only checkout. From about
September, sessions drifted to `~/Projects/Filthy-Net-Deck` while the
ApexForge folder sat at v3.2.0; the owner did not know. Consolidated
2026-10-10: the up-to-date repo (stash, branches, untracked files,
`filthy-net-deck-bin/`) was moved into the ApexForge path, and
`~/Projects/Filthy-Net-Deck` no longer exists. The old v3.2.0 clone's
contents were parked, re-checked (its local branches are
patch-equivalent to `origin/main`, no stash, nothing untracked but
build output), and deleted after v3.9.8 went live. **Do not recreate `~/Projects/Filthy-Net-Deck`.**

- `src-tauri/target` was `cargo clean`ed after the move: build-script
  outputs hold absolute paths, and the first build failed reading
  `…/Projects/Filthy-Net-Deck/src-tauri/target/…/app_hide.toml`. The
  path has spaces; cargo-xwin and NSIS built fine with it.
- `~/.local/share/applications/filthy-net-deck-handler.desktop` (the
  `fnd://` dev handler) now points at the new path.
- Orca is uninstalled; its leftover `~/.config/orca` was removed.

*(Superseded 2026-10-10: the parked trailer fix shipped in v3.9.8.
The release instructions below are history.)*

**2026-09-30 — Reality Fracture worldwide drop. The set needs no app
change. Sets Radar trailers are fixed on `main` and on the site; the
installed binary still shows YouTube error 153.** Owner is back and
**parked the player fix.** Do not tray-quit, do not launch
`src-tauri/target/release/filthy-net-deck`, do not package it, and
do not bump the version for this bug alone. The next release is a
normal all-platform bump, **numbered above 3.9.7**, once a few more
fixes have piled up: Windows updater, macOS dmg, Linux pacman,
`version.json`, `updater/latest.json`, homepage, OG card. Signing
key id `67FCA9900F523D49`; do not rotate. (Repo path: see the
2026-10-10 note above — it is the ApexForge folder now.)

### Reality Fracture — ready, do not rebuild

Checked against the live site around 2026-09-29 16:30 UTC (local Sept 30,
00:30 WITA). Installed package is `filthy-net-deck-bin 3.9.7-1`.

- Sets feed `https://filthy-net-deck.com/meta/sets.json`. The audit
  read generatedAt `2026-09-29T12:34:57.688Z`; the 19:11 UTC refresh
  (`eea724c9`) kept the same FRA facts. FRA status `live_on_arena`, dates
  `{tabletop: 2026-10-02, arena: 2026-09-29, prerelease: 2026-09-25}`.
  Arena date is the pipeline estimate (paper minus 3 days), not an
  override — `set-calendar-overrides.json` is still only `msh` and `hob`.
  cardCount 461, spoiledCount 461. `formats.standard` includes FRA,
  enterDate `2026-09-25`. UI label is "On Arena". FRA has no trailer.
- `freshSpoilers` still 51. Same 3.9.5 leftover: Commander (`frc`),
  Special Guests, MythicSpoiler misspellings. Not a launch blocker.
  FRC and TFRA stay off the constructed radar on purpose.
- Scryfall `fra`: `released_at` 2026-10-02, `card_count` 461.
  `unique:cards` 285, arena-tagged unique 284, Standard legal.
  `arena_id` still null, so the gap map is still required.
- Gap map `https://filthy-net-deck.com/meta/arena-names.json`, 2138
  entries. mtgajson `cards.json` Last-Modified **Tue, 22 Sep 2026
  17:33:01 GMT**: FRA 447, FRC 20, TFRA 0. Every one of those grpIds is
  already in the map (missing: 0). A grpId that exists only in the
  worldwide client, after that Sept 22 table, shows as `Card #id` until
  mtgajson updates **and** the hourly sets job republishes
  `arena-names.json`. Do not invent ids. Alchemy (Y26) is out of scope.
- Tracker. The match open during the audit was eventId `Ladder` (normal
  ranked Bo1). 3.9.7 already records `Ladder` / `Traditional_Ladder`
  and Early Access `Standard_Bo3_EarlyAccess`. No new global-launch
  event name showed up. Owner decision from 3.9.7 still holds: Early
  Access matches stay in the shared Standard stats.
- Meta board `https://filthy-net-deck.com/meta/latest.json` generatedAt
  `2026-09-29T12:39:25.582Z`, before the public ladder opened. Next
  cron is 06:00 UTC (`daily-meta.yml`). That lag is the sources, not
  an app bug. Do not trigger an extra pipeline run unless asked.
- Aetherfield catalogue `public/aetherfield/data/universe-meta.json`
  generatedAt `2026-09-19T04:23:41.504Z`, 118,276 printings. FRA 461,
  FRC 103, TFRA 18 — still matches Scryfall. The bulk dump moved on
  2026-09-29 (+130 printings, other products). **Do not rebuild the
  galaxy unprompted.**

### YouTube error 153 — shipped to the site, not to the binary they run

Screenshot was the in-app trailer dialog for **Kamigawa: Titanbreach**
(`cC6ebvZg-_Q`), "Video player configuration error / Error 153". The
header "YouTube ↗" is a separate browser open (`openExternal` →
`youtube.com/watch?v=`). The broken part is the embed.

Cause: Linux and macOS production load from `tauri://localhost`, which
sends no Referer. YouTube 153 is that missing Referer.
`referrerpolicy` cannot create one from a non-HTTP parent. Mutating
the Referer in WebKit `resource-load-started` is too late; it still
returns 153. Dev (`http://localhost:1420`) and Windows
(`http://tauri.localhost`) already send one, so they embed
`youtube-nocookie` directly and were not hitting 153. Do not switch
the app off `tauri://` (that breaks IPC). Do not use
`tauri-plugin-localhost`.

Fix, on `origin/main`:

- `3f437996` — `youtubeEmbedUrl` sends non-http(s) pages to
  `https://filthy-net-deck.com/yt-embed.html?v=ID`. That page accepts
  only `/^[\w-]{11}$/` and `location.replace`s to
  `https://www.youtube-nocookie.com/embed/ID?rel=0&autoplay=1`.
  CSP `frame-src` and `child-src` include `filthy-net-deck.com`,
  `www.filthy-net-deck.com`, and `filthy-net-deck.netlify.app`.
- `28c51be4` — merge of the pipeline commits that landed while the
  fix was local (`0c7ead8f..0502e138`, daily meta + set radar).
  Merged, not rebased. Do not force-push.
- `a0bb9d92` — drop `Content-Security-Policy: frame-ancestors *` from
  `website/netlify.toml`. **`*` only matches http(s) parents.** With
  that header, WebKit refused the live page from `tauri://`:
  "does not appear in the frame-ancestors directive." The first deploy
  had the header; the second removed it. Do not put it back. Do not
  set `X-Frame-Options: ALLOWALL` (invalid; some clients treat it as
  DENY). Referrer-Policy stays `strict-origin-when-cross-origin`.
  Cache-Control `public, max-age=300`.

Known trailer ids, do not invent more: Nauctis `jPaHUxive30`,
Kamigawa Titanbreach `cC6ebvZg-_Q`, Zhalfir `ZaUhdKIc-yQ`,
Marvel: Darkhold Destiny `srkVFoW4t08`, Star Trek `t2gYfON_-Ng`
(official @mtg teaser; IGN's `WGHbOJs-sQk` is a mirror), Reality Fracture
`oF8ouCqIAiY`. Check channel via oEmbed (`author_url` must be @mtg) and
reject Shorts (`/shorts/<id>` answers 200). Map is
`src/services/setTrailers.ts` and `pipeline/sources/set-trailers.json`.

Verified after `a0bb9d92` deployed (~16:48 UTC):

- `curl -sI https://filthy-net-deck.com/yt-embed.html` → 200,
  `referrer-policy: strict-origin-when-cross-origin`, **no**
  `content-security-policy`. `www.` 301s to the apex. The netlify.app
  host also serves the page.
- WebKitGTK, secure `tauri://` parent, framing the **live** URL:
  the embed request's Referer was `https://filthy-net-deck.com/`.
  Player JS and the thumbnail loaded. The offscreen snapshot said
  "Your browser can't play this video" — that test has no H.264
  (`GDK_BACKEND=x11 LIBGL_ALWAYS_SOFTWARE=1
  WEBKIT_DISABLE_COMPOSITING_MODE=1
  WEBKIT_DISABLE_DMABUF_RENDERER=1`). That line is not 153. The real
  app has codecs. Netlify injects an async RUM script after the
  redirect script; the redirect still ran.

Local binary, built **before** `a0bb9d92` and still the right one
(that commit is headers only):

```
src-tauri/target/release/filthy-net-deck
37780584 bytes, 2026-09-30 00:36 WITA
sha256 51eea907e4f43821db41fc40268d85a8ce9c7f16488c6eec9e2216b2f7652df5
```

`npm run tauri:build -- --no-bundle` from this repo. Version string is
still **3.9.7**. `dist/assets/App-BtAZaA6v.js` contains the bridge URL.
The executable's CSP `frame-src` includes the site. The JS is compressed
inside the binary, so `strings` will not show `yt-embed.html`; the asset
name `App-BtAZaA6v` is there. **Not installed. Not launched.** During
the build the live process was `/usr/bin/filthy-net-deck --hidden`
(PID 2098, up since Sep 29 21:03) and Arena was in a Ladder match
(Proton, appid 2141910). Do not kill Filthy Net Deck mid-match;
tray-quit first. Agents cannot `sudo pacman -U`.

### Held for the next all-platform release

Owner, back at the desk on 2026-09-30: leave this bug in the installed
app until several changes are ready, then bump every surface together.
Until they ask for that release:

1. Leave `/usr/bin/filthy-net-deck` (pacman 3.9.7-1) running. It still
   embeds `youtube-nocookie` directly and still shows error 153. The
   Omarchy launcher starts that binary. The local release binary above
   is a 3.9.7-versioned build of the fix; launching it would diverge
   from the package and disappear on the next boot. Do not start it.
2. The site page can stay. 3.9.7 never requests it. Before the release
   build, re-check `https://filthy-net-deck.com/yt-embed.html`: 200,
   `referrer-policy: strict-origin-when-cross-origin`, and **no**
   `frame-ancestors` header. A 5-minute cache sat on the bad header
   until `a0bb9d92` deployed.
3. When they do ask: rebuild (this binary will be stale), number it
   above 3.9.7, and ship Windows, macOS, and Linux together. Windows
   does not need the bridge — `http://tauri.localhost` already sends a
   Referer, and the protocol check leaves it on the direct embed.
   macOS has the same 153 as Linux.
4. Do not commit `SESSION-2026-09-17-layer-shell.md` or
   `filthy-net-deck-bin/` (that tree is the old 3.9.6 package).
5. Still open, not this task: `presence::default_xy` on Wayland (no
   primary monitor, first-run badge lands top-left). AUR publish when
   Arch reopens registration.

---

**2026-09-24 — v3.9.7 on all three platforms. Live and verified.** Two
things the owner asked for while playing the Reality Fracture Early Access
event, plus a data fix that shipped without an app release.

- **Movable match-end alert.** Recording 1080p on the 1920×1200 panel crops
  60px top and bottom, and the alert sat 16px from the top-right corner.
  The alert is click-through (it must never take a click mid-match), so it
  cannot be grabbed; placing it is a mode: Settings → **Move alert**, or
  **Move match alert** in the badge ⚙ menu (`toast_move_mode`). Drag the
  grip, Done / Reset. Saved to `toast-geometry.json`, re-checked against the
  monitors on every show. A real alert arriving ends the mode.
  `snapAndPersist` moved to `src/overlay/snapPersist.ts`, shared with the badge.
- **Wayland has no primary monitor** (GDK answers `None`). The old
  top-right *anchor* hid that; with top-left margins the corner fell back to
  16,16. `toast::main_monitor` uses the first listed monitor.
  **`presence::default_xy` has the same bug** — a first-run badge on Wayland
  with no saved geometry starts top-left, over the HUD. Not fixed; one line.
- **Early Access Bo3 recorded as Bo1.** Arena names the events
  `Standard_Bo1_EarlyAccess` / `Standard_Bo3_EarlyAccess` (found in the
  client's `Raw_ClientLocalization` DB — no EA match in the owner's logs yet).
  Only "Traditional" counted as Bo3; `Constructed_BestOf3` and `*_Trad_Draft`
  were wrong too. `tracker::best_of_for_event`, mirrored as `isBo3Queue`.
  Queue label: "Standard Early Access · Bo3". **Owner decision: Early Access
  matches stay in the shared Standard stats.**
- **Reality Fracture card names already worked** via the gap map (Scryfall
  has 0 `arena_id`s for FRA; mtgajson has all 447 + 20 FRC). Fixed in
  `2ca36897`, pipeline only: a real card Scryfall mis-tags paper-only
  (FRA #35 Plan for All Outcomes, MSC Spider-Gwen) gets art from one extra
  `set:<code> -game:arena` search, only when such a card missed. Live.

Release facts: tag `v3.9.7` on `c109c1f8`, site roll `a7931597`. Windows
NSIS 13,531,634 bytes + 428-byte `.sig`, key id `67FCA9900F523D49`,
verified against the app pubkey (control: 3.9.5 exe fails). macOS dmg
34,154,877 bytes, size-checked. Linux tarball 17,304,513 bytes, sha256
`480eda5e5e654760405a25400e774cae8f2aa946236cfeb88c47e807bc55c593`,
re-downloaded from the PKGBUILD URL, matched; the live homepage recipe
built `filthy-net-deck-bin 3.9.7-1`. Downloads pruned to 3.9.5 + 3.9.7.
Tests 864 frontend / 91 Rust; CI green on all three jobs.

Verified live: `version.json` + `updater/latest.json` 3.9.7 on both
hosts (signature byte-identical to the `.sig`; the served exe verifies
against it), all downloads 200 at full size, `og-image.png?v=3.9.7` equals
the local file, homepage has no 3.9.5/3.9.6 left, `badge.alert` in all
eight languages, `/meta-web/` on 3.9.7.

Tested on the owner's box with a dev build, driven through AT-SPI (no
pointer): default corner 1176,16; saved spot restored after restart;
Done on the alert and the Settings button stay in sync (`toast:moving`).
The drag itself was done by a human during the test (saved 62,48 — kept in
the owner's data dir). One reading showed y=27 instead of 16 and did not
recur in three retries.

**Not done:** installing 3.9.7 on the owner's box (`sudo pacman -U` needs
their password). In-app Update & restart not exercised on a real Windows
machine; X share-card cache not checked.

---

**2026-09-21 — session closed. v3.9.6 Linux only is live.** Splash
cannot hang on boot. Owner installed `filthy-net-deck-bin 3.9.6-1`
(`/usr/bin`). Autostart and the menu launch that again.

WebKitGTK `fetch` of the meta feed stayed pending with no socket
(NordVPN up, curl 200 in ms). Autostart `--hidden` v3.9.5 sat on
"Double-checking every card…" all morning; AT-SPI showed the full app
under the splash. `bootDone` never flipped.

Fix: `fetchWithTimeout` via plugin-http (reqwest) for meta/sets, 8s
abort; paint `bbi.meta.lastGood` before the network attempt; 8s splash
watchdog in `App.tsx`. Tests in `http.test.ts` + `metaFeed.test.ts`.
855 frontend tests. CI on `main` green.

Linux only. `website/version.json` and `updater/latest.json` stay
**3.9.5**. Windows/macOS download buttons, `<title>` and OG/Twitter
stay 3.9.5. Homepage Linux labels, GitHub Linux button, `/meta-web/`
Linux buttons, PKGBUILD and the recipe tarball are 3.9.6.

Release facts: tag `v3.9.6` on `3436dac0`, GitHub Release marked
latest. Tarball `filthy-net-deck-3.9.6-x86_64.tar.gz`, 17,139,532
bytes, sha256
`0b4d7f9e850328a6b45592a453f1d5dbf095be1e9f2d6adb8714e9f4a20705d4`
— re-downloaded from the PKGBUILD URL, matched. macOS CI attached
`Filthy-Net-Deck-3.9.6-universal.dmg` to the same release; it is
**not** on the site and must not be rolled (Windows/macOS stay 3.9.5).

Verified live: `version.json` / `updater/latest.json` 3.9.5, homepage
Linux labels + recipe pkgver 3.9.6, `/meta-web/` Linux v3.9.6,
`og-image.png?v=3.9.5`, both 3.9.5 installers 200.

**Cost:** existing Linux 3.9.5 installs get no in-app nudge — they
update by re-running the homepage install line. **Consequence for the
next full release:** it must be numbered above 3.9.6.

Open: publish `filthy-net-deck-bin` to the AUR the day Arch reopens
registration. Do not roll the 3.9.6 macOS dmg.

---

**2026-09-19 — v3.9.5 on all three platforms: Aetherfield holds all of
Reality Fracture. Live and verified.** The full set is spoiled, so the
galaxy's catalogue was rebuilt: 118,276 printings (was 117,621). FRA 461
(was 46), FRC 103 (was 2), TFRA 18 (was 1).

- **Aetherfield** (`../Aetherfield`, commit `95ba26c`, live on
  mtg-multiverse.netlify.app and `/aetherfield/` here). Scryfall's bulk dump
  lacked one card (#442 Sphinx's Approach, added after it was cut); it was
  appended from the search API. See that repo's handoff for the test that
  the new data broke — a fixed "empty sky" pixel that now has a star on it.
  PWA checks re-done on the proxy after the refresh: no manifest `id`, `./`
  scope, no `Service-Worker-Allowed`.
- **The app also picks up Aetherfield's 2026-09-11 fixes**, never vendored
  until now: the card panel's close button, and the compass flying to the
  wrong colour.
- **Set Radar**: `isConfirmedSlug` now treats MythicSpoiler's alternate
  printings (`forest1`, `tarmogoyfp`, `gardenizep2`, `tarmogoyff`) as their
  card once it is in the gallery. FRA unconfirmed 184 → 51. The 51 left are
  Commander-deck cards (Scryfall: `frc`) and Special Guests, which the
  matcher only checks against the main set, plus MythicSpoiler misspellings
  (`campuscriter`, `stingingvirtriol`, `hapatradesertsfrost` vs "Hapatra,
  the Desert Frost"). Checking against the Commander set too would clear
  most of them — not done.
- **CI was red on `main` from the 3.9.4 merge until this release**: an
  unused `_force` parameter on the presence badge's `closeMenu`. Removed;
  no behaviour change.
- `npm run aetherfield` now finds `../Aetherfield` without
  `AETHERFIELD_DIR`. `website/assets/_gen_og.py` needs Pillow, which this
  box does not have system-wide: `uv run --no-project --with pillow python
  website/assets/_gen_og.py`.

Release facts: tag `v3.9.5` on `d2ffda64`, site roll `1e709f8d`. Windows
NSIS 13,289,565 bytes + 428-byte `.sig`, key id `67FCA9900F523D49`,
signature verified against the app's pubkey. macOS dmg 33,635,899 bytes,
size-checked against the release asset. Linux tarball
`filthy-net-deck-3.9.5-x86_64.tar.gz`, sha256
`4d9304b750956995be10e0e516562387e33a9679609c178e1c5c1e2c98a1a3b3`,
re-downloaded from the PKGBUILD URL; its Hyprland lua, `.desktop` and icons
are byte-identical to 3.9.4's, and no Rust changed. Downloads pruned to
3.8.2 + 3.9.5. Tests 849/849 frontend, 89 Rust, tsc/eslint/clippy/fmt clean.

Verified live: `version.json` and `updater/latest.json` 3.9.5, both
installers and the dmg answer 200 at full size, `og-image.png?v=3.9.5`,
the 8-locale copy, `/meta-web/`, the sitemap, and the homepage recipe
itself — fetched from the live site, checksum passed, built
`filthy-net-deck-bin 3.9.5-1`.

**Not done:** installing 3.9.5 on the owner's box (`sudo pacman -U`
needs their password). In-app Update & restart not exercised on a real
Windows machine; X share-card cache not checked.

---

**2026-09-19 — v3.9.4 Linux only: drag the presence badge; cog menu
inline above the pill. Closed and installed.** Owner verified, then
`filthy-net-deck-bin 3.9.4-1` is on `/usr/bin` (live process). Drag
from the dotted grip; ⚙ opens overlay settings in the same surface
(grows up so the pill stays clickable); × / ⚙ / Escape close it.
3.9.2–3.9.3 put the menu in a second window that never mapped, then
covered the cog.

Windows/macOS stay on 3.8.2. `website/version.json` and
`updater/latest.json` stay **3.8.2**. Next full release must be
**higher than 3.9.4**.

**Still open:** publish `filthy-net-deck-bin` to the AUR the day Arch
reopens registration.

---

**2026-09-18 night — v3.9.1 Linux only: overlay clicks over fullscreen
Arena, including after a workspace switch. Closed.** Owner verified
on the installed package (`filthy-net-deck-bin 3.9.1-1`, `/usr/bin`).
Hyprland dofiles `/usr/share/filthy-net-deck/hypr/filthy-net-deck.lua`.
Homepage, install recipe, GitHub v3.9.1, and `/meta-web/` Linux
buttons all serve 3.9.1.

Windows/macOS stay on 3.8.2. `website/version.json` and
`updater/latest.json` stay **3.8.2**. Next full release must be
**higher than 3.9.1** (3.9.2 if we ship the badge inset).

**After the badge inset:** publish `filthy-net-deck-bin` to the AUR the
day Arch reopens registration.

---

**2026-09-18 night — overlay clicks: Wine pointer grab, not just unmap.**
Shipped as v3.9.1. Installed and owner-verified.

The owner's real-mouse test (badge + cog unresponsive on first visit
to Arena *and* after a workspace round-trip) was the tell: conceal/
reveal was necessary but not sufficient.

Hyprland 0.56.2 `mouseMoveUnified` **returns before overlay hit-testing**
when `isConstrained()` is true (a pointer lock/confine owned by the
focused surface). Wine/Proton translates fullscreen `ClipCursor` /
XGrabPointer into that constraint, so a focused XWayland Arena swallows
every overlay click — badge, HUD, and a painted GTK probe. Unfocusing
Arena (FND focused, `follow_mouse=0`) made the same probe clickable
(`CLICK 1`). Setting `GrabPointer=N` and `GrabFullscreen=N` in the
Arena Proton prefix and relaunching the game made the probe clickable
*while Arena stayed focused*, and the cog menu opened over the home
screen.

`src-tauri/src/wine_x11.rs` writes those two keys into
`compatdata/2141910/pfx/user.reg` on FND start / Arena start. Wine
reads them at process start, so a running Arena must be restarted
once. MTG Arena is not an FPS; it does not need the grab.

The overlay stops receiving pointer input after a workspace switch
because `win.hide()` **destroys** the layer surface. On Hyprland 0.56.2,
that unmap while Arena (XWayland) fills the focused workspace leaves
*every* overlay client deaf until the seat is reset (new uinput device,
or minutes of waiting). Measured tonight:

- Same `wl_pointer.leave(serial, nil)` signature as the four traces.
- A painted GTK overlay probe was deaf on Arena's workspace and
  immediately clickable the moment Arena left the screen.
- `scripts/vmouse.py` creating a device per run was healing the seat —
  that trap still stands.
- Hover on the badge was the live tell: CSS `:hover` on the cog.

Fix: **do not unmap.** `layer_shell::conceal` parks the surface at
margin 50_000 (still mapped, off the output); `reveal` puts the last
`Placement` back. Verified on this box: leaving Arena's workspace
moves the badge to `xywh: 50000 -49072 142x32`; coming back restores
`16 912 142x32` on the **same** layer-surface address. Hover still
works after the round trip.

`remap()` (the stacking restack) is now a deliberate no-op — unmap/map
is the only way up the overlay layer and is also the blackout. A
notification may bury the HUD; that is better than 19 minutes deaf.

Exclusive fullscreen: `suppress_event = "fullscreen"` is **removed**
from `packaging/arch/hypr/filthy-net-deck.lua` and
`~/.config/hypr/looknfeel.lua`. It was never what made the HUD
clickable, and it blocked Arena's 1920×1080 Full Screen mode (OBS /
YouTube). `~/.config/hypr/hyprland.lua` now dofiles the **repo** lua,
because sudo could not replace `/usr/share/filthy-net-deck/...`.
**Restart Arena** for the compositor to allow exclusive fullscreen,
then set 1920×1080 Full Screen in Arena's Graphics menu.

Not done: commit, pkgrel 3 tarball, pacman install, AUR. Owner still
needs to click the badge with the real mouse (uinput clicks did not
fire WebKit `onClick` even while hover worked).

**2026-09-18 — v3.9.0, Linux only: the overlay stays on top of Arena and
takes clicks. Live and verified.**

**Windows and macOS were deliberately not released** — every change is behind
`cfg(target_os = "linux")` or inert off a Wayland layer surface, so there was
nothing for them to install. That shaped what this release did *not* touch:

- **`website/version.json` and `updater/latest.json` stay at 3.8.2.**
  `version.json` is the single "latest version" number *every* platform's
  in-app check reads, with links to the Windows `.exe` and macOS `.dmg`;
  bumping it would have told every Windows and Mac user about an update with no
  installer for them. `isNewer` was checked against the skew: a 3.9.0 build
  reading 3.8.2 reports no update, and so does a 3.8.2 build. **Cost:**
  existing Linux installs get no in-app nudge — they update by re-running the
  homepage install line. **Consequence for the next release:** it must be
  numbered above 3.9.0.
- Windows/macOS download buttons, the page `<title>` and the OG/Twitter card
  stay at 3.8.2; they market the site-wide release. Only the two "Get it for
  Linux" labels moved to v3.9.0.
- `npm run meta:site` was not re-run — `/meta-web/` links every platform to the
  homepage download section and reads the unchanged `version.json`.
- `scripts/bump-version.mjs` writes `version.json` unconditionally; for this
  release it was run and those two files then restored with `git checkout`.
  A Linux-only release is a manual exception to that script, not a mode of it.

Release facts: GitHub Release `v3.9.0` (marked latest, so the homepage's
`releases/latest` link resolves to it), commit `8b22b0e5`.
`filthy-net-deck-3.9.0-x86_64.tar.gz`, 16,965,058 bytes, sha256
`287d6eb06219d8e9ca29cb1b608bb05097198db41687a4a9c6a7537e369763d7`. Tests
841/841 frontend, 71/71 Rust, clippy/fmt/tsc/eslint clean. The macOS CI builds
a 3.9.0 dmg onto the GitHub Release as every tag does; it is **not** rolled to
the site and must not be.

Verified live after the Netlify deploy (~190s): the site's recipe serves
pkgver 3.9.0 with the matching sha; the tarball re-downloaded from the exact
PKGBUILD source URL matches that sha; `version.json` and `latest.json` still
read 3.8.2; Windows/macOS labels still 3.8.2 and both installers answer 200.
And the homepage install line itself, run verbatim against the live site,
fetched the recipe, pulled the tarball from GitHub, validated it and built the
package.

Also shipped: `a2137e06`, the Super+K fix from 2026-09-16, which had been
committed on the laptop and **never pushed** — it sat under this branch until
the rebase. Without it, Super+K silently stops opening on any Omarchy box with
FND installed.

**A mistake worth not repeating.** The first attempt to tag used
`git merge --ff-only` in a script without `set -e`. Local `main` still held the
*un-rebased* copy of that Super+K commit, so the fast-forward failed — and the
script carried on, tagged `v3.9.0` on the old 3.8.2-era commit and pushed it,
starting a macOS CI run on the wrong code. Caught within a minute: remote and
local tag deleted, CI run cancelled, no release had been created and neither
`main` nor the site had been pushed, so nothing reached a user. The tag was
then re-created on `8b22b0e5` and **the tagged tree checked** (package.json,
PKGBUILD pkgver, the checksum, the new code present) before it was pushed.
Release scripts that push get `set -e` and an explicit check of what a tag
points at.

Two local safety branches remain, both fully superseded by identical pushed
patches: `backup/layer-shell-pre-rebase` and `backup/main-pre-release`.

**⚠ STILL OPEN (2026-09-18 evening): the overlay stops taking clicks, and it
is NOT the stacking bug.** A second, unrelated defect was fixed today and is
described below it — do not confuse the two.

### The open bug

FND stops receiving **any** pointer input — no `enter`, no `motion`, no
`button` — while its surfaces are mapped, topmost, and under the cursor. Hover
dies with clicks. Arena stays fully clickable throughout. It recovers on its
own: once after 15s, once after **19 minutes**.

Captured four times with full protocol traces (`scratchpad/rec/*.log`,
`dead.log`). The signature is always the same: the last thing FND ever receives
is `wl_pointer.leave(<serial>, nil)` — a leave naming a surface FND had already
destroyed — and then nothing. Example, 2026-09-18:

    10:16:19.975  enter(wl_surface#32, 1161.58, 16.87)   main window, right edge
    10:16:20.305  button(272, press)
    10:16:20.345  button(272, release)
    10:16:20.347  leave(27632, nil)
    ---- 1148 seconds, zero pointer events ----
    10:35:28.461  enter(wl_surface#63, ...)               recovered

It is **client-level, not surface-level**: every surface FND created during the
blackout (badge re-mapped at 10:18:06, 10:18:27, 10:19:54; HUD at 10:17:28) was
born deaf. So nothing about a surface's geometry, stacking or input region is
relevant. The owner reports the trigger as: first match fine, switch workspace
away and back, dead on the second match.

Ruled out **with evidence** — do not re-chase:
- Stacking order — nothing above us in any of the four detections.
- Exclusive fullscreen — `fullscreen: 0` at every reading, and separately
  disproved outright (see the layer-shell fix below).
- Input region — correct at map: `add(-10, -10, 162, 52)` for the badge.
- The webview — nothing reaches the client to ignore.
- Drag-and-drop refusal in the seat — **0** occurrences of "Refusing pointer
  focus during an active dnd" in Hyprland's log.
- A stuck mouse button — libinput debounce showed 2066 presses / 2066 releases,
  exactly balanced. (A later sample read 2339/2338, a difference of one, which
  is a click in flight, not a stuck button.)
- Stale `m_currentSurface` in the seat — **0** occurrences of
  "sendEnter without sendLeave first".
- Arena holding a pointer constraint — the wedge persists with Arena unfocused
  and another window focused. `isConstrained()` requires the constraint owner to
  be the focused surface.
- A ghost/stale image — the badge correctly disappears off Arena's workspace.

**Unresolved.** The one verdict that looked decisive ("FND-specific: FND 0
events, fresh client 372") is **retracted** — see the instrument failures below.

### Three instruments that manufactured their own evidence

This cost most of a day and is the single most important thing to carry forward.
**Validate every instrument against a known-good control before believing a
negative result** — §6 of `SESSION-2026-09-17-layer-shell.md` says the same
thing about the previous session.

1. **`scripts/vmouse.py` creates a new uinput device on every invocation.**
   Hyprland logged `fnd-test-mouse: device is a pointer` **183 times**. Adding a
   pointer device makes the compositor re-evaluate its seat, which *repairs* the
   stuck pointer-focus state. Every probe was healing the bug it was measuring,
   which is why it never reproduced synthetically and always did under the
   owner's real mouse. Replaced by `scratchpad/vmoused.py`, a persistent device
   that is created once — verified: exact pixel convergence, device-creation
   count stays at 1. **Add this to vmouse.py's header trap list.**
2. **A witness client that never attached a buffer.** It appeared in
   `hyprctl layers` and received nothing — indistinguishable from the bug. An
   empty `GtkWindow` with no child never paints. Give any probe a child widget
   and confirm `attach(wl_buffer…)` before trusting it.
3. **A full-screen probe surface leaked and made the whole desktop
   unclickable.** It is transparent and takes every click; one survived its
   kill and sat there invisibly. It cost the owner a working session, and every
   reading taken afterwards was measuring that surface rather than the bug —
   including the retracted verdict above. `scratchpad/bin/thief.c` now calls
   `alarm()` before `gtk_init`, so it dies unconditionally; verified by launching
   one and letting it expire unreaped. **Never run a full-screen input-taking
   probe on the live desktop without a self-kill.**

### Where to go next

The open question is why the compositor stops delivering to this client. Both
remaining candidates need a *clean* run: no leaked surfaces, the persistent
mouse only, and a control verified to have painted.

- Re-run the FND-specific vs compositor-wide discriminator properly. It is the
  fork in the road: FND-specific means the fix is in FND; compositor-wide means
  a Hyprland bug plus a workaround.
- Build the repro off the owner's machine if possible. Every automated probe run
  on the live desktop has cost more than it returned.

**Workaround for the owner meanwhile:** quit FND from the tray and reopen it.

---

**✅ FIXED, but it was a different bug (2026-09-18): overlay surfaces buried by
whatever mapped last.** Real, reproduced on demand, fixed and verified — but it
is *not* what the owner has been hitting, and shipping it will not close the
report above.

wlr-layer-shell has no raise request, so surfaces stack in **map order**. Anything
mapping on the `overlay` layer while the badge and HUD are up lands above them
and takes the click where they overlap, while the buried surface keeps drawing.
Reproduced with a full-screen overlay surface over the badge: clicks lost, badge
still visible; clicks back the instant FND re-mapped, with the thief still up.

The fix, in `src-tauri/src/hypr.rs`: the watcher now handles `openlayer`, asks
`j/layers` (which lists each level bottom-to-top), and re-maps our surfaces if
anything foreign sits later in the array *and* overlaps. `layer_shell::remap`
hides and shows each promoted window — the only way up, since `set_layer` back
to the same layer was measured and does **not** restack on 0.56.2. Rate-limited
to one re-map per 2s, deferred rather than dropped so a burst cannot leave us
buried. Hidden surfaces stay hidden. `packaging/.../filthy-net-deck.lua` gained
a `no_anim` layer rule so the re-map is not a visible blink.

Verified on the installed package: control click delivered; with a click-stealer
above, 1 re-map and the click lands; 3 more thieves + 3 notifications, 3 re-maps
total and FND on top of all five; cog menu opens through four thieves and a
notification; **zero re-maps over 20s idle**; badge and collapsed *and expanded*
HUD geometry byte-identical across a re-map (`0,0 360x120` + `16,912 141x32`).
841 frontend / 79 Rust tests (8 new), clippy, fmt, tsc, eslint clean.

**`suppress_event = "fullscreen"` was never what made the HUD clickable.**
Re-measured with real clicks through `/dev/uinput` against a checked control: an
`overlay` layer surface receives `wl_pointer.button` normally underneath an
XWayland client holding exclusive fullscreen, focused, and holding an X pointer
grab — six runs, every one delivered. Hyprland's `mouseMoveUnified` only diverts
a layer surface's input under fullscreen when it is *below* the `top` layer
(`IS_LS_UNFOCUSABLE`), and `overlay` is above it. The original four-run table
measured a real correlation with a wrong cause; every A/B in it also restarted
Arena or FND, which re-ordered the layer. **Users may leave Arena truly
fullscreen and keep their bar on.** The rule is kept (it still matters on the
X11 / `FND_LAYER_SHELL=0` path) but is no longer load-bearing, and both its
comment and the pacman install/upgrade messages now say so.

### Release state — decided by the owner, not yet done

Owner wants this shipped as a patch with the version number unchanged. That
works as a `pkgrel` bump: `pkgver=3.9.0`, `pkgrel=3`. Built and installed on the
owner's box already (`filthy-net-deck-bin 3.9.0-3`), ships the new Lua, binary
carries the fix. Two things still open:

- **The tarball.** The new one differs from the published `v3.9.0` asset
  (`78a83b8d…` vs `287d6eb0…`). Recommended: attach a *second* asset named
  `filthy-net-deck-3.9.0-3-x86_64.tar.gz` to the existing release and put
  `${pkgrel}` in the PKGBUILD source URL, so nothing published is overwritten
  and the sha recorded above stays true. Overwriting the existing asset is the
  alternative and is not recommended.
- **`scripts/build-linux-tarball.mjs` hardcodes `pkgrel=1`** on every run and
  will stomp the bump.

Cost of keeping 3.9.0: the app reports the same version either way, so only
`pacman -Q` distinguishes a fixed install. No in-app nudge, but that is already
true (`version.json` stays 3.8.2). The next *full* release must still be above
3.9.0.

**Nothing is committed.** 8 files in the working tree.

**Same-day follow-ups:**

- **CI went red on the release commit** — `Rust · linux Proton cfg` could not
  find `gtk-layer-shell-0` via pkg-config. The PKGBUILD gained the dependency
  but CI's apt list did not. Fixed in `c2c07ee8`
  (`libgtk-layer-shell-dev`, 0.8.2 on ubuntu-latest); all three jobs green, and
  the Linux job's log shows the 71 Rust tests ran. CI-only: the shipped binary
  was built and tested locally. **Any new system library the Linux build links
  must go into both `depends=` and `.github/workflows/ci.yml`.**
- **Packaging `3.9.0-2`** — text only, same tarball and checksum, no new app
  version or GitHub release. The pacman messages were wrong for 3.9.0: install
  still said Arena "must run in BORDERLESS WINDOWED mode" because "no
  compositor rule can lift a window above it", which is exactly what 3.9.0
  fixes. And the upgrade message never said to **restart FND** — it runs a
  single instance, so reopening it while the old copy is up just brings the old
  version forward (`single_instance` → `show_main_window`). That is how the
  owner's first install still reported 3.8.2. The upgrade message now says:
  quit from the tray and reopen, `hyprctl reload`, restart Arena — and repeats
  the `dofile` line, which is now what makes the overlay clickable.
- The in-app help still says "switch Arena to borderless windowed" if
  fullscreen hides the HUD. Left alone deliberately: it is shared by every
  platform and still true on Windows, and changing it needs an app release.

The original engineering entry follows.

---

**2026-09-17 — Linux overlay on wlr-layer-shell.**

Full detail, with the measurements, lives in
`SESSION-2026-09-17-layer-shell.md`.

The long-standing complaint was that the match HUD sat over Arena but could not
be clicked. It was never an FND bug. Under Wayland a client cannot raise itself
— there is no protocol for it — so `always_on_top` and `skip_taskbar` are
silent no-ops and Hyprland's `pin` buys stacking without input. The HUD, the
presence badge, the cog menu and the match alert are now promoted to
wlr-layer-shell `overlay` surfaces at build time, which is the one thing that
sits above a fullscreen game *and* takes input — the same mechanism the Omarchy
bar uses. X11 and `FND_LAYER_SHELL=0` keep the old plain-toplevel path.

**The compositor half is a genuine Hyprland bug and is still unreported.**
Hyprland 0.56.2 does not deliver `wl_pointer.button` to a layer surface, even
on the overlay layer, while an XWayland client holds exclusive fullscreen on
the same workspace. `enter`, `motion` and keyboard focus all arrive, so the
surfaces highlight and swap to a hand cursor and then swallow every click —
which is exactly why this read as an app bug for months. Measured with
`WAYLAND_DEBUG` across four runs: zero button events at `fullscreen=2`
regardless of `keyboard_interactivity`, 26 the moment the request was refused.
The trace table in the session notes is the evidence; **file it upstream.**

The workaround — `suppress_event = "fullscreen"` on `^steam_app_2141910$` —
now **ships** in `packaging/arch/hypr/filthy-net-deck.lua` (owner's call), so
packaged users get a clickable HUD without hunting for a config file. It means
installing FND changes how Arena fullscreens: it becomes a window that fills
the screen. `gtk-layer-shell` is a new hard dependency in the PKGBUILD.

Four bugs fixed along the way that would all have shipped:

- **The badge was eating clicks.** It asked for 158×40, but WebKitGTK will not
  lay out below ~200×200 unless the size request is cleared first. As an
  ordinary window a `max_size` rule clipped the excess; a layer surface gets no
  window rules, so it really was a 200×200 surface with ~160px of transparent,
  click-swallowing padding over the game. Now 141×32.
- **The HUD's saved width shrank on every use.** A layer surface is never told
  its position and `outerSize` answers with the rectangle GTK holds for the
  toplevel it does not have. That reply was being written to disk, walking the
  width down to `MIN_W` over a few matches.
- **The surfaces rode along on every workspace.** A layer surface belongs to an
  output, not a workspace — that is how a bar stays put. `src-tauri/src/hypr.rs`
  watches Hyprland's event socket and keeps them with Arena, scratchpad
  included.
- **The restore refused on the main thread**, so once hidden the badge could
  never be rebuilt and presented as visible-but-dead. It is applied from the
  watcher thread now, where every other caller already shows these windows.

Dragging and edge-resizing the HUD had to be rewritten: both
`data-tauri-drag-region` and `startResizeDragging` are `xdg_toplevel` requests
that a layer surface cannot serve. `src/overlay/layerDrag.ts` suppresses
Tauri's own handler and rewrites anchor margins instead, with 15 tests for the
arithmetic. No JSX changed, so the other platforms are byte-identical.

**Do not delete** `corner_position`, `menu_position`, `menu_origin`,
`geometry_reachable`, `monitor_rects` or `hyprland_force_size` — an earlier
note listed them as dead once promoted. They are not. Every one is still
reachable on X11, Windows, macOS or with `FND_LAYER_SHELL=0`.

Verified on hardware during a live match with Arena focused and filling the
screen: badge, HUD and cog menu all take clicks, the menu opens and closes, and
the owner confirmed resizing and every overlay control. Tests 841/841 frontend,
71/71 Rust, clippy and fmt clean. **Input is now testable here without a human**
— `scripts/vmouse.py` drives a real mouse through `/dev/uinput`; read the
caveats in its header before trusting any result from it.

**Next:** file the Hyprland bug (trace table in the session notes). Publish to
the AUR when registration reopens — the PKGBUILD already carries the
`gtk-layer-shell` dependency.

---

**2026-09-10 — v3.8.2: the Aetherfield look pass, and an installable galaxy.**

Aetherfield had a large visual session earlier today (nebula reconstruction,
colour grade after tone mapping, lit nucleus, star depth, chrome glass). This
release is that work vendored in, plus two fixes made here:

- **The skip-intro pill sat on the layout bar** — desktop and phone both. It
  was pinned at a constant offset from the bottom of the window and the bottom
  chrome is not a constant height. Aetherfield's `hud.ts` now measures the
  switcher and publishes `--mcu-hud-bottom`.
- **`filthy-net-deck.com/aetherfield/` installs to a phone home screen**,
  Android and iOS, as its own app under our domain. That needed the whole PWA
  surface upstream to stop naming paths from the root (manifest `./`-relative
  and no `id`; `sw.js` resolved against its own directory and refusing
  anything above its scope; an explicit narrow `scope` on `register()`; the
  `Service-Worker-Allowed: /` header dropped), and `website/netlify.toml`
  here to **proxy** `/aetherfield/sw.js` instead of 404ing it. Verified over
  CDP at both depths: no installability errors, `beforeinstallprompt` fires,
  offline reload serves the shell, and a page above the scope is left
  uncontrolled. Written up in `docs/AETHERFIELD-EMBED.md` — re-check it after
  any Aetherfield refresh.

The catalogue did not change, so this refresh added ~900 KB to the pack, not
7.4 MB (`docs/GIT-HISTORY-BLOAT.md`).

Windows NSIS 12,818,689 bytes + 428-byte updater `.sig` (key id
`67FCA9900F523D49`). Linux tarball
`filthy-net-deck-3.8.2-x86_64.tar.gz`, sha256
`24f8c938fa31a7a8c2f5b0ff6a390d625a5a79ae09733083fc1c2ad1a65436a9`.
Downloads pruned to 3.8.1 + 3.8.2. Tests 826/826, lint clean.
Aetherfield's own interaction suite 67/67.

macOS dmg 32,649,820 bytes, size-checked against the v3.8.2 release asset.
The Linux tarball is attached to that release and re-downloaded from the
published URL to confirm the PKGBUILD checksum. Live and verified: version.json
3.8.2, updater manifest 3.8.2 pointing at the new exe, `og-image.png?v=3.8.2`
serving, both installers answering, and `/aetherfield/` reporting no
installability errors with its worker scoped to that path and the marketing
root uncontrolled.

`filthy-net-deck.com` was unreachable from this box for the whole session and
**it was the network, not us.** Recording it because the symptom is alarming
and the trail is a waste of an evening if you walk it again.

The box was on a Telkomsel mobile hotspot (the fibre was down for
maintenance). Telkomsel's IPv4 path to the machines Netlify serves sites from
is dead — those addresses do not answer ICMP either. So *every* Netlify-hosted
site is unreachable on that connection unless it also offers IPv6:
`play.netlify.app` and bare `netlify.app` fail exactly the same way, and so
does `mtg-multiverse.netlify.app` when you force `-4`. `netlify.com` and
`docs.netlify.com` are on other infrastructure and are fine, as are AWS's own
Singapore endpoints, which is why it does not look like a carrier outage at
first glance.

Our `.netlify.app` names publish AAAA and silently take IPv6, so they work.
The custom domain publishes A only, so it has nowhere to go. That asymmetry is
the entire reason one address worked and the other did not — it is not DNS
misconfiguration, and the records are correct and authoritative on Netlify DNS.

The release itself was verified from outside during all of this: SSL Labs
graded both endpoints **A+**, and a third-party fetcher pulled
`https://filthy-net-deck.com/version.json` and got 3.8.2.

Dead ends, so nobody re-runs them: it is not SNI or hostname filtering (the
same address fails with a `.netlify.app` SNI too, and Netlify's own documented
load balancer `75.2.60.5` answers fine over IPv4 *with* our hostname); not
MTU (a minimal TLS 1.2 hello fails identically); not IPv4 generally (GitHub,
Cloudflare, Scryfall, Google all 200 forced to `-4`).

If it happens again on a hotspot, the local workaround is a hosts entry
pointing the domain at `75.2.60.5` — verified to serve the downloads. Do not
file a Netlify ticket and do not repoint the site's URLs over it.

**One real trap this exposed.** The Linux install line on the homepage is
`curl -L https://filthy-net-deck.com/downloads/filthy-net-deck-bin.tar.gz |
tar xz`, and when that curl fails, `makepkg -si` finds the *previous*
extracted `filthy-net-deck-bin/` still sitting there and cheerfully reinstalls
the old version behind a "WARNING: A package has already been built" line that
is easy to miss. It reinstalled 3.8.1 over 3.8.2 that way. `rm -rf
filthy-net-deck-bin` before extracting turns a failed download into a loud
failure.

Open: publish `filthy-net-deck-bin` to the AUR the day Arch reopens
registration.

**2026-09-09 — v3.8.1 is on all three platforms.**

Set Radar colour chips are exact identity (W = mono-white, W+G = Selesnya).
Multi = every gold card. Tokens = related token set (`tokens[]` sibling so
3.8.0 ignored them).

Windows NSIS 12,814,082 bytes + 428-byte updater `.sig` (key id
`67FCA9900F523D49`). Linux tarball
`filthy-net-deck-3.8.1-x86_64.tar.gz`, sha256
`65b530d2b79a719a20ef5fafabd3a9c47d5c6fd6994a3af7ec6d7b8dec60750d`.
macOS dmg 32,665,180 bytes, size-checked against the v3.8.1 release asset.

Downloads pruned to 3.8.0 + 3.8.1.

Open: publish `filthy-net-deck-bin` to the AUR the day Arch reopens
registration. Optional leftover: in-app Check for updates on a real Windows
box, and a private-window share preview of the OG card.

**2026-09-09 — session closed. v3.8.0 is on all three platforms.**

Owner is recording MTGA Brew Lab / Spoiler Talk off Set Radar (Reality
Fracture). Do not interrupt that. Product is 3.8.0 everywhere users look.

Windows NSIS 12,789,630 bytes + 428-byte updater `.sig` (key id
`67FCA9900F523D49`). Linux tarball
`filthy-net-deck-3.8.0-x86_64.tar.gz`, sha256
`a32e1a9325fd964a58b7686f1a4ac3d315f175b03357dec00989f20b10eb5f70`.
macOS dmg 32,603,132 bytes, size-checked against the v3.8.0 release asset.

Set Radar: filter by spoiler day, unconfirmed zoom, hourly MythicSpoiler
(date headers + set pages + `mtg/` remap) + Scryfall. FRA at ship:
**146 confirmed / 12 unconfirmed** (Special Guests under other Scryfall
sets, plus MS filename typos `campuscriter` / `garrukveildbutcher`).

Downloads pruned to 3.7.4 + 3.8.0.

Open: publish `filthy-net-deck-bin` to the AUR the day Arch reopens
registration. Optional leftover from the ship: in-app Check for updates
on a real Windows box, and a private-window share preview of the OG card.

**2026-09-09 — 4c Reanimator was shipping the wrong 60. Matcher tightened,
live feed republished. Art-strip skip shipped in v3.8.0.**

Owner opened Standard Bo1 #5 "4c Reanimator" and got a Llanowar Elves
pile (no Bringer of the Last Gift) while the art strip still showed
Bringer. Root cause: `scoreListForArchetype` accepted any tournament
list that hit 2 of 3 Goldfish tile keys. Formidable Speaker + Superior
Spider-Man are midrange staples; the 2026-09-08 Challenge 32 "xfile"
60 passed and beat the actual Bringer representative (C3 prefers MTGO).

Fix: when a Goldfish prototype exists, require real *spell* overlap
(lands no longer count). Regression in `pipeline/listMatch.test.mjs`.
Re-ran `npm run meta`: Bo1 4c Reanimator is now the magic.gg Traditional
list with 4 Bringer / 0 Elves. Art strip skips key cards that are not
in the 60 (shipped in v3.8.0; the feed fix is what users saw that day).

**2026-09-08 — session closed. Meta audit: Bo1 board is correct.**

Owner saw a lot of Izzet Spellementals in Arena Bo1 and it was not on
FND's top 8. Not a pipeline miss. Live feed 2026-09-08; daily-meta CI
green. Standard Bo3 (Goldfish) has Spellementals at **#2 / 11.7%**.
Standard Bo1 (Untapped all-ranks Ladder, period 734 since 11 Aug) has
it at **#14 / 2.1%**. App + homepage default to Bo1. Owner's 19 tracked
Platinum Bo1 games 2–7 Sep: **zero** Spellementals (no Eddymurk Crab /
Hearth Elemental / Sunderflock). Do not "fix" Bo1 ranking to match Bo3.

No code landed. Product still v3.7.4. Next remains AUR
`filthy-net-deck-bin` when Arch reopens registration.

**2026-09-06 night — session closed. v3.7.4 is on all three platforms.**

Windows NSIS + updater, Linux tarball, macOS universal dmg (32,265,102 bytes)
all live. Homepage Download for macOS is v3.7.4.

Open: publish `filthy-net-deck-bin` to the AUR the day Arch reopens
registration. Nothing else.

**2026-09-06 — v3.7.4: Aetherfield look pass (arm flights, focus, era ticks).**

Vendors the second Aetherfield pass plus arm fly-ins, selected-card dim,
readable era ticks, and a newest-set rim pulse.

Windows NSIS + updater `.sig` (key id `67FCA9900F523D49`). Linux tarball
`filthy-net-deck-3.7.4-x86_64.tar.gz`, sha256
`7213923e07d5347febccff8ebacf9761e2707d955db4e92701be31a39c885d2d`.
macOS dmg 32,265,102 bytes, size-checked against the v3.7.4 release asset.

**2026-09-06 — v3.7.3: reprint thread, Saved Views gone, settings tips, look.**

Vendors the Aetherfield pass: the printing thread dismisses and stays gone
across layout switches; Saved Views is stripped; settings sliders have hover
explanations; colour-pie compass and bloom/nebula got a polish.

macOS still serves the 3.7.2 dmg until CI attaches 3.7.3.

**2026-09-06 — v3.7.2 shipped: the galaxy deck is isolated again.**

The audit's v3.7.1 "highlight in place" made Show this deck look like nothing
happened. Additive blending of 117k dimmed stars is still a full galaxy, the
nebula stayed at full strength, and FND then posted the tracker's whole
collection over the highlight, so anyone with match history never saw the
deck they clicked.

v3.7.2 restores isolation (filter + highlight), keeps the real audit fixes
(commander commas, URL round-trip, nebula invalidate, WebView2 defaults),
skips collection overlay when `?cards=` is on the iframe, and no-ops a
sidebar click while Aetherfield is already open.

Windows NSIS + updater `.sig` (key id `67FCA9900F523D49`). Linux tarball
`filthy-net-deck-3.7.2-x86_64.tar.gz`, sha256
`0e77ede23d635934f8fb58f4a1cfece1076d3e89967a3b795d1088effaa4ba75`.
macOS dmg 32,161,519 bytes, size-checked against the release asset.
Downloads pruned to 3.7.1 + 3.7.2.

**2026-09-06 — v3.7.1 shipped: the audit fixes, and the galaxy deck link.**

A bug-fix release that exists mainly to get the Aetherfield audit fixes into
the installer. Pushing the galaxy's repo only updates the public website —
FND ships a vendored `public/aetherfield/`, so nothing reached users until
this bump. `npm run aetherfield` was re-run; the vendored bundle is the fixed
one.

The headline: **Show deck in galaxy was broken for every commander.** The
list was `encodeURIComponent(names.join(","))`, and a tenth of card names
contain a comma — every "Narset, Parter of Veils", which is to say every
commander the button deliberately appends. After decoding, a separator and a
comma inside a name are the same character. Both sides encode per token now,
and the galaxy re-splits an unresolved token so links already shared still
work. The link also survives a reload, and the deck now **highlights in
place** rather than filtering the galaxy down to itself.

Windows privacy defaults are restored — see the commit. 3.7.0's
`additionalBrowserArgs` replaced wry's default string instead of adding to
it, which silently re-enabled `msSmartScreenProtection`.

Artifacts: Windows NSIS 12,591,286 bytes + 428-byte updater `.sig`, key id
`67FCA9900F523D49` (decoded from both the sig and `tauri.conf.json`, matched,
not assumed). Linux tarball 16,303,473 bytes, sha256
`6075a4a4d3bb0f93695c04eeb86ef1c78e0037f4527757b3d0c760719d665979`, already
in the PKGBUILD. Downloads pruned to 3.7.0 + 3.7.1.

**Full audit of the v3.7.0 work is `../Magic Card Universe/AUDIT-2026-09-05.md`**
— every finding in it is now fixed and shipped, across both repos.

**Still open:** four module-level `t()` call sites in `Sets.tsx` (219, 610,
766, 777) have the same memo-fragility as the two the audit named. Left
alone deliberately; not user-visible today.

AUR publish of `filthy-net-deck-bin` still waits on Arch registration — the
PKGBUILD is already at 3.7.1 with the right checksum.

**2026-09-05 — v3.7.0 shipped: Aetherfield title, tour, deep links.**

Phases 3 and 4 are in the installer. Sidebar opens Aetherfield on its title
(Enter / Tour / Settings). Sets and Deck View pass `shell=play` plus `set=` /
`cards=`. The vendored galaxy is the polished one. Public URL
filthy-net-deck.com/aetherfield is a 200 path proxy — do not 301 slash forms
(that loops). `sw.js` is 404'd on that path on purpose.

Windows NSIS 12,543,732 bytes + 428-byte updater `.sig` (key id
67FCA9900F523D49). macOS dmg 32,066,702 bytes, size-checked against the
release asset. Linux tarball 16,252,717 bytes. Downloads pruned to 3.6.1 +
3.7.0.

AUR publish of `filthy-net-deck-bin` still waits on Arch registration.

**2026-09-05 — three owner questions answered. Read this before touching the embed.**

Owner is continuing tonight with other models. These are the answers, with the
evidence, so nobody re-derives them.

### 1. Pushing to the Aetherfield repo does NOT update FND

This is the one that matters. **FND does not load Aetherfield over the
network.** `src/pages/Aetherfield.tsx` loads `/aetherfield/index.html` — a path
*inside the app bundle* (plus an optional query from Sets / DeckView).
`public/aetherfield/` is a vendored copy of Aetherfield's built `dist/`, baked
into the installer by `npm run aetherfield`.

So a push to `L0nE-F0x/MTG-Multiverse` updates only the public website. FND
keeps showing whatever was compiled into the version the user installed. To
land Aetherfield changes in FND:

```
cd Filthy-Net-Deck
npm run aetherfield      # rebuild Aetherfield + copy dist/ -> public/aetherfield/
git commit
# then a version bump and a full release — users run installers.
```

That last step is AGENTS.md hard rule 1, not a formality.

**If the owner wants Aetherfield to update without an FND release**, the change
is small: point `SRC` at `https://filthy-net-deck.com/aetherfield/` (see §3) and
add that origin to `frame-src` in `src-tauri/tauri.conf.json` — it is currently
`'self'` plus the two YouTube origins, so a remote frame is blocked today.

Trade-offs, honestly: the galaxy stops working offline; the 6.5 MB catalogue
becomes a download instead of shipping in the installer (which drops ~4.5 MB);
and a bad Aetherfield deploy instantly breaks the page for every FND user with
no version pinning. The failure panel already handles "did not load", so the
failure mode is at least graceful. **If it goes remote, also add an origin check
to `isAetherMessage` in Aetherfield.tsx** — it currently only matches
`event.source`, which is fine same-origin but thin for a cross-origin frame.

The best long-term shape is a hybrid: try remote, fall back to the vendored
copy. Nobody has built that.

### 2. The Aetherfield landing page inside FND — done (phase 3)

The sidebar launch has no query, so the title shows (Enter / Tour / Settings).
Sets and DeckView still pass `?shell=play` because those clicks already chose
a destination. Install is hidden when `isEmbedded()` — `beforeinstallprompt`
never fires in a Tauri webview, so that button would have done nothing.

### 3. Renaming the Netlify site cannot break FND

Same reason as §1 — FND never reads that URL. Renaming affects the public
website only. The one place the URL appears is `%SITE_URL%` in Aetherfield's
`vite.config.ts`, used for `og:`/canonical tags, and Netlify sets `URL` itself,
so it self-corrects on deploy.

**Consolidating onto filthy-net-deck.com** is worth doing. Two clean ways, both
of which avoid a second copy of the 7 MB payload:

- **Subdomain** — add `aetherfield.filthy-net-deck.com` as a custom domain on
  the Aetherfield Netlify site. Pure DNS, no build changes. Simplest.
- **Path proxy** — keep Aetherfield on its own site and add to
  `website/netlify.toml` (redirects live in *that* file, not the root one):

  ```toml
  [[redirects]]
    from = "/aetherfield/*"
    to = "https://mtg-multiverse.netlify.app/:splat"
    status = 200
  ```

  This gives exactly `filthy-net-deck.com/aetherfield` with no duplicated
  files. It works because Aetherfield builds with `base: './'` — its assets are
  document-relative, so they resolve under any path. The marketing site has no
  `/aetherfield` path today, so nothing collides.

**Do NOT** copy Aetherfield's `dist/` into `website/aetherfield/` as well. That
is a second 7 MB in this repo on top of `public/aetherfield/`, and
`GIT-HISTORY-BLOAT.md` is already a live concern.

Neither option complicates the workflow. What *would* is merging the repos or
duplicating the build.

**2026-09-05 — v3.6.1 shipped: Aetherfield polish.**

Owner ran 3.6.0 on Linux and Windows and found the galaxy jumbled: dead space
along the bottom, the layout switcher sitting on top of the filter panel, and
the galaxy centred on the whole pane so its left third hid behind that panel.
All fixed, plus persistent render settings, overlay scaling, and an Expand
control. Previewed by the owner on this box before the push, from a directly
run build — approved on both Linux and, for the earlier build, Windows.

### The two CSS bugs are the same bug, twice

`.content--flush` and `.app-shell--immersive` each lost to a **later rule of
identical specificity** further down `index.css` (`.content { padding: … }` at
~998, `.app-shell { grid-template-columns: 200px 1fr }` at ~998). Single-class
modifiers in that file are not safe; double the class. The immersive one also
hid `.sidebar`, which takes it out of grid flow and promotes `.main-pane` into
the *first* column — with a `200px 1fr` track list still in force, the "full
window" galaxy came out exactly 200px wide.

Neither was visible by reading the CSS. Both were caught by measuring the
frame's `getBoundingClientRect()` in the harness. Keep asserting geometry, not
appearance.

### The galaxy shift is a projection offset, not a moved camera

`camera.setViewOffset` in `App.resize()`. The picker renders its pass with the
same camera object, so the offset carries; moving the camera instead would
leave picking silently disagreeing with the screen by the offset — the same
shape as the old dpr-scaled pick buffer. Interaction suite still lands on
Black Lotus under the cursor, which is the check that proves it.

Panels report what they occlude through `store.insets` (UI must not import
three; the store is the only channel). `--mcu-inset-left` carries the same
number to CSS for the layout switcher.

### Nebula: investigated, deliberately unchanged

Owner thought it sat left. It does not: `ARM_TWIST` (shader) and `TWIST`
(layouts) both read 0.0092, and every structural term in `densityAt` — disc,
bulge, vertical falloff, arm — is measured from the world origin, same as the
stars. The only asymmetry is the noise field, sampled with a **time-varying**
offset, so the densest gas genuinely wanders. A fixed world-space nudge would
only look right from one camera angle and would drag the gas off the arms.
Owner re-checked after the centring fix and agreed it looks fine. Do not
"fix" this without measuring luminance centroids with the nebula on and off.

### What is live

Windows NSIS 12,529,261 bytes + 428-byte `.sig`, key id `67FCA9900F523D49`
verified by decode. Linux tarball 16,240,531 bytes, sha256 re-checked against
the published file. macOS dmg from CI. Downloads pruned to 3.6.0 + 3.6.1.

**2026-09-04 — v3.6.0 shipped: Aetherfield.**

New sidebar destination below the eight numbered nav items: the 117,621-card
galaxy from `L0nE-F0x/MTG-Multiverse`, shown in an iframe over its built site
vendored into `public/aetherfield/` by `npm run aetherfield`. Rationale,
message contract and failure modes: `docs/AETHERFIELD-EMBED.md`.

### What is live

| Surface | State |
|---|---|
| Tag + GitHub Release `v3.6.0` | ✅ pushed, release created with notes |
| Windows signed NSIS | ✅ 12,438,547 bytes + 428-byte updater `.sig` |
| Signing key id | ✅ `67FCA9900F523D49` — sig key id == `tauri.conf.json` pubkey key id, verified by decoding both, not assumed |
| `updater/latest.json` | ✅ 3.6.0, signature byte-identical to the `.sig` |
| Linux release tarball | ✅ `filthy-net-deck-3.6.0-x86_64.tar.gz` (16,141,880 bytes) attached to the release |
| PKGBUILD | ✅ `pkgver=3.6.0`, sha256 verified by re-downloading the published tarball and hashing it |
| Site recipe tarball | ✅ regenerated (`npm run linux:recipe`) |
| macOS dmg | see the macOS row below |
| `version.json` ×2, `index.html`, OG, `/meta-web/` | ✅ 3.6.0, og cache-bust `?v=3.6.0` |
| Downloads pruned | ✅ 3.3.0 / 3.3.1 / 3.4.0 removed; 3.5.0 + 3.6.0 kept |

### Two process notes worth keeping

**The website was held back from the first push on purpose.** The macOS dmg is
built by CI from the tag, so any site copy advertising 3.6.0 before the dmg
exists links a download that 404s. Source went up first (CI builds from that
tree; `website/` does not affect the app), the live site kept advertising 3.5.0
consistently, and everything flipped in one later commit. Do this again — the
alternative is a window where the macOS button is broken.

**`git merge`, never rebase, when the automation has landed commits.** The
first `git push` was rejected because the daily meta / set-radar jobs had
pushed. The tag was already on the local commit, and rebasing would have moved
the tree the macOS runner was building. Same reasoning as v3.5.0.

`scripts/build-linux-tarball.mjs` is new: 3.5.0's tarball was hand-assembled,
and its layout is a published contract — `package()` reads exact paths out of a
top-level `filthy-net-deck-<ver>/`, so a mis-named staging dir yields a tarball
that checksums fine and installs nothing.

### Retired by this release

The 3.5.0 binaries' `WHATS_NEW[0]` claimed the Linux package was "installed
from the AUR", written before Arch paused registration and compiled into all
three artifacts. 3.6.0's what's-new replaces it. **The AUR itself is still
blocked** — the interim `curl … | tar xz && makepkg` recipe is still what the
site publishes, and swapping to the one-liner is still its own release (see the
AUR section below, unchanged).

### Known trade — decide before refreshing often

`public/aetherfield/` is 7.4 MB committed, 6.5 MB of which is the star
catalogue. See the *Git size* section of `docs/AETHERFIELD-EMBED.md` and
`docs/GIT-HISTORY-BLOAT.md`; the escape hatch is serving `data/` from
filthy-net-deck.com instead. Refresh only when the catalogue actually changed.

**Upload payload did not change**, so `README.md` / `index.html` /
`privacy.html` upload claims were correctly left alone — Aetherfield is
entirely local and talks only to Scryfall from the client.

**Parked by the owner:** a Sets-page entry point that deep-links into a set's
cluster, and "show this deck in the galaxy" from DeckView.


0. **2026-09-03 — v3.5.0 shipped. Linux is a supported platform. One item is
   parked on an external blocker: the AUR.**

   **Shipped by: Claude**, on the owner's explicit "ship an early Linux
   version now" and their choice of **3.5.0** ("Linux is a platform now")
   over a quiet 3.4.1.

   ### What is live

   | Surface | State |
   |---|---|
   | Tag + GitHub Release `v3.5.0` | ✅ pushed, release created with notes |
   | Windows signed NSIS | ✅ 7,947,265 bytes + 428-byte updater `.sig` |
   | `updater/latest.json` | ✅ 3.5.0, signature byte-identical to the `.sig` |
   | Signing key id | ✅ `67FCA9900F523D49` — sig key id == `tauri.conf.json` pubkey key id, verified by decode, not by assumption |
   | Linux release tarball | ✅ `filthy-net-deck-3.5.0-x86_64.tar.gz` (11,705,930 bytes) attached to the release |
   | Arch package | ✅ `filthy-net-deck-bin 3.5.0-1` built **from the published URL** and installed on this box |
   | macOS dmg | see the checklist at the bottom of this entry |
   | Marketing site | third OS entry, install recipe, 4 new i18n keys in all 7 catalogs |
   | OG card | `NEW · v3.5.0 · NOW ON LINUX`, `?v=3.5.0` cache-bust |

   ### The AUR is blocked — this is the top of the todo

   Arch has **new-account registration paused** ("a wave of automated account
   creation"), so `filthy-net-deck-bin` does not exist on the AUR and
   **nothing on the site, in the app, or in the package says `yay -S`.**
   Do not add that wording back until the package is actually published.

   An ed25519 key is already generated and waiting:

   ```
   ~/.ssh/aur          (private, mode 600)
   ~/.ssh/aur.pub      ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIEXdoNoGqB7qZNUw+LqnmOL1D7VweskFLtQ2OVitf22K
   ~/.ssh/config       Host aur.archlinux.org → User aur, IdentityFile ~/.ssh/aur
   ```

   When registration reopens, the whole job is:

   1. Owner registers at aur.archlinux.org and pastes `~/.ssh/aur.pub` into
      My Account → SSH Public Key. **Only the owner can do this.**
   2. `git clone ssh://aur@aur.archlinux.org/filthy-net-deck-bin.git`
   3. Copy `packaging/arch/PKGBUILD` + `filthy-net-deck-bin.install` in
      **verbatim** — the PKGBUILD already sources the checksummed GitHub
      release tarball, which is exactly what the AUR requires. This was done
      deliberately so publishing is a copy, not a rewrite.
   4. `makepkg --printsrcinfo > .SRCINFO`, commit, push.
   5. Then and only then, swap the three places back to the one-liner:
      - `website/index.html` → `download.linuxCmd` + the `<pre class="install-block">`
        + the Linux button `href` (currently the GitHub release page)
      - all 7 `website/i18n/*.json` → `download.linuxCmd`
      - `src/pages/Settings.tsx:~1373` → back to `omarchy update`
        (the comment there says the same thing)
      - `packaging/arch/filthy-net-deck-bin.install` → the update paragraph
      That is a real version bump (3.5.1), because the app copy changes.

   ### ⚠️ The shipped 3.5.0 binaries say "installed from the AUR"

   `WHATS_NEW[0]` in `src/version.ts` read *"Arch and Omarchy, installed from
   the AUR"* when the Windows `.exe`, the macOS `.dmg` and the Linux binary
   were built. It was written before Arch turned out to have registration
   paused, and it is **compiled into all three artifacts** — the post-update
   "What's new" panel shows it once, to whoever installs 3.5.0.

   Source is now corrected to *"as a real pacman package"*, so `main` no longer
   carries the false claim, but **the released binaries still have the old
   line**. Fixing them properly means rebuild + re-sign + move the `v3.5.0`
   tag + a fresh macOS dmg, i.e. cutting 3.5.1.

   Owner's call, not an agent's. Two honest options:
   - **Leave it.** One bullet, shown once, and it becomes *true* the day the
     AUR package lands.
   - **Cut 3.5.1 now.** ~15 min of builds plus a reinstall on this box.

   Everything *server-side* was already corrected and is live: `version.json`
   ×2 and `updater/latest.json` notes, plus `og:description` /
   `twitter:description`, all now say "a real pacman package".

   The 3.5.1 that publishes to the AUR has to rewrite this line anyway, so
   the two fixes collapse into one release if you wait.

   ### The interim Linux install — what visitors actually get today

   ```bash
   curl -L https://filthy-net-deck.com/downloads/filthy-net-deck-bin.tar.gz | tar xz
   cd filthy-net-deck-bin && makepkg -si
   ```

   `website/downloads/filthy-net-deck-bin.tar.gz` holds PKGBUILD +
   `.install` and is **unversioned on purpose** — the command in eight
   locales must not carry a version string. It gets `max-age=60` in
   `website/netlify.toml` (all other `/downloads/*` are an hour) so a stale
   copy cannot hand someone a recipe for a tarball the new release lacks.

   ⚠️ `makepkg` needs the `.install` file **next to the PKGBUILD**, not in
   `source=()`. That is the whole reason the recipe ships as a tarball rather
   than a bare PKGBUILD link.

   **Verified end to end**, not assumed: fresh directory → extract the site's
   recipe tarball → `makepkg` downloaded the 11 MB payload from the GitHub
   release, passed the sha256, and produced `filthy-net-deck-bin-3.5.0-1`.

   ### Installed on this Omarchy box right now

   - `filthy-net-deck-bin 3.5.0-1` → `/usr/bin/filthy-net-deck`, installed by
     the owner with `sudo pacman -U`. Older 3.4.0-1 replaced cleanly.
   - Crash banner filtered **on this machine only**:
     `~/.config/systemd/user/omarchy-crash-watch.service.d/ignore-webkit.conf`
     `OMARCHY_CRASH_IGNORE=^(WebKitWebProcess|WebKitNetworkProcess)$`.
     Do not `omarchy toggle crash capture`. The package `.install` scriptlet
     now *explains* the banner to AUR users; it does **not** ship a systemd
     drop-in that mutes WebKit for the whole session.
   - Live compositor rules are `~/.config/hypr/looknfeel.lua` (Omarchy
     `o.window`, **not in git**). Package users get
     `dofile("/usr/share/filthy-net-deck/hypr/filthy-net-deck.lua")`
     (`hl.window_rule`). Diff the follow-Arena script in both before
     the next publish so package users are not a revision behind this box.

   ### Verified LIVE on filthy-net-deck.com — not just committed

   ```
   version.json           3.5.0, notes say "a real pacman package"
   updater/latest.json    3.5.0, windows-x86_64 only (Linux key absent BY DESIGN)
   Setup-3.5.0.exe        7,947,265 bytes   .sig  428 bytes
   3.5.0-universal.dmg    22,920,826 bytes  (macOS run 33710955191, success)
   filthy-net-deck-bin.tar.gz  2,397 bytes
   og:title               "Filthy Net Deck v3.5.0 — now on Linux"
   og:image               ?v=3.5.0
   /meta-web/*            Linux button present, og cache-bust now 3.5.0
   ```

   **The published install command was run verbatim from the live site** —
   `curl … | tar xz && makepkg` retrieved the release tarball, passed the
   sha256, and produced `filthy-net-deck-bin 3.5.0-1`. Not inferred.

   `main` == `origin/main` at `62efa5b2`. Tag `v3.5.0` → `a8a4bcad`, still
   reachable from `main`: the automated set-radar commits were **merged, not
   rebased**, on purpose — rebasing would have moved the commit whose tree
   the macOS runner built the released dmg from.

   ### Still open — and who has to do each

   ```
   [x] DONE 2026-09-03 — Owner ran Check for updates → Update & restart on
       Windows. The signed updater path works end to end for real users.
       Confirmed by the owner and corroborated on disk; see below.
   [ ] Share preview in a private window (X/Discord cache the old card)
   [ ] WHATS_NEW wording in the shipped 3.5.0 binaries — owner's call,
       see the ⚠️ section above. Not a regression; a premature claim.
   [ ] AUR — blocked on Arch reopening registration. Key is generated and
       waiting; the publish is five steps and they are written out above.
   ```

   ### The Windows box, 2026-09-03 — two findings from the owner's machine

   Found on the owner's Windows box after pulling this release. Neither was
   visible from Omarchy; both are recorded so the next session does not
   re-derive them.

   **1. The system clock was exactly 8 hours slow, and `w32time` was stopped.**

   Netlify's `Date` header said `05:41:21 GMT`; the box said `21:41:21 GMT`
   the previous day — same seconds, eight hours apart. The timezone was set
   to Singapore (+08:00) but the wall clock held UTC as if it were local.

   This is not cosmetic. `tracker.rs:751` stamps every match from
   `SystemTime::now()`, and `iso_date()` derives the calendar date from that
   number, so **every match recorded on that box was timestamped 8h early**
   and any game played in the first 8h of a UTC day was filed under the
   previous date. With cross-device history live, Windows and Linux rows
   interleave wrongly. The already-synced 500 rows are internally
   consistent, just shifted.

   Machine config, not a code bug. Owner fixed it (`Start-Service w32time;
   w32tm /resync /force`); verified back in sync to the second.

   ⚠️ Any forensics on that box dated **before** the fix reads 8h early in
   absolute terms. Under the skew, *displayed local time happened to equal
   true UTC* — which is why the file timestamps below need care.

   **2. The signed updater round-trip is CONFIRMED — and it leaves a stale
   Add/Remove Programs entry behind. Cosmetic, but unexplained.**

   The round-trip (the thing the release was waiting on) is proven:

   - The owner confirms they clicked **Check for updates → Update & restart**
     at ~13:34 +08 on 2026-09-03.
   - Nothing was manually downloaded — no installer anywhere in Downloads.
   - The installed `filthy-net-deck.exe` reports FileVersion and
     ProductVersion **3.5.0**.
   - The installed `uninstall.exe` **embeds 3.5.0**, and NSIS only writes
     that file from `Section Install`. So the 3.5.0 installer really ran.
   - `uninstall.exe`, the Start Menu shortcut and the app relaunch all carry
     the same second: true `2026-09-03T05:34:25Z`.

   The signature verified (the installer would not have run otherwise), NSIS
   installed, the app relaunched. **Do not re-prove this.**

   The leftover: `HKCU\...\Uninstall\Filthy Net Deck` still reads

   ```
   DisplayVersion  3.1.0          EstimatedSize  21120 KB
   ```

   while the 3.5.0 binary alone is 21,619 KB. Both values are pre-3.5.0, and
   `EstimatedSize` matches no recent build (the 3.4.0 script defines
   `ESTIMATEDSIZE 22027`). There is exactly one such key — checked across
   HKCU, HKLM, WOW6432Node and every loaded hive in `HKEY_USERS`. The app is
   `installMode: currentUser`, unchanged since v0.2, so `SHCTX` is HKCU.

   Why this is odd rather than obvious: `Section Install` writes
   `DisplayVersion "${VERSION}"` **unconditionally** — no `$UpdateMode`
   guard — at `src-tauri/target/release/nsis/x64/installer.nsi:677`, in the
   section spanning 628–715, *six lines before* the `uninstall.exe` write
   that demonstrably succeeded. The released
   `website/downloads/Filthy-Net-Deck-Setup-3.5.0.exe` contains **only**
   `3.5.0` as a version string (UTF-16LE, twice; no `3.1.0` anywhere), so
   its `VERSION` define is correct. Every version field in the repo is
   consistently 3.5.0 and `scripts/bump-version.mjs` writes all four.

   So the file writes in that section stuck and the registry writes did not.
   NSIS `WriteRegStr` fails silently unless the error flag is checked.
   **Mechanism unexplained — do not assume it is understood.**

   Impact is cosmetic and bounded: nothing in FND reads `DisplayVersion`
   (grepped), so no player-facing behaviour is wrong. The cost is
   diagnostic — asking a user "what version does Windows Apps & Features
   say" returns a wrong answer, and it has been wrong since 3.1.0.

   Next Windows release is the free experiment: watch whether that key moves
   off 3.1.0. No need to manufacture a downgrade to test it.

   ⚠️ Caveat on the above: the `installer.nsi` read is the **3.4.0**
   generated script (the last Windows build made on that box), not 3.5.0's.
   Same tauri CLI, so the structure holds, but it is an inference.

   **The Windows round-trip has since PASSED** (2026-09-03, owner-confirmed
   — see the Windows-box findings above). Kept for the next release: if it
   ever fails, the two things to look at first are
   `updater/latest.json`'s signature (verified byte-identical to the `.sig`
   on 09-03, and the key id decodes to `67FCA9900F523D49`, matching
   `tauri.conf.json`) and whether the installed build is old enough to
   predate the `downloads` map — a pre-3.5.0 client reads the bare
   `downloadUrl`, which is now the download page rather than the `.exe`.
   That is correct behaviour, not the bug.

   **Do not redo any of the shipped work to "check" it.** Everything in the
   table above was verified against the live site, including running the
   published install command verbatim. Start from what is open.

   ⚠️ **The marketing site has TWO download surfaces.** The homepage
   (`website/index.html`) and the generated public-meta pages
   (`pipeline/build-meta-site.mjs` → `/meta-web/`: hub, 2 formats, 32 deck
   pages, 354 card pages). v3.5.0 shipped with the homepage updated and the
   meta pages still offering Windows/macOS only — the owner caught it on a
   live deck page. **Both must move together on any platform or version
   change**, and `npm run meta:site` regenerates the second one. Those pages
   also carry `og-image.png?v=` and had been serving the 3.4.0 cache-bust.

   ### Do not do

   - Add a Linux key to `updater/latest.json`. Its absence is deliberate:
     `plugin-updater` throws `TargetNotFound` → Settings falls back to
     `version.json` with `canAutoInstall: false` and the package-manager
     sentence. It will NOT wrongly say "up to date".
   - Offer a `.pkg.tar.zst` download button. It bypasses pacman, and nothing
     would ever upgrade it.
   - AppImage (three independent Arch failures; glibc 2.44 vs Ubuntu 2.35).
   - `hyprctl set_prop max_size` — it crashed Hyprland (socket disconnect,
     SIGKILL). Overlay shrink uses `dispatch … window.resize` only.
   - `WEBKIT_DISABLE_DMABUF_RENDERER=1` as a product default (perf hit for
     a cosmetic dump).
   - Re-debug the 09-02 match-end abort (`toast.rs` unwrap on unrealized
     GTK window) — fixed in `1f7c54de`, verified.
   - Re-debug Mesa/NVIDIA `WebKitWebProcess` abort inside `exit()` — upstream,
     parent lives, banner is Omarchy crash-watch.
   - Android/iOS / APK tracking promises.
   - In-draft overlay, paywalls, Alchemy/Historic.
   - Claiming the Linux UI is live after only a git push.

   ### Accepted early-Linux gaps (shipped knowingly)

   - Overlay drag-persist: Wayland `set_position` is a no-op; we dock to
     Arena's top-left. Owner said saved overlay position is not a big deal.
   - Click-through does not exist on Linux (hidden, not broken-looking).
   - GTK/WebKit often refuses a client size under ~200×200; compositor clips
     the badge. Overlay collapse is the `overlay_set_extent` path.
   - `always_on_top` / `skip_taskbar` remain Wayland no-ops; Hyprland rules
     cover them.
   - Autostart ("Start with PC") not play-tested on uwsm.
   - Selawik is user-local (not in extra). Cascadia is a PKGBUILD optdepend.
   - WebKit children can still dump on **full process quit**; crash-watch
     ignore is machine-local. hide-not-destroy covers toast/overlay/presence
     during a session.
   - Workspace follow uses workspace **name** `special:scratchpad`. Numeric
     id `-98` is a silent Hyprland no-op.
   - No automatic Linux updates until the AUR package exists.

   ### Two traps fixed this session — do not reintroduce

   - **The OG card had a feature line running off the right edge in v3.4.0**
     and nobody saw it, because the only way to notice is to open the PNG.
     `website/assets/_gen_og.py` now measures every line against the card
     width and **raises SystemExit** rather than writing a cut-off card.
     There is no wrapping in that script; a long line is a lost line.
   - **The i18n catalogs use blank-line grouping** that mirrors the page
     order. `json.dump` flattens it and produces a ~220-line diff of pure
     noise. Patch `website/i18n/*.json` as **text**, inserting each key next
     to its siblings. `pipeline/site-i18n.test.mjs` enforces an exact key set
     across all seven — no missing keys, no stale ones.

   ### Verified on this box (do not re-prove)

   Proton Arena + Detailed Logs; match parse; cloud restore 500 Windows rows
   + Linux match uploaded as 501; soundscape needs `gst-plugins-good` (hard
   depend); updater degrades safely on Linux; signing pubkey matches
   `tauri.conf.json`; owner played with overlay expand/collapse, post-match
   graph, presence badge, and the 3.5.0 binary.

   Historical detail from 09-02/03 (crash stacks, AppImage autopsy, sync
   caps, Hyprland token traps) stays below. Do not re-litigate it.

   `docs/TWO-MACHINE-WORKFLOW.md` items 1, 2, 6 are now decided (real Arch
   package, Linux CI job in the tree, AUR updates). Fold anything durable
   into `AGENTS.md` if you touch that file; do not workshop the seven
   questions with the owner again.

   ### The crash — fixed, root cause, do not re-debug

   Owner played a match; the app died at the end of it. **One bug behind
   every symptom.** `toast.rs` built the alert window `.visible(false)` and
   immediately called `set_ignore_cursor_events(true)`. tao lowers that to
   `gtk_widget_get_window().unwrap()`, and an unrealized widget has no
   GdkWindow — the unwrap fires inside a **non-unwinding GLib dispatch**, so
   it aborts the process. `let _ =` looks like it swallows the failure; the
   panic happens later on the dispatch thread with nothing to catch it.

   Both core dumps that evening (17:39 and 19:04) have the identical stack.
   The WebKitWebProcess SIGSEGV afterwards is the child dying with its parent.
   **The tracker was never at fault** — the match was parsed and written to
   `tracker-matches.jsonl` before the abort.

   Fixed in `1f7c54de`: applied after `show()` instead, `#[cfg]`-gated to
   Linux so Windows/macOS keep the call they already ship. Verified by owner
   via Settings → Send test alert: no crash, no new core dumps.

   The overlay has the **same latent bug** and was only saved by
   `overlayClickThrough = false` taking the non-unwrap `else` branch. If
   click-through is ever enabled while the overlay window is hidden, expect
   the same abort. Not fixed — no repro path today.

   ### Cross-device sync — PROVEN, end to end, both directions

   The thing that had never once run against the live database now has.

   - Windows had uploaded **exactly 500** rows — that is `MAX_BACKUP_PER_RUN`
     (`sync.ts:404`), i.e. one capped run, oldest-first. Covered
     2026-07-13 → 2026-08-13.
   - This box restored them on launch.
   - The Linux match uploaded: `match_backup` went **500 → 501**, newest row
     `2026-09-02T11:04:35Z`, Ladder / loss / Mono Red Dragons / Platinum 3 —
     byte-for-byte the game just played.

   **Still incomplete:** everything after 2026-08-13 is not backed up yet.
   500 per launch, so the Windows box needs several more launches with cloud
   on to finish the backfill. That is expected behaviour, not a bug.

   Two asymmetries worth knowing:
   - **Restore needs only sign-in.** `fetchBackupMatches` gates on
     `cloudConfigured()` + a user, *not* the cloud toggle. Upload gates on
     `isCloudEnabled()`. Different preconditions.
   - **`cloud_enabled` is server-side and account-wide** (profiles row), not
     per machine. Turning it on anywhere turns it on everywhere.

   ### AppImage is a dead end on Arch — do not retry it

   Three independent failures, each Arch being newer than linuxdeploy:

   | Failure | Cause | Workaround |
   |---|---|---|
   | linuxdeploy won't start | needs `libfuse.so.2`; Arch has fuse3 only | `APPIMAGE_EXTRACT_AND_RUN=1` |
   | `strip` fails on every lib | Arch libs carry `.relr.dyn`; vendored binutils predates RELR | `NO_STRIP=1` |
   | GTK plugin dies | gdk-pixbuf 2.44 removed `/usr/lib/gdk-pixbuf-2.0/`, which it hardcodes | none |

   And it would have been the wrong artifact anyway: this box is **glibc
   2.44** vs Ubuntu 22.04's 2.35, so the result would refuse to start on most
   distros. Superseded by the Arch package.

   ### Arch package — built, verified, and INSTALLED (see the night entry)

   `packaging/arch/` (`8f2aa261`). Builds in **21 seconds**:

   ```bash
   # stage (binary must be a --no-bundle build, NOT one an appimage run patched)
   cp src-tauri/target/release/filthy-net-deck  <build>/filthy-net-deck
   cp packaging/arch/{PKGBUILD,*.install,*.desktop} <build>/
   cp packaging/arch/hypr/filthy-net-deck.lua   <build>/filthy-net-deck.lua
   for px in 32 64 128; do cp src-tauri/icons/${px}x${px}.png <build>/icon-$px.png; done
   cd <build> && makepkg -f
   ```

   Produces `filthy-net-deck-bin-3.4.0-1-x86_64.pkg.tar.zst`, 11M. Contents
   verified: `/usr/bin`, `.desktop`, icons ×3, and the Hyprland rules at
   `/usr/share/filthy-net-deck/hypr/`.

   ⚠️ **`makepkg` resolves local `source=()` entries by basename** — a
   `hypr/x.lua` path fails. Keep them flat.

   ⚠️ **Do not package `src-tauri/target/release/filthy-net-deck` after an
   appimage build has run** — that step patches the binary with bundle-type
   info. Rebuild with `--no-bundle` first.

   **Installed 2026-09-02 night**, with the owner's go-ahead. The swap went
   through cleanly — see "The package is installed and the swap is verified"
   below. Note the desktop entry, not PATH, was the real conflict: PATH already
   put `/usr/bin` ahead of `~/.local/bin`, but the manual `.desktop` hardcoded
   an absolute `Exec=/home/lonefox/.local/bin/...`, so the launcher would have
   kept running the old binary until that file was deleted.

   ### Three Wayland no-ops — the app cannot fix these, only Hyprland can

   `always_on_top`, `skip_taskbar` and **`set_position`** are all silent
   no-ops under Wayland. `presence.rs` (`corner_position` → `set_position`)
   and `toast.rs` genuinely ask for their corners; Wayland ignores them and
   Hyprland centres the windows over the game. This is why the "RUNNING"
   badge sat mid-screen.

   Fixed in `~/.config/hypr/looknfeel.lua` (machine-local, **not in git** —
   backup `looknfeel.lua.bak.1788347656`), and shipped as data in
   `packaging/arch/hypr/filthy-net-deck.lua`.

   ⚠️ **Hyprland positions with `monitor_w`/`monitor_h` arithmetic, never
   percentages.** `move = "100%-360 16"` is silently discarded — no
   `hyprctl configerrors` warning — and the window falls back to centred.
   That cost a round trip. Correct: `move = "monitor_w-360 16"`.
   Canonical example: `/usr/share/hypr/hyprland.lua:354`.

   Verified by spawning throwaway windows titled exactly like the app's:
   alert landed `[840, 16]`, badge `[16, 694]`. Both exact.

   ### Verified working on this box

   - Arena through Proton, Detailed Logs **ON** (142 `GreToClientEvent`)
   - Match parsed correctly: Ladder Bo1, loss, Mono Red Dragons, Platinum 3,
     opponent Vaccaria, 12 cards seen
   - Signing keys present at `~/.tauri/`, pubkey **matches** `tauri.conf.json`
   - `omarchy update` runs `omarchy-update-aur-pkgs`, so AUR packages are
     covered by it — the chosen Settings wording is literally accurate
   - Updater on Linux **degrades safely**: a missing platform key returns
     `Error::TargetNotFound`, so `check()` throws and
     `resolveUpdateOffer` falls to the version.json path with
     `canAutoInstall: false`. It will NOT wrongly say "up to date".
     (This resolves workflow-doc item 6, previously untested.)

   ### Done later that night — items 1, 2, 3 and the CI blocker in 7

   Three commits on `main`, **not pushed** (owner is holding the whole Linux
   release together). `npx tsc --noEmit` · `npx eslint src pipeline
   --max-warnings 0` · **786/786** all clean.

   **The update-route bug was never Linux-only.** `updater/latest.json`
   publishes only `windows-x86_64`, so the signed check throws on macOS *and*
   Linux and both fall through to `version.json`'s single `downloadUrl` — the
   Windows `.exe`. The `.dmg` sniff at `Settings.tsx:1333` could never fire,
   because no `.dmg` URL ever reached it.

   It is **dormant, not live**: live 3.4.0 == installed 3.4.0, so `isNewer` is
   false and nothing is offered. **It fires the moment a newer version is
   published** — that is the release-day trap, so do not publish 3.4.1 with
   this unfixed.

   Shipping the map alone does not save existing macOS users: their build
   predates it and reads the bare field. Serving them correctly from the server
   was checked and rejected — `/version.json` is a static file, the Netlify
   function that could vary on User-Agent is deliberately not routed
   (`website/netlify.toml:18`), and the update path is the wrong place to start
   varying a manifest by UA. So:

   - `version.json` gained a `downloads` map; `pickDownloadUrl` reads this OS's
     entry (`versionCheck.ts`, unit-tested).
   - The bare `downloadUrl` is now **the download page**, not any one
     platform's installer — correct on all three instead of correct on one.
   - **Linux has no entry by design**, so no download button can appear.
     Settings shows version + notes + *"FND is installed through your package
     manager. To update: `omarchy update`"*, as the owner picked.
   - `scripts/bump-version.mjs` writes the map too, so the next bump cannot
     silently undo any of it.
   - Linux now counts as `linux` in the `/version.json` install gauge instead
     of sitting with the bots under "other".

   New `src/services/platform.ts` (`detectOs` / `updatesViaPackageManager`) is
   the one place that sniffs the OS; `healthPing.ts` lost its private copy.

   ### The package is installed and the swap is verified

   pacman owns all six files; `filthy-net-deck` on PATH is `/usr/bin`; the
   manual `~/.local/bin` binary and its `.desktop` are **gone**; `fnd://`
   resolves to the packaged entry; no missing libs. App data survived intact —
   `auth.json` (still signed in), `install-id`, `tracker-matches.jsonl`. Owner
   launched it from the app launcher: **works**.

   Rebuild note: the binary was rebuilt `--no-bundle` first, per the appimage
   warning above. Build + package is still ~1 min total.

   ### Soundscape was silent on Linux — missing codec, not app code

   Owner reported the Soundscape doing nothing. **`autoaudiosink` does not
   exist on a stock Omarchy box.** It lives in `gst-plugins-good`, which
   `webkit2gtk-4.1` only lists as an *optdep*, and WebKitGTK routes all Web
   Audio through it. Every cue is synthesized correctly and written to a sink
   that is not there — no error, no console warning, pure silence. `sfx.ts` is
   fine; do not debug it.

   Fixed in the PKGBUILD: `gst-plugins-good` is now a hard **depend**.
   `gst-libav` + `gst-plugins-bad` added as optdepends for set-trailer
   playback (`TrailerPlayer.tsx` embeds a YouTube iframe, which needs H.264).

   **Confirmed:** owner installed the three packages, restarted, and the
   soundscape plays. Root cause proven, not inferred.

   ⚠️ **Suspect the same class of bug for anything media-shaped on Linux.**
   webkit2gtk's optdeps are exactly the features that fail silently.

   How it actually went missing on this box, from `/var/log/pacman.log`:

   ```
   12:16:55  installed gst-plugins-good
   14:49:54  pacman -Rns orca ada simdjson nodejs-lts-iron
   14:49:59  removed gst-plugins-good        ← swept as an orphan
   ```

   `-Rns` recursed through orca's dependency tree and took gst-plugins-good
   with it, because **nothing held a hard dependency on it** — an optdepend
   does not protect a package from `-Rns`. That is the exact hole the PKGBUILD
   change closes: as a hard `depends` of `filthy-net-deck-bin`, pacman would
   have refused the removal.

   ### WebKitWebProcess SIGABRT on shutdown — upstream, cosmetic, do not chase

   Separate from everything above, and **not** the 19:04 pattern (which was the
   child dying with its aborting parent). Core `28057`, 2026-09-02 22:25:58,
   SIGABRT. Crashing thread bottom-up:

   ```
   #14 main → #13 __libc_start_main → #11 exit    ← already shutting down
   #10 __run_exit_handlers
   #9  libEGL_mesa.so.0                            ← Mesa atexit handler
   #8  drmFreeDevice (libdrm)
   #7..#3 libc malloc internals → #2 abort         ← glibc caught a bad free
   ```

   The process was inside `exit()`; it aborted while cleaning up, not while
   doing work. Thread 28135 shows the race — `__call_tls_dtors` →
   libwebkit2gtk → libEGL_mesa — so WebKit tears down its EGL display in a TLS
   destructor while Mesa's exit handler frees the same DRM device on the main
   thread. Double free, glibc aborts.

   Ruled out: no OOM (12Gi available), nothing in the journal for that window,
   and mesa / libdrm / webkit2gtk-4.1 were all last installed 2026-08-29 — no
   recent update to blame. **The parent `filthy-net-deck` did not crash**: no
   core for it at 22:26 and the window was still up at 22:27. It was the old
   instance exiting on restart.

   Upstream Mesa/WebKit, nothing for FND to fix, no data at risk. Expect it to
   recur on webview teardown; the desktop notification is the only symptom.
   `WEBKIT_DISABLE_DMABUF_RENDERER=1` avoids the EGL path but costs rendering
   performance — not worth trading for a cosmetic notification.

   ### Test suite — FIXED, 786/786 on this box

   The previous entry's diagnosis was wrong: vitest already defaults jsdom to
   `http://localhost:3000`, **not** `about:blank`, so the origin was never
   opaque and `environmentOptions.jsdom.url` fixes nothing.

   Real cause: **Node 26 ships experimental Web Storage**, so `localStorage` is
   a property of Node's own `globalThis` — an accessor that warns and returns
   undefined without `--localstorage-file`. Vitest's jsdom environment copies
   window properties onto that same globalThis but **skips any name already
   present there** unless it is in its hardcoded KEYS list, and `localStorage`
   is not in it (it never had to be). Node's dud accessor wins.

   Fix: `src/test/setupJsdomStorage.ts` re-points both Storage globals at the
   real jsdom window, which is still reachable as `globalThis.jsdom.window`.
   No-ops outside jsdom. This was the stated precondition for Linux CI.

   ### What's left — superseded 2026-09-03 afternoon

   Owner verified in-game and told Grok to ship. The live checklist is the
   **START HERE ship brief** at the top of this file (commit dirty tree →
   version bump with owner → Windows NSIS → Linux pkgver → AUR before site
   copy → macOS dmg roll → Netlify). Do not use this older numbered list;
   several items in it are stale (cog-menu "unverified", macOS `.exe` fix
   "unshipped" — that fix is already on origin as `42f23765`/`f873c3fb`).

   ### 2026-09-03 Linux parity audit (while owner at school run)

   Fixed in the working tree + live Hyprland config:

   - Overlay click-through on a hidden GTK window would abort the process
     the same way toast did. Guarded; applied after `show()`.
   - Proton `Player.log` now follows Steam `libraryfolders.vdf` extra
     libraries, not only `~/.local/share/Steam`.
   - HUD overlay + match-end alert now follow Arena onto
     `special:scratchpad` and raise above Proton (same script as the badge).
   - Linux Rust CI job added so Proton cfg actually compiles.
   - Presence cog is its own window (earlier this session).

   Local 3.4.0 package at `/tmp/fnd-arch-build/` **was** installed (10:11
   overlay-extent, then 10:28 hide-not-destroy). `/usr/bin/filthy-net-deck`
   mtime 2026-09-03 10:28:53. Rebuild after the version bump; do not
   reinstall 3.4.0-1 over a bumped tree.

   Left on purpose / still not Windows-identical:

   - Overlay drag-persist: Wayland `set_position` is a no-op, so saved HUD
     geometry cannot restore; we dock to Arena's top-left each map.
   - GTK/WebKit minimum ~200×200 on the badge — compositor clips; click-steal
     from leftover transparent pixels if clip fails.
   - Overlay click-through itself is still a GTK maybe: we no longer crash,
     but Wayland may not punch clicks through to Arena.
   - Autostart ("Start with PC") not play-tested on Omarchy/uwsm.
   - Fonts: Selawik+Cascadia are user-local, not packaged (Selawik is not in
     extra). Cascadia is now a PKGBUILD optdepend.
   - `always_on_top` / `skip_taskbar` remain Wayland no-ops; Hyprland rules
     cover them.
   - WebKitWebProcess SIGABRT on shutdown: upstream, cosmetic.
   - Overlay latent click-through if `overlayClickThrough=true` *and* the
     window is hidden is fixed in the 10:28 binary (Linux also hides the
     Settings toggle).

   ### Trap that cost real time — `sync.ts` is invisible to grep

   `src/services/cloud/sync.ts` contains **literal control bytes** (NUL and
   0x1F) at line 604, inside a display-name validation regex. `file` reports
   it as `data`, and plain `grep` returns **exit 1, no output** — a silent
   false negative on a 700-line core file, not even a "binary file matches"
   notice. Use `grep -a` or ripgrep. Worth fixing with escape sequences.

   ### Machine-local, outside git — survives reboot, but nothing backs it up

   - `~/.config/hypr/looknfeel.lua` — FND window rules (overlay/alert/badge)
   - `~/.config/fontconfig/conf.d/60-filthy-net-deck.conf` — Selawik for
     Segoe UI, real Cascadia Code. Do not remove; `--font-mono` silently
     becomes proportional without it.
   - ~~`~/.local/bin/filthy-net-deck` + its `.desktop`~~ — **removed.** The
     pacman package owns `/usr/bin/filthy-net-deck` now.
   - `~/.tauri/` — signing keys
   - `~/.config/systemd/user/omarchy-crash-watch.service.d/ignore-webkit.conf`
     — mutes Omarchy's "Process crashed: WebKitWebProcess" banner. Machine
     local on purpose.

   Owner's app prefs of note: `fullscreen = true` (so the Hyprland
   1160x690 size rule is correctly moot), `defaultPage = daily`,
   `notifyMatchEnd = true`, `overlayClickThrough = false`.

1. **Handed back to Claude. Grok is done. Full v3.4.0 deploy pipeline is live.**
   *(Historical — 2026-09-02 Windows box wrap. Today's job is entry 0 at the top.)*

   **Picked up by: Claude.** Owner is routing the next question to Claude
   (Omarchy installation — not specified here; wait for the owner to ask).
   Grok finished the release on the Windows box and is **not** continuing.

   ### ▶ If you are the agent on the OMARCHY box, start here

   Read **`docs/TWO-MACHINE-WORKFLOW.md`** and work through it *with the owner*.

   It is seven open questions about maintaining FND from two operating systems,
   written by Claude on the Windows box on 2026-09-02. **It is explicitly NOT a
   list of facts** — the owner has already said parts of it are wrong (notably
   item 1: they have already produced Tauri/NSIS Windows builds from Linux).
   Each item carries a confidence level and a command to check it. Verify, then
   decide with the owner, then edit the file in place and delete what is
   resolved. Fold anything durable into `AGENTS.md` and delete the file.

   The one item I would not skip is **item 2**: `ci.yml` runs its Rust job on
   `windows-latest` only, so the `#[cfg(target_os = "linux")]` Proton log code
   is compiled by no CI job at all.

   Owner message, 2026-09-02, to transmit verbatim in intent:

   - Grok is done. Great work, stop.
   - The **full deploy pipeline is complete** — do not rebuild, re-sign, or
     re-tag v3.4.0.
   - Owner is **running the round-trip test now** on Windows (Check for
     updates → Update & restart, then cloud toggle on, then upload). They
     will **report the result back to Claude**, including what happens after
     the update and the match upload.
   - Owner also has **something to ask Claude about the Omarchy installation**.
     That is the next product question. Do not invent work while waiting.

   HEAD at handoff: `89bb78c` *docs: verify v3.4.0 live on Netlify*
   (this wrap is the next commit). Tag `v3.4.0`. `main` == `origin/main`
   after this push — **pull on Omarchy before doing anything**, the old
   `08f2c72` hash is gone (rebased).

   | Thing | State |
   |---|---|
   | Supabase migration | ✅ applied to the live project by the owner 2026-09-02 |
   | Source + version bump to 3.4.0 | ✅ `7a12d4f` (rebased onto origin; i18n homepage underneath) |
   | Site copy, OG card, version.json ×2 | ✅ live |
   | Homepage i18n (`sync.title` / `sync.body` in 7 catalogs) | ✅ live; `es.json` serves `Dos PCs, un historial` |
   | Signed Windows build | ✅ NSIS 7,882,406 bytes, updater `.sig` 428 bytes |
   | Live `/downloads/Filthy-Net-Deck-Setup-3.4.0.exe` | ✅ 200, 7,882,406 bytes, both hosts |
   | Live `/updater/latest.json` | ✅ 3.4.0, signature matches the `.sig` file verbatim |
   | Pushed / tagged | ✅ `origin/main` + tag `v3.4.0` |
   | macOS CI | ✅ run 33611379291, 9m36s, dmg attached to the GH Release |
   | macOS dmg on the homepage | ✅ live 200, 22,772,864 bytes, both hosts. sha256 `5b6ae26b…3c39e0` |
   | In-app Update & restart | ⏳ **owner is doing this now** on the Windows 3.3.1 install |
   | Cross-device round trip against live Supabase | ⏳ **owner is doing this now** — report comes back to Claude |

   ### ⚠️ Do not treat an empty Omarchy Stats page as a regression yet

   The authenticated round trip has still never been observed. Tests cover
   merge / parser / deck rebuild / privacy allowlist / homepage keys —
   **778 passing**, 94 files. The table is live (exists, denies anon with
   `42501` like `shared_matches`). What has *not* been proven is a signed-in
   3.4.0 client uploading and a second machine restoring.

   **Order the owner is following — empty restore first looks like the
   original bug:**
   1. Windows: Check for updates → Update & restart (or install 3.4.0).
   2. Cloud toggle **on**. Upload is background, **capped at 500 matches
      per launch** — a long history may need two launches.
   3. *Then* Omarchy sign-in. History and deck library should appear.

   Owner will tell Claude what actually happened. Until that report, do not
   start a "sync is still broken" investigation.

   ### What Claude should do

   1. **Wait for the owner.** First question is the Omarchy installation.
      Second is the round-trip report. Do not invent work. Do not bump.
   2. Pull `origin/main` on Omarchy before building or installing anything
      there — this wrap exists so that clone can see the live 3.4.0 state.
   3. Do not undo the three design calls in § below without reading
      `docs/BACKEND-PHASE-2.md` §9.

   ### What v3.4.0 actually is

   Owner moved between the two boxes, signed in, and found an empty Stats page.
   **Not a regression — the download half of sync was never built.**
   `shared_matches` had one upsert and one delete in the whole client and *no
   select*; uploads have worked since v2.7.6 and nothing ever read them back.
   Decks were empty for the same root cause: a deck is match history grouped by
   list, and cloud decks only ever filled gaps in matches you already had locally.

   New `match_backup` table — **not** a widening of `shared_matches`, which is
   Standard/Pioneer-only and drops the queue, deck name and per-game detail.
   Full post-mortem and every design call: **`docs/BACKEND-PHASE-2.md` §9.**

   Three things not to undo without reading that section first:

   - **Opponent fields are absent from the backup by choice** (`opponentName`,
     `opponentSeen`, `opponentBasics`, `opponentPlatform`). Owner was offered the
     fidelity trade and kept the rule. Restored matches show your side only, and
     the UI says so.
   - **`match_backup.match_id` is a salted sha256, not Arena's id** — privacy.html
     §3 claims that unconditionally. Consequence: a restored match carries the
     digest as its `matchId`, so the client hashes its **local** ids before asking
     "do I have this one?". Remove that and every machine restores its own backup
     and doubles its history.
   - **`trackerMatches` is now derived** from `trackerLocal` + `restoredMatches`.
     The 12s poll compares against `trackerLocal` or it re-sets forever, and
     `onStatus` counts `trackerLocal` against Rust's `matchesRecorded` or every
     status event fires a full re-pull.

   ### Verified on Windows this session

   - Source rebased onto `origin/main` (i18n homepage + radar). Conflicts were
     `handoff.md` and `website/index.html` only — kept origin's `data-i18n`
     markup and bumped the version spans to 3.4.0. New keys `sync.title` /
     `sync.body` added to all seven catalogs.
   - `npx tsc --noEmit` · `npx eslint src pipeline --max-warnings 0` ·
     `cargo clippy --all-targets -- -D warnings` · `npm run build` — all clean
     (from the source session)
   - `npm test` after rebase → 94 files, **778 tests pass** (755 + 23 site i18n)
   - Signed `npm run tauri:build` on Windows: NSIS + updater `.sig` written.
     `latest.json` signature equals the `.sig` file verbatim.
   - OG card regenerated and eyeballed: badge reads `NEW · v3.4.0 · CROSS-DEVICE SYNC`
   - Both website pages re-parsed in a browser — new privacy field table (10 rows)
     and the new homepage card both land in the right place
   - `AGENTS.md` payload rule discharged: README + index.html + privacy.html all
     updated, `PRIVACY_LASTMOD` bumped to 2026-09-02. Also fixed an orphaned
     `| Friend codes |` row in README that had escaped its table.

1a. **2026-09-01 (night) — Linux/Omarchy box made to look like Windows.
    IN PROGRESS. Resume here in the morning.**

    Owner's ask: *"perfect the Linux version on my machine — look and feel
    exactly as it would on Windows."* Explicitly **local-only**: not shipped,
    not marketed, no version bump, no installer, no updater. Linux stays off
    the marketing site. v3.3.1 remains live and correct.

    ### ⛔ FIRST THING TOMORROW — the overlay is blocked on an Arena toggle

    **Arena's Detailed Logs are OFF in the Proton prefix.** Confirmed, not
    suspected (the old note in §3 guessed; this is measured):

    ```
    Player.log:35   DETAILED LOGS: DISABLED
    GreToClientEvent / MatchGameRoomStateChangedEvent /
    ClientToMatchServiceMessage / GameStateMessage   → 0 occurrences
    ```

    Log: `~/.local/share/Steam/steamapps/compatdata/2141910/pfx/drive_c/users/steamuser/AppData/LocalLow/Wizards Of The Coast/MTGA/Player.log`

    The overlay only ever appears via `show_for_match()`, which needs a parsed
    match start. There is **no preview/test affordance** — the tray only has an
    enable/disable check item. So until this is on, the in-game HUD cannot be
    seen at all on this box.

    **Owner action (inside Arena, agent cannot do it):** Options → Account →
    **Detailed Logs (Plugin Support)** → restart Arena → play one ranked game.
    Then the live-overlay checks below can finally run.

    ### Done and verified this session

    1. **Fonts — the big one.** The app asks for `"Segoe UI"` and
       `"Cascadia Code"`. Neither exists on Linux, and **fontconfig never
       fails a lookup**, so it answered *both* with Liberation Sans and the
       later entries in each CSS stack were never consulted. Measured proof:
       the mono and sans stacks returned byte-identical widths (88.98px).
       Practical damage: `--font-mono` resolved to a **proportional** face, so
       `.card-list` decklists and `.overlay-clock` lost column alignment.
       Fixed **outside the repo** (see the machine-local inventory in §3).

    2. **`user-select` was being discarded.** WebKitGTK 2.52 only understands
       `-webkit-user-select` and drops the unprefixed property at parse time.
       So `body { user-select: none }` never applied — the whole app was
       drag-selectable like a web page — and `.friend-code { user-select: all }`
       (click-to-select the code) was dead. **This is the only repo change.**

    3. **The window — this was the visible "hot mess".** Hyprland tiled the
       main window into a half-screen column (581×700), ignoring Tauri's
       1280×860 request and its declared 960px minimum. Below that minimum the
       layout collapses: Set Radar wraps into overlapping text, a horizontal
       scrollbar appears, the sidebar eats half the width. Fixed with a
       Hyprland rule (float + centre + 1160×690).

    4. **Overlay rendering already matches Windows.** Rendered the real route
       (`/?demo#/overlay`, and `&phase=ended`) in WebKitGTK vs Chromium: live
       HUD and post-match summary match. Transparency verified by replicating
       what Tauri's `transparent: true` does on Linux (RGBA visual +
       transparent webview background) — composites cleanly, rounded corners
       and border glow intact, no console errors. The HUD clock was fixed by
       the font work above.

    ### Two traps — do not re-walk these

    - **`GDK_SCALE=2` is a red herring.** `~/.config/hypr/monitors.lua` sets it
      deliberately (GTK 3 has no fractional scaling) against a 1.6 monitor
      scale. I assumed the webview laid out at the GTK scale and added an
      `FND_UI_ZOOM` lever in `src-tauri/` to compensate. **Measuring the live
      window against a known-width render disproved it** — WebKitGTK 2.52
      honours the 1.6 fractional scale, so the zoom made text ~28% too small.
      **The Rust change was fully reverted; `src-tauri/` is untouched.** Do not
      reintroduce it. CSS px == Hyprland logical px on this box.
    - **A short snapshot settle looks like a missing feature.** The "Land n%"
      chip appeared absent in WebKitGTK at a 6s settle and looked like a real
      bug; at 14s it renders identically to Chromium. Wait ~12s+ before judging
      the HUD.

    ### Verified NON-issues — don't spend time here

    WebKitGTK 2.52 supports `backdrop-filter` (unprefixed), `color-mix`,
    `:has()`, `aspect-ratio`, `position: sticky`, `oklch`, `text-wrap`,
    `content-visibility`, `appearance`, `::-webkit-scrollbar`, `color-scheme`.
    Probed directly with `CSS.supports` in the app's own engine.

    ### Still unverified — needs the live match

    All window-manager behaviour, not rendering:
    - always-on-top over Arena · click-through (`set_ignore_cursor_events`)
    - auto-hide at match end · companion surviving Arena quit
    - first-match chooser inside the real overlay webview
    - Proton process-name vs `MTGA.exe` path (badge / HUD show)

    **Wayland caveats to expect:** Tauri's `always_on_top` and `skip_taskbar`
    are **no-ops on Wayland** — no protocol lets a client raise itself.
    Hyprland's `pin` (already in the rule) is the on-top equivalent.
    Exclusive-fullscreen Arena will still cover the HUD: **borderless
    windowed is required.** The Omarchy bar may list the HUD as a window.

    ### Repo state — uncommitted, nothing pushed

    ```
     M src/index.css      # +5 lines: -webkit-user-select aliases
    ```

    `npx tsc --noEmit` clean. **Pre-existing, NOT caused by this work:**
    19 tests fail in `arenaCards.test.ts` / `arenaMeta.test.ts` —
    `localStorage` is undefined (jsdom environment). Confirmed identical with
    the CSS change stashed. §0 records 723/723 passing on Windows (node
    24.13.1); this box is node 26.7.0 / jsdom 29, and the suite is now 746
    tests, so this arrived with newer tests or the newer toolchain. Worth a
    look, but it is not from the Linux work.

    ### Known cosmetic gap, deliberately left

    `.friend-code`, `.settings-kbd` and `.clinic-paste-input` lead their stack
    with `ui-monospace`, which WebKit maps to its default fixed font (JetBrains
    Mono) while Windows gets Cascadia Code. Monospace either way — a different
    face in three small places. Fixing it means touching shared CSS for a
    cosmetic difference; owner has not asked.

    ### Rebuild + reinstall the local binary

    ```bash
    npm run tauri:build -- --no-bundle
    install -m755 src-tauri/target/release/filthy-net-deck ~/.local/bin/filthy-net-deck
    ```

    ⚠️ Kill the running app **before** `install` — overwriting the binary under
    a live process segfaults its `WebKitWebProcess` and fires an Omarchy
    "Process crashed" notification. That is the install cycle, **not an app
    bug**: a graceful quit produces no core dump (verified, dump count
    unchanged). Use `pkill -x filthy-net-deck` — a `pkill -f` pattern that
    matches the agent's own command line kills the shell (exit 144).

2. **2026-09-01 (later) — Windows box brought up to date. No product change.**

   The owner's **Windows** machine was 33 commits behind on v3.2.0 while the
   site served v3.3.1. Fast-forwarded to `5baca63`; `main` == `origin/main`.
   **Nothing was built, bumped, signed or released.** v3.3.1 stays live and
   correct. This entry is a machine-sync record, not a release.

   Verified on Windows after the pull:
   - `npx tsc --noEmit` clean · `npm test` → 92 files, **723 tests, all pass**
   - node 24.13.1 · npm 11.8.0 · cargo + rustc 1.96.1 all on PATH
   - no `npm install` needed — the only dependency diff was the version string

   ### ⚠️ A local-only stash on the Windows box — will NOT reach this file's readers
   That working tree had **uncommitted v3.2.0-era `handoff.md` notes** (the
   "REMIND THE OWNER" block) which collided with this file on pull. They were
   stashed, not discarded: `stash@{0}`, message begins "v3.2.0-era handoff.md
   notes". **A stash is local — it is invisible from the Linux box and dies
   with that clone.** Everything still-live from it is transcribed here, so the
   stash is safe to drop.

   Four of its five parked items already survive in this file (cleanup SQL,
   untracked-format game, key rotation, OG card). The fifth did not:

   **Lost: the X format poll.** The draft lived in `x-post-v3.2.0.md`, which
   was never committed and no longer exists in any tree — **the option text is
   not recoverable.** What survives of the intent: it was deliberately held
   back a couple of days after the 2026-08-27 launch post so the two would not
   compete for engagement, and it must **keep a "Keep it focused — no" opt-out
   option, because without one the result is not a mandate.** Rewrite from
   scratch if the owner still wants it.

   ### Drafted this session, NOT posted — owner posts, no agent posts
   X post announcing the v3.3.0 languages. 220/280 X-weighted chars (ja/ko
   count double):

   > Eight languages. Done properly.
   >
   > English · Español · Français · Deutsch · Italiano · Português (BR) · 日本語 · 한국어
   >
   > Exactly the lineup Arena ships. FND follows your system language on its own.
   >
   > filthy-net-deck.com

   Suggested honest reply in-thread — coverage is **336 of 341 strings**; long
   Help bodies, some Settings and Climb/Stats copy are still English, and the
   marketing site is not translated at all:

   > Honest note: the app is ~98% translated. A few long Help pages and some
   > Stats copy are still English, and the site itself isn't translated yet.
   > Working on it — tell me if you hit a rough edge in your language.

   ⚠️ **Accuracy note for any future i18n copy:** the app follows the
   **OS/system** language — `detectSystemLocale()` reads `navigator.languages`
   — **not** the Arena client. The eight-language *lineup* matches Arena's
   client languages; the detection does not. Do not write "follows your Arena
   client". Settings can also lock a catalog instead of following the system.

   Next session: wait for the owner. Do not invent work. Do not bump.

3. **Marketing site is multi-language. LIVE 2026-09-01. No version bump.**

   Shipped and verified on production. Next session: wait for the owner.
   Do not invent work. Do not bump. Do not re-translate.

   Owner asked for the homepage to follow the app's Arena locales. Site
   only — **no app change, no installer, no updater, no version bump.**
   `website/` is served straight from `main`, so the push published it.
   Source `d96b7411`, accuracy fix `9f5397c0`.

   Same eight locales as the app (`src/i18n/locales.ts`): en, es, fr, de,
   it, pt-BR, ja, ko. A discreet globe pill in the nav, between Suggest /
   Report and Download, opens a menu of native names.

   How it works — **English is not a catalog.** The English copy stays
   inline in `website/index.html`, which remains the hand-edited master;
   `website/i18n/i18n.js` snapshots it on boot and uses it as the fallback
   for every missing key. So editing English copy is still a one-file
   change, and a half-translated catalog degrades per string.

   - `data-i18n="key"` → innerHTML · `data-i18n-label` → aria-label ·
     `data-i18n-title` → title. 114 keys.
   - `website/i18n/<locale>.json` — one per non-English locale.
   - First visit follows `navigator.languages` (same folding as the app:
     `pt`/`pt-PT` → pt-BR, any `es-*` → es, unknown → en) and is **not**
     persisted. Choosing from the menu persists to
     `localStorage["fnd.site.locale"]` and wins from then on.
   - `<head>` starts the catalog fetch during parse so a non-English
     visitor does not get a flash of English.

   **Untranslated on purpose** (same policy as the app): card names, deck
   names, Bo1/Bo3, Standard/Pioneer, the version string, download hrefs.

   **The version is not in the catalogs.** `page.title` writes `{version}`
   and the runtime substitutes it from the English `<title>` — so the
   release checklist keeps bumping the version in `index.html` only, and
   it cannot go stale in seven translated copies.

   Guard: `pipeline/site-i18n.test.mjs` (23 tests) fails if a key is added
   or renamed in `index.html` without every catalog following, if a
   catalog carries a stale key, or if a version literal lands in a title.
   **A new `data-i18n` key without eight catalog entries is a red CI.**

   Verified headless (Chromium via playwright, `/usr/bin/chromium`) across
   all eight locales: auto-detect, toggle, persistence across reload,
   fallback to English when a catalog 404s, no console errors, and nav
   fitting at 320–1280px in the longest-label locales.

   Layout changes this needed: CJK hero sizing (`汚くネットデッキ。` was
   breaking mid-word), and the nav gap tightened at ≤700px with
   Suggest / Report dropped at ≤560px — the language pill costs ~55px in
   a nav that previously fitted 390px exactly.

   Not translated: `privacy.html`, `feedback.html`, `status.html`,
   `meta-web/`. `privacy.html` is deliberate — AGENTS.md binds it to the
   real upload allowlist, and seven more copies is seven more places for
   the payload description to drift. `feedback.html` is the one an owner
   might want next: a non-English visitor clicking Suggest / Report from
   the nav lands on an English page.

   ### Verified live 2026-09-01 (production, not localhost)
   - `/i18n/{es,fr,de,it,pt-BR,ja,ko}.json` → 200, `application/json`
   - `/i18n/i18n.js` → 200; homepage carries 111 `data-i18n` attributes,
     `#lang-switch`, and the `__fndI18nReq` head preflight
   - all 8 locales auto-detect on `https://filthy-net-deck.com/`
     (incl. `pt-PT` folding to pt-BR), toggle switches, choice persists
     across reload, no console errors
   - translated `<title>` keeps `v3.3.1` via the `{version}` placeholder
   - Bo1 / Standard / card names still untranslated; Windows download
     href unchanged
   - `version.json` and `updater/latest.json` still `3.3.1` — this
     release touched **no** app channel

   ### The one correction worth remembering
   The feature card said "the in-app UI follows Arena". It does not —
   `detectSystemLocale()` reads `navigator.languages`, so the app follows
   the **OS**; only the eight-language lineup is Arena's. The claim
   predated this work in English but had just been translated seven times,
   so it was about to ship wrong in eight languages. Fixed in `9f5397c0`.
   This is exactly what the ⚠️ note in item 0 was warning about — read it
   before writing any new i18n copy.

   ### Pre-existing, NOT caused by this work
   `npm test` is red on `main`: 19 failures in
   `src/services/arenaCards.test.ts` and `arenaMeta.test.ts`. Confirmed by
   stashing — they fail at `02d921fc` too. Cause is one line each: both
   use `localStorage` but the files lack the
   `// @vitest-environment jsdom` pragma that `vitest.config.ts` expects
   (`environment: "node"` by default). Not fixed — out of scope for a
   marketing-site change, and it is the owner's call whether the fix is
   the pragma or moving the storage behind a guard.

4. **v3.3.1 is live. 2026-09-01 session wrapped. Do not rebuild.**

   Owner confirmed end-to-end and will tell the friend to Check for
   updates. Next session: wait for the owner. Do not invent work.
   Do not bump.

   This session: two friend-reported regressions + the CI mail they
   caused. Source `20fde374`, Windows NSIS + updater in that commit,
   macOS dmg rolled `08c4152c`, clippy gate `16f54031`.

   1. **Arena import of rooms.** `4 Unholy Annex` is rejected; Arena
      wants `4 Unholy Annex // Ritual Chamber`. v0.23.0 stripped every
      ` // ` name — right for MDFCs/adventures, **wrong for rooms**
      (Scryfall `layout: split`, same as Fire // Ice). Keep both faces
      for split/rooms; still strip adventure / transform / modal_dfc.
   2. **`Card 81181` in the overlay.** Unfinity Swamp (Adam Paquette).
      `/cards/arena/81181` 404s; UNF is 2022 so the 180-day gap window
      never saw it. Evergreen `unf` + a sweep of every unlinked basic
      land. 81181 publishes as Swamp with art.
   3. **GitHub "Run failed: CI - main" mail.** Windows clippy `-D warnings`
      treated the Linux-only Proton helper as dead code, so every main
      push after `9148c48f` emailed the owner. Gated to Linux + `cfg(test)`.
      Latest CI on `main` is green (`16f54031`).

   Verified live 2026-09-01:
   - `https://filthy-net-deck.com/version.json` → `3.3.1`
   - `https://filthy-net-deck.com/updater/latest.json` → `3.3.1` (sig 428 bytes)
   - Setup-3.3.1.exe → 200, 7 850 500 bytes
   - Filthy-Net-Deck-3.3.1-universal.dmg → 200, 22 666 785 bytes
     (sha256 `8250f59f…934a0`, GH Release + Netlify)
   - homepage buttons + `og-image.png?v=3.3.1`
   - `meta/arena-names.json` 1602 grpIds; `81181` is Swamp
   - Mono-Black Demons import is `4 Unholy Annex // Ritual Chamber`
   - downloads = current + 1 (3.3.1 + 3.3.0, Windows and dmg)

   Friend path: in-app **Check for updates → Update & restart**. Overlay
   names for Unfinity basics already work on 3.3.0 via the live gap map;
   in-app Arena import of rooms needs 3.3.1.

   Do **not** sneak in: silent autostart-on · extra nav items · ripping
   out the library tracker · flipping overlay default · rotating the
   signing key in the same commit as a release.
   (“Translating the marketing site” left this list on 2026-09-01 — the
   owner asked for it; see item 0b.)

   Owner leftovers (not blockers):
   1. In-app **Check for updates** on an installed 3.2.0 — *Update & restart*.
   2. Link-share preview of the OG card (`?v=3.3.1`).
   3. Reply to Shane — draft below still refers to 3.2.0 deck-library;
      edit if sending now (3.3.1 is rooms import + Unfinity basics).
   4. **Rotate the signing key** when convenient (passphrase was pasted
      into a chat transcript on 2026-08-27). Key id `67FCA9900F523D49`.

5. **v3.3.0 is live. 2026-09-01 session wrapped. Historical.**

   Owner confirmed the Linux white-`<select>` fix looks perfect and will
   keep testing. Next session: wait for the owner. Do not invent work.
   Do not bump.

   This session (`21f10a42`): WebKitGTK was painting Adwaita-light native
   combos under foam text because the dark page never declared
   `color-scheme: dark`. Opted the page into dark/light, stripped native
   appearance, painted every `<select>` with tokens + chevron. Rebuilt
   and installed over `~/.local/bin/filthy-net-deck`. No version bump —
   Linux is not marketed. Windows/macOS still 3.3.0 until the next cut
   (the CSS will ride along then).

   Owner leftovers unchanged (not blockers): Check for updates on an
   installed 3.2.0; OG share preview `?v=3.3.0`; Shane reply; rotate
   signing key `67FCA9900F523D49`.

6. **v3.3.0 was shipped 2026-08-31. Historical. Do not rebuild.**

   Shipped this session: overlay companion + quiet HUD + autostart ask +
   Arena-language i18n (source `30308a45`, installers `aa26eefc`). Signed
   NSIS from this Linux box; macOS dmg rolled from the GH Release. Linux
   local install for owner testing (`9148c48f`) — not marketed.

   Next session: wait for the owner. Do not invent work. Do not bump.

   Verified 2026-08-31 after `aa26eefc` Netlify deploy:
   - `https://filthy-net-deck.com/version.json` → `3.3.0`
   - `https://filthy-net-deck.com/updater/latest.json` → `3.3.0` (sig 428 bytes matches the `.sig`)
   - Setup-3.3.0.exe → 200, 7 804 141 bytes
   - Filthy-Net-Deck-3.3.0-universal.dmg → 200, 22 583 281 bytes
     (sha256 `5b36f7c9…70f0`, GH Release + Netlify)
   - homepage buttons + `og-image.png?v=3.3.0` (no leftover 3.2.0 installer links)
   - downloads = current + 1 (3.3.0 + 3.2.0)

   Overlay companion + quiet HUD + autostart ask + Arena-language i18n
   shipped as **3.3.0**. Tag `v3.3.0` already exists (source cut). Do not
   bump. Do not rebuild the Windows NSIS unless the updater signature is
   wrong on the live `latest.json`.

   Ticket + implementation log:
   **`docs/FRIEND-FEEDBACK-OVERLAY-IA.md`**.

   ### What shipped
   - Overlay vs **companion window** — same webview, not a fourth renderer.
     Companion: not always-on-top, on the taskbar, opaque, close button,
     survives match end and Arena quit until the user closes it.
   - Quiet collapsed HUD: clock · turn · **session** W–L · **Land n%**
     (next-draw) · archetype + **confidence**. Lists stay behind ▾.
   - First overlay appearance: “HUD over Arena” vs “Normal window”.
     Default stays overlay.
   - Set Radar pulse persist-dismiss; Update **Later** persists;
     deck-to-beat `{format} meta · BO1`.
   - P2 autostart ask (one-shot after Help tour — not silent-on).
   - i18n: en, es, fr, de, it, pt-BR, ja, ko. Remaining English: long
     Help bodies, some Settings paragraphs, Climb/Stats inner copy.
     Marketing site translated separately on 2026-09-01 — item 0b.

   ### Signed Windows build on this Linux box (STALE since 2026-12-07: toolchain and old key gone; see the v3.9.17 entry at the top)
   Key id `67FCA9900F523D49` — `~/.tauri/filthy-net-deck.key` (copied from
   Temple 1TB `Users/Temple Lodge/.tauri/`, mode 600). Never commit it.
   Password file is `~/.tauri/filthy-net-deck-key-password.txt`.

   ```bash
   export PATH="$HOME/bin:/home/lonefox/tools/llvm-mingw/bin:$HOME/.cargo/bin:$PATH"
   export NSISDIR=/home/lonefox/tools/nsis/usr/share/nsis
   export XWIN_CACHE_DIR=$HOME/.xwin
   export TAURI_SIGNING_PRIVATE_KEY=$HOME/.tauri/filthy-net-deck.key
   export TAURI_SIGNING_PRIVATE_KEY_PASSWORD="$(cat $HOME/.tauri/filthy-net-deck-key-password.txt)"
   npm run tauri:build -- --bundles nsis --runner cargo-xwin --target x86_64-pc-windows-msvc
   ```

   Output: `src-tauri/target/x86_64-pc-windows-msvc/release/bundle/nsis/Filthy Net Deck_<ver>_x64-setup.exe` + `.sig`.
   Tauri will warn that **Authenticode** signing is Windows-only — ignore
   that; the updater minisign `.sig` is what `latest.json` needs.
   `~/bin/makensis` wraps the extracted NSIS 3.08 and sets `NSISDIR`.

   ### Linux local install (this Omarchy box — not marketed)

   Arena is on Steam Proton (app 2141910). The tracker now finds
   `Player.log` under the Proton prefix. Installed for the owner only:

   - binary: `~/.local/bin/filthy-net-deck` (rebuild: `npm run tauri:build -- --no-bundle` then `install` over that path)
   - launcher: `~/.local/share/applications/filthy-net-deck.desktop`
   - HUD Hyprland rule: overlay title float+pin in `~/.config/hypr/looknfeel.lua`
   - WebKitGTK native-select theming (`21f10a42`) is in this local binary.
     Owner confirmed Settings dropdowns 2026-09-01.

   #### Machine-local "look like Windows" setup — 2026-09-01 night, NOT in git

   None of this is version-controlled. It lives only on this box, so it dies
   with a reinstall and no other Linux user gets it. See §00 for the reasoning.

   - **Fonts** — `~/.local/share/fonts/`
     - `selawik/*.ttf` — Microsoft's open, **metric-compatible stand-in for
       Segoe UI** (5 weights, from the `microsoft/Selawik` 1.01 GitHub
       release). Segoe UI itself is proprietary and cannot be bundled.
     - `cascadia/*.ttf` — the real **Cascadia Code + Mono** (SIL OFL),
       extracted from the Arch `ttf-cascadia-code` package without root
       (`pacman -Sp` for the mirror URL → `bsdtar -xf` → `install`).
       The upstream GitHub release zip is 150 MB and downloads at ~40 KB/s;
       do not use it.
   - **fontconfig** — `~/.config/fontconfig/conf.d/60-filthy-net-deck.conf`
     Maps `Segoe UI` → Selawik, `Consolas` → Cascadia Code, plus
     `Segoe UI Variable/Emoji`. Without this fontconfig substitutes Liberation
     Sans for **every** missing Windows family and the CSS fallback chain is
     never reached. Run `fc-cache -f` after changes; verify with
     `fc-match "Segoe UI"` and `fc-match "Cascadia Code"`.
   - **Hyprland** — `~/.config/hypr/looknfeel.lua` (backup `.bak.<epoch>`
     alongside). Two rules added next to the existing overlay rule:
     main window `float + center + size 1160×690` (matched by class **and**
     title so it cannot catch the HUD), and the "Filthy Net Deck — Running"
     presence badge `float + pin + no_initial_focus`.
     Validate any edit with `hyprctl reload && hyprctl configerrors`.
   - **Cleared:** `~/.config/com.filthynetdeck.desktop/.window-state.json` —
     it had the 200×200 presence badge saved as `maximized: true`.
   - The launcher is **unchanged** (an `FND_UI_ZOOM` experiment was reverted;
     see the §00 traps).

   To check the whole font chain quickly:
   `fc-match "Segoe UI"` → Selawik · `fc-match "Cascadia Code"` → Cascadia Code.

   Do **not** add Linux to the marketing site. Exclusive-fullscreen Arena
   will cover the HUD — use borderless windowed. Detailed Logs were
   **disabled** in the Proton `Player.log` last we looked; same Arena
   account toggle as Windows.

   ### Not live-tested with a real match on Linux
   Overlay auto-hide after match end; companion staying up after match /
   Arena quit; first-match chooser inside the real overlay webview;
   Proton process-name vs `MTGA.exe` path (badge / HUD show).

   ### Do not sneak in
   Silent autostart-on · extra nav items · ripping out the library
   tracker · flipping overlay default for existing users · notification
   centre · P2 autostart installer checkbox · rotating the signing key in
   the same commit as a release. (The marketing site was deliberately left
   English here; the owner asked for it on 2026-09-01 — item 0b.)

   ### Owner leftovers (not blockers)
   1. In-app **Check for updates** on an installed 3.2.0 — *Update & restart*.
   2. Link-share preview of the OG card (`?v=3.3.0`).
   3. Reply to Shane — draft below still refers to 3.2.0 deck-library;
      edit if sending now (3.3.0 is overlay/companion + i18n).
   4. **Rotate the signing key** when convenient (passphrase was pasted
      into a chat transcript on 2026-08-27). Key id `67FCA9900F523D49`.

1. **v3.2.0 was shipped 2026-08-27. Historical. Do not rebuild.**

   Grok wrapped Claude session `d46b6234` on 2026-08-27: rebased onto
   `origin/main`, signed Windows build, pushed `e695e79` + tag `v3.2.0`,
   then rolled the dmg in `b4a9b95`.

   ### Verified live
   - `https://filthy-net-deck.com/version.json` → `3.2.0`
   - `https://filthy-net-deck.com/updater/latest.json` → `3.2.0`
   - Setup-3.2.0.exe → 200, 7 574 959 bytes
   - Filthy-Net-Deck-3.2.0-universal.dmg → 200, 22 125 807 bytes
     (sha256 `5afe08f7…30da9b`, GH Release + Netlify)
   - downloads = current + 1 (3.2.0 + 3.1.9, Windows and dmg)
   - Migration 10 already applied — do not re-run.

   ⚠️ Signing passphrase was pasted into a chat transcript on 2026-08-27.
   **Rotate the signing key** when convenient (key id `67FCA9900F523D49`).

   ### Owner leftovers (not blockers, not for an agent to invent)
   1. In-app **Check for updates** on an installed 3.1.9 — *Update & restart*,
      not a browser download. Needs the running desktop app.
   2. Link-share preview of the OG card (`?v=3.2.0`).
   3. Reply to Shane — draft below. Edit the sign-off, then send. Both
      platforms are downloadable.

   ### Deliberately NOT part of this release
   - `supabase/maintenance/20260827_shared_matches_format_cleanup.sql` — run it
     **weeks later**, after users have updated and their decks have re-synced
     under true formats. Read-only diagnostic first. Not urgent: the rollup
     reads a 30-day window and fully rewrites itself, so the published numbers
     clean themselves once updated clients stop sending bad rows.
   - **Brawl commanders** — unresolved, needs a real log. See the open-question
     section below. Do not guess at a field name.

   ### Open question still unanswered
   - Add the signed-build command as `npm run release:build` in `package.json`
     so it is one memorable command per release? Not added in v3.2.0.

2. **Beta-tester feedback on the marketing site.** Owner will collect
   reports and pick this up later. Do not redesign the hero unless they
   ask — the live fan (Standard/Pioneer × Bo1/Bo3) is the chosen treatment.
3. Web-platform plan is `docs/WEB-PLATFORM.md`. Do not start `/matchups` on
   the site until gate G2 trips (a real `n ≥ 30` crowd cell).
4. Suggest / Report is live (site + app). FormSubmit is already
   activated for `ston3d4pe@gmail.com`. Leave it alone unless mail stops.

## Reply to Shane — send after v3.2.0 is live

`shane@coinz.org`, the reporter of both this ticket and the v3.1.9 basic-lands
one. Kept here because the only other copy was in a session scratchpad that does
not survive the handover. Owner should edit the sign-off. **Do not send before
the build is downloadable** — it says the feature has shipped.

> **Subject:** Re: Deck library across formats — yes, and you found a bug
>
> Shane,
>
> Second good ticket in a row. Short answer: most of this already exists, one
> part of it was quietly broken, and the missing piece is now built.
>
> **What's already there.** FND doesn't just read match results out of
> `Player.log` — it pulls the *decklist Arena registers* at the start of every
> match. That's already format-agnostic: your Historic, Timeless and Brawl games
> have been recorded the whole time, same as Standard. They're in **My Stats →
> Your decks**, each with version history (every time you swap cards, that's a
> new build, with a card-by-card diff and the win rate of each) and a **Copy
> decklist** button that gives you Arena import text.
>
> So the library exists. What it lacked was the two things that make it useful
> to you specifically.
>
> **The bug you surfaced.** FND worked out a match's format by looking for
> `"ladder"` in Arena's queue id. `Historic_Ladder` contains `"ladder"`. So did
> `Alchemy_Ladder` and `Timeless_Ladder`, and `Brawl` fell through to the
> default. Every one of them was being filed as **Standard**. Your Historic
> decks were being backed up with a "standard" label, and Historic games were
> being counted in the community Standard matchup data. Both fixed: decks now
> carry the format they were actually played in, and matches from formats FND
> doesn't cover are no longer uploaded to the community numbers at all.
>
> **What's new.** A single **Export decklists** button in My Stats. It writes
> your entire deck library to a folder in Downloads — one `.txt` per deck, named
> `Deck Name (Format).txt`, each one straight Arena import text. Every
> constructed format you play, no account needed, no sign-in, nothing uploaded.
> That's your "keep them in local files" workflow, minus the manual part. Run it
> before you cull down to 100 and nothing is lost.
>
> If you *do* make an account, deck backup rides the existing cloud toggle and
> covers all those formats too — that one matters because Arena's logs rotate,
> and once they do, a deck you haven't played recently is gone from your PC and
> Arena won't hand it back. Publishing a deck to `/u/<you>/<deck>` is a separate,
> per-deck choice — that's for sharing a link, not for backup. You don't have to
> publish anything to have it backed up.
>
> **One real limitation, worth knowing before you delete anything.** FND only
> sees a deck when you *play* it — it reads the list Arena hands over at match
> start. A deck sitting untouched in your collection isn't in the library. So if
> you're about to clear space: play one game with anything you want to keep (the
> Play queue counts), then export.
>
> **What isn't changing:** the metagame side stays Standard and Pioneer. No
> Historic tier list, no Brawl matchup rates. Keeping your decks and covering a
> format's metagame are different jobs, and I'd rather do the second one properly
> for two formats than badly for six.
>
> **One ask, if you're up for it.** Brawl is the one format I can't fully vouch
> for. FND reads the maindeck and sideboard out of the log, but I've never
> confirmed where Arena puts the *commander* — and I don't have a Brawl log to
> check against. Your decks will export, but the commander may not be tagged. If
> you play a Brawl game and send me the `Player.log` afterwards, I'll wire it up
> properly rather than guess. (Same place you found the log for the land report.)
>
> Thanks for the report. The format bug had been live for a while and nobody had
> hit it from an angle that made it obvious.
>
> — [owner]

## Previous session (2026-08-27)

Second in-app ticket from Shane (`shane@coinz.org`), v3.1.9: Arena's 100-deck
cap makes him archive decks to Goldfish/AetherHub or local text files; could FND
pull them out of `Player.log` into a deck library across Standard, Historic,
Explorer, Brawl? Owner's call: **do not add Historic/Brawl as covered formats**,
but back the *decks* up honestly.

| Item | Notes |
|------|--------|
| ✅ | **Root-cause bug — every prefixed queue was "Standard"** | `sync.ts formatFor` tested `id.includes("ladder")`. `Historic_Ladder`, `Alchemy_Ladder` and `Timeless_Ladder` all contain it; `Brawl` fell through to `meta.formats[0].id`. So non-covered formats were uploading into the **crowd matchup rollup as Standard**, and their decks were backed up + publishable with a `standard` chip. |
| ✅ | **`services/arenaFormat.ts`** | One honest queue→format resolver. Order is load-bearing: brawl before historic (`Historic_Brawl`), limited before the rest, Standard is the *leftover* not a guess. `metaFormatOf` (standard\|pioneer\|null) gates crowd data; `arenaFormatOf` labels decks. 12 tests. |
| ✅ | **Crowd data now rejects, never relabels** | Non-Standard/Pioneer matches return null → `buildSharedMatch` drops them. Unknown queues are dropped too — they used to become the featured format. Fewer uploads, all of them real. |
| ✅ | **Deck library covers every constructed format** | `decks.format` widened by migration 10 to standard/pioneer/historic/alchemy/timeless/brawl. Limited and unknown are skipped rather than given an invented label. Mislabelled rows self-heal: `format` is in `deckSyncFingerprint`, so the next sync re-upserts on `(user_id, deck_hash)`. |
| ✅ | **Format chip in My Stats** | `DeckGroup.format` from the *newest* match that named a queue (a post-rotation deck is Historic now); an unnamed match cannot blank a format the rest agree on. Covered formats get the gold chip, library-only formats a quiet one, `unknown` renders nothing. |
| ✅ | **Export decklists** | New: `tracker_export_decklists` writes one Arena-import `.txt` per deck to a dated folder in Downloads and reveals it. Runs over the **unfiltered** library, no account, all formats. Text is built client-side (`arenaExport`) — the Rust side still has no id→name map. Decks whose cards have not resolved are **held back, not trimmed**, because `toArenaDecklist` silently drops unnamed rows. |
| ✅ | **Shipped v3.2.0** | Windows signed updater live; macOS dmg rolled in this follow-up. |

### Hard-won this session

- **"Which format is this queue" and "which tier list do I show" are different
  questions.** `deckHelpers.formatIdForEvent` answers the second and returns
  null for everything uncovered — correct there, catastrophic when reused as the
  first. That reuse is what put Historic games in Standard's matchup cells.
- **A metagame is not a deck library.** The Standard+Pioneer non-goal is about
  *coverage* — tier lists, archetype data, matchup rates. It was never a reason
  to lie about what format the user's own deck is.
- **`toArenaDecklist` drops rows it cannot name.** Fine when publishing (the
  caller refuses on `unresolved > 0`); a trap anywhere else, because the output
  still looks like a valid decklist. Every new caller has to check the count.
- **Windows deck names.** Arena allows `Dimir? / "Midrange"`; NTFS does not, and
  `CON` cannot be a filename at all. `safe_file_stem` handles both, truncates by
  chars not bytes, and dedupes collisions rather than overwriting.

### Open question — needs a real log, not a guess

- **Brawl commanders are unverified.** Nothing in the chain reads one:
  `tracker.rs find_deck_message` takes `deckCards` + `sideboardCards` off the
  GRE `connectResp.deckMessage` and nothing else, and `toArenaDecklist` passes
  `commander: undefined` unconditionally — so a Brawl deck exports with no
  `Commander` header, though `buildArenaImport` can write one. Whether that
  *loses* the card or merely untags it depends on where Arena puts it, and there
  is **no Brawl fixture** in `src-tauri/tests/fixtures/logs/`. Deliberately not
  guessed at. Next step: get a Brawl `Player.log` (Shane is the obvious ask —
  his last report came with grpIds), add a fixture, then wire it through.

### Second pass — the local display half (same session)

The first pass fixed what was *uploaded*; every local page was still doing
`formatIdForEvent(...) ?? "standard"`. Owner asked for it in the same session.

| Item | Notes |
|------|--------|
| ✅ | **`localFormatOf(eventId, fallback)`** | The local policy, three-way: covered → itself; **known**-uncovered → null; **unnamed** → the page's own format. The old `?? "standard"` collapsed the last two, which is the entire bug. Deliberately weaker than `metaFormatOf` (which rejects unnamed queues too): a wrong row in the crowd rollup is everyone's problem, a wrong row in your own local record is only yours and is visible in the match list. |
| ✅ | **Matchups** | Historic/Alchemy/Timeless/Brawl/draft games no longer reach `archetypeForMatch`, so they cannot land in a `standard-*` row. Unnamed queues fall back to the **featured** format rather than a hardcoded "standard". A footnote counts what was left out — a record that silently shrinks is how this went unnoticed. |
| ✅ | **Overlay** | Was the worst one: an uncovered queue fell through to the featured format, so a Historic game had its opponent inferred against the **Standard** board — and a Historic Izzet list clears the 0.35 floor against Standard's Izzet deck easily. It now skips inference entirely. No line beats a wrong line. |
| ✅ | **Overlay says why (owner call, 2026-08-27)** | The overlay **has always shown in every format** — `tracker.rs` shows it on any `playing`/`ended` phase, with no format check, and the owner had assumed otherwise. Kept that way deliberately: library count, draw odds, lands left and revealed cards are all format-agnostic and hiding the HUD would take a working tracker off Historic players. The opponent tab now carries *"Archetype read off — untracked format"* where the read would be, muted rather than gold (gold reads as a live result on that HUD). Three states, not two: "not enough cards yet" vs "no deck field exists for this queue" — the second was silent and read as a bug. Style it with `?demo&untracked#/overlay`. |
| ✅ | **Daily + DeckView** | Same three-way policy; a Historic game no longer inflates a Standard archetype's "you vs this deck" chip. |
| ✅ | **List Clinic gated** | `closestRankedDeck` scans every format and takes the nearest by L1 — `preferFormat` is only a tie-breaker — so a Historic deck got "58 cards off Izzet Cauldron" rather than no result. DeckDetail now renders an honest "nothing to compare this to" panel instead. |
| ✅ | **Dead `syncRunner.formatForMatch` deleted** | Exported, zero importers, still carrying `?? "standard"`. Deleted rather than repaired — a dead export encoding the wrong rule is a trap for whoever reaches for it next. |
| ✅ | **CI flake fixed** | `pipeline/meta-site-links.test.mjs` is a synchronous crawl of the whole corpus; it passes in ~1 s alone but timed out against vitest's 5 s default under full parallel load. Given an explicit 30 s timeout — the default is sized for async hangs, not honest I/O. |

| ✅ | **`deckHelpers.formatIdForEvent` deleted too** | Migrating the five call sites left it with zero production callers. Its own tests always passed — the function did exactly what it documented. The defect was the *signature*: returning null for Standard **and** for Historic made `?? "standard"` the obvious call, and all five callers wrote it. A dead export whose natural call site is a bug does not survive on symmetry. |

### File inventory — the whole uncommitted v3.2.0 change

Curated so the release commit can be reviewed without re-deriving intent.
`git status` is the source of truth if these drift.

**New**
| File | Why |
|---|---|
| `src/services/arenaFormat.ts` (+ `.test.ts`) | The honest queue→format resolver. `arenaFormatOf` names the queue, `metaFormatOf` gates crowd data, `localFormatOf` gates local pages, `isUncoveredFormat` drives the UI notes. 19 tests. |
| `src/services/deckLibraryExport.ts` (+ `.test.ts`) | Builds the whole library as Arena import text. Carries the ⚠️ Brawl-commander note. 10 tests. |
| `src/components/stats/FormatChip.test.tsx` | jsdom render test for the format chip, incl. "unknown renders nothing". |
| `supabase/migrations/20260827120000_deck_library_formats.sql` | **Already applied.** Widens `decks.format`. Commit it for the record. |
| `supabase/maintenance/20260827_shared_matches_format_cleanup.sql` | Operator runbook, run later. Not a migration. |

**Modified — app behaviour**
| File | Why |
|---|---|
| `src/services/cloud/sync.ts` | The origin bug. `formatFor` → `metaFormatOf` (crowd), `deckFormatFor` → `arenaFormatOf` (decks). |
| `src/services/cloud/deckSync.ts` (+ test) | `DeckRow.format` widened to every constructed format; limited/unknown skipped. |
| `src/services/cloud/syncRunner.ts` | Dead `formatForMatch` deleted. |
| `src/services/deckHelpers.ts` (+ test) | Dead `formatIdForEvent` deleted — its null-for-Standard shape *was* the footgun. |
| `src/services/deckStats.ts` (+ test) | `DeckGroup.format`, from the newest match that named a queue. |
| `src/pages/Matchups.tsx` | Uncovered formats excluded + a footnote counting them. |
| `src/pages/Daily.tsx`, `src/pages/DeckView.tsx` | Same three-way policy on the "you vs this deck" chips. |
| `src/overlay/OverlayApp.tsx` | No archetype guess in uncovered formats + the "read off" note. |
| `src/overlay/demoLive.ts` | `?demo&untracked` knob to style that note in a browser. |
| `src/pages/Stats.tsx` | **Export decklists** button; runs over the *unfiltered* library. |
| `src/components/stats/{DeckBreakdown,DeckDetail,statsUi}.tsx` | Format chip, and the List Clinic replaced by an honest empty state for uncovered formats. |
| `src/index.css` | `.fmt-chip`, `.deck-row-label`, `.overlay-opp-note--off`. Verified in both themes. |
| `src-tauri/src/tracker.rs`, `src-tauri/src/lib.rs` | `tracker_export_decklists` + `safe_file_stem` (4 tests). |

**Modified — release + docs**
`package.json` · `src/version.ts` · `src-tauri/{Cargo.toml,Cargo.lock,tauri.conf.json}` ·
`website/version.json` · `public/version.json` · `website/index.html` ·
`website/privacy.html` · `website/assets/_gen_og.py` + `og-image.png` ·
`pipeline/build-meta-site.mjs` (PRIVACY_LASTMOD) ·
`pipeline/meta-site-links.test.mjs` (CI flake) · `README.md` · `handoff.md`

### Known, not fixed (deliberate)

- Nothing outstanding from the format work.

## Previous session (2026-08-25)

| Item | Notes |
|------|--------|
| ✅ | **First in-app bug report — Green Game Jam basic lands, no art** | Shane (`shane@coinz.org`) on v3.1.9: decklist / stacked view blank for Arena store basics from June. Scryfall `/cards/arena/107494` 404s. The five lands are ANA grpIds **107492–107496** (`DigitalReleaseSet: ANA-GGJ-2026`); he listed 107494–107498 in WUBRG order, off by two — 107497/107498 are MSC tokens. |
| ✅ | **Gap map now covers evergreen ANA** | `ana` never ages out of the 180-day window. Builder also searches Scryfall `pana` and joins on **name + artist**, so the Daren Bader Plains is not the 2018 Donato Giancola Plains. |
| ✅ | **No app bump** | 3.1.9 already reads `s`/`t` from `arena-names.json` after a Scryfall 404. Publishing the map is the ship. |

### Hard-won this session

- Arena dumps store cosmetics into **ANA**. Scryfall's `ana` is the 2018 New Player Experience; the paintings live in **pana** with `arena_id: null`. The 180-day window skipped both because `released_at` is 2018.
- Name-only join on "Plains" is how you show the wrong basic-land art. Evergreen dumps require artist. Same artist on Plains and Swamp (Daren Bader) is fine — the key is name+artist, not artist alone.
- mtgajson is the name authority, not the reporter's labels. 107494 is a Swamp, not a Plains.

## Previous session (2026-08-20)

| Item | Notes |
|------|--------|
| ✅ | **Copyable published decklists** | The ask: replace an AetherHub link in a YouTube description with an own-site link viewers can copy. Publishing a deck now uploads the list as **Arena import text**, and `/u/<handle>/<slug>` renders it with a one-click Copy button. `/d/<id>` 301s to the same page. |
| ✅ | **Profile rows are links** | Both tables on `/u/<handle>` now link a deck to its page when a published deck's name matches — with a `list` badge when there is one to copy. |
| ✅ | **v3.1.8 Windows** | Signed key id `67FCA9900F523D49`. Installer + `.sig` + updater + `version.json` + OG `?v=3.1.8`. |
| ✅ | **Migration 9 applied** | `20260820120000_public_decklists.sql`, run by the owner. Verified via REST: `has_list`/`list` select 200 while a bogus column 400s, and both the 3-arg and legacy 2-arg `set_deck_public` shapes resolve. |
| ✅ | **v3.1.8 macOS dmg rolled** | Pulled `Filthy-Net-Deck-3.1.8-universal.dmg` from the GH Release (sha256 `e06c66db…a345b`, 21 470 155 bytes). Both homepage Mac buttons repointed. downloads = current + 1 (3.1.8 + 3.1.7). |
| ✅ | **Favicon on the server-rendered pages** | `profile.mts` / `deck.mts` never had the icon links the static pages carry, so those tabs showed the browser's generic globe. Absolute URLs — the deck page is at a nested path where a relative href resolves wrong. |
| ✅ | **v3.1.9 macOS dmg rolled** | Pulled `Filthy-Net-Deck-3.1.9-universal.dmg` from the GH Release (sha256 `d953be46…78be3`, 21 567 165 bytes). Both homepage Mac buttons repointed. downloads = current + 1 (3.1.9 + 3.1.8). |
| ✅ | **v3.1.9 — decklist order + right-sized icons** | Published lists now read creatures → spells → lands (`aggregateDeck`'s order, reused). `favicon.png` was a byte-identical copy of the 1024px `app-icon.png` at **804 KB**, served on every page; now 64px / 5.7 KB, with a 128px `app-icon-128.png` for the 52px page-header avatar. |

### Hard-won this session

- **The server cannot name a card.** `meta/arena-names.json` is only the *gap*
  map for sets Scryfall has not indexed; `meta/sets/*.json` carries no arena
  ids at all. That is why the list is rendered client-side at publish time and
  uploaded as text — do not "improve" this by resolving ids in the function.
- **Names must go through `arenaCardName`.** Scryfall returns
  "Unholy Annex // Ritual Chamber"; Arena's importer rejects it. Without the
  front-face strip every Standard deck with an MDFC publishes an unimportable
  list.
- `public_profile_decks` exposes `has_list` (a boolean) *and* `list`. The
  profile page selects named columns and must never `select=*` — that would pull
  twelve decklists to evaluate twelve booleans, the same waste 20260812060000
  found.
- `set_deck_public` gained a **defaulted** third argument and kept `returns
  boolean` on purpose: a v3.1.7 client calls it with two named args and checks
  `data === true`. Changing either would break every installed older build.
- Consent is not retroactive: `public_list` is null for everything published
  before 3.1.8 and only an explicit publish from a 3.1.8+ client fills it.
- **Sorting a decklist by mana value alone puts the lands first** — they are
  MV 0. `aggregateDeck` in `deckShare.ts` already owns the right order
  (creatures → spells → lands, each by MV then name); `arenaExport` reuses it
  rather than reimplementing, so the published list, the share card and the
  deck screen cannot disagree.
- **A published list is frozen at publish time.** Changing the export order
  does not rewrite lists already on profile pages — the owner has to publish
  the deck again. That is inherent to storing the rendered text, and is the
  same reason the server cannot re-render one.
- `favicon.png` and `app-icon.png` were the same 1024px 804 KB file. Do not
  point a tab icon or a 52px avatar at the master again — `favicon.png` (64px)
  and `app-icon-128.png` exist for that. `apple-touch-icon` still wants the
  large one.

## Previous session (2026-08-18, later)

| Item | Notes |
|------|--------|
| ✅ | **Jace / Kaito / Tezzeret themes** | Sidebar Themes picker now has ten walkers. Jace = indigo mind-magic (deeper than Teferi's sky-ivory). Kaito = neon cyan + magenta. Tezzeret = etherium brass + gunmetal. Dark and Light palettes for each. |
| ✅ | **v3.1.7 Windows** | Signed key id `67FCA9900F523D49`. Installer + `.sig` + updater + `version.json` + OG `?v=3.1.7`. `711a91c`. |
| ✅ | **v3.1.7 macOS dmg rolled** | Pulled `Filthy-Net-Deck-3.1.7-universal.dmg` from the GH Release (sha256 `0448241f…c6fe9`, 21 382 310 bytes). Both homepage Mac buttons pointed at it. downloads = current + 1 (3.1.7 + 3.1.6). `f956918`. |
| ✅ | **Live** | `version.json` / `updater/latest.json` / Setup-3.1.7.exe / 3.1.7 dmg all 200 on filthy-net-deck.com. |

### Hard-won this session

- New skins append after Garruk. Teferi stays the sky/ivory blue; do not make Jace another ice-blue.
- Picker list already scrolls (`max-height: min(18rem, 40vh)`). Do not float the panel over the main pane.

## Previous session (2026-08-18)

| Item | Notes |
|------|--------|
| ✅ | **Today chip on My Stats** | New first filter chip. Scopes every home tile, queue, insight, season story, arsenal, splits, and match history to the **last 24 hours** (rolling, not calendar day). The existing TODAY tile stays local-calendar-day. |
| ✅ | **Always-visible time chips** | Filter bar no longer hides when only one season is present — Today / this season / All time are always there. |
| ✅ | **v3.1.6 Windows** | Signed key id `67FCA9900F523D49`. Installer + `.sig` + updater + `version.json` + OG `?v=3.1.6`. `e0d1ddb`. |
| ✅ | **v3.1.6 macOS dmg rolled** | Pulled `Filthy-Net-Deck-3.1.6-universal.dmg` from the GH Release (sha256 `71f27e60…6328e`, 21 380 156 bytes). Both homepage Mac buttons pointed at it. downloads = current + 1 (3.1.6 + 3.1.5). `4cef8bd`. |
| ✅ | **Live** | `version.json` / `updater/latest.json` / Setup-3.1.6.exe / 3.1.6 dmg all 200 on filthy-net-deck.com. |

### Hard-won this session

- `"today"` is a stats-window sentinel, not a `YYYY-MM` season key. Route it through `matchesForStatsWindow` — `seasonKeyOf(...) === "today"` matches nothing.
- Today = last 24 hours (`endedAt` within `[now-24h, now]`). The FormTiles TODAY number is still `isSameLocalDay`. Do not merge those two definitions.

## Previous session (2026-08-17)

| Item | Notes |
|------|--------|
| ✅ | **Suggest / Report** | Website + app button → `website/feedback.html`. FormSubmit emails `ston3d4pe@gmail.com`. Owner confirmed delivery after the one-time activation click. GitHub issue templates are the fallback. |
| ✅ | **Surfaces** | Homepage nav pill + hero + footer + download note; privacy + status; in-app topbar next to Help; Settings → Interface and About. `FEEDBACK_URL` / `appFeedbackUrl()` in `src/services/site.ts`. |
| ✅ | **v3.1.5 Windows** | Signed key id `67FCA9900F523D49`. Installer + `.sig` + updater + `version.json` + OG `?v=3.1.5`. In-app button is in the binary. `4eb7be3`. |
| ✅ | **v3.1.5 macOS dmg rolled** | Pulled `Filthy-Net-Deck-3.1.5-universal.dmg` from the GH Release (sha256 `a0faa4e2…db785`, 21 285 350 bytes). Both homepage Mac buttons pointed at it. downloads = current + 1 (3.1.5 + 3.1.4). `2d6f546`. |
| ✅ | **Live** | `version.json` / `updater/latest.json` / Setup-3.1.5.exe / 3.1.5 dmg all 200 on filthy-net-deck.com. |

### Hard-won that session

- The form is website-only. It is **not** an app upload-payload change, but privacy.html §7 still lists the fields (kind, message, optional contact, optional app version).
- FormSubmit’s first live submit only sends an activation mail. Owner already clicked it; later submits land in Gmail.
- Local `serve` pretty-URLs `/feedback.html?x=1` → `/feedback` and **drops the query**. Production Netlify serves `/privacy.html` as 200, so `?sent=1` / `?from=app&v=` keep working on the live domain.
- App UI is not live until a signed version bump. Shipping the site form first, then v3.1.5, is the right split.
- `git add a b missing` fails the whole add. Stage the new dmg and HTML in their own add, never reuse a path that `git rm` already consumed.

## Previous session (2026-08-16, later)

| Item | Notes |
|------|--------|
| ✅ | **Bo1/Bo3 hero pills** | Static “Bo1 · live” replaced with a sibling pill group. Four boards from `/meta/latest.json`. Pioneer Bo1/Bo3 share mainboard faces — dock flashes and shows `N-card SB`. `37bdba3`. |
| ✅ | **Stacked public lists** | Arena overlap (same as in-app): 128px columns, `height: 64px; margin-bottom: -38px`. Lands no longer a lonely void column. CSS in generator + `site.css`. Same commit. |
| ✅ | **CI lint** | Site commits that also touch `pipeline/` run the full CI. Unused `cardThumb` failed ESLint and mailed the owner on every such push. Wired into `listCards`. `4496c1f`. |
| ✅ | **Pushed** | `37bdba3` + `4496c1f` on `origin/main`. **No app bump.** Netlify = site only. |

### Hard-won this session

- `pipeline/` is **not** in CI `paths-ignore`. Editing `build-meta-site.mjs`
  for a CSS-only site fix still runs `eslint src pipeline --max-warnings 0`
  and emails on failure. Keep the generator lint-clean.
- Pioneer Bo1 and Bo3 are the same five mainboard faces. Do not put
  sideboard art on the fan — dock + SB count is the mode signal.

## Previous session (2026-08-16)

| Item | Notes |
|------|--------|
| ✅ | **Homepage hero = live fan** | Hand of 5 real Scryfall cards from today’s top 5. Standard / Pioneer toggle (Bo1/Bo3 pills came later the same day). Click side card to lift; click the lifted card or **Open list →** to `/meta-web/deck/<id>.html`. Driven by `/meta/latest.json`. Brand tokens + Segoe UI untouched. |
| ✅ | **Public meta pages** | Deck heroes get a 4-card art stack; hub/format tiles get art strips; Stacked / List / Text toggles (same as the app, remembered in `localStorage`). Format pages (Std + Pio) have hero art. |
| ✅ | **Copy** | Hero no longer says “MTGO only”. Pipeline is MTGO → magic.gg → Goldfish, plus Untapped ladder when that’s the list (today’s #1 Auras is). Matchup Lab line removed. |
| ✅ | **Web platform plan** | `docs/WEB-PLATFORM.md` — site as public face of FND data, not a second desktop app. Pointer in `PLATFORM-STRATEGY.md` §1.6. |
| ✅ | **Pushed** | `7b52fe7` `site: live hero fan + public meta deck views` on `origin/main`. **No app bump.** Netlify = site only. |

### Hard-won that session

- Marketing-only HTML is not an app release. Do not bump `package.json` /
  installer for a homepage layout change.
- **Do not put `rotateX` / `translateZ` / `preserve-3d` on the fan hand.**
  Chromium then draws the cards in one place and hit-tests another — they
  look clickable and are not. Production fan is flat 2D (`translate` +
  `rotate` + `scale`).
- Hero fan files: `website/hero-fan.js` + `website/hero-fan.css`. Lab
  geometries (coverflow / helix / tesseract / etc.) were prototypes and
  were **not** shipped.
- `pipeline/build-meta-site.mjs` owns `/meta-web/` HTML + `site.css` +
  `view.js`. Edit the generator, then `npm run meta:site`. Do not hand-edit
  the 380 generated pages.
- `.lists` in meta-web must be a **column** (`display: flex; flex-direction:
  column`). A 2-col grid puts the Stacked/List/Text toolbar in the left
  cell and the cards in the right.

## Previous session (2026-08-16, app)

| Item | Notes |
|------|--------|
| ✅ | **Revealed-card quantities** | Match History / Matchups chips show `×N` when the opponent revealed more than one copy. Copy list is an Arena import with those counts. Overlay Opponent tab shows the same qty. Tracker stores repeats = max simultaneous copies in any one game (Bo3 does not triple-count). `opponentSeen` still never uploaded. v3.1.4. |
| ✅ | **v3.1.4 Windows** | Signed key id `67FCA9900F523D49`. Installer + `.sig` + updater + `version.json` + OG `?v=3.1.4`. |
| ✅ | **v3.1.4 macOS dmg rolled** | Pulled `Filthy-Net-Deck-3.1.4-universal.dmg` from the GH Release (sha256 `f47b0361…e675`, 21 097 809 bytes). Both homepage Mac buttons pointed at it. 3.1.3 skipped (never on the homepage). 3.1.0 + 3.1.1 dmgs pruned — downloads stays at current + 1 (3.1.4 + 3.1.2). |

### Hard-won this session

- Quantity is **max simultaneous** in revealed zones, not unique instance ids.
  GRE remints `instanceId` on every zone hop — counting ids would report 3
  Mountains when they played one and it died. Same reason the library tracker
  re-derives from zone membership. `AnnotationType_ObjectIdChanged` collapses
  a hop so a stale zone + new instance still counts as one.
- Old persisted matches only have distinct ids (qty 1). First launch after
  3.1.4 re-parses `Player.log` / `Player-prev.log` and **enriches** stored
  `opponentSeen` when the new parse saw more copies — never drops an id.
- `OpponentRevealedCards` must pass the **raw** grpId list (repeats = qty)
  into `revealedCardsOf`. Distinct ids are only for name resolve.

## Previous session (2026-08-15)

| Item | Notes |
|------|--------|
| ✅ | **Opponent revealed cards** | Cut with Matchup Lab (`OpponentDeckRead`, deleted in `2d0aaea` as “dead code”). Restored on Match History (click a match / Cards column) and Matchups (open a game). Raw cards only — no archetype guess. **Copy list** = Arena import of what was seen (1 of each). `opponentSeen` still never uploaded. v3.1.2. |
| ✅ | **Clinic collapsed + moved** | “Vs today’s ranked list” on a deck page starts closed, **Show cards off** / **Hide**, and now sits **under Match history**. v3.1.3. |
| ✅ | **v3.1.2 Windows** | Signed key id `67FCA9900F523D49`. Installer + `.sig` + updater + `version.json` + OG `?v=3.1.2` live. |
| ✅ | **v3.1.3 Windows** | Same. Live `version.json` / `updater/latest.json` / `Setup-3.1.3.exe` confirmed on filthy-net-deck.com. |
| ✅ | **v3.1.2 macOS dmg rolled** | Homepage was on 3.1.0, then 3.1.1 mid-session, now 3.1.2. 3.1.3 dmg waits on CI. |

### Hard-won this session

- **Do not delete the revealed-cards UI again.** `2d0aaea` retired Matchup Lab and
  took `OpponentDeckRead.tsx` with it because nothing imported it. The data
  (`TrackedMatch.opponentSeen`) never left. New home is Match History + Matchups,
  helpers in `src/services/opponentSeen.ts`, UI in
  `src/components/OpponentRevealedCards.tsx`. CSS `.opp-read*` was already there.
- Netlify takes ~2–3 minutes after a push that includes the installer + dmg.
  `version.json` staying on the previous version for that window is normal, not
  a missed deploy.
- First `tauri:build` failed because a vitest mock in
  `OpponentRevealedCards.test.tsx` was included by `tsc` (`vi.fn()` typed as
  zero-arg). Type the mocks (`vi.fn<(id: number) => unknown>()`) before the
  signed build.
- Rebase onto `origin/main` before every release push — set-radar / daily-meta
  moved main 16 commits during the 3.1.2 build.

## Previous session (2026-08-13)

| Item | Notes |
|------|--------|
| ✅ | **Fullscreen + Close-to-tray** | Hide drops the OS fullscreen bit so Windows will actually hide. `WANT_FULLSCREEN` remembers the pref; every show path (`show_main_window` — tray, second instance, presence, deep link) restores it, with retries. `window_state` no longer persists the dropped bit. |
| ✅ | **Brew Lab shrunk into My Stats** | Nav page gone (keys 1–8). Clinic is card-by-card vs the **closest ranked 75 by list overlap**, not the field average and not the deck name. “N cards off” = L1/2. Paste-a-list is a collapsed row on the My Stats home. |
| ✅ | **v3.1.1 Windows release** | Signed with key id `67FCA9900F523D49`. Installer + `.sig` + `updater/latest.json` + `version.json` + OG `?v=3.1.1` live. 3.0.3 pruned. |

### Hard-won this session

- After the repo moved off `Desktop\Coding with Grok\…`, **release** `tauri`
  artifacts still pointed `OUT_DIR` at the old path. `cargo clean -p tauri -p
  tauri-build` is not always enough for release — delete
  `src-tauri/target/release/build/tauri-*` (not plugins/runtime) and the
  matching fingerprints/deps, then rebuild.
- Do not restore fullscreen on generic `focus`. A focus flicker during hide
  re-enters exclusive fullscreen and Close-to-tray looks dead again.
- `document.visibilityState` often does **not** change after WebView2
  `hide()`. Restore belongs in Rust `show_main_window` + the `main:shown` event.

---

# v3.0.0 program (closed)

Owner's brief (2026-08-12): *"refining, debugging, perfecting performance and
polishing — a PERFECT v3.0.0 I can confidently share around."*

Scope chosen by the owner: **full regression audit + a deliberate polish
workstream**, email sign-in hidden, historical docs deleted outright.

## Done so far

| # | Item | Notes |
|---|------|-------|
| ✅ | **False "nothing is uploaded" claims fixed** | README + 3 site strings. Had been wrong since v2.7.5 — see the post-mortem in `docs/PLATFORM-STRATEGY.md` §1.2 rule 4 |
| ✅ | **`website/privacy.html`** | Both allowlists field by field; linked from the site footer and Settings → Data & privacy. In the sitemap via `build-meta-site.mjs` |
| ✅ | **In-app copy sweep** | Three share-card kickers, `StatusPanel`, the Tracker-health blurb, and a genuinely wrong consent line ("the one optional exception" — there were two, and the bigger one was *above* it) |
| ✅ | **Email sign-in hidden** | `EMAIL_SIGN_IN_ENABLED = false` in `src/services/cloud/config.ts`. Code path intact |
| ✅ | **Doc cleanup** | `ROADMAP.md`, `100X-ROADMAP.md`, `docs/AUDIT-2026-08-10-v2.7.3.md` deleted (git history keeps them). Binding non-goals + cloud rules moved into `AGENTS.md` |

## Still to do

| # | Item | Notes |
|---|------|-------|
| ✅ | **Full regression audit v2.7.3 → v2.8.2** | **9 findings, 2 of them P0** — `docs/AUDIT-2026-08-12-v3.0.0.md`. All fixed, and `20260812060000` was run on the live DB by the owner 2026-08-12 (verified: the deck view no longer exposes `main`) |
| ✅ | **Performance pass** | Found the P0 splash re-render loop. Bundle + boot verified on a production build; WebView2 RAM measured on the live install (~795 MB attributable, three renderers = main + overlay + presence with Arena running, which is correct) |
| ✅ | **UI/UX polish** | Empty states verified across all nine pages; ~700 lines of dead Matchup-Lab-era code removed (incl. a share card branded with the retired product name); typography and tooltip fixes; `index.css` comment encoding repaired |
| ✅ | **Launch readiness** | Status page + in-app incident banner shipped (§2.7 closed). §4 anti-abuse verified — two of six were missing, now implemented. Launch-spike quota modelled in `BACKEND-PHASE-2.md` §5: a 500-signup day is 0.5% of MAU and 0.8% of the database; storage only bites near ~16k active sharers, so the constraint is auth providers, not Supabase |
| ✅ | **Roll the macOS dmg** | v2.8.2's dmg rolled in and links fixed (macOS visitors had been served 2.8.1). A checklist line in `AGENTS.md` now guards against a repeat |
| ✅ | **v3.0.0 release train** | Shipped. Signed installer (key id verified), updater manifest, site, OG, tag, macOS dmg rolled |
| ✅ | **v3.0.1 / v3.0.2 — new-set cards** | The Hobbit shipped on Arena before Scryfall assigned its `arena_id`s, so every card showed as `Card #103529`. New `meta/arena-names.json` gap map + client fallback. **3.0.1** restored names (v3.0.0's installer predated the client half); **3.0.2** added mana value, colours and land-ness from Arena's own table, so the curve and pips are right too |
| ✅ | **v3.0.3 — the gap map was in only one of two resolvers** | Owner reported the Hobbit cards *still* unnamed in My Stats after the 3.0.2 fix and the data restore. Both were fine: `arenaMeta` (overlay, inference) had the fallback and `arenaCards` (My Stats decklist, Brew Lab, deck share) never did. The map now lives in `src/services/arenaNameGap.ts`, owned by neither — see `docs/DATA-AND-UPDATES.md`. Two data incidents plus this one came out of that one feature; treat "which resolver?" as the first question on any card-name bug |

## Known-open, not blocking v3.0.0

- **Phase 3 (crowd meta) is gated on population, not code.** Its machinery
  shipped inside Phase 2 slices 5/6. Cells stay empty until enough opted-in
  users exist. Building more there will not fill them; users will.
- **Email OTP needs custom SMTP** before it can be un-hidden — *and* tests; it
  has none, unlike the OAuth path.
- **§2.6 legal check** gates Phase 4 only, deferred with it.
- Disk: `src-tauri/target/` ~9 GB, `.git` ~1.6 GB / 490 MB packed
  (`docs/GIT-HISTORY-BLOAT.md` — **never from CI or an agent**).

---

## Current state

| Item | Status |
|------|--------|
| App version | **v3.2.0** on Windows (signed updater) and macOS (universal dmg on the homepage, this commit) |
| Branch | `main` |
| Gates last green | **693** vitest / 89 files · tsc · eslint · cargo fmt/clippy/57 tests · signed Windows build (2026-08-27) |
| Licence | MIT (`LICENSE`); README carves out brand, third-party meta data, Scryfall/WotC content |
| Monetization | Ko-fi only; Phase 4 paid tier deferred indefinitely |
| Supabase | Project `bzcryoocsapqtyhiwzbe`, **Pro**. **Ten** migrations run; the tenth (`20260827120000_deck_library_formats`) applied by the owner 2026-08-27. Do not re-run it. |
| Auth | Google **and** Discord enabled + verified live. **Email OTP built but hidden** behind `EMAIL_SIGN_IN_ENABLED` |
| Cron | `fnd-rollup` scheduled hourly (job id 1) — without it `matchup_rollup` never fills |
| Owner's profile | `filthy-net-deck.com/u/l0ne-f0x` — public, 371+ matches uploaded and aggregating |

### Verified live vs merely built

- **Verified against production:** Google sign-in (system browser → Supabase →
  `callback.html` → `fnd://` deep link → app), signup trigger creating the
  profile row, match upload (371 rows), profile page render + OG tags + 404 +
  handle sanitisation, health ping, Matchups crowd orientation/suppression.
- **Built, never exercised for real:** cloud deck sync end-to-end (schema is
  live; no client has written a deck row yet), Discord sign-in (configured,
  unused), email OTP sign-in (**now hidden**), community matchup *cells* (need
  30+ shared games from accounts with 25+ matches and 7+ days — expect empty for
  a while **by design**, that is the honesty discipline, not a fault).

---

## Key files

| File | Role |
|------|------|
| `src/services/cloud/config.ts` | Supabase URL + publishable key; `EMAIL_SIGN_IN_ENABLED` |
| `src/services/cloud/sync.ts` | isCloudEnabled/setCloudEnabled, upload, fetchRollup, handle + display-name |
| `src/services/cloud/syncRunner.ts` | Pulls live state + inference, calls the upload. The only trigger point |
| `src/services/cloud/matchSync.ts` | Shared-match **allowlist** builder — never serialise `TrackedMatch` |
| `src/services/cloud/healthPing.ts` | Slice 0 payload; Settings consent copy is generated from the same object so it cannot drift |
| `src/services/cloud/crowdMeta.ts` | Wilson intervals, matchupsFor, `MIN_GAMES = 30` |
| `src/services/cloud/personalMatchups.ts` | archetypeForMatch, personalRecords, mergeMatchups, readDelta |
| `src/services/cloud/friends.ts` | Phase 5 — friend codes, seasonal race |
| `src/services/cloud/deckSync.ts` | Slice 7 — `deck_hash` upsert, fingerprint instead of a high-water mark |
| `src/services/cloud/auth.ts` | OAuth (system browser + `fnd://`), email OTP, session |
| `src/services/cloud/archetypeSlug.ts` | Canonical slug join key (duplicated in the profile function) |
| `src/services/opponentSeen.ts` | Distinct revealed grpIds, display list, Arena import of what was seen |
| `src/components/OpponentRevealedCards.tsx` | Match History / Matchups expand panel. Local only |
| `src/components/ListClinic.tsx` | `collapsible` starts the deck-page clinic closed (`Show cards off`) |
| `src/services/opponentArchetype.ts` | Inference. `observedColorsFromSeenCards` is where the basic-land fix landed |
| `src/services/site.ts` | `SITE_*`, `DONATE_URL`, `PRIVACY_URL`, `STATUS_URL` — empty string hides an affordance everywhere |
| `src/services/serviceStatus.ts` | Reads `website/status.json`; drives the in-app incident banner |
| `website/status.json` | **Flip this during an Arena-break incident** — see `docs/MAINTENANCE.md` item 4 |
| `pipeline/sources/arena-names.mjs` | Names for Arena cards Scryfall has no `arena_id` for; publishes `meta/arena-names.json`, self-healing |
| `src/services/arenaMeta.ts` | grpId → card meta. Scryfall first, gap map only on 404, `partial` entries never persisted |
| `src-tauri/src/deeplink.rs` | `fnd://` — handles BOTH cold start and the single-instance argv route |
| `netlify/functions/profile.mts` | Server-rendered `/u/<handle>` (config.path routing) |
| `netlify/functions/deck.mts` | Server-rendered `/u/<handle>/<slug>` + `/d/<id>` — one published deck, with the copy button |
| `src/services/arenaExport.ts` | Arena ids + resolved names → Arena import text. The publish path's only source of a decklist |
| `pipeline/build-meta-site.mjs` | The `/meta-web/` corpus + sitemap. Static pages are hardcoded there, not in `paths` |
| `website/privacy.html` | The published field allowlist |
| `supabase/migrations/` | 9 migrations, **all run on the live DB** (the 9th, `20260820120000`, published decklists — run by the owner 2026-08-20) |

---

## Hard-won facts (do not re-derive)

### Product rules now live in `AGENTS.md`

Cloud rules, non-goals and the deferred list moved there 2026-08-12 so they sit
with the release checklist rather than in a status file.

### Inference

- **Lands corroborate but never carry.** A four-colour pile plays every dual in
  the format, so land overlap alone matched whatever anyone put on the table.
  An unseen colour costs, scaled by how much of the deck has been seen, and is
  disqualifying once the sample is real unless three cards no other list plays
  say otherwise.
- **Arena basic-land grpIds are not stable identities.** A game object Arena
  described as `SuperType_Basic` / `SubType_Swamp` carried grpId **87457**, which
  resolves through the card API to **Island**. Read Arena's own `subtypes` off
  the game object; a basic resolved *by id* is only soft evidence.
- **Two harnesses exist — rebuild them before touching the engine.** A held-out
  synthetic benchmark over the whole field, and a replay over real tracked
  history. Nobody could previously tell whether an inference change helped.
  Baseline (owner's 322 real matches): wrong-colour reads 25.8% → 5.9%, gave a
  read at all 95.3% → 92.9%.

```
cd src-tauri
FND_REPLAY_LOG=<Player.log> FND_REPLAY_OPP='*' cargo test replay_real_log -- --nocapture --ignored
```

### UI performance

- **Splash wrappers that keep state + interval after exit re-render the entire
  app.** Prefer early-return unwrapped children once the splash is gone.
- Zustand `set({ trackerMatches: newArray })` on a no-op poll is expensive —
  any page subscribed to matches re-renders. Fingerprint before set.
- **Do not code-split the pages.** `React.lazy` renders its fallback once before
  resolving *even when the chunk is already cached*, so page-level splitting
  buys a permanent skeleton flash on each page's first visit. Prefetching does
  not suppress it, and `startTransition` cannot either. Measured 2026-08-10:
  static imports give 0–2 ms synchronous nav. The split worth keeping is
  `main.tsx`'s App-vs-overlay/toast/presence one.
- **Zustand updates cannot be deferred.** It reaches React through
  `useSyncExternalStore`, which React always renders synchronously —
  `startTransition(() => set(...))` is a no-op.
- `key={page}` on the content shell is usually wrong for "snappy nav" — it
  forces remount + CSS enter animation every click.

### WebView memory

- Counting "WebView2 Manager (N)" in Task Manager: one browser process + GPU +
  utility + **one renderer per webview window**. Secondary labels
  `toast` / `overlay` / `presence` are intentional product surfaces, not
  leaks — but they must not outlive their need.
- **Never prewarm toast at boot** again for "first-toast latency" without
  measuring RAM cost.
- ⚠️ **Never build a WebView window on the event-loop thread** on Windows — it
  deadlocks: the window is created, `build()` never returns, and every later
  main-thread task is wedged (tray Quit included). Reintroduced **four times**
  from four directions. You reach the event loop from **three non-obvious
  places**:
  1. inside a `run_on_main_thread` closure;
  2. an `on_window_event` handler;
  3. **any synchronous `#[tauri::command]`** — Tauri 2 runs those on the main
     thread. This is the one that keeps catching people.

  There is a guard: `refuse_if_main_thread()` in `lib.rs`, called at the top of
  every `ensure_window`. It refuses and names the offender instead of hanging,
  and `debug_assert!`s so `tauri:dev` fails loudly. **Call it from any new
  webview builder.** Create on a worker thread; only show/destroy on main.
- `on_window_event` is **global across all four webviews** — scope every arm by
  `window.label()`. An unscoped `prevent_close` once swallowed tray Quit.

### Supabase / backend

- **"Automatically expose new tables" is OFF** (deliberate). Every new table
  starts with **no privileges for any Data API role — `service_role` included**
  — so each migration must `grant all on public.<table> to service_role;`.
  Symptom when forgotten: an Edge Function write fails with Postgres **42501**
  although its key is correct, which reads like a database fault rather than
  config.
- This project uses the **new API key system**, so `SUPABASE_SERVICE_ROLE_KEY`
  may not be injected into functions — read it with fallbacks and fail loudly.
  `createClient(url, undefined)` **does not throw**; it silently downgrades
  every write to `anon`.
- **RLS is row-level, not column-level.** A `select` policy exposes the whole
  row; use a view over a locked-down base table to publish a column subset.
  (This is why `public_profiles` is a view, and why publishing decks needed one.)
- Never return raw Postgres messages from a public Edge Function — return the
  error *code* plus a stage label and log the rest.
- **Subject orientation is load-bearing on Matchups.** Community rows are
  "A vs B", so a field rate is only comparable to yours when both describe the
  same deck facing the same opponent. `subjectArchetype()` requires a 60%
  majority recognised deck; no clear subject means **no comparison is offered**.
  Do not "fix" that with a field average — it is not comparable.
- The public deck page prints deck, format, size and last played — **not the
  list**: `main` is Arena card ids and there is no id→name map on the server.
  If card names on public decks are wanted, ship an id→name map first.

### Sets feed

- Live/released sets: slim index + lazy `meta/sets/<code>.json`. Spoiling sets
  stay fat inline. Do not regress to full-gallery-in-index for every live set.
- Offline cache (`bbi.sets.lastGood`) strips live full galleries (same policy),
  with the bundled copy as an offline floor.

### CI

- **Stage directories, not file lists.** `sets-refresh.yml` hand-listed two
  files to stage; v2.7.1 added per-set lazy galleries writing ~19 more, they
  stayed unstaged, the following `git pull --rebase` refused, and the job exited
  **128 every 4 hours for two days** — with the *build step still reporting
  success*. The set radar was frozen the whole time.
- Nothing with a dot in its basename goes in `netlify/functions/` — it is read
  as a function name and a dot is illegal, failing every deploy.

### Release / git

- `main` can move under you via scheduled set-radar commits. Rebase release onto
  `origin/main` before push; retarget the version tag if it was created
  pre-rebase.
- Signing: `TAURI_SIGNING_PRIVATE_KEY` (file path or contents) +
  `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`; clear from the shell after. Key id
  **67FCA9900F523D49** — check it against the pubkey in `tauri.conf.json` before
  publishing, because a sig from the abandoned repo-root key looks fine and
  breaks auto-update. On this Linux box the key lives in `~/.tauri/` and the
  NSIS build is `tauri build --bundles nsis --runner cargo-xwin --target x86_64-pc-windows-msvc`.
- PowerShell mangles HEREDOC / JSON argv — use temp files or node scripts for
  multi-line commits and version bumps on Windows.
- Install counting: the signal is **`/updater/latest.json`**, not
  `/version.json` (`docs/INSTALL-COUNTING.md`). **Never put a function in front
  of `/updater/latest.json`** — it drives the signed auto-update.
- Dual Netlify config: root `netlify.toml` governs build + functions;
  `website/netlify.toml` governs **headers and redirects**. A redirect in the
  root file silently does nothing.
- Test feed/origin changes in an **installed** build — prod origin is
  `tauri.localhost` and `tauri:dev` does not enforce the CSP.

### MSIX / reading app data

- My reads of `%APPDATA%` can be a frozen copy-on-write snapshot. Verify via
  `\\localhost\c$` or the in-app diagnostic before concluding a persistence bug.

---

## Background queue (nothing here blocks v3.0.0)

| Priority | Item | Notes |
|----------|------|--------|
| Defect | Tracker persistence — root cause | Data loss FIXED (reconcile pass, 2026-08-11). Why appends stalled is still unknown; `persistRepairs` in the next diagnostic is the trail |
| Measurement | Search Console checkpoint ~2026-08-24 | Baseline 2026-08-11: 3 clicks, 32 impressions, position 11.2 |
| Product | Email OTP needs custom SMTP **and tests** | Hidden for now |
| Product | Wildcard craft-cost feature | Buildable locally, never built — `PLATFORM-STRATEGY.md` §2.4 |
| Optional | Upload Windows exe/sig to GitHub Releases | macOS dmgs are there; Windows lives on the site CDN + local archive only |
| Disk | `src-tauri/target/` regrows to ~9 GB | `cargo clean` reclaims it at the cost of one full rebuild |
| Later | macOS signed updater | Workflow disables updater artifacts; key is local-only |
| Later | `.git` is ~1.6 GB | Needs the coordinated filter-repo in `docs/GIT-HISTORY-BLOAT.md`. **Never from CI or an agent** |

---

## Dev / release commands

```bash
npm install
npm run tauri:dev
npm test              # 625 vitest across 84 files
npm run sets          # rebuild slim sets index + galleries
npm run meta          # daily meta (no app bump required)
npm run meta:site     # regenerate /meta-web/ + sitemap
npm run tauri:build   # set TAURI_SIGNING_* for Windows updater artifacts
```

Release definition of done: root **`AGENTS.md`** checklist (binary + downloads +
updater + version.json + site + OG + Netlify live + tag/macOS).

---

## Docs map

| File | Role |
|------|------|
| `handoff.md` | **This file** — live session state |
| `AGENTS.md` | Binding project rules, release checklist, cloud rules, non-goals |
| `docs/PLATFORM-STRATEGY.md` | Growth phases — all buildable ones now shipped; kept for the reasoning |
| `docs/BACKEND-PHASE-2.md` | The backend as designed *and as built* |
| `docs/MAINTENANCE.md` | What self-maintains vs. the monthly hands-on checklist |
| `docs/DATA-AND-UPDATES.md` | Pipeline sources + updater mechanics |
| `docs/INSTALL-COUNTING.md` | Post-mortem: right machinery, wrong endpoint |
| `docs/GIT-HISTORY-BLOAT.md` | The optional history rewrite, and why not to automate it |
| `docs/AUDIT-2026-08-12-v3.0.0.md` | Latest deep audit — 9 findings across the v2.7.3→v2.8.2 backend push |
| `docs/WEB-PLATFORM.md` | Site-as-destination plan (Goldfish × AetherHub × Untapped). Gates, not a build list |

Removed 2026-08-12 as shipped history (recover from git if ever needed):
`ROADMAP.md`, `100X-ROADMAP.md`, `docs/AUDIT-2026-08-10-v2.7.3.md`,
and earlier `docs/PAGE-10X.md` / `docs/AUDIT-2026-07-22-v2.5.0.md`.
