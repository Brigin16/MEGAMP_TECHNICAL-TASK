/* state.js: Single source of truth for the whole app.
   All modules read from `state`; only actions.js and events.js write to it. */
"use strict";

const state = {
  /* claims: working copy of the claims array; shallow-cloned so CLAIMS in data.js is never mutated. */
  claims: CLAIMS.map(c => ({ ...c })),

  /* history: status history for every claim, keyed by claimNo.
     Each entry: { from: string|null, to: string, at: Date, label: string }.
     Seeded with an initial "Claim raised" entry in main.js → init(). */
  history: {},

  /* search: current value of the search input (trimmed in selectors). */
  search: "",

  /* statusFilter: currently selected filter — "All" | "New" | "Inspection" | "Approved" | "Rejected". */
  statusFilter: "All",

  /* sortDir: sort direction for the Date column — "desc" | "asc". */
  sortDir: "desc",

  /* openClaimNo: claimNo of the claim whose drawer is open, or null. */
  openClaimNo: null,

  /* lastAction: the last status change used for single-slot undo.
     Shape: { claimNo: string, from: string, to: string } | null. */
  lastAction: null
};
