/* ==========================================================
   helpers.js  –  Pure utility functions (no side-effects)
   ========================================================== */
"use strict";

/**
 * Escape a string for safe HTML insertion.
 * Prevents XSS when values come from user input or data.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Format a date string (YYYY-MM-DD) for display using Indian locale.
 * Example: "2026-11-20" → "20 Nov 2026"
 * @param {string} isoDate
 * @returns {string}
 */
function formatDate(isoDate) {
  if (!isoDate) return "—";
  // Parse as local date (avoid UTC offset issues with new Date("YYYY-MM-DD"))
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(dt);
}

/**
 * Format a Date object for display using Indian locale.
 * @param {Date} dateObj
 * @returns {string}
 */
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

/**
 * Parse the manufacture date out of a Megamp serial number.
 * Serial format: MB12-YYMMDD-NNNN
 * The second segment (YYMMDD) is the manufacture date.
 * Example: "MB12-240518-0042" → Date(2024, 4, 18)
 * Returns null if the serial does not match the expected format.
 * @param {string} serial
 * @returns {Date|null}
 */
function parseSerialDate(serial) {
  if (!serial) return null;
  const parts = serial.split("-");
  // Expect at least 3 segments; the date is the second segment
  if (parts.length < 3) return null;
  const seg = parts[1]; // e.g. "240518"
  if (seg.length !== 6) return null;

  const yy = parseInt(seg.slice(0, 2), 10); // 24
  const mm = parseInt(seg.slice(2, 4), 10); // 05
  const dd = parseInt(seg.slice(4, 6), 10); // 18

  if (isNaN(yy) || isNaN(mm) || isNaN(dd)) return null;
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return null;

  // Two-digit year: 00-99 → 2000-2099
  const fullYear = 2000 + yy;
  const dt = new Date(fullYear, mm - 1, dd);
  // Validate (Date constructor silently overflows)
  if (dt.getFullYear() !== fullYear || dt.getMonth() !== mm - 1 || dt.getDate() !== dd) {
    return null;
  }
  return dt;
}

/**
 * Calculate the number of complete calendar months between two dates.
 * Used for battery age calculation (mfgDate → claimDate).
 * @param {Date} from  Earlier date
 * @param {Date} to    Later date
 * @returns {number}   Whole months (floored)
 */
function monthsBetween(from, to) {
  const years  = to.getFullYear()  - from.getFullYear();
  const months = to.getMonth()     - from.getMonth();
  const days   = to.getDate()      - from.getDate();
  let total = years * 12 + months;
  if (days < 0) total -= 1; // hasn't reached that day of month yet
  return Math.max(0, total);
}

/**
 * Calculate the number of complete days since a date string (YYYY-MM-DD)
 * up to today (the reference date in this world: 2026-12-10).
 * @param {string} isoDate
 * @returns {number}
 */
function daysSince(isoDate) {
  if (!isoDate) return 0;
  const [y, m, d] = isoDate.split("-").map(Number);
  const claimDate = new Date(y, m - 1, d);
  // Reference "today" = 2026-12-10
  const today = new Date(2026, 11, 10); // month is 0-indexed
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.max(0, Math.floor((today - claimDate) / msPerDay));
}

/**
 * Highlight occurrences of `query` inside `text` with <mark> tags.
 * Escapes text and query before processing to prevent XSS.
 * Returns the escaped text unchanged when query is empty.
 * @param {string} text   Raw (unescaped) text value
 * @param {string} query  Search term entered by the user
 * @returns {string}      HTML string safe to set as innerHTML
 */
function highlight(text, query) {
  const escaped = escapeHtml(text);
  const q = query.trim();
  if (!q) return escaped;

  // Escape regex special characters in the query string
  const safeQ = escapeHtml(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  try {
    const re = new RegExp(safeQ, "gi");
    return escaped.replace(re, match => `<mark>${match}</mark>`);
  } catch (_) {
    // If the query somehow produces an invalid regex, return plain text
    return escaped;
  }
}
