# Megamp Battery Warranty Claims Dashboard

Phase 1 submission for the Megamp internship software task. A Claim Control Room that lets staff see where every claim is, which claims need attention, and whether a battery is still under warranty.

## How to open


1. Double-click `index.html`. It opens directly in any modern browser.

There is nothing to install, no build step, no server and no internet connection needed.

## Features

### Required
- 15 sample claims (WC-1001 to WC-1015) in the format given in the brief
- Summary cards: total claims plus one card per status
- Search by claim number or serial, combined with a status filter
- Update a claim using workflow buttons; cards and table update together

### Extra
- Pipeline cards showing the flow New, Inspection, Approved or Rejected
- Warranty check: manufacture date is read from the serial number and shown as an In warranty or Expired badge
- Claim ageing: open claims turn amber after 7 days and red after 14
- Undo toast after every status change
- Claim drawer with details and a status timeline
- Search text highlighting
- CSV export of the filtered view
- Press `/` to focus the search box
- Dark mode (follows system setting) and print styles

## Project structure

```
megamp-warranty-dashboard/
├── index.html          Page structure; loads CSS and JS
├── css/
│   └── styles.css      Design tokens, layout, components, themes
├── js/
│   ├── config.js       Statuses, transitions, thresholds
│   ├── data.js         The 15 sample claims
│   ├── helpers.js      escapeHtml, formatDate, date maths
│   ├── state.js        Single state object and history
│   ├── selectors.js    Filtering, counting, warranty, ageing
│   ├── render.js       Draws pipeline, table, count, drawer
│   ├── actions.js      updateStatus, undo, toast, CSV export
│   ├── events.js       Delegated event listeners
│   └── main.js         Start-up: init and first render
├── proposal.pdf        Phase 2 backend proposal
├── notes.txt           Assumptions, more-time ideas, AI tools
└── README.md           This file
```

Scripts are classic `<script>` tags loaded in order (not ES modules), so the page works when opened from `file://`.

## How it works

One state object and one `render()` function. Every user action updates the state and then calls `render()`, so the cards and table cannot go out of sync.

Stored data follows the brief: `claimNo, serial, model, city, date, status`. Everything else is calculated on the fly:

| Value | How it is derived |
|---|---|
| Manufacture date | Parsed from the serial, e.g. `MB12-240518-0042` gives 18 May 2024 |
| Battery age | Complete months between manufacture date and claim date |
| In warranty | Battery age is 24 months or less |
| Claim age | Days since claim date (open claims only) |

## Workflow

New, then Inspection, then Approved or Rejected. Approved and Rejected are final. The only way to reverse a change is the Undo shown right after it.

## Assumptions

- The six-digit part of the serial is the manufacture date in YYMMDD format.
- Warranty is 24 complete calendar months.
- Ageing flags: amber at 7 days, red at 14 days (set in `js/config.js`).
- "Today" is fixed at 10 December 2026 so the sample data shows meaningful ageing.

Full details are in `notes.txt`.

## Phase 2: backend proposal

See `proposal.pdf`. In short: a Node.js and Express REST API on Azure App Service, backed by MySQL 8 (Azure Flexible Server), with Microsoft Entra ID sign-in and role-based access (Viewer, Service, Approver, Admin). Status changes are saved with an append-only history table for a full audit trail.

## Tech

HTML5, CSS3 (custom properties, Grid, Flexbox), vanilla JavaScript (ES2020). No frameworks or libraries.

## AI tools
 Used Claude for Planning , Used AntiGravity and Kiro for the dashboard , Backend Poster proposal -Claude  


