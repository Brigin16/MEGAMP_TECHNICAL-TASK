/* ==========================================================
   events.js  –  All event listeners, delegated where possible.
   bindEvents() is called once from main.js after init.
   ========================================================== */
"use strict";

function bindEvents() {

  /* ── Search input ──────────────────────────────────────── */
  document.getElementById("search-input").addEventListener("input", function () {
    state.search = this.value;
    render();
  });

  /* ── Status dropdown ───────────────────────────────────── */
  document.getElementById("status-filter").addEventListener("change", function () {
    state.statusFilter = this.value;
    render();
  });

  /* ── Clear-filters button (inside empty state) ─────────── */
  document.getElementById("clear-filters-btn").addEventListener("click", function () {
    state.search       = "";
    state.statusFilter = "All";
    document.getElementById("search-input").value  = "";
    document.getElementById("status-filter").value = "All";
    render();
  });

  /* ── Export CSV button ─────────────────────────────────── */
  document.getElementById("export-btn").addEventListener("click", function () {
    exportCsv();
  });

  /* ── Date column sort toggle ───────────────────────────── */
  const thDate = document.getElementById("th-date");
  thDate.addEventListener("click", function () {
    state.sortDir = state.sortDir === "desc" ? "asc" : "desc";
    const icon = thDate.querySelector(".sort-icon");
    if (icon) icon.textContent = state.sortDir === "desc" ? "↓" : "↑";
    thDate.setAttribute("aria-sort", state.sortDir === "desc" ? "descending" : "ascending");
    render();
  });
  thDate.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.click(); }
  });

  /* ── Pipeline card clicks (delegated on #pipeline) ─────── */
  document.getElementById("pipeline").addEventListener("click", function (e) {
    const card = e.target.closest("[data-filter]");
    if (!card) return;
    const filter = card.dataset.filter;
    state.statusFilter = filter;
    document.getElementById("status-filter").value = filter;
    render();
  });

  document.getElementById("pipeline").addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      const card = e.target.closest("[data-filter]");
      if (card) { e.preventDefault(); card.click(); }
    }
  });

  /* ── Table body: row click → open drawer, button click → updateStatus ── */
  document.getElementById("claims-body").addEventListener("click", function (e) {
    // Action button
    const btn = e.target.closest("button[data-claim][data-to]");
    if (btn) {
      e.stopPropagation();
      updateStatus(btn.dataset.claim, btn.dataset.to);
      return;
    }
    // Row click → open drawer
    const row = e.target.closest("tr[data-claim]");
    if (row) {
      const claimNo = row.dataset.claim;
      state.openClaimNo = state.openClaimNo === claimNo ? null : claimNo;
      render();
      if (state.openClaimNo) {
        // Move focus into the drawer
        setTimeout(() => {
          const closeBtn = document.getElementById("drawer-close");
          if (closeBtn) closeBtn.focus();
        }, 50);
      }
    }
  });

  /* Keyboard: Enter/Space on a row opens the drawer */
  document.getElementById("claims-body").addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      const row = e.target.closest("tr[data-claim]");
      if (row && e.target === row) {
        e.preventDefault();
        row.click();
      }
    }
  });

  /* ── Drawer: action buttons (delegated on drawer-body) ─── */
  document.getElementById("drawer-body").addEventListener("click", function (e) {
    const btn = e.target.closest("button[data-claim][data-to]");
    if (btn) {
      updateStatus(btn.dataset.claim, btn.dataset.to);
    }
  });

  /* ── Close drawer ──────────────────────────────────────── */
  function closeDrawer() {
    const prevClaimNo = state.openClaimNo;
    state.openClaimNo = null;
    render();
    // Return focus to the row that opened the drawer
    if (prevClaimNo) {
      const row = document.querySelector(`#claims-body tr[data-claim="${CSS.escape(prevClaimNo)}"]`);
      if (row) row.focus();
    }
  }

  document.getElementById("drawer-close").addEventListener("click", closeDrawer);

  document.getElementById("drawer-backdrop").addEventListener("click", closeDrawer);

  /* ── Keyboard shortcuts ────────────────────────────────── */
  document.addEventListener("keydown", function (e) {
    // Esc: close drawer
    if (e.key === "Escape") {
      if (state.openClaimNo) { closeDrawer(); return; }
    }

    // /: focus search box (unless already in an input)
    if (e.key === "/" && !["INPUT","TEXTAREA","SELECT"].includes(document.activeElement.tagName)) {
      e.preventDefault();
      const searchInput = document.getElementById("search-input");
      searchInput.focus();
      searchInput.select();
    }
  });

  /* ── Undo button (in toast) ────────────────────────────── */
  document.getElementById("undo-btn").addEventListener("click", function () {
    undoLast();
  });
}
