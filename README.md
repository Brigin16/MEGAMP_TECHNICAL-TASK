# Megamp · Battery Warranty Claims Dashboard

A single-page internal tool for Megamp service staff to track, search, filter, and update battery warranty claims — no server, no build step, no dependencies.

## How to open

Double-click `index.html`. It opens in any modern browser directly from the file system (Chrome, Firefox, Edge, Safari). Wi-Fi is not required.

If the browser shows a blank page, right-click `index.html` → Open with → your browser.

## What is inside

```
megamp-warranty-dashboard/
├── index.html          Page structure; loads CSS and JS
├── css/
│   └── styles.css      Design tokens, layout, all components, dark mode, print
├── js/
│   ├── config.js       STATUSES, TRANSITIONS workflow rules, business thresholds
│   ├── data.js         15 sample warranty claims (the brief's exact field format)
│   ├── helpers.js      escapeHtml, formatDate, parseSerialDate, monthsBetween, daysSince, highlight
│   ├── state.js        Single source of truth for the whole application
│   ├── selectors.js    Pure read-only queries: filter, count, warranty info, claim age
│   ├── render.js       Draws the pipeline, table, count line, and detail drawer
│   ├── actions.js      updateStatus, undoLast, showToast, exportCsv
│   ├── events.js       All delegated event listeners, keyboard shortcuts
│   └── main.js         Startup: seeds history, fills dropdown, calls bindEvents + render
├── notes.txt           Assumptions, more-time ideas, AI tools used
└── README.md           This file
```

## Features

### Tier 1 — Required
| # | Feature | Detail |
|---|---------|--------|
| 1 | 15 sample claims | Six fields exactly: claimNo, serial, model, city, date, status |
| 2 | Summary cards | Total + one card per status, counted from live data |
| 3 | Search + filter | Search by claim no. or serial (partial, any case); combine with status dropdown |
| 4 | Update a claim | Workflow buttons: New → Inspection → Approved / Rejected |

### Tier 2 — Standout
| Feature | What you see |
|---------|-------------|
| Pipeline view | Cards in workflow order with arrows; fork for Approved / Rejected |
| Battery-charge bars | Each status card shows its share of total claims as a bar |
| Warranty check | Manufacture date decoded from serial; age in months; In warranty / Expired badge |
| Claim ageing | Days waiting on open claims; amber ≥ 7 days, red ≥ 14 days |
| Undo | Toast after every update with an Undo button (5-second window) |
| Claim drawer | Click any row to see full details and a complete status timeline |
| Search highlight | Matching text in Claim No. and Serial columns is highlighted as you type |

### Tier 3 — Stretch
| Feature | How to use |
|---------|-----------|
| CSV export | Click **↓ Export CSV** to download the filtered view |
| / shortcut | Press `/` anywhere on the page to jump to the search box |
| Date sort | Click the **Date** column header to toggle ascending / descending |
| Dark mode | Follows the operating system setting automatically |
| Print | Use browser Print (Ctrl+P / ⌘P); buttons are hidden, table is clean |

## Keyboard navigation

- **Tab / Shift+Tab** — move between controls and table rows
- **Enter / Space** on a table row — open the detail drawer
- **Escape** — close the drawer
- **/** — focus the search box

## Tech stack

- HTML5 semantic tags (no framework)
- CSS3 custom properties, Grid, Flexbox, keyframes (no preprocessor)
- Vanilla JavaScript ES2020, strict mode, classic `<script>` tags (no bundler)
- Zero dependencies — works from `file://` on any modern browser

## Submitting

Zip the whole `megamp-warranty-dashboard/` folder so that `css/` and `js/` travel with `index.html`. If the portal only accepts a single file, paste `styles.css` into a `<style>` tag in `<head>` and append the nine JS files (in the order listed in `index.html`) into one `<script>` block before `</body>`.
