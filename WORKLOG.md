# Worklog — v2.65.0 (in progress)

## Added
- "Tu aimes TigerSystem ?" window, for an account below Gold (not a supporter, not Gold / Platinum): after 3 days of use, then every 3 days, 3 min into a session and never over another window, the mascot giving a heart, "Aide-nous à le garder gratuit. Pas de pub, pas de données revendues…" and three reasons — what a gift pays for, Gold from 5 € in all (its badge: the wall, rainbow styles, the monthly flame relight), Platinum from 25 € (its badge: the aurora style) — plus "Voir où va l'argent", which opens the Hub's transparency page without closing the window. Only "Je soutiens" (opens the support chooser) or "Plus tard" close it; it comes back 3 days later on this computer (`tigertag.supportAsk.<uid>`) and stops once the account is Gold (`_maybeAskSupport` / `_askSupport`, `renderer/inventory.js`; `.sqn-why` in `10-settings.css`).
- Creality: skip objects during a print (PR #384, Ptitlouis6012) — same button and window as the Bambu one (now shared, `renderer/printers/skip-dialog.js`); the plate is drawn from the outlines the printer pushes (`objects`, `excluded_objects`, `current_object` on its WebSocket, Moonraker `exclude_object` as fallback, bed size from Moonraker); the skip is `EXCLUDE_OBJECT NAME=…`, sent once the object is no longer the one being printed (30 s at most); `cre:http` may read `/printer/objects/query`. Seen on a K2 only. Merge follow-up: the window's object colours are theme tokens (`--plate-obj-1`…`6`, `--plate-obj-skipped` in `00-base.css`), `creality/PROTOCOL.md` §13.2 in English.
- Bambu Lab (LAN): skip objects during a print (PR #383, Ptitlouis6012) — a small button beside the lamp, for a printing or paused LAN printer with at least two objects on the plate, opens a window with the plate picture and a grid of the objects; tick, then hold to skip them in one `skip_objects` command; "skipped" shows only once the printer's `print.s_obj` says so, and after ~8 s without it the window points to Developer Mode. Objects and plate picture come from the `.3mf` already downloaded for the thumbnail (`main.js` `_bblExtractObjects`); 10 `bblSkip*` keys (11 locales); `renderer/printers/bambulab/skip-dialog.js`, `PROTOCOL.md` §5.7; demo printer obeys it. Not tried on a real printer yet.
- Trustpilot review window: after a week of use (`_firstUseTs`), 90 s into a session and never over another window, the tiger holding a speech bubble (new art `assets-src/img/tigersquad/squad-notice/tiger-review.png`, greets once, still with reduced motion) asks "Ton avis, sans filtre." over Trustpilot's five green stars (their brand colour, not clickable) — "Oui, je laisse un avis" opens `https://www.trustpilot.com/evaluate/tigersystem.io` in the browser and it is never asked again on any device (`users/{uid}.trustpilotSeen`); "Plus tard" asks again the next day on this computer (`tigertag.reviewLater.<uid>`), without saying so. No cross, Escape and a click outside do nothing; nothing given in return (`_maybeAskReview` / `_askReview`, `renderer/inventory.js`; `.squad-notice--review`, `.sqn-trustpilot-stars`, `renderer/css/10-settings.css`; `trustpilot` added to the brand colours `scripts/check-theme-tokens.mjs` exempts). `openDialog` takes `dismissible: false` for a window only an action closes (`renderer/dialog.js`).

## Changed
- Requests ("Raconte-nous tout !"): a printer's data can now be attached to any new request, whatever the product (Tiger Touch, POD, Scale, Spool, RFID Connect) or the kind (catalogue fix, brand included) — it was offered only for Tiger Studio and not for catalogue / brand requests (`renderer/report/index.js`, `printersHere`).
- Support menu ("Soutenir le projet"), laid out like the Hub's support page (tigersystem.io/transparency): the headline "Aide TigerSystem à rester gratuit." ("gratuit" in the accent), what a gift keeps running, PayPal first as the big orange "Donner avec PayPal" button tagged "Recommandé", then Ko-fi and Buy Me a Coffee side by side; the headline sits beside the mascot giving a heart (new art `assets-src/img/tigersquad/squad-notice/tiger-support.png`, the approved "back" tiger with a heart instead of the notepad); the code hint, the TigerSquad row, the "already gave?" link and the footer are unchanged (`_openCoffee`, `renderer/inventory.js`; `.support-menu-head`, `.support-opt--main`, `.support-opt-rec`, `.support-opt-row` in `10-settings.css`).
- TigerSquad, the next level offered wherever a member's level shows (Bronze / Silver → Gold, Gold → Platinum; nothing for a Platinum): the TigerSquad card of the feedback panel (below Platinum only the invitation: the next level's badge, "Prochain niveau : Platinum", the way there and an orange "Passer Platinum" / "Devenir Gold" button — nothing about the current level), the TigerSquad row of the support menu (below Platinum it only invites to the next level: its badge, "Passer Platinum" / "Devenir Gold" and the way there), and the account menu (a "Passer Platinum" / "Devenir Gold" row with the badge, opening the support menu) (`_squadUpsell`, report ctx `squadUpsell`, `renderer/report/index.js` `squadHTML`, `10-settings.css` `.support-squad:is(div)`, `60-modals.css` `.acct-drop-up`).
- Electron 41 → 45.5.0 (maintenance; Electron 41 is out of support). Chromium 156, Node 24.22.3.
  No new API adopted. `package.json` (`electron ^45.5.0`); `package-lock.json` also moves `nan`
  2.28 → 2.30 (the V8 of Electron 45 needs it for `@pokusew/pcsclite`, the NFC reader) and
  `node-abi` 4.33 → 4.43 (so `electron-rebuild` knows Electron 45); `node-hid` and serialport
  rebuild unchanged. The Firebase sign-in popup (the Google fallback when the browser sign-in
  fails) is no longer opened with `sandbox: false`: since Electron 45 a child window whose sandbox
  differs from its opener's opens with no `window.opener`, which would have broken the popup
  (`main.js` `setWindowOpenHandler`). Label PNG export waits for the offscreen window's first
  frame before capturing it (`_captureFirstFrame`, `main.js` `label:render`): on Electron 45 an
  immediate `capturePage()` failed every time with "UnknownVizError" (about one time in two
  already on 41); the PNG now also comes out at the label's exact dot size (offscreen windows
  render at scale 1.0 since Electron 42). Electron 45 needs macOS 13 or later and 64-bit Windows; the
  Electron binary is now fetched on first `electron .` run rather than by `npm install`.
- Tiger Quests, Streak freezes ⓘ: the window says who fills each reserve ("Mine": a freeze every 5 days in a row or bought; "From friends": only friends' gifts; a missed day uses a friend's freeze first) and the table draws each badge's reserves as slots — the card's own "Mine" / "From friends" / to give each milestone, full up to the badge's size, faint up to the largest one (`renderer/quests/index.js` `freezeRuleHtml`, `renderer/quests/quests.css` `.is-locked`).
- Tiger Quests, Quêtes du jour: a "Next level" card in the side column, under the streak freezes — one TigerSquad step at a time (join → Silver → Gold → Platinum) with its progress and its button (join, or the support menu); none once Platinum. It is the TigerSquad view's own ladder card (`_squadNextLevelHTML` via the quests ctx `squadNext` / `squadNextAct`; `renderer/quests/index.js` `squadNextCardHtml`, `quests.css` `.qd-squad-next`).
- TigerSquad, the next step at the moment a perk is out of reach: a locked colour style (or the intensity slider) now says how to reach its level in a few words ("Débloqué au rang TigerSquad Platinum — Gold + 50 TigerTag+ Certified, ou 25 € de dons", `squadHowShort_<tier>`, `_showErrorTip` in `renderer/inventory.js`); below Gold, a streak of 3 days or more that went out shows a short strip in Quêtes du jour — "Série éteinte (12 jours). Un Gold l'aurait rallumée." — with an orange next-step button (join the TigerSquad, else "Devenir Gold", which opens the support menu) (`repairStripHtml`, quests ctx `squadGoldStep`, `.qf-strip--lost` in `renderer/quests/quests.css`); buying a freeze outside the TigerSquad says joining is free (`questsFreezeErrSquad`).
- Tiger Quests, a streak of 7 days or more gone out: once per broken streak, 4 s after it is seen and never over another window, a "Flamme éteinte" window (the TigerCoins ceremony look, the flame swelling behind it, the out flame → the relit one with the day count). Gold / Platinum with this month's relight left: "Rallumer ma série de N jours" opens the relight window; below Gold: "Un Gold l'aurait rallumée", the Gold badge on the relit flame and "Devenir Gold" (the support menu), or "Rejoindre la TigerSquad" for a non-member; "Peut-être plus tard" closes it. The "streak broken" toast is no longer shown for those streaks; the daily view's strip stays (`askRelight`, `flameOutDue`, `tigertag.flameOut.<uid>`, `renderer/quests/index.js`; `.qflame-out` in `renderer/quests/quests.css`).

## Fixed
- Support menu: the supporter code to paste in the payment message and "Déjà donné ? Relie ton don" now show to every account below Platinum, a Gold included — they were hidden once an account had given, so a Gold's next gifts towards Platinum (25 in all) had no way to be tied to it (`_openCoffee`, `renderer/inventory.js`).
- XP history, "Évolution de l'XP", league curve: an account whose league country was set by the server (never picked by hand) got "Choisis le pays de ta ligue…" instead of its country's curve, unless the TigerSquad rankings had been opened first. It now falls back on the country the public profile is published under (`userProfiles/{uid}.tigerSquad.country`) before the hand-picked one (`_loadLeagues`, `renderer/inventory.js`).
- Klipper (TigerTag macro): choosing a new filament for an extruder no longer keeps the previous spool's brand or sub-type — `klipperWriteSlot` sends `BRAND=` / `SUBTYPE=` empty when the editor's field is empty (SUBTYPE also when it only repeats the material), since the macro merges (`renderer/printers/klipper/core.js`, `PROTOCOL.md` §7a′). Same behaviour as Tiger NFC Connect.
- Support menu, "Already gave? Link your gift": the `claimSupport` answer `linked` (payment found and tied to the account, its linked donations still under 5 in all) showed "The check failed". It is now a success with its own line, `supportClaimLinked` — donations add up, Gold comes at 5 € in all, any currency; no amount, no progress figure, no badge (`_claimSupport`, `renderer/inventory.js`; backend rule of TigerTag_Firebase_Backend 4a482c3).
- TigerSquad next level and level rules followed the old donation rules: Gold now reads "donations adding up to 5 € in all, any currency", Platinum "Gold + 50 TigerTag+ Certified or 25 € of donations in all" (`xpNextOrPlatinum`, a Support button on the Gold → Platinum step); the step buttons say "Support the project" instead of "Buy a coffee" (`_squadNextLevelHTML`, `renderer/inventory.js`).

## Removed
- Sidebar: the "Buy me a coffee" (Ko-fi) shortcut under Discord is gone — it took room for little; support stays one tap away from the TigerSquad view, the next-level card, About and What's New, and the coffee notification opens the support chooser centred (`renderer/inventory.html`, `.sb-coffee-btn` CSS in `10-settings.css` / `00-base.css`, `COMMUNITY.coffee.btnId`).

## i18n
- Quests streak-freezes info popover: added `questsFreezeRuleOwn`, `questsFreezeRuleBonus`, `questsFreezeRuleUse`, `questsFreezeSlotsTitle`, `questsFreezeGivePalierCol`; removed `questsFreezeHint`, `questsFreezeCapsTitle`, `questsFreezeEarnedCol`, `questsFreezeReceivedCol` (11 locales).
- `supportClaimLinked` (11 locales; key reference in `docs/i18n-keys.md`, "Link a past donation").
- TigerSquad ladder: added `xpNextOrPlatinum`; reworded `xpNextOrGold`, `xpNextGoldHow`, `squadRule_gold`, `squadRule_platinum` to the new donation rules (11 locales).
- Trustpilot review window: added `reviewAskTitle`, `reviewAskText`, `reviewAskWhere`, `reviewAskYes`, `reviewAskLater` (11 locales).
- TigerSquad next-step moments: added `squadHowShort_bronze` / `_silver` / `_gold` / `_platinum`, `questsStreakLostGold`, `questsBecomeGold`, `questsFlameOutTitle`, `questsFlameOutRelight`, `questsFlameOutGold`; reworded `questsFreezeErrSquad` (11 locales).
- Bambu / Creality skip objects (PR #383, #384): added the `bblSkip*` keys and `creSkipNoReply` (11 locales).
- Sidebar coffee shortcut removed: removed `coffeeBtn` (11 locales).
- TigerSquad next level offers: added `squadBecomePlatinum` (11 locales).
- Support menu: added `supportHeadline`, `supportHeadlineFree`, `supportLead`, `supportRecommended`, `supportPaypalCta`; removed `supportIntro`, `supportThanks`, `supportBmcSub`, `supportKofiSub`, `supportPaypalSub` (11 locales).
- Support window below Gold: added `supportAskTitle`, `supportAskText`, `supportAskWhy1`…`3`, `supportAskYes`, `supportAskTransparency` (11 locales).
- `squadHowShort_platinum` reworded donations first: "25 € de dons au total, ou Gold + 50 TigerTag+ Certified" (11 locales).

## Fork additions (kept on top of upstream v2.65.0)

- Upstream v2.65.0 merged in (over the unreleased 2.64.0-fork.1). Version 2.65.0-fork.1 (not
  released). The sidebar coffee shortcut upstream removed is gone from the fork too; the "Something
  wrong?" bubble wiring stays. Test build (`.github/workflows/test-build.yml`): macOS job on
  `macos-15-intel`, the arm64 runners being unavailable; it still builds both arches.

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
