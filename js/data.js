/* ==========================================================
   data.js  –  15 sample warranty claims
   Fields: exactly the brief's six: claimNo, serial, model, city, date, status
   Serial format: MB12-YYMMDD-NNNN  (date segment = manufacture date)
   Dates are ISO strings (YYYY-MM-DD); current date in this world = 2026-12-10
   ========================================================== */
"use strict";

const CLAIMS = [
  /* ── NEW (4) ──────────────────────────────────────────── */
  {
    claimNo: "WC-1001",
    serial:  "MB12-240518-0042",   // mfg 18 May 2024 → 30 mo → Expired
    model:   "MB-12V-100Ah",
    city:    "Bengaluru",
    date:    "2026-11-20",         // 20 days ago → red ageing
    status:  "New"
  },
  {
    claimNo: "WC-1002",
    serial:  "MB12-250315-0117",   // mfg 15 Mar 2025 → 21 mo → In warranty
    model:   "MB-12V-100Ah",
    city:    "Mysuru",
    date:    "2026-12-03",         // 7 days ago → amber ageing
    status:  "New"
  },
  {
    claimNo: "WC-1003",
    serial:  "MB24-250901-0420",   // mfg 01 Sep 2025 → 15 mo → In warranty
    model:   "MB-24V-200Ah",
    city:    "Hubballi",
    date:    "2026-12-08",         // 2 days ago → neutral
    status:  "New"
  },
  {
    claimNo: "WC-1004",
    serial:  "MB12-240720-0088",   // mfg 20 Jul 2024 → 28 mo → Expired
    model:   "MB-12V-150Ah",
    city:    "Mangaluru",
    date:    "2026-11-18",         // 22 days ago → red ageing
    status:  "New"
  },

  /* ── INSPECTION (4) ───────────────────────────────────── */
  {
    claimNo: "WC-1005",
    serial:  "MB12-241105-0231",   // mfg 05 Nov 2024 → 25 mo → Expired
    model:   "MB-12V-100Ah",
    city:    "Belagavi",
    date:    "2026-11-25",         // 15 days ago → red ageing
    status:  "Inspection"
  },
  {
    claimNo: "WC-1006",
    serial:  "MB24-250610-0055",   // mfg 10 Jun 2025 → 18 mo → In warranty
    model:   "MB-24V-200Ah",
    city:    "Davanagere",
    date:    "2026-12-02",         // 8 days ago → amber ageing
    status:  "Inspection"
  },
  {
    claimNo: "WC-1007",
    serial:  "MB12-251020-0309",   // mfg 20 Oct 2025 → 13 mo → In warranty
    model:   "MB-12V-150Ah",
    city:    "Tumakuru",
    date:    "2026-12-07",         // 3 days ago → neutral
    status:  "Inspection"
  },
  {
    claimNo: "WC-1008",
    serial:  "MB24-240330-0042",   // mfg 30 Mar 2024 → 32 mo → Expired
    model:   "MB-24V-200Ah",
    city:    "Bengaluru",
    date:    "2026-11-28",         // 12 days ago → amber ageing
    status:  "Inspection"
  },

  /* ── APPROVED (4) ─────────────────────────────────────── */
  {
    claimNo: "WC-1009",
    serial:  "MB12-250201-0144",   // mfg 01 Feb 2025 → 22 mo → In warranty
    model:   "MB-12V-100Ah",
    city:    "Mysuru",
    date:    "2026-11-30",
    status:  "Approved"
  },
  {
    claimNo: "WC-1010",
    serial:  "MB24-250715-0276",   // mfg 15 Jul 2025 → 16 mo → In warranty
    model:   "MB-24V-200Ah",
    city:    "Hubballi",
    date:    "2026-12-01",
    status:  "Approved"
  },
  {
    claimNo: "WC-1011",
    serial:  "MB12-251115-0388",   // mfg 15 Nov 2025 → 12 mo → In warranty
    model:   "MB-12V-150Ah",
    city:    "Mangaluru",
    date:    "2026-12-05",
    status:  "Approved"
  },
  {
    claimNo: "WC-1012",
    serial:  "MB12-260101-0420",   // mfg 01 Jan 2026 → 11 mo → In warranty
    model:   "MB-12V-100Ah",
    city:    "Belagavi",
    date:    "2026-12-09",
    status:  "Approved"
  },

  /* ── REJECTED (3) ─────────────────────────────────────── */
  {
    claimNo: "WC-1013",
    serial:  "MB12-240210-0501",   // mfg 10 Feb 2024 → 34 mo → Expired
    model:   "MB-12V-100Ah",
    city:    "Davanagere",
    date:    "2026-11-15",
    status:  "Rejected"
  },
  {
    claimNo: "WC-1014",
    serial:  "MB24-231205-0612",   // mfg 05 Dec 2023 → 36 mo → Expired
    model:   "MB-24V-200Ah",
    city:    "Tumakuru",
    date:    "2026-11-22",
    status:  "Rejected"
  },
  {
    claimNo: "WC-1015",
    serial:  "MB12-240405-0733",   // mfg 05 Apr 2024 → 32 mo → Expired
    model:   "MB-12V-150Ah",
    city:    "Bengaluru",
    date:    "2026-11-10",
    status:  "Rejected"
  }
];
