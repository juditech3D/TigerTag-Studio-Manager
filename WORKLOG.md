# Worklog — v2.64.0 (in progress)

## Added
- Klipper: filament memory on plain extruders, through the TigerTag macro (recode of PR #371).
  With `gcode_macro TIGERTAG_SPOOL` on the printer, each extruder shows the spool the macro
  keeps (material, brand, sub-type, colour; tag "TigerTag" on the card) and a click opens the
  shared filament sheet, whose Apply sends `TIGERTAG_SPOOL TOOL= MATERIAL= BRAND= SUBTYPE= COLOR=`
  (`renderer/printers/klipper/core.js` `buildSlots` / `klipperWriteSlot`, `filament-edit.js`).
  The sheet is reached as the host service `ctx.openFilamentEditSheet` (`renderer/printers/context.js`,
  bound in `renderer/inventory.js`), so the plugin imports nothing of Snapmaker's
  (`renderer/printers/snapmaker/index.js` `openFilamentEditSheet` / `sfeOpen` / `sfeSaveElsewhere`).
- Klipper: one-click install of that macro (`renderer/printers/klipper/macro-install.js`). Without
  it, the filament card says "Make each extruder remember its spool" and every extruder opens a
  window listing six steps, each lit as it runs: check the printer is free (not printing, config
  folder writable), back up printer.cfg (`printer-tigertag-<date>.cfg`), add `tigertag.cfg` (+
  `[save_variables]` when missing), add `[include tigertag.cfg]` at the top of printer.cfg, restart
  Klipper, check the macro answers. Klipper refusing the config puts printer.cfg back and restarts
  it; a read-only config shows the three steps by hand (save the file, upload, add the line).
  `tigertag.cfg` is TigerSpool's file byte for byte. Main side (`main.cjs`): `upload` (a `*.cfg` at
  the config root only), `/printer/restart`, `/server/files/roots`, `/server/files/config/<x>.cfg`
  (read as text). Styles in `klipper.css`; 34 strings in the plugin's table (`klipperMem*`,
  11 locales); protocol in `renderer/printers/klipper/PROTOCOL.md` §7a′, host services in
  `docs/PRINTER-PLUGINS.md`.
- Demo mode: every demo Klipper plays that install — a config folder with a printer.cfg,
  `/server/files/roots`, config read / upload, `/printer/restart` (startup 1.5 s), then the
  `TIGERTAG_SPOOL` macro and its `spools` once printer.cfg includes tigertag.cfg
  (`services/demo/faces/klipper.js`, `docs/DEMO-MODE.md`). That config folder survives a restart
  of Studio like a real SD card: each demo printer gets its own folder,
  `userData/demo/<brand>/<id>/` (`dataDir`, passed by `main.js` through `services/demo/index.js`),
  holding `config/*.cfg` and, while a `[save_variables]` section exists, the spools
  (`variables.json`). Never deleted: a record missing from a sync may belong to another account.
- Racks: rows and columns can be named (#286, #361). "Name the rows and columns", folded under the
  rack's dimensions (open when the rack has names), gives one small field per row (6 characters)
  and per column (4), the default letter / number as placeholder; two rows or two columns showing
  the same name refuse Save. Display only: a spool still points at the level / position indexes,
  so renaming moves nothing; the rack stores `levelLabels` / `positionLabels` (string arrays,
  written only when a name is set, removed when all are cleared). Every place showing where a
  spool stands goes through `rackSlotLabel` — Storage view (row and column headers, slot tips),
  the spool's storage line, the .xlsx export, the TigerScale card (host service
  `ctx.rackSlotLabel`): row name + column name ("PLA3", "B7F"), a dash where they would run
  together ("B7-3"). A rack with names shows them all the time, its name column as wide as the
  longest; the names are part of the Storage view's two render signatures (`_rackStructureSig`,
  `_rackViewSig` through `_rackLabelsSig`), so a rename redraws the rack at once
  (`rackLevelLabel`, `rackPositionLabel`, `_renderRackLabelInputs`, `renderer/inventory.js`;
  `.rec-labels*`, `renderer/css/60-modals.css`; `.rp-rack--named`, `--lbl`,
  `renderer/css/30-racks.css`; `docs/firestore-schema.md`, and the integration guide's data model).
  No Firestore rule change (racks are owner-written, no field list). The AI assistant tools still
  give level / position indexes. i18n: `rackLabelsToggle`, `rackLabelsHint`, `rackLevelLabels`,
  `rackPositionLabels`, `rackLabelsDuplicate` (11 locales).
- Tiger Quests › Today, streak card: arrows on each side of the week's pills step back through past
  weeks (won, frozen, missed days) and up to 4 weeks ahead (the days to play), with the week's
  name above the pills ("This week", "Last week", "Next week", else its date range from `Intl`).
  A palier day carries the flame in its pill: dark on a won one, orange on one ahead. Drawn from
  what is already loaded — the daily doc's 14-day `history` plus the live streak walked back from
  `lastFullDay` — no extra read; older days show a faint outline and the back arrow stops there.
  A Week | Month switch in the card's head (the app's sliding switch, small, a soft orange pill)
  shows instead a month
  calendar, Monday first: won days orange and frozen days icy, joined into one band along each
  row, today dashed, paliers with the flame; ‹ › step through the months the same data covers and
  one month ahead; under the month's name, its days won (· frozen), or for a month not started yet
  its streak bonuses ahead. Arrows and the switch repaint only that part; leaving the view brings
  it back to this week / month (`streakDays`, `streakDayOf`, `streakWeek`, `streakMonth`,
  `streakWeekHtml`, `streakMonthHtml`, `streakCalSegHtml`, `paintWeek`, `paintMonth`,
  `paintCalMode`, `renderer/quests/index.js`; `.qd-wk-*`, `.qd-cal-seg`, `.qd-month`, `.qd-mo-*`,
  `.qd-pip.is-palier` / `.is-unknown`, `renderer/quests/quests.css`; `docs/QUESTS.md`).
  i18n: `questsWeekThis`, `questsWeekLast`, `questsWeekNext`, `questsWeekShowPrev`,
  `questsWeekShowNext`, `questsViewWeek`, `questsViewMonth`, `questsStreakViewAria`,
  `questsMonthShowPrev`, `questsMonthShowNext`, `questsMonthWon`, `questsMonthFrozen`,
  `questsMonthPaliers` (11 locales).

## Changed
- Catalogue: a search whose results are all in brands the user does not follow now says which.
  One line ("Nothing in the brands you follow, but N products elsewhere"), the brands followed as
  chips (4 at most, then "+N"), the brands with results as rows — name, product count, a
  "Follow <brand>" key that adds it at once (its products show, the search kept) — most results
  first, 5 shown and "Show the N others" for the rest, then "Manage all my brands" opening the
  panel. Layout from a ChatGPT mockup (`_catElsewhereHTML`, `renderer/inventory.js`; `.cv-ew-*`,
  `renderer/css/70-detail-misc.css`). i18n: added `catBrandsElsewhereTitle`, `catBrandsYouFollow`,
  `catBrandsWithResults`, `catBrandsProducts`, `catBrandsFollow`, `catBrandsShowMore`,
  `catBrandsManageAll` (11 locales); removed `catBrandsElsewhere`, `catBrandsElsewhereCta`
  (`docs/i18n-keys.md`).
- Catalogue: a search found in no brand at all keeps "Nothing in the catalogue" and its create
  key, and now also names the brands it ran in when the user follows only some ("You follow"
  chips, then "Manage all my brands") — the same chips as above, through `_catFollowedHTML`
  (`renderer/inventory.js`; `.cv-empty-cta + .cv-ew-followed`, `renderer/css/70-detail-misc.css`).
- Printers › Cameras view: the "Cameras" play / pause key of the board (#272) is now on the camera
  wall's bar too. Pause: each card keeps its place and size and shows a play key in its frame,
  every stream is closed (Bambu Lab, Creality, FlashForge, Anycubic stopped; URL feeds and external
  cameras go with their element; the machine open in the side panel keeps its feed) and Bambu Lab /
  Anycubic connect without their camera while it lasts. Play (the bar key or a card's key) rebuilds
  the wall and starts every feed. Kept for the session (`_camWallPaused`, `_camWallSetPaused`,
  `_renderPrinterCam`, `renderer/inventory.js`; `.cam-wall-paused`, `renderer/css/40-printers.css`;
  existing keys `boardCamAllLabel` / `boardCamPlayAll` / `boardCamStopAll`).
- Printers: an empty Bambu Lab AMS tray and an empty or unmounted Anycubic ACE slot say "No
  filament" (`snapNoFilament`, as Snapmaker and Elegoo) instead of "?", which reads as "chip not
  read" in the slicers (#270; `renderer/printers/bambulab/cards.js`,
  `renderer/printers/anycubic/cards.js`, `renderer/printers/anycubic/PROTOCOL.md`). The "?" stays
  where it means that: filament present but not identified (Creality, Klipper).
- Launch: the printers and the racks of the last session show at once, like the spools, instead
  of waiting for Firestore's first snapshot (measured 21–35 s on a cold start with a large local
  Firestore cache; now ~0.9 s, with the spools). Each is kept as a local copy, `tigertag.printers.<uid>`
  and `tigertag.racks.<uid>` (`Cache`), written when the listeners answer and painted in
  `subscribePrinters` / `subscribeRacks`; each printer brand's slice is replaced when its listener
  answers. A copy is for drawing only: copied printers are tagged `_cached` and skipped by the
  auto-connect loops (grid, table, cameras), `syncAllPrinterUnits`, demo faces and the always-on
  connections; copied racks leave the automation barrier (`_racksLoadedFor`) up. Removing an
  account clears both copies (`renderer/inventory.js`, `.agents/rules/paint-last-known.md`,
  `CLAUDE.md`).
- Printer board (plan view): an empty or unmounted bay square shows no "?" any more (#270; outline
  or colour ring alone, the tip names the bay; `renderer/inventory.js`).
- Cold-start trace (`window._coldStartTrace()`): more marks, `auth-restored` (the saved session is
  back), `cache-paint` (inventory painted from the local copy), `racks-cache-paint`,
  `printers-cache-paint` and `printers-first-snapshot` (every brand's printers answered)
  (`renderer/inventory.js`).

## Fixed
- Bambu Lab camera: a play right after a pause (board or camera wall) started nothing for 20 s —
  a picture already on its way when the stream was stopped landed a moment later and made the
  camera look running. Pictures are now dropped for 3 s after a deliberate stop unless a start was
  asked since (`camStoppedAt`, `renderer/printers/bambulab/index.js`).
- Bambu Lab cloud: a printer switched off now goes "Offline" instead of staying "Online" with its
  last state for as long as Studio runs (#376). The account's broker stays up when a machine is
  off, but it publishes `{"event":{"event":"client.disconnected"}}` on the machine's report topic:
  that marks it offline at once (it used to count as a report and kept it "connected"), and
  `client.connected` asks for a pushall, whose report brings it back. That event is not retained,
  so as a fallback a cloud printer silent for 20 s is looked up in the account's machine list
  (`online`, one REST call for the account, at most every 60 s, from a 10 s watchdog) and marked
  offline when it says `online: false` — this covers a machine already off at launch. A cloud
  printer marked offline keeps its session (no rebuild on render). Checked on a real account: P1P
  off at launch → Offline after ~30 s; X1C switched off → the event arrived ~10 s later, the list
  only after ~2 min (`renderer/printers/bambulab/index.js` `_cloudLivenessCheck`,
  `PROTOCOL.md` §17.5 / §17.6).
- Printer units (AMS, CFS, Canvas…) no longer rewritten to Firestore in a loop
  (`syncPrinterUnits`, `renderer/inventory.js`). Firestore does not keep a map's key order, so a
  stored slot `hw` read back as `{trayId, amsId}` differed from the live `{amsId, trayId}` under
  `JSON.stringify`: every live tick rewrote the unit with a new `seenAt` (~50,000 device writes an
  hour across the fleet, 2.62.0 and 2.63.0 on Windows). Now:
  - the comparison (`_unitBare`) sorts keys at every depth (`_stableJson`);
  - a reading this session already wrote is never written again (`_unitLastWritten`), whatever
    the stored copy looks like — this also ends a ping-pong between two computers on one account;
  - at most one units write per printer every 30 s (`UNITS_WRITE_MIN_MS`); a unit that appears
    or goes is written at once, a change inside the window by a trailing call at its end.

## Removed

## i18n

## Fork additions (kept on top of upstream v2.64.0)

- Upstream v2.64.0 merged in (over the unreleased 2.62.0-fork.1). Version 2.64.0-fork.1 (not
  released). Upstream v2.63.0 recoded the fork's label and camera proposals (values chosen on the
  preview, A4 sheets and copies, Brother QL on the network, barcode scanner anywhere, cameras play /
  pause, plans that fit, detached wall translated) and merged Select All (#342): their code is kept and
  the fork's own versions are gone — the label card's Printer list (installed printers printed
  silently, `services/label-printers.js`, `label:printers` / `label:print-ql` / `label:ql-roll` /
  `label:ql-state`, the printers' pictures in `assets/img/label_printers/`), the fork's A4 sheet and
  copies layout, the values drawing, the fork's own scanner (`_onCodeScanned`), the board's and the
  wall's fork "Stop all / Show all cameras" keys and `_fitCamWall`.
- Marklife P15 over Bluetooth prints on the fork's P15 ("P15_Z0650_BLE"): upstream's `10 FF FE 01` /
  `FE 45` sequence still feeds nothing there while the card says "printed". `marklifeOne`
  (`renderer/labels/ble-printer.js`) sends the L11 sequence of the fork's former `p15.js` (density
  `10 FF 10 00 02`, 15 × `00`, `10 FF F1 02`, raster, `1D 0C`, `10 FF F1 45`), paced 30 ms a write,
  and waits for the printer's answer on FF01 (8 s at most; `FF nn` = out of paper, cover open,
  overheating). The P15 prints the fork's 25 × 12 mm `p15` template (`LABEL_TEMPLATES`, layout with
  `pillAt` and `barPlain`: the series in bold black text, no black band, which fills in at 203 dpi);
  on any other format the card's Bluetooth key is greyed out and a line names the format to pick
  (`renderer/labels/index.js` `bleNoFit`, `.lbl-ble-nofit` in `labels.css`). i18n: `labelTpl_p15`,
  `labelBleNoFit`.
- Barcode scanner mode button (view row, next to Select) on upstream's scanner: "Scanner:
  everywhere" (default: upstream's scan outside any field and the search bar's code lookup),
  "Scanner: search bar" (only a code entered in the search bar opens its product), "Scanner: off" (the
  search bar is a plain search, nothing caught outside fields). Saved on this computer
  (`tigertag.scanMode`). `renderer/inventory.html` (`#btnScanMode`), `renderer/inventory.js`
  (`_scanMode`, `_setScanMode`, `_paintScanMode`, gating `_codeScanned`'s key listener and the
  search bar's `_codeToCatalogue`), `renderer/css/70-detail-misc.css` (`.inv-scan-btn`). i18n:
  `scanModeOff`, `scanModeSearch`, `scanModeAll`, `scanModeAria`.
- Camera wall (fork): each card's head has a key that stops that one camera (`_camWallOff`,
  `_camWallStopOne`, `_camWallPlayOne`); a stopped card shows a play key. Beside upstream's wall
  play / pause. i18n: `camWallStopOne`.

### Added

- A "Something wrong?" bubble at the bottom right of the desktop app: a small card to describe a
  problem, give a Discord name (remembered on the device), attach a capture of the window (card and
  bubble hidden), and send it straight to the fork's Discord channel; the bubble can be dragged anywhere in the window
  (a press that moves is a drag, kept inside the window, its place remembered in
  `tigertag.forkReport.pos`; the card opens above or below it), through a webhook, with the app
  version, the system (macOS version + Apple chip / Intel) and the last 40 lines of `main.log` scrubbed of
  e-mails, IPs and long keys; in a Discord forum channel each report becomes its own post titled with
  its first line (a text channel works too: a 400 on `thread_name` is retried without it); mentions disabled, one send per 20 s, text kept on a failure. Reports about
  the fork never go to the official tracker (`renderer/report`). The webhook comes from the build secret
  `FORK_DISCORD_WEBHOOK`, written into the packed, gitignored `fork-config.json` by
  `scripts/gen-fork-config.mjs` (run by every `build:*` script); without it the bubble is not shown.
  `main.js` (IPC `forkReport:available`, `forkReport:send`), `preload.js` (`forkReport`),
  `renderer/fork-report/fork-report.js` + `.css`, `renderer/inventory.html`, `renderer/inventory.js`
  (`initForkReport`), `package.json`, `.gitignore`, both workflows. i18n: `forkReportBubble`,
  `forkReportTitle`, `forkReportClose`, `forkReportPlaceholder`, `forkReportName`, `forkReportCapture`,
  `forkReportRecapture`, `forkReportRemove`, `forkReportAuto`, `forkReportSend`, `forkReportSending`,
  `forkReportEmpty`, `forkReportFailed`, `forkReportTooSoon`, `forkReportSent`, `forkReportSentSub`
  (11 locales).
- A macOS build (Apple Silicon `mac-arm64` + Intel `mac-x64`, `.dmg` + `.zip`) in every release. It is
  signed ad-hoc (`build.mac.identity: "-"`, no hardened runtime, no notarization: the fork holds no
  Apple Developer ID), which Apple Silicon needs to start it at all; Gatekeeper still asks the user to
  allow it once. The app's Info.plist carries `NSLocalNetworkUsageDescription` (`build.mac.extendInfo`), so
  macOS 15+ asks for Local Network access with a reason instead of the scale, TigerPOD and printers
  waiting forever (first Mac tester, 2026-11-22); README tells users where to turn it back on. `latest-mac.yml` is deliberately left out of the release: Squirrel.Mac only installs an
  update signed by the same Developer ID, so Mac users download each new `.dmg` by hand. README
  "Opening the app on macOS / Ouvrir l'application sur macOS" gives the end-user steps in French and
  English (Open Anyway on Sequoia+, right-click → Open on Sonoma and older, `xattr -cr` for "damaged");
  the next fork release note must carry the same steps and drop "Windows and Linux only" from its
  Known limitations. `package.json` (`build.mac`, script `build:mac:fork`),
  `.github/workflows/build.yml` (mac matrix entry, Apple signing steps removed, ad-hoc signature check,
  draft upload without `latest-mac.yml`, publish check for both `.dmg`), `.github/workflows/test-build.yml`
  (mac test build uses `build:mac:fork`; on a manual run with `mac_prerelease` it also publishes the two `.dmg` as a
  `mac-test-<run>` pre-release for testers without a GitHub account, app renamed "Tiger Studio Fork" with its
  own bundle id so it installs next to the official app; not semver, never latest, no `latest*.yml`, so no
  updater can pick it up), `README.md`.
- Detached camera wall: while its window is open, the main window's wall shows a notice
  ("The camera wall is open in its own window") with a "Bring the wall back" key instead of a
  second copy of every feed; closing the detached window, or that key, brings the wall back.
  While it is open the main window receives no camera frames (`_camToSender` in `main.js`) and
  closes its own Creality sessions, so each feed is carried once.
  `main.js` (`cam:close-detached`, `cam:detached-closed`), `preload.js` (`closeCamWindow`,
  `onCamWindowClosed`), `renderer/inventory.js` (`_camDetached`). i18n: `camWallDetachedTitle`,
  `camWallDetachedSub`, `camWallReattach`.
- Detached camera wall window: each card's head has a key that stops that camera, a stopped card
  shows a play key that brings it back, and the titlebar has "Stop all cameras" / "Show all
  cameras" (texts from upstream's window locale: `boardCamPlay`, `boardCamPlayAll`,
  `boardCamStopAll`, `camWallStopOne`). A stopped Creality or external camera closes its own
  connection; a feed the main window relays (Bambu Lab, FlashForge, Anycubic) is no longer drawn.
  `renderer/cam/cam.js` (`_off`, `setOff`, `startFeed`, `stopFeed`, `stopExt`),
  `renderer/cam/cam.html`, `renderer/cam/cam.css`.

- TigerScale card: a "Wake up" button (when the scale is asleep or shown offline) lights its
  screen through the firmware's `POST {lan_url}/wake?c=<lan_access_code>`, which presses nothing;
  the answer shows on the button ("Screen on" / "No answer" / "Update the scale" for a firmware
  without `/wake`). The live view and the screenshot wake a sleeping scale the same way instead of
  a tap in the middle, which pressed a button when `power_state` was one beat stale; on a firmware
  without `/wake` the screenshot is read as it is. `main.js` (IPC `tigerscale:wake`,
  `tigerscale:screenshot`), `preload.js` (`tigerscale.wake`), `renderer/IoT/tigerscale/index.js`
  (`_buildScaleLanHtml`, `_scaleWake`), `renderer/IoT/tigerscale/live.js`. i18n: `scaleWake`,
  `scaleWakeDone`, `scaleWakeFail`, `scaleWakeOld` (11 locales).
- TigerScale live view: its Screenshot button closes the live view before opening the preview,
  which used to open behind it (two `.modal-overlay` of the same z-index, the live one added last),
  so the click seemed to do nothing. `renderer/IoT/tigerscale/live.js` (`openScaleLive`).
- A Bambu Lab spool is saved or linked only once BOTH of its chips are read (two UIDs,
  same tray UID): while one is missing, every Link banner gives way to a "1 of 2 chips
  read" notice saying what to do (TigerScale: Settings → RFID → Auto with the spool in
  place; TigerPOD: set the spool down flat between the readers), and creations that
  would take the chips are refused. Other makers' chips are unchanged.
  `renderer/rfid_protocol/linked/index.js` (`bambuPairGap`, `bambuPairGapHtml`,
  `_pairBlocked`, `_paintPairGap`, `makerReader`), `renderer/rfid_protocol/linked/linked.css`
  (`.lc-pair-gap`), `renderer/inventory.js` (`saveAddProduct`, `_catalogCreate`,
  `_adpRenderFoot`), `docs/LINKED-CHIPS.md`. i18n: `bambuPairMissing`,
  `bambuPairHintPod`, `bambuPairHintScale`.
- A `tigertag://report?kind=<bug|idea|improve|question>&about=<studio|tigertouch|tigerpod|tigerscale|tigerspool|mobile>&title=…&body=…`
  link opens the request card ("Improvements & suggestions") pre-filled, as the AI assistant's
  `open_ticket` does; a link that arrives before sign-in opens it after. Pre-fill only: the user
  still ticks that the request is public and presses Send. `renderer/inventory.js`
  (`_handleReportDeepLink`, `_pendingReportLink`, flushed in `setConnected`), `main.js` (deep-link
  comment), `CLAUDE.md` (Friends / deep links).
- A TigerScale can stand in for a TigerPOD: while its TigerPOD tool is open on its screen, its
  two readers show up in Studio as two more RFID readers ("TigerScale <name> #1" / "#2"), and every
  chip feature works on them as on a USB reader (open the spool of a chip put down, write a blank
  chip, TigerTag+ upgrade, restore, erase, NFC tools). `services/scale-pod.js` (`ScalePods`) speaks
  the reader-process messages of `services/nfc-process.js` over `ws://<scale>/pod?c=<lan_access_code>`
  for the account's scales that publish `lan_url` + `lan_access_code` (local addresses only, retried
  every 5 s, the code never logged); `main.js` routes each request to whichever side owns the reader
  (`_nfcPost`, `_nfcUp`, IPC `tigerscale:pod-scales`); `preload.js` (`tigerscale.podScales`);
  `renderer/IoT/tigerscale/index.js` hands the list over on every scales snapshot (`_syncPodScales`).
- A spool can be mounted in a printer slot (AMS / CFS / ACE / holder / Ext.) from its detail
  panel: the Storage location section gains a printer row and a slot picker (printer → unit →
  slot). It writes the `uids` already reserved on `printers/{brand}/devices/{id}.units.{unitId}.slots[i]`;
  assigning evicts the previous occupant and removes the spool from any other slot, twin ids go
  together. `renderer/inventory.js` (`spoolMountOf`, `assignSpoolToPrinterSlot`, `_detailMountHTML`,
  `_wireDetailMount`, `_refreshDetailMount`), `renderer/css/10-settings.css`. ROADMAP P1/P2/P4
  marked partly shipped.
- A Bambu Lab chip placed on a PC/SC reader is read: its sectors open with keys derived
  from its UID (HKDF-SHA256, per the Bambu Research Group's RFID-Tag-Guide), the data
  blocks are decoded (material, colour, weight, diameter, temperatures…) and the
  new-chip card shows them above its choices; "Catalogue" opens on Bambu Lab and the
  detailed type, sorted by closeness to the chip's colour, the closest product's card
  opened at once within ΔE 10 (`_cpkChipColor`, `_cpkChipRank`). Read only, nothing written, signature not checked. New
  `services/bambu-tag.js` (`bambuKeysA`, `parseBambuBlocks`); `services/nfc-process.js`
  (`_readBambu`, no NTAG read for a MIFARE Classic 1K); `main.js` (`bambu` on
  `rfid-foreign-chip`); `renderer/rfid_protocol/linked/index.js` (`presentBambuInfo`,
  `_bambuSummaryHtml`), `linked.css` (`.lc-bambu*`); `renderer/inventory.js`
  (`openCatalogPick` `prefill`); `docs/LINKED-CHIPS.md`. Not tried on a real chip yet.


### Changed

- `README.md` opens with an "Unofficial fork" warning and gains a "What this fork adds or changes"
  section (base version 2.59.2, no fork installers, additions, fixes, and what is still in progress:
  printer-slot mounting does not work yet).
- `README.md`: the download buttons, the release / build badges, the `git clone` command and the
  Issues link point to this fork (juditech3D) instead of the official repository.
- Release v2.59.2-fork.1: `package.json` / `package-lock.json` version, `build.publish` owner `juditech3D` (auto-updater follows the fork), `.github/workflows/build.yml` without macOS and Web sync, `CHANGELOG.md`, `data/release-notes/v2.59.2-fork.1.md`.
- Release v2.59.2-fork.2: `package.json` / `package-lock.json` version, `CHANGELOG.md`, `data/release-notes/v2.59.2-fork.2.md`, FEATURES / llms.txt version. Bundled data not refreshed (`db_update.py` cannot reach the API from the build session).
- Release v2.59.2-fork.3: `package.json` / `package-lock.json` version, `CHANGELOG.md`, `data/release-notes/v2.59.2-fork.3.md`, FEATURES / llms.txt version. Bundled data not refreshed (`db_update.py` cannot reach the API from the build session).
- Release v2.59.2-fork.4: `package.json` / `package-lock.json` version, `CHANGELOG.md`, `data/release-notes/v2.59.2-fork.4.md`, FEATURES / llms.txt version. Bundled data not refreshed (`db_update.py` cannot reach the API from the build session).
- Upstream v2.60.0 merged in; the fork's own entries for the plan wheel scroll (#323), the `.ttag` Import-mode fix (#319) and the ROCKEY-ARM filter (#320) dropped, upstream ships the same changes and its code was kept. Version set to 2.60.0-fork.1 (not released).
- Release v2.60.0-fork.1: `CHANGELOG.md`, `data/release-notes/v2.60.0-fork.1.md` (version already set by the merge). Bundled data is upstream's refresh (24,865 products).
- Upstream main 99c9b1a merged in (after v2.60.0): the Printers board is rebuilt only when its shape changes and the side panel's connect button patches the status dots, so cameras no longer flicker at launch or on Connect / Disconnect (`renderer/inventory.js`, `renderer/CODEMAP.md`). Version 2.60.0-fork.2 (not released).

### Fixed

- Settings → "Check for updates" no longer prints electron-updater's raw error (URL, HTTP
  headers, stack) when a release is tagged but its build has not uploaded `latest.yml` yet: it
  says an update is being published and to wait a few minutes. A network failure and any other
  error each get one short sentence; the full error goes to `main.log`. `main.js`
  (`updaterErrorReason`, sends `reason` instead of `error` on `update-status` and
  `update:check-now`), `renderer/inventory.js` (`updateErrorText`), `CODEMAP-main.md`.

### i18n

- Spool → printer slot: `mountSectionLabel`, `mountNone`, `mountPick`, `mountChange`, `mountClear`, `mountSlotEmpty`, `mountNoSlots`, `mountHint` (after `storageNotPlaced`), 11 locales.
- Bambu Lab chip: `bambuChipSummary` (after `linkedChipTitle`), 11 locales.
- Update check: `aboutCheckUpdatePending`, `aboutCheckUpdateOffline` (after `aboutCheckUpdateErr`, whose text is now a full sentence), 11 locales.
