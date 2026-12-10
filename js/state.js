/* ==========================================================
   state.js  –  Single source of truth for the whole app.
   All other modules read from `state`; only actions.js and
   events.js write to it, then call render().
   ========================================================== */
"use strict";

const state = {
  /**
   * Working copy of the claims array.
   * We shallow-clone each claim so the original CLAIMS constant
   * in data.js is never mutated.
   */
  claims: CLAIMS.map(c => ({ ...c })),

  /**
   * Status history for every claim, keyed by claimNo.
   * Each entry: { from: string|null, to: string, at: Date, label: string }
   * Seeded with an initial "Claim raised" entry in main.js → init().
   */
  history: {},

  /** Current value of the search input (trimmed in selectors) */
  search: "",

  /** Currently selected status filter: "All" | "New" | "Inspection" | "Approved" | "Rejected" */
  statusFilter: "All",

  /** Sort direction for the Date column: "desc" | "asc" */
  sortDir: "desc",

  /** claimNo of the claim whose drawer is open, or null */
  openClaimNo: null,

  /**
   * The last status change, used for single-slot undo.
   * Shape: { claimNo: string, from: string, to: string } | null
   */
  lastAction: null
};
