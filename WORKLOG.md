# Worklog — v2.62.0 (in progress)

## Added
- Labels: print a label on a Bluetooth label printer from the label card ("Bluetooth label printer" button, under Print): Niimbot (B1, B1 Pro, B21, B21 Pro, B3S, B18, D11, D101, D110, D110_M), Phomemo M110 / M120 / M200 / M220 / M221 and Marklife P15, model by model as the mobile app does (`renderer/labels/ble-printer.js`, Web Bluetooth). The model comes from the Bluetooth name; the label is built at the printer's resolution (300 dpi on the B1 / B21 Pro) and the narrow 12 mm heads (D-series, B18, P15) always print the slim 40 × 12 template turned a quarter. Every Bluetooth print keeps a safety margin on each side of the label, on both axes (0.5 mm), on top of the template's (the drawing is scaled down and centred; PNG / PDF / SVG unchanged). Niimbot speaks one of three sequences; the D110_M asks its protocol (from 300: the v4 sequence, the only one that inks it). Each printer keeps the template of its roll (keyed by its Bluetooth name, `tigertag.blePrinter`): a print takes the printer's own, else the template picked last, and the card switches to it; picking a template stores it for the printer used last. Several printers in range are listed under the button to pick one (`select-bluetooth-device` in `main.js`, `ble:prefer` / `ble:choose` / `ble:cancel` / `ble:devices` / `ble:gave-up`, bridged in `preload.js`); one in range is taken at once. Checked on paper from Studio: D110_M (slim 40 × 12), B1 (classic 40 × 30, centred). macOS: `NSBluetoothAlwaysUsageDescription` in `package.json` `build.mac.extendInfo`. Files: `renderer/labels/ble-printer.js`, `renderer/labels/index.js`, `renderer/labels/labels.css`, `main.js`, `preload.js`, `package.json`, `docs/i18n-keys.md`.
- Labels in a batch: in select mode, the bulk bar's "Labels" (own inventory only) opens the label card on the selected spools — "N labels" with the preview browsed one by one, one template and the same values for all, the Spool / Filament switch making it one label per spool or one per filament (spools of one catalogue product share one; a spool with no product keeps its own). "Print N labels on <model>" sends them in one go to the default Bluetooth label printer: Niimbot b1 / v4 as ONE connection and ONE job of N pages (count in print start, each page sized / sent / ended, then the status until N are out), the old Niimbot form repeating its one-page job on one connection, the Marklife P15 one connection per label with the LOW speed and a medium density (one job per connection only), Phomemo one connection per label — as validated on paper from the Mac on the B1, B1 Pro, D110_M and P15 (2026-11-26). While it runs the key becomes Stop and the message says "Label 3 / 12…"; stopped or dropped, it says how far it got and "Resume from label N" goes on from the next one. Every label printed counts as a print (print_label). A batch is Bluetooth only (the card says so; PDF / PNG / SVG stay on a single spool's label). `printLabelsBle` (one label = a batch of one), `niimbotRun`, `phomemoOne`, `marklifeOne` (`ble-printer.js`), `openLabelBatch`, `batchItems`, `printBatch` (`labels/index.js`), `#bulkLabels`. i18n: `bulkLabels`, `labelBatchCount`, `labelBlePrintN`, `labelBatchPrint`, `labelBatchStop`, `labelBatchProgress`, `labelBatchResume`, `labelBatchStopped`, `labelBatchDone`, `labelBatchFailed`, `labelBatchBleOnly`. Files: `renderer/labels/ble-printer.js`, `renderer/labels/index.js`, `renderer/labels/labels.css`, `renderer/inventory.js`, `renderer/inventory.html`, `renderer/css/70-detail-misc.css`, `renderer/CODEMAP.md`, `renderer/locales/*.json`, `docs/i18n-keys.md`.
- Bambu Lab P3C: catalogue id 15 (`data/printers/bbl_printer_models.json`, picture `assets/img/bbl_printers/p3c.png` cut out of Bambu Lab's store photo), model code `N11` and serial prefix `331` in `probe.js` (plus the H3C's `32X` → 14), both read off Bambu Studio's `resources/printers/N11.json` / `N10.json`. The H3C with seven PrintTools instead of nine: the same tool reading gives seven pills T1–T7; its AMS 3P (module `n11a`) is a new unit kind `ams3p` with seven bays ("AMS 3P", 4 + 3 on the board, 5 + 2 on the Filament card) and, like the H3C, no external spool tile unless the machine reports one (`bambuHasExt`, `bambuBayCount` in `cards.js`, `_bblParseModules` in `index.js`, `_UNIT_WORD` in `inventory.js`). The chamber is shown without a setpoint: Bambu Studio has `support_chamber_temp_edit` false for it. Never seen on a real P3C — assumed to report like the H3C. Docs: `renderer/printers/bambulab/PROTOCOL.md` §16.10 + appendix A, `docs/printer-storage-terms.md` (`ams3p`).

## Changed
- Labels, Bluetooth first: the label card's main key prints straight to the default label printer ("Print on Niimbot B1" — the printer used or chosen last), with a "Change printer" key beside it; Print, PDF, PNG, SVG are one row of secondary keys under it. The default printer is taken the moment it is seen (`ble:prefer` `{ prefer }` in `main.js`); not seen within 6 s, or none and several in range, the printers in range open in a window (`openDialog`, one row per printer: model, Bluetooth name, "Default" pill) instead of buttons under the key. "Change printer" opens that window in list mode (`{ list: true }`: always listed, even one printer; nothing printed) and makes the pick the default. The roll template is now remembered per printer MODEL (`tigertag.blePrinter.templates` keyed by the model's name; entries keyed by a Bluetooth name are still read), and the card takes the default printer's template when it opens or when the default changes. A "Which printers work?" link under the key and in the printer window opens the wiki's Bluetooth label printers page (tested models, our pick) in the app's language (`openBleGuide`, `https://wiki.tigersystem.io[/<lang>]/compatibility/label-printers/`, all 11 languages answer). New `defaultBlePrinter`, `setDefaultBlePrinter`, `modelTemplate`, `choosePrinter`, `cancelChoose` (`ble-printer.js`), `printerChooser`, `pickDefaultPrinter`, `followDefaultPrinter`, `openBleGuide` (`labels/index.js`; `lang` added to the labels ctx in `inventory.js`). Files: `renderer/labels/ble-printer.js`, `renderer/labels/index.js`, `renderer/labels/labels.css`, `main.js`, `preload.js`, `CODEMAP-main.md`, `renderer/locales/*.json`, `docs/i18n-keys.md`.
- Labels, Bluetooth said out loud: the main key carries the Bluetooth logo (was a price tag), the swap arrow beside it is now the Bluetooth logo (still an icon-only key, aria-label "Change"), the compatibility link loses its book icon and reads "Compatible printers". The printer window has the Bluetooth logo on top, alone (no tile around it, 44 px), the title "Bluetooth printers" and no sub-text; each row has the Bluetooth logo, muted (orange on the default and on hover) and the "Looking for printers…" spinner stays under the printers found while the search goes on. The window no longer flickers: Chromium reports the printers in range several times a second and the list was rebuilt (spinner included) on every report; now a printer seen stays listed while the window is open, the rows are redrawn only when a new printer appears, and the spinner sits outside the list (`printerChooser`). New icon `assets/svg/icons/icon_bluetooth_searching.svg` (Lucide `bluetooth-searching`, like the other Lucide icons) as `.icon-bluetooth` (`renderer/css/70-detail-misc.css`). Shorter texts: `labelBlePickTitle`, `labelBleChange`, `labelBleCompat`, `labelBleSearch`, `labelBleNone` reworded; `labelBlePickText` removed. Files: `renderer/labels/index.js`, `renderer/labels/labels.css`, `renderer/css/70-detail-misc.css`, `assets/svg/icons/icon_bluetooth_searching.svg`, `renderer/locales/*.json`, `docs/i18n-keys.md`.

- Labels at 300 dpi, nothing asked: the label card's 203 / 300 dpi switch is gone; Print, PDF, PNG and SVG are always laid out at 300 dpi (`EXPORT_DPI` in `renderer/labels/index.js`, an older saved `dpi` in `tigertag.label` is ignored), and a Bluetooth print keeps its printer head's own resolution (203 on the B1 / D110 / P15, 300 on the B1 Pro / B21 Pro — resampling a 300 dpi layout to a 203 dpi head would blur the QR), as the mobile app does. The MCP `get_label` still takes an optional `dpi`, 300 by default (`docs/MCP.md`). Files: `renderer/labels/index.js`, `renderer/labels/labels.css`, `renderer/locales/*.json`, `docs/i18n-keys.md`, `docs/MCP.md`, `CLAUDE.md`.
- Search filters: the Diameter field (1.75 / 2.85 mm) now filters the catalogue and the products / Lists views too, not only the spools — `data1` of a filament (catalogue `RFID_Data.data1`, product `cloudSeed`), only when it is an id of the diameter table (`_fbDiam`, `FB_FIELDS` in `renderer/inventory.js`). Files: `renderer/inventory.js`, `renderer/CODEMAP.md`.

## Fixed
- Bambu Lab RTSP cameras (X1C / X1E / P2S / H2x): the live view no longer repeats one picture for seconds. Pictures dated on arrival (since 2.46) went through an `fps=30` filter: a burst arriving together fell into one 1/30 s slot, the rest was dropped and the one kept repeated until the next burst (an X1C measured at 468 pictures in 15 s, 61 different, one held 3.5 s). The filter is gone and `-fps_mode vfr` sends each decoded picture once (not `passthrough`: two pictures with the same arrival date stopped ffmpeg, "Invalid pts <= last"). Measured on that X1C after a reboot: 585 pictures in 64 s, all different, longest gap 1.4 s. What remains is a TLS cut (`-9806`) about once a minute, from the printer side, after which the feed restarts. Files: `main.js`, `CODEMAP-main.md`.
- Bambu Lab cameras no longer stay frozen for good. The RTSP restart count never went back to zero, so those once-a-minute TLS cuts used up the 10 restarts and the camera gave up after ten minutes or so of a healthy stream; the count now restarts with each launch that delivers a picture (the JPEG cameras already did). And a camera that has stopped (given up while a printer rebooted, say) is started again when the camera wall or the printer card is reopened: it counts as running only while pictures arrive (`_camRunning`, 20 s), no longer as soon as a last picture is kept. Files: `main.js`, `renderer/printers/bambulab/index.js`.
- Snapmaker: the Moonraker link opens with the account, like Bambu Lab, Elegoo and Anycubic, instead of only when a Printers view or the side card is shown, so the MCP `list_printers` reads the job and the loaded filament of a U1 that is printing (#366, by Ptitlouis6012; checked on the demo U1, not on a real one). Files: `renderer/inventory.js`, `renderer/CODEMAP.md`.
- TigerCoins: the Deals banner's balance now follows a send. Sending coins (or any fresh status) updated the header balance but not the banner card, which kept the figure of its last render until the view was redrawn; `_paintDealsBadge` now patches the banner's balance and its accessible name in place. File: `renderer/inventory.js`.
- Cart: adding a product the stock already covers now lists it (explicit quantity 1, `orderQty`), and the cart button on a product marked earlier but hidden does the same, then opens the cart (#365, by Ptitlouis6012). Files: `renderer/inventory.js`, `renderer/CODEMAP.md`.
- RFID readers on Windows: the "Microsoft IFD" reader Windows lists on its own (seen on a Surface Go 2 next to a TigerPOD, never holds a chip) is skipped like the YubiKey / Windows Hello / ROCKEY ones, so the burn window no longer waits on it for good (#362, by Ptitlouis6012; not tested on a Surface). File: `services/nfc-process.js`.
- Anycubic Cloud: an expired session is now said, and announced before it ends. The cloud token is a JWT good for 90 days (`exp`, read on a Kobra X token) that a newer slicer login can also revoke; when it ended, the cloud answered `10001` to everything (camera included) and Studio only showed one toast that went away — the printer looked fine and the camera stayed black. Now `acuCloudAuth` reads the token's `exp`: from 14 days before it, a warning banner tops the printer's live block (and one toast per launch in the last 7 days); once rejected (`10001`, camera order 1001 included) or past `exp`, the badge says "Session expired" and a red banner says what is lost. Every cloud REST answer goes through `_acuAuthCheck` (getInfo, printer info, orders, slot / external spool sets, files list / delete, camera order 1001), so any 10001 starts it; the camera box itself then says the session expired, with Reconnect, instead of a silent hero photo (`widget_camera.js`, `acuCloudCamExpired`). Both banners carry a Reconnect key (`acuCloudReconnect`): a bridge-mode slicer's token if one is running, else the Anycubic Cloud sign-in panel in reconnect mode (`openAcuCloudReconnect`, titled "Reconnect"), whose verified token goes to every cloud printer (`_acuApplyCloudToken` → `updateAnycubicCloudToken`). The sign-in webview now also loads when it was created a moment earlier (it waited for `dom-ready`). Files: `renderer/printers/anycubic/index.js`, `renderer/printers/anycubic/add-flow.js`, `renderer/printers/anycubic/widget_camera.js`, `renderer/printers/anycubic/anycubic.css`, `renderer/printers/anycubic/PROTOCOL.md`, `renderer/locales/*.json`, `docs/i18n-keys.md`.
- Colour search: a product's brand-declared RAL now counts. `_catRals` read top-level `rals` / `ral`, which catalogue items do not have, so "declared by the brand" never fired; it now reads `color_info.rals` / `ral` and keeps only the codes whose `ral_sources` / `ral_source` is `brand` (a RAL the Manager estimated, source `auto`, never jumps the ΔE order). Same rule as the mobile app. No bundled product carries a brand RAL yet, so nothing changes on screen today. File: `renderer/inventory.js`.
- Colour bars and colour search are one at a time, as the two bars already were: touching a bar drops the colour search (HEX / RAL / photo), and picking a colour puts the bars back. Asking for both used to intersect two unrelated searches and read as a broken filter. File: `renderer/inventory.js` (`_catColorSet`, the views' `hueGroup.solo`).
- Catalogue view emptied by the filters: the title said "It's there — your filters are hiding it", which read as nonsense; it now says "Nothing gets through these filters" (`catEmptyFilteredTitle`, 11 locales, same wording as the mobile app).

## Removed

## i18n
- Added `labelBle`, `labelBleSearch`, `labelBleChoose`, `labelBleConnect`, `labelBlePrinting`, `labelBleDone`, `labelBleNone`, `labelBlePrintTo`, `labelBleChange`, `labelBlePickTitle`, `labelBleDefault`, `labelBleCompat` (11 locales).
- Removed `labelDpi` (11 locales).
- Added `acuCloudReconnect`, `acuCloudBadgeExpired`, `acuCloudCamExpired`, `acuCloudAuthExpired`, `acuCloudAuthSoon`, `acuCloudAuthSoonToast`; reworded `acuCloudTokenStale` (11 locales).

## Fork additions (kept on top of upstream v2.62.0)

- Upstream v2.62.0 merged in. Version 2.62.0-fork.1 (not released).
- Marklife P15 over Bluetooth prints again on the fork's P15 ("P15_Z0650_BLE"): upstream's `10 FF FE 01` / `FE 45` sequence fed nothing while the card said "printed". `marklifeOne` (`renderer/labels/ble-printer.js`) now sends the L11 sequence the fork's old `p15.js` used (density `10 FF 10 00 02`, 15 × `00`, `10 FF F1 02`, raster, `1D 0C`, `10 FF F1 45`), paced 30 ms a write, and waits for the printer's answer on FF01 (8 s at most; a fault such as out of paper is reported). The P15 prints the 25 × 12 mm `p15` template (upstream forced the slim 40 × 12, longer than its 30 mm labels): `template` on its `MODELS` entry, read by `modelTemplate`. In the label card the Bluetooth key is greyed out when a narrow-head printer's own format is not the one picked, with a line naming it. i18n: added `labelBleNoFit` (11 locales).
- Labels after the merge: upstream's Bluetooth printing (`renderer/labels/ble-printer.js`: Marklife P15, Niimbot, Phomemo, batches from the selection bar) replaces the fork's own P15 path. Removed `renderer/labels/p15.js`, the fork's `select-bluetooth-device` chooser in `createWindow` (`label:bt-pick`, `label:bt-devices`), `label:bitmap` / `labelBitmap`, the P15 line of the Printer list and `assets/img/label_printers/marklife_p15.png` (+ its master). The fork's Printer list (installed printers without the dialog, Brother QL on the network), A4 sheets with copies, the values drawing and the batch card are kept; the card's Bluetooth key leads unless Print goes to a printer picked in that list. The 203 / 300 dpi switch is gone as upstream (exports at 300 dpi). The default Bluetooth printer's roll template follows the card only while Print goes to the system dialog. `docs/LABEL-PRINTERS.md`, `CLAUDE.md` (`tigertag.label`), `llms.txt`, `docs/i18n-keys.md` updated. i18n: removed `labelPrinterP15`, `labelPrinterConnected`, `labelBtPick`, `labelBtNoName`, `labelBtNotConnected`, `labelBtConnect`, `labelBtSearching`, `labelBtUnavailable`, `labelP15NoFit`, `labelP15NotFound` (11 locales).
- Upstream v2.61.0 merged in (with the camera wall from fork main). The fork's Screenshot fix (close the scale's live view first) kept next to upstream's #335 (screenshot overlay moved to the end of the page). Version 2.61.0-fork.1 (not released).
- Brought in from the fork's upstream proposal branches: printers board widgets give way when placed automatically (#42); the P15 is offered only formats that fit its 30 mm labels; no values drawing for a format with no values; a PDF follows the Sheet choice (A4 or the label's size) and a printed or saved document is titled after its file name. `renderer/inventory.js`, `renderer/labels/index.js`, `main.js`, `docs/LABEL-PRINTERS.md`.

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
- Label card: a "Sheet" choice for the system print dialog and installed printers — the
  label's own size (default), A4 with the label in the top-left corner, or A4 on a full
  sheet's grid centred on the page (the label in its top-left place) — remembered per printer, for drivers that know no page but A4 and printed the
  label blank (#263). PDF / PNG / SVG keep the label's size. `renderer/labels/index.js`
  (`LABEL_PAGES`, `pageFor`, prefs `pageBy`), `main.js` (`label:render` `page`), `CLAUDE.md`
  (`tigertag.label`). i18n: `labelPage`, `labelPageLabel`, `labelPageA4TopLeft`,
  `labelPageA4Centre`, `labelPageHint`.
- Label card on an A4 sheet: the preview draws the whole sheet with each label where it
  prints, and a "Copies" field (plus "Stock (n)" on a Filament Label: one per spool of that
  product in stock) lays several copies out with a chosen spacing (prefs `sheetGap`, 5 mm by default, shown once there is more than one copy) and a margin off the sheet's edges (prefs `sheetMargin`, 0 by default), filled from the
  top-left place, going on to further sheets when one is full; a − / + zoom (100–400 %)
  looks closer at the sheet. `renderer/labels/index.js`
  (`sheetLayout`, `sheetsFor`, `sheetCopies`), `renderer/labels/labels.css` (`.lbl-sheet`,
  `.lbl-copy`), `main.js` (`label:render` `sheets`), `renderer/inventory.js` (ctx
  `stockCount`). i18n: `labelCopies`, `labelCopiesStock`, `labelCopiesFit`, `labelCopiesSheets`,
  `labelSheetGap`, `labelSheetMargin`.
- Stock selection bar: a "Labels" button opens the label card for every selected spool
  (a twin pair once): one label each with its own QR, "Copies each", printed in one run
  — tiled on A4, one page each otherwise, one after the other on the P15 / Brother QL —
  and one PDF holding them all (PNG / SVG stay single-label). The open card follows the
  selection: ticking or unticking a spool updates it, copies kept (`syncLabelBatch`). `renderer/labels/index.js`
  (`openLabelBatch`, `runOf`, `labelsOut`), `main.js` (`label:render` `labels`, indexed
  `sheets`), `renderer/inventory.html` / `70-detail-misc.css` (`#bulkLabels`),
  `renderer/inventory.js`, `CODEMAP-main.md`. i18n: `bulkLabels`, `labelBatchCount`,
  `labelCopiesEach`; `labelPageA4Centre` reworded.
- Label card values: chosen on a giant drawing of the label, drawn for every format from its
  own layout (brand, pill, series bar, colour and its codes, rule, a stand-in QR; texts kept
  clear of the pill and QR and shrunk to fit as printed; sized in
  container units), where each values line sits where it prints as a highlighted choice
  showing the value it prints for this spool. `renderer/labels/index.js` (`giant`, `slotSel`, `fakeQr`),
  `renderer/labels/labels.css` (`.lbl-giant*`).
- Detached camera wall: while its window is open, the main window's wall shows a notice
  ("The camera wall is open in its own window") with a "Bring the wall back" key instead of a
  second copy of every feed; closing the detached window, or that key, brings the wall back.
  While it is open the main window receives no camera frames (`_camToSender` in `main.js`) and
  closes its own Creality sessions, so each feed is carried once.
  `main.js` (`cam:close-detached`, `cam:detached-closed`), `preload.js` (`closeCamWindow`,
  `onCamWindowClosed`), `renderer/inventory.js` (`_camDetached`). i18n: `camWallDetachedTitle`,
  `camWallDetachedSub`, `camWallReattach`.
- Detached camera wall window: the same keys as the main wall. Each card's head has a key that
  stops that camera, a stopped card shows a play key that brings it back, and the titlebar has
  "Stop all cameras" / "Show all cameras". A stopped Creality or external camera closes its own
  connection; a feed the main window relays (Bambu Lab, FlashForge, Anycubic) is no longer drawn.
  `renderer/cam/cam.js` (`_off`, `setOff`, `startFeed`, `stopFeed`, `stopExt`),
  `renderer/cam/cam.html`, `renderer/cam/cam.css`.
- Printers board and camera wall: the Arrange / zoom / "Stop all cameras" bar has its own row
  above the plan instead of floating over it, so it no longer covers the top of a card (on a
  window narrow enough for the top row to reach the right edge, it sat on a camera feed).
  `renderer/css/40-printers.css` (`.pv-plan-bar`).
- Fixed: "Show all cameras" after "Stop all cameras" did not restart Bambu Lab feeds — the cards
  kept the last frame as if live and the detached window stayed on its loading dots.
  `bambuStopCam` now forgets the last frame, so the next start opens the stream again
  (`renderer/printers/bambulab/index.js`).
- Camera wall: it is fitted again whenever a card changes size (a stream arriving), through a
  ResizeObserver, and the "does it fit" test uses the cards without the padding, so a wall that
  fits never scrolls (`_fitCamWall`, `_watchCamWall` in `renderer/inventory.js`).
- Camera wall: the same "Show all cameras" / "Stop all cameras" keys as the Printers board.
  Cut, every card keeps its place and size on a placeholder carrying its own play key, which
  brings that one camera back while the others stay cut (clicking elsewhere on the card still
  opens the printer); a live card's head has a key that cuts that camera alone, and the streams only
  the wall was holding are closed (session-only). The wall is sized to its cards outside
  Arrange, and its scroller is locked when they all fit, so the wheel no longer slides the
  cameras under the bar; the Printers board is locked the same way when every machine fits
  (outside Arrange). `renderer/inventory.js` (`_camWallCut`, `_camWallStopAll`,
  `_camWallPlayAll`, `_layoutCamWall`, `layoutPrintersPlan`, `#cwCamPlayAll`, `#cwCamStopAll`). i18n: reuses
  `boardCamPlayAll`, `boardCamStopAll`; adds `camWallStopOne`.
- Printers board: a "Show all cameras" key plays every camera that can be shown (as if each
  play key were pressed, external camera cards included), shown while one is not playing; a
  "Stop all cameras" key, shown while a feed is
  playing, puts every camera back on its play key at once — the machines' played cameras
  (Bambu Lab, Creality, FlashForge and Anycubic streams are closed, the others go with their
  card) and the external camera cards — except the machine open in the side panel. The
  automatic start waits until the board is opened again from another view; a play key still
  starts its own camera (#272). `renderer/inventory.js` (`_camStopAllBoard`, `_camAutoHeld`,
  `_camPlayAllBoard`, `_syncCamStopBtn`, `_autoStartCams`, `setViewMode`), `renderer/ext-cam/ext-cam.js`
  (`extCamBoardLive`, `extCamBoardPauseAll`, `extCamBoardIdle`, `extCamBoardResumeAll`, `boardCardHtml`, `wireCards`),
  `renderer/css/40-printers.css` (`.pv-plan-bar > [hidden]`, `.cam-play--shown`),
  `renderer/CODEMAP.md`. i18n: `boardCamStopAll`, `boardCamPlayAll`.

- Tile views in select mode: a "Select All" key beside "Select" ticks every spool the
  current filter shows (pressed again, unticks them) — the list header's master box, which
  the tiles had no equivalent of. `renderer/inventory.html` (`#btnSelectAll`),
  `renderer/inventory.js` (`_syncSelAllHeader`), `renderer/css/70-detail-misc.css`
  (`.inv-select-all`). i18n: reuses `ctxSelectAll`.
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
- A USB barcode / QR scanner works anywhere in the app: a burst of quick keys outside any field,
  closed by Enter or Tab, is taken as a scan. Its code (or one found inside a QR link) is matched
  exactly against the catalogue (barcode, SKU, id): the Catalogue view opens on it with the product
  selected, so its card is ready to add the spool. A spool QR link (qr.tigertag.io) opens the spool;
  an unknown code stays a search and says so. A field with the focus keeps every key. Digits are
  read from the physical key (`e.code`), so a scanner set to the US layout works on an AZERTY computer.
  `renderer/inventory.js` (`_onCodeScanned`, `_catalogProductsForCode`).
- The barcode scanner has a mode button in the view row (next to Select): "Scanner: everywhere"
  (default, as before, and a code scanned or pasted into the search bar then Enter also opens its
  product), "Scanner: search bar" (only the search bar acts on a code), "Scanner: off" (the search
  bar is a plain search, nothing caught outside fields). Each click moves to the next mode; saved
  on this computer. `renderer/inventory.html` (`#btnScanMode`), `renderer/inventory.js`
  (`_scanMode`, `_setScanMode`, `_paintScanMode`), `renderer/css/70-detail-misc.css`
  (`.inv-scan-btn`), `CLAUDE.md` (localStorage `tigertag.scanMode`). i18n: `scanModeOff`,
  `scanModeSearch`, `scanModeAll`, `scanModeAria` (11 locales).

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

- Labels print straight from Studio, without the system print dialog. The label card gains a
  "Printer" list: the system dialog (as before), a **Marklife P15** over Bluetooth LE (found and
  connected by Studio, Web Bluetooth, `select-bluetooth-device` picks it by its advertised name; a Connect
  button starts the scan alone, and while it runs every device seen is listed in the card to pick by
  hand, the names seen being logged when nothing was picked),
  every printer installed on the computer (printed silently through its driver), and the
  **Brother QL** printers announced on the network over mDNS (raster sent to TCP 9100, no driver;
  the roll is the one picked in the card's "Roll" list, else read from the printer's status; a QL-580N
  answers none over the network, so the card then asks for the roll instead of sending a job the
  printer would refuse; the label is turned and scaled down to fit the roll's printable width). An installed Brother QL is printed the same way, on the address behind its Windows printer port or one typed in the card's "Address" field (a Windows port names the printer by host name, BRN…, and is read as such). The mDNS search listens on every LAN interface: on a computer with a VPN or Hyper-V adapter the default socket heard nothing.
  A tenth template "Marklife P15" (25 × 12 mm, a margin on the P15's 12 × 30 mm labels, its series in bold black text rather than white on a black band, which fills in at 203 dpi) fits the P15's labels, and an eleventh "Brother 62 × 29" (four value slots, laid out on the 58 × 23 mm printable area of the QL's DK-11209 labels; a die-cut job is sent at the exact printable length, 271 lines for 62 × 29, or the printer stops on an error), picked with a Brother QL or its 62 × 29 roll (a QL is asked which roll it holds over SNMP v1 — prtInputMediaName, which the QL-580N fills while answering no raster status over the network — and the card takes that roll and its template; the card shows "Printer ready", or "In error: press the printer's Power button once", from the printer's SNMP state line, read every 5 s while it is open; the card's messages and the printer's state are coloured pills — blue while printing or searching, green once sent or ready, red on an error, the message right under the printer rows — a QL-580N in a media error is not cleared from the network); a size the chosen printer's roll cannot take (P15, or the QL roll picked, 5 % leeway) is greyed out, and changing printer or roll moves off it; each printer brings back
  the format last picked with it (`templateBy`), the P15 starting on its own template and never
  keeping a label too wide for its roll, and a direct printer prints at its own resolution (P15 203 dpi, QL 300 dpi).
  P15 protocol (L11, service 0xFF00, credit flow control) from the MIT thermoprint project. New
  `renderer/labels/p15.js`, `services/label-printers.js`; `main.js` (`_labelImage`, `label:printers`,
  `label:bitmap`, `label:print-ql`, `label:render` `deviceName`, `select-bluetooth-device`, the
  `enable-blink-features=WebBluetooth` switch that Linux needs);
  `preload.js` (`listLabelPrinters`, `labelBitmap`, `printLabelQl`); `renderer/labels/index.js`
  (`printDirect`, `searchPrinters`, `printerFor`, layout `p15` with `pillAt`), `labels.css`;
  `CODEMAP-main.md`, `CLAUDE.md` (`tigertag.label`), `llms.txt`, `docs/i18n-keys.md`, `docs/LABEL-PRINTERS.md`
  (setup, troubleshooting, USB QL via its driver, adding a printer). Printed on a Marklife P15 and a
  Brother QL-580N (62 × 29). The Printer list shows each printer's picture (an option's `data-thumb`,
  drawn by `_enhanceSelect` in the list and on the button; `assets/img/label_printers/`: Marklife P15,
  Brother QL-580N for a QL-5xx, QL-800 for any other QL; masters in `assets-src/img/label_printers/`).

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
- Barcode scan: `scanUnknownCode` (after `catalogTypeUnsupported`), 11 locales.
- Bambu Lab chip: `bambuChipSummary` (after `linkedChipTitle`), 11 locales.
- Label printers: `labelTpl_p15` (after `labelTpl_qrOnly`), `labelPrinter`, `labelPrinterDialog`, `labelPrinterP15`, `labelPrinterConnected`, `labelPrinterNetwork`, `labelPrinterInstalled`, `labelPrinterSearch`, `labelP15NoFit`, `labelPrinting`, `labelPrinted`, `labelP15NotFound`, `labelBtUnavailable`, `labelBtConnect`, `labelBtNotConnected`, `labelBtSearching`, `labelBtPick`, `labelBtNoName`, `labelQlRoll`, `labelQlRollAuto`, `labelQlRollContinuous`, `labelQlNeedRoll`, `labelQlAddress`, `labelQlNoFit`, `labelQlStateError`, `labelQlStateReady` (after `labelExportFailed`), `labelTpl_ql62x29` (after `labelTpl_p15`), 11 locales.
- Update check: `aboutCheckUpdatePending`, `aboutCheckUpdateOffline` (after `aboutCheckUpdateErr`, whose text is now a full sentence), 11 locales.
