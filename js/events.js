/* events.js: All event listeners, delegated where possible. Called once from main.js. */
"use strict";

function bindEvents() {

  /* Search input: update state.search and re-render on each keystroke. */
  document.getElementById("search-input").addEventListener("input", function () {
    state.search = this.value;
    render();
  });

  /* Status dropdown: update state.statusFilter and re-render on change. */
  document.getElementById("status-filter").addEventListener("change", function () {
    state.statusFilter = this.value;
    render();
  });

  /* Clear-filters button: reset search and filter, then re-focus the search box. */
  document.getElementById("clear-filters-btn").addEventListener("click", function () {
    state.search       = "";
    state.statusFilter = "All";
    document.getElementById("search-input").value  = "";
    document.getElementById("status-filter").value = "All";
    render();
    document.getElementById("search-input").focus();
  });

  /* Export CSV button: trigger file download for the filtered view. */
  document.getElementById("export-btn").addEventListener("click", function () {
    exportCsv();
  });

  /* Date column header: toggle sort direction and update aria-sort. */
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

  /* Pipeline cards (delegated on #pipeline): set status filter to the clicked card. */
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

  /* Table body (delegated): action button → updateStatus; row click → open drawer. */
  document.getElementById("claims-body").addEventListener("click", function (e) {
    const btn = e.target.closest("button[data-claim][data-to]");
    if (btn) {
      e.stopPropagation();
      updateStatus(btn.dataset.claim, btn.dataset.to);
      return;
    }
    const row = e.target.closest("tr[data-claim]");
    if (row) {
      const claimNo = row.dataset.claim;
      state.openClaimNo = state.openClaimNo === claimNo ? null : claimNo;
      render();
      if (state.openClaimNo) {
        /* Move focus into the drawer after it renders. */
        setTimeout(() => {
          const closeBtn = document.getElementById("drawer-close");
          if (closeBtn) closeBtn.focus();
        }, 50);
      }
    }
  });

  /* Table body keyboard: Enter/Space on a focused row opens the drawer. */
  document.getElementById("claims-body").addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      const row = e.target.closest("tr[data-claim]");
      if (row && e.target === row) {
        e.preventDefault();
        row.click();
      }
    }
  });

  /* Drawer body (delegated): action buttons inside the drawer trigger updateStatus. */
  document.getElementById("drawer-body").addEventListener("click", function (e) {
    const btn = e.target.closest("button[data-claim][data-to]");
    if (btn) {
      updateStatus(btn.dataset.claim, btn.dataset.to);
    }
  });

  /* closeDrawer: hide the drawer and return focus to the row that opened it. */
  function closeDrawer() {
    const prevClaimNo = state.openClaimNo;
    state.openClaimNo = null;
    render();
    if (prevClaimNo) {
      const row = document.querySelector(`#claims-body tr[data-claim="${CSS.escape(prevClaimNo)}"]`);
      if (row) row.focus();
    }
  }

  document.getElementById("drawer-close").addEventListener("click", closeDrawer);

  document.getElementById("drawer-backdrop").addEventListener("click", closeDrawer);

  /* Global keyboard shortcuts: Escape closes the drawer; / focuses the search box. */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (state.openClaimNo) { closeDrawer(); return; }
    }

    if (e.key === "/" && !["INPUT","TEXTAREA","SELECT"].includes(document.activeElement.tagName)) {
      e.preventDefault();
      const searchInput = document.getElementById("search-input");
      searchInput.focus();
      searchInput.select();
    }
  });

  /* Undo button (in toast): reverse the last status change. */
  document.getElementById("undo-btn").addEventListener("click", function () {
    undoLast();
  });
}
