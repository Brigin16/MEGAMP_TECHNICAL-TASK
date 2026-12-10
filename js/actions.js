/* ==========================================================
   actions.js  –  State-mutating operations.
   Every function updates state then calls render().
   ========================================================== */
"use strict";

/** Auto-dismiss timeout handle for the toast */
let _toastTimer = null;

/* ══════════════════════════════════════════════════════════
   updateStatus  –  Move a claim to a new status
   ══════════════════════════════════════════════════════════ */
/**
 * @param {string} claimNo  e.g. "WC-1004"
 * @param {string} to       Target status e.g. "Approved"
 */
function updateStatus(claimNo, to) {
  const claim = state.claims.find(c => c.claimNo === claimNo);
  if (!claim) return;

  const from = claim.status;
  if (from === to) return;

  // Update the claim
  claim.status = to;

  // Record in history
  if (!state.history[claimNo]) state.history[claimNo] = [];
  state.history[claimNo].push({
    from,
    to,
    at:    new Date(),
    label: `${from} → ${to}`
  });

  // Store for undo
  state.lastAction = { claimNo, from, to };

  // If the drawer is showing this claim, keep it open to reflect the new state
  // (it will re-render via render())

  render();

  // Flash the updated row
  const row = document.querySelector(`#claims-body tr[data-claim="${CSS.escape(claimNo)}"]`);
  if (row) {
    row.classList.remove("row-flash");
    // Force reflow so removing then adding the class restarts the animation
    void row.offsetWidth;
    row.classList.add("row-flash");
  }

  // Show toast
  showToast(`${claimNo} → ${to}`);
}

/* ══════════════════════════════════════════════════════════
   undoLast  –  Reverse the most recent status change
   ══════════════════════════════════════════════════════════ */
function undoLast() {
  const last = state.lastAction;
  if (!last) return;

  const claim = state.claims.find(c => c.claimNo === last.claimNo);
  if (!claim) return;

  claim.status = last.from;

  // Record the undo in history
  if (!state.history[last.claimNo]) state.history[last.claimNo] = [];
  state.history[last.claimNo].push({
    from:  last.to,
    to:    last.from,
    at:    new Date(),
    label: `Undo: ${last.to} → ${last.from}`
  });

  state.lastAction = null;

  // Hide the toast immediately
  const toast = document.getElementById("toast");
  if (toast) toast.hidden = true;
  if (_toastTimer) { clearTimeout(_toastTimer); _toastTimer = null; }

  render();

  // Flash the restored row
  const row = document.querySelector(`#claims-body tr[data-claim="${CSS.escape(last.claimNo)}"]`);
  if (row) {
    row.classList.remove("row-flash");
    void row.offsetWidth;
    row.classList.add("row-flash");
  }
}

/* ══════════════════════════════════════════════════════════
   showToast  –  Brief notification with Undo button
   ══════════════════════════════════════════════════════════ */
/**
 * @param {string} message  Plain text message to display
 */
function showToast(message) {
  const toast   = document.getElementById("toast");
  const toastMsg = document.getElementById("toast-msg");
  if (!toast || !toastMsg) return;

  toastMsg.textContent = message;
  toast.hidden = false;

  // Reset auto-dismiss timer
  if (_toastTimer) clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => {
    toast.hidden = true;
    _toastTimer  = null;
  }, 5000);
}

/* ══════════════════════════════════════════════════════════
   exportCsv  –  Download filtered claims as a CSV file
   ══════════════════════════════════════════════════════════ */
function exportCsv() {
  const claims = getFilteredClaims();

  const headers = ["Claim No.", "Serial", "Model", "City", "Date", "Status", "Warranty"];

  const rows = claims.map(c => {
    const w = getWarrantyInfo(c);
    const warrantyText = w.mfgDate
      ? `${w.ageMonths} mo ${w.inWarranty ? "In warranty" : "Expired"}`
      : "Unknown";
    // Wrap each field in quotes and escape internal quotes
    return [c.claimNo, c.serial, c.model, c.city, c.date, c.status, warrantyText]
      .map(v => `"${String(v).replace(/"/g, '""')}"`)
      .join(",");
  });

  const csvContent = [headers.join(","), ...rows].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url  = URL.createObjectURL(blob);

  const a    = document.createElement("a");
  a.href     = url;
  a.download = "megamp-warranty-claims.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
