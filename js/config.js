/* ==========================================================
   config.js  –  Workflow rules and business thresholds
   ========================================================== */
"use strict";

const STATUSES = ["New", "Inspection", "Approved", "Rejected"];

const TRANSITIONS = {
  New:        [{ to: "Inspection", label: "Start Inspection" }],
  Inspection: [{ to: "Approved",   label: "Approve" },
               { to: "Rejected",   label: "Reject" }],
  Approved:   [],
  Rejected:   []
};

const WARRANTY_MONTHS = 24;   // 24-month battery warranty
const AGE_WARN        = 7;    // amber ageing flag after 7 days
const AGE_ALERT       = 14;   // red ageing flag after 14 days
