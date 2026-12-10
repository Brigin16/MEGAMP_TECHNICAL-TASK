/* selectors.js: Pure read-only queries against state. Nothing here mutates state. */
"use strict";

/* getFilteredClaims: Return the filtered and sorted subset of claims to display.
   Applies status filter, search filter (claimNo or serial), and date sort. */
function getFilteredClaims() {
  const q      = state.search.trim().toLowerCase();
  const filter = state.statusFilter;

  let result = state.claims.filter(c => {
    if (filter !== "All" && c.status !== filter) return false;
    if (q && !c.claimNo.toLowerCase().includes(q) && !c.serial.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  result.sort((a, b) => {
    const da = new Date(a.date);
    const db = new Date(b.date);
    return state.sortDir === "desc" ? db - da : da - db;
  });

  return result;
}

/* countByStatus: Count claims per status across all claims (not just the filtered view).
   Returns an object keyed by status name plus a "Total" key. */
function countByStatus() {
  const counts = { Total: state.claims.length };
  STATUSES.forEach(s => { counts[s] = 0; });
  state.claims.reduce((acc, c) => {
    acc[c.status] = (acc[c.status] || 0) + 1;
    return acc;
  }, counts);
  return counts;
}

/* getWarrantyInfo: Derive warranty status for a single claim.
   Manufacture date is parsed from the serial's YYMMDD segment.
   Returns mfgDate, age in months, and whether the claim is still in warranty. */
function getWarrantyInfo(claim) {
  const mfgDate = parseSerialDate(claim.serial);
  if (!mfgDate) return { mfgDate: null, ageMonths: 0, inWarranty: false };

  const [y, m, d] = claim.date.split("-").map(Number);
  const claimDate  = new Date(y, m - 1, d);
  const ageMonths  = monthsBetween(mfgDate, claimDate);
  const inWarranty = ageMonths <= WARRANTY_MONTHS;

  return { mfgDate, ageMonths, inWarranty };
}

/* getClaimAge: Return the number of days a claim has been open (New or Inspection).
   Returns null for Approved or Rejected claims. */
function getClaimAge(claim) {
  if (claim.status !== "New" && claim.status !== "Inspection") return null;
  return daysSince(claim.date);
}
