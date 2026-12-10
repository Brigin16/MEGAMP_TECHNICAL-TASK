/* helpers.js: Pure utility functions with no side-effects. */
"use strict";

/* escapeHtml: Escape a string for safe HTML insertion to prevent XSS. */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* formatDate: Format an ISO date string (YYYY-MM-DD) for display using Indian locale.
   Example: "2026-11-20" → "20 Nov 2026". */
function formatDate(isoDate) {
  if (!isoDate) return "—";
  /* Parse as local date to avoid UTC offset shifting the displayed day. */
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(dt);
}

/* formatDateObj: Format a Date object for display using Indian locale with time. */
function formatDateObj(dateObj) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  }).format(dateObj);
}

/* parseSerialDate: Extract the manufacture date from a Megamp serial number.
   Serial format: MB12-YYMMDD-NNNN — the second segment is the date.
   Example: "MB12-240518-0042" → Date(2024, 4, 18). Returns null on bad input. */
function parseSerialDate(serial) {
  if (!serial) return null;
  const parts = serial.split("-");
  if (parts.length < 3) return null;
  const seg = parts[1];
  if (seg.length !== 6) return null;

  const yy = parseInt(seg.slice(0, 2), 10);
  const mm = parseInt(seg.slice(2, 4), 10);
  const dd = parseInt(seg.slice(4, 6), 10);

  if (isNaN(yy) || isNaN(mm) || isNaN(dd)) return null;
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return null;

  const fullYear = 2000 + yy;
  const dt = new Date(fullYear, mm - 1, dd);
  /* Validate: Date constructor silently overflows invalid days. */
  if (dt.getFullYear() !== fullYear || dt.getMonth() !== mm - 1 || dt.getDate() !== dd) {
    return null;
  }
  return dt;
}

/* monthsBetween: Return the number of complete calendar months from `from` to `to`.
   Used for battery age calculation (manufacture date → claim date). */
function monthsBetween(from, to) {
  const years  = to.getFullYear()  - from.getFullYear();
  const months = to.getMonth()     - from.getMonth();
  const days   = to.getDate()      - from.getDate();
  let total = years * 12 + months;
  if (days < 0) total -= 1;
  return Math.max(0, total);
}

/* daysSince: Return the number of complete days between an ISO date string and the
   reference date (2026-12-10). Month is 0-indexed in the Date constructor. */
function daysSince(isoDate) {
  if (!isoDate) return 0;
  const [y, m, d] = isoDate.split("-").map(Number);
  const claimDate = new Date(y, m - 1, d);
  const today = new Date(2026, 11, 10);
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.max(0, Math.floor((today - claimDate) / msPerDay));
}

/* highlight: Wrap occurrences of `query` in `text` with <mark> tags.
   Escapes both values before processing; returns plain escaped text when query is empty. */
function highlight(text, query) {
  const escaped = escapeHtml(text);
  const q = query.trim();
  if (!q) return escaped;

  const safeQ = escapeHtml(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  try {
    const re = new RegExp(safeQ, "gi");
    return escaped.replace(re, match => `<mark>${match}</mark>`);
  } catch (_) {
    /* If the query produces an invalid regex, return plain escaped text. */
    return escaped;
  }
}
