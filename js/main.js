/* ==========================================================
   main.js  –  Application entry point.
   Runs once the page has fully loaded.
   ========================================================== */
"use strict";

function init() {
  /* 1. Cache DOM references used by render.js */
  cacheElements();

  /* 2. Populate the status dropdown from config */
  const select = document.getElementById("status-filter");
  STATUSES.forEach(s => {
    const opt = document.createElement("option");
    opt.value       = s;
    opt.textContent = s;
    select.appendChild(opt);
  });

  /* 3. Seed the history for every claim with its "Claim raised" entry.
        Each entry uses the claim's own date so the timeline starts at the
        right moment, not at the time the page loaded. */
  state.claims.forEach(c => {
    const [y, m, d] = c.date.split("-").map(Number);
    state.history[c.claimNo] = [{
      from:  null,
      to:    c.status,
      at:    new Date(y, m - 1, d, 9, 0, 0), // 09:00 on the claim date
      label: "Claim raised"
    }];
  });

  /* 4. Write today's date into the header */
  const headerDate = document.getElementById("header-date");
  if (headerDate) {
    headerDate.textContent = new Intl.DateTimeFormat("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric"
    }).format(new Date(2026, 11, 10)); // reference date: 2026-12-10
  }

  /* 5. Attach all event listeners */
  bindEvents();

  /* 6. First render */
  render();
}

/* Run after the DOM is ready */
document.addEventListener("DOMContentLoaded", init);
