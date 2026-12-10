/* actions.js: State-mutating operations. Each function updates state then calls render(). */
"use strict";

/* _toastTimer: auto-dismiss timeout handle for the toast */
let _toastTimer = null;

/* updateStatus: Move a claim to a new status and record it in history. */
function updateStatus(claimNo, to) {
  const claim = state.claims.find(c => c.claimNo === claimNo);
  if (!claim) return;

  const from = claim.status;
  if (from === to) return;

  claim.status = to;

  if (!state.history[claimNo]) state.history[claimNo] = [];
  state.history[claimNo].push({
    from,
    to,
    at:    new Date(),
    label: `${from} → ${to}`
  });

  state.lastAction = { claimNo, from, to };

  render();

  const row = document.querySelector(`#claims-body tr[data-claim="${CSS.escape(claimNo)}"]`);
  if (row) {
    row.classList.remove("row-flash");
    void row.offsetWidth;
    row.classList.add("row-flash");
  }

  showToast(`${claimNo} → ${to}`);
}

/* undoLast: Reverse the most recent status change. */
function undoLast() {
  const last = state.lastAction;
  if (!last) return;

  const claim = state.claims.find(c => c.claimNo === last.claimNo);
  if (!claim) return;

  claim.status = last.from;

  if (!state.history[last.claimNo]) state.history[last.claimNo] = [];
  state.history[last.claimNo].push({
    from:  last.to,
    to:    last.from,
    at:    new Date(),
    label: `Undo: ${last.to} → ${last.from}`
  });

  state.lastAction = null;

  const toast = document.getElementById("toast");
  if (toast) toast.hidden = true;
  if (_toastTimer) { clearTimeout(_toastTimer); _toastTimer = null; }

  render();

  const row = document.querySelector(`#claims-body tr[data-claim="${CSS.escape(last.claimNo)}"]`);
  if (row) {
    row.classList.remove("row-flash");
    void row.offsetWidth;
    row.classList.add("row-flash");
  }
}

/* showToast: Display a brief notification with an Undo button, auto-dismisses after 5 s. */
function showToast(message) {
  const toast   = document.getElementById("toast");
  const toastMsg = document.getElementById("toast-msg");
  if (!toast || !toastMsg) return;

  toastMsg.textContent = message;
  toast.hidden = false;

  if (_toastTimer) clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => {
    toast.hidden = true;
    _toastTimer  = null;
  }, 5000);
}

/* exportCsv: Download the currently filtered claims as a CSV file. */
function exportCsv() {
  const claims = getFilteredClaims();

  const headers = ["Claim No.", "Serial", "Model", "City", "Date", "Status", "Warranty"];

  const rows = claims.map(c => {
    const w = getWarrantyInfo(c);
    const warrantyText = w.mfgDate
      ? `${w.ageMonths} mo ${w.inWarranty ? "In warranty" : "Expired"}`
      : "Unknown";
    /* Use formatDate() so the date exports as "08 Dec 2026" (plain text).
       Exporting the raw ISO string causes Excel to auto-convert it into a
       date serial and display ###### when the column is narrow. */
    return [c.claimNo, c.serial, c.model, c.city, formatDate(c.date), c.status, warrantyText]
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
