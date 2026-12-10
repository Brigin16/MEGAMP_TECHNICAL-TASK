/* ==========================================================
   selectors.js  –  Pure read-only queries against state.
   None of these functions mutate state; they only derive data.
   ========================================================== */
"use strict";

/**
 * Return the filtered, sorted subset of claims to display.
 * Filtering: status match + search match (claimNo or serial).
 * Sorting:   by claim date, direction from state.sortDir.
 * @returns {Array}
 */
function getFilteredClaims() {
  const q      = state.search.trim().toLowerCase();
  const filter = state.statusFilter;

  let result = state.claims.filter(c => {
    // Status filter
    if (filter !== "All" && c.status !== filter) return false;
    // Search filter: claimNo or serial, case-insensitive, trimmed
    if (q && !c.claimNo.toLowerCase().includes(q) && !c.serial.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  // Sort by date
  result.sort((a, b) => {
    const da = new Date(a.date);
    const db = new Date(b.date);
    return state.sortDir === "desc" ? db - da : da - db;
  });

  return result;
}

/**
 * Count claims per status across ALL claims (not just filtered).
 * Returns an object keyed by status name, plus "Total".
 * @returns {{ Total: number, New: number, Inspection: number, Approved: number, Rejected: number }}
 */
function countByStatus() {
  const counts = { Total: state.claims.length };
  STATUSES.forEach(s => { counts[s] = 0; });
  state.claims.reduce((acc, c) => {
    acc[c.status] = (acc[c.status] || 0) + 1;
    return acc;
  }, counts);
  return counts;
}

/**
 * Derive warranty information for a single claim.
 * Manufacture date is parsed from the serial's YYMMDD segment.
 * @param {{ serial: string, date: string }} claim
 * @returns {{ mfgDate: Date|null, ageMonths: number, inWarranty: boolean }}
 */
function getWarrantyInfo(claim) {
  const mfgDate = parseSerialDate(claim.serial);
  if (!mfgDate) return { mfgDate: null, ageMonths: 0, inWarranty: false };

  const [y, m, d] = claim.date.split("-").map(Number);
  const claimDate  = new Date(y, m - 1, d);
  const ageMonths  = monthsBetween(mfgDate, claimDate);
  const inWarranty = ageMonths <= WARRANTY_MONTHS;

  return { mfgDate, ageMonths, inWarranty };
}

/**
 * Return the number of days a claim has been open (New or Inspection).
 * Returns null for Approved / Rejected claims.
 * @param {{ date: string, status: string }} claim
 * @returns {number|null}
 */
function getClaimAge(claim) {
  if (claim.status !== "New" && claim.status !== "Inspection") return null;
  return daysSince(claim.date);
}
