# Label printers (fork notes)

Studio prints spool and product labels from the label card (`renderer/labels/`): the system print
dialog, PDF / PNG / SVG, and — upstream code — the Bluetooth label printers (Marklife P15, Niimbot,
Phomemo; `renderer/labels/ble-printer.js`) and the Brother QL on the network
(`renderer/labels/ql-printer.js`, `services/ql-printer.js`). This file keeps only what the fork
changes or learned on its own printers.

## Marklife P15 (fork)

- The fork's P15 ("P15_Z0650_BLE") answers upstream's `10 FF FE …` sequence but feeds nothing. The
  fork sends the L11 `10 FF F1 …` sequence instead (`marklifeOne`), paced 30 ms a write, and waits
  for the printer's answer on FF01.
- The P15 prints the fork's 25 × 12 mm `p15` template, which fits its 12 × 30 mm labels with a
  margin; the series is bold black text, not white on a black band (white text that small fills in
  at 203 dpi). The card's Bluetooth key is greyed out on any other format, with a line naming the
  format to pick (`bleNoFit` in `renderer/labels/index.js`).

## Bluetooth on the computer

- The computer needs a Bluetooth adapter with **Bluetooth Low Energy** enabled. On Windows, a CSR8510
  dongle (USB ID `0A12:0001`, such as the Sena UD100) may have Low Energy switched off by Windows: the
  System log then shows BTHUSB event 30 ("The local adapter does not support an important Low Energy
  controller state"). No driver changes that; use another adapter (Bluetooth 5, Realtek or Intel).
  Windows runs one Bluetooth adapter at a time (BTHUSB event 6): unplug the old one, then replug the
  new one.
- Close the printer's phone app first: the printer takes one connection at a time.
- On Linux, Web Bluetooth is switched on by the fork in `main.js` (`enable-blink-features`).

## Brother QL-580N (notes from the fork's bench)

- It answers no raster status request over the network; its roll can be read over SNMP v1
  (`prtInputMediaName`), which upstream's `ql:roll` uses.
- A media error is cleared only by pressing its **Power** button once; `ESC @` on the raw port does not.
