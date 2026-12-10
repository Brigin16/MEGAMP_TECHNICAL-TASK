/* ==========================================================
   render.js  –  All DOM drawing. Reads state, never writes it.
   Call render() after any state change to keep everything in sync.
   ========================================================== */
"use strict";

/* ── Cached DOM references (set once in main.js → init) ──── */
let elPipeline, elClaimsBody, elResultCount, elEmptyState,
    elDrawer, elDrawerBackdrop, elDrawerTitle, elDrawerBody,
    elStatusFilter;

/** Call once during init to cache DOM nodes. */
function cacheElements() {
  elPipeline        = document.getElementById("pipeline");
  elClaimsBody      = document.getElementById("claims-body");
  elResultCount     = document.getElementById("result-count");
  elEmptyState      = document.getElementById("empty-state");
  elDrawer          = document.getElementById("drawer");
  elDrawerBackdrop  = document.getElementById("drawer-backdrop");
  elDrawerTitle     = document.getElementById("drawer-title");
  elDrawerBody      = document.getElementById("drawer-body");
  elStatusFilter    = document.getElementById("status-filter");
}

/* ══════════════════════════════════════════════════════════
   renderPipeline  –  Total + status flow cards
   ══════════════════════════════════════════════════════════ */
function renderPipeline() {
  const counts = countByStatus();
  const total  = counts.Total || 1; // avoid division by zero
  const active = state.statusFilter;

  /**
   * Build a single pipeline card element.
   * @param {string} label   Display label
   * @param {number} count   Number of claims
   * @param {string|null} status  Status key (null for Total)
   * @param {number} pct     Width percentage for charge bar
   */
  function makeCard(label, count, status, pct) {
    const isActive = status === null
      ? active === "All"
      : active === status;

    const card = document.createElement("div");
    card.className = "pipeline-card card" + (isActive ? " is-active" : "");
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("data-filter", status === null ? "All" : status);
    card.setAttribute("aria-pressed", String(isActive));
    if (status) card.setAttribute("data-status", status);

    card.innerHTML = `
      <div class="card-label">${escapeHtml(label)}</div>
      <div class="card-count">${count}</div>
      <div class="charge-bar-wrap" aria-hidden="true">
        <div class="charge-bar-fill" style="width:${pct.toFixed(1)}%"></div>
      </div>
    `;
    return card;
  }

  /* ── Assemble the pipeline layout ───────────────────── */
  const wrap = document.createElement("div");
  wrap.className = "pipeline-wrap";

  // Total card (left)
  const totalPct = 100;
  const totalCard = makeCard("Total Claims", counts.Total, null, totalPct);
  totalCard.classList.add("pipeline-total");
  wrap.appendChild(totalCard);

  // Arrow between Total and flow
  const arrow1 = document.createElement("div");
  arrow1.className = "pipeline-arrow";
  arrow1.setAttribute("aria-hidden", "true");
  arrow1.textContent = "→";
  wrap.appendChild(arrow1);

  // Flow: New → Inspection → fork(Approved | Rejected)
  const flow = document.createElement("div");
  flow.className = "pipeline-flow";

  const newPct  = (counts["New"]        / total * 100);
  const insPct  = (counts["Inspection"] / total * 100);
  const appPct  = (counts["Approved"]   / total * 100);
  const rejPct  = (counts["Rejected"]   / total * 100);

  flow.appendChild(makeCard("New", counts["New"], "New", newPct));

  const arrow2 = document.createElement("div");
  arrow2.className = "pipeline-arrow";
  arrow2.setAttribute("aria-hidden", "true");
  arrow2.textContent = "→";
  flow.appendChild(arrow2);

  flow.appendChild(makeCard("Inspection", counts["Inspection"], "Inspection", insPct));

  const arrow3 = document.createElement("div");
  arrow3.className = "pipeline-arrow";
  arrow3.setAttribute("aria-hidden", "true");
  arrow3.textContent = "→";
  flow.appendChild(arrow3);

  // Fork: Approved / Rejected stacked
  const fork = document.createElement("div");
  fork.className = "pipeline-fork";
  fork.appendChild(makeCard("Approved", counts["Approved"], "Approved", appPct));
  fork.appendChild(makeCard("Rejected", counts["Rejected"], "Rejected", rejPct));
  flow.appendChild(fork);

  wrap.appendChild(flow);

  // Replace section content
  elPipeline.innerHTML = "";
  elPipeline.appendChild(wrap);
}

/* ══════════════════════════════════════════════════════════
   renderTable  –  Claims tbody
   ══════════════════════════════════════════════════════════ */
function renderTable() {
  const claims = getFilteredClaims();
  const q      = state.search.trim();

  if (claims.length === 0) {
    elClaimsBody.innerHTML = "";
    elEmptyState.hidden = false;
    return;
  }
  elEmptyState.hidden = true;

  const rows = claims.map(claim => {
    const warranty  = getWarrantyInfo(claim);
    const claimAge  = getClaimAge(claim);
    const isOpen    = document.getElementById("drawer") &&
                      state.openClaimNo === claim.claimNo;

    /* ── Warranty cell ─────────────────────────────── */
    let warrantyHtml = "—";
    if (warranty.mfgDate) {
      const cls  = warranty.inWarranty ? "badge--warranty-ok" : "badge--warranty-expired";
      const text = warranty.inWarranty ? "In warranty" : "Expired";
      warrantyHtml = `<span class="badge ${cls}">${warranty.ageMonths} mo · ${text}</span>`;
    }

    /* ── Date + age chip cell ──────────────────────── */
    let ageChipHtml = "";
    if (claimAge !== null) {
      let chipCls  = "age-chip--neutral";
      let chipIcon = "";
      if (claimAge >= AGE_ALERT) {
        chipCls  = "age-chip--alert";
        chipIcon = "🔴 ";
      } else if (claimAge >= AGE_WARN) {
        chipCls  = "age-chip--warn";
        chipIcon = "🟡 ";
      }
      ageChipHtml = `<span class="age-chip ${chipCls}" title="${claimAge} days waiting">${chipIcon}${claimAge}d</span>`;
    }

    /* ── Action buttons ────────────────────────────── */
    const transitions = TRANSITIONS[claim.status] || [];
    let actionHtml;
    if (transitions.length === 0) {
      actionHtml = `<span class="closed-label">Closed</span>`;
    } else {
      const btnMap = {
        Inspection: "btn-inspect",
        Approved:   "btn-approve",
        Rejected:   "btn-reject"
      };
      actionHtml = `<div class="action-cell">` +
        transitions.map(t => {
          const cls = btnMap[t.to] || "";
          return `<button
            class="btn ${cls}"
            data-claim="${escapeHtml(claim.claimNo)}"
            data-to="${escapeHtml(t.to)}"
            aria-label="${escapeHtml(t.label)} for ${escapeHtml(claim.claimNo)}"
          >${escapeHtml(t.label)}</button>`;
        }).join("") +
        `</div>`;
    }

    /* ── Highlighted claim no. and serial ──────────── */
    const claimNoHtml = highlight(claim.claimNo, q);
    const serialHtml  = highlight(claim.serial, q);

    return `<tr
      data-claim="${escapeHtml(claim.claimNo)}"
      data-status="${escapeHtml(claim.status)}"
      class="${isOpen ? "is-selected" : ""}"
      tabindex="0"
      aria-label="Claim ${escapeHtml(claim.claimNo)}, ${escapeHtml(claim.status)}"
    >
      <td class="mono">${claimNoHtml}</td>
      <td class="mono">${serialHtml}</td>
      <td>${escapeHtml(claim.model)}</td>
      <td>${escapeHtml(claim.city)}</td>
      <td>
        <div class="date-cell">
          <span>${escapeHtml(formatDate(claim.date))}</span>
          ${ageChipHtml}
        </div>
      </td>
      <td>
        <span class="badge" data-status="${escapeHtml(claim.status)}">
          ${escapeHtml(claim.status)}
        </span>
      </td>
      <td>${warrantyHtml}</td>
      <td>${actionHtml}</td>
    </tr>`;
  });

  elClaimsBody.innerHTML = rows.join("");
}

/* ══════════════════════════════════════════════════════════
   renderCount  –  "Showing X of 15 claims"
   ══════════════════════════════════════════════════════════ */
function renderCount() {
  const filtered = getFilteredClaims().length;
  const total    = state.claims.length;
  elResultCount.textContent =
    filtered === total
      ? `Showing all ${total} claims`
      : `Showing ${filtered} of ${total} claims`;
}

/* ══════════════════════════════════════════════════════════
   renderDrawer  –  Claim detail panel
   ══════════════════════════════════════════════════════════ */
function renderDrawer() {
  if (!state.openClaimNo) {
    elDrawer.hidden         = true;
    elDrawerBackdrop.hidden = true;
    return;
  }

  const claim = state.claims.find(c => c.claimNo === state.openClaimNo);
  if (!claim) {
    elDrawer.hidden         = true;
    elDrawerBackdrop.hidden = true;
    return;
  }

  const warranty  = getWarrantyInfo(claim);
  const claimAge  = getClaimAge(claim);
  const history   = state.history[claim.claimNo] || [];
  const transitions = TRANSITIONS[claim.status] || [];

  /* ── Warranty info line ───────────────────────────── */
  let warrantyLine = "—";
  if (warranty.mfgDate) {
    const cls  = warranty.inWarranty ? "badge--warranty-ok" : "badge--warranty-expired";
    const text = warranty.inWarranty ? "In warranty" : "Expired";
    warrantyLine = `<span class="badge ${cls}">${warranty.ageMonths} mo · ${text}</span>
      <small style="color:var(--color-text-muted);margin-left:6px;">
        (mfg. ${escapeHtml(formatDate(
          warranty.mfgDate.getFullYear() + "-" +
          String(warranty.mfgDate.getMonth() + 1).padStart(2,"0") + "-" +
          String(warranty.mfgDate.getDate()).padStart(2,"0")
        ))})
      </small>`;
  }

  /* ── Claim age line ───────────────────────────────── */
  let ageLine = "";
  if (claimAge !== null) {
    let chipCls = "age-chip--neutral";
    if (claimAge >= AGE_ALERT)     chipCls = "age-chip--alert";
    else if (claimAge >= AGE_WARN) chipCls = "age-chip--warn";
    ageLine = `<span class="age-chip ${chipCls}">${claimAge} days waiting</span>`;
  }

  /* ── Action buttons ───────────────────────────────── */
  const btnMap = { Inspection: "btn-inspect", Approved: "btn-approve", Rejected: "btn-reject" };
  const actionBtns = transitions.length
    ? transitions.map(t =>
        `<button class="btn ${btnMap[t.to] || ""}"
          data-claim="${escapeHtml(claim.claimNo)}"
          data-to="${escapeHtml(t.to)}"
          aria-label="${escapeHtml(t.label)} for ${escapeHtml(claim.claimNo)}"
        >${escapeHtml(t.label)}</button>`
      ).join("")
    : `<span class="closed-label">No further actions — claim is closed.</span>`;

  /* ── Timeline ─────────────────────────────────────── */
  const timelineHtml = history.length
    ? history.map((entry, i) => `
        <div class="timeline-entry">
          <div class="timeline-dot-col">
            <div class="timeline-dot"></div>
            ${i < history.length - 1 ? '<div class="timeline-line"></div>' : ""}
          </div>
          <div class="timeline-content">
            <div class="timeline-label">${escapeHtml(entry.label)}</div>
            <div class="timeline-time">${escapeHtml(formatDateObj(entry.at))}</div>
          </div>
        </div>`
      ).join("")
    : "<p style='color:var(--color-text-muted);font-size:var(--fs-sm)'>No history yet.</p>";

  /* ── Render into drawer ───────────────────────────── */
  elDrawerTitle.textContent = claim.claimNo;

  elDrawerBody.innerHTML = `
    <!-- Details grid -->
    <div class="drawer-detail-grid">
      <div class="drawer-field">
        <label>Claim No.</label>
        <span class="mono">${escapeHtml(claim.claimNo)}</span>
      </div>
      <div class="drawer-field">
        <label>Status</label>
        <span class="badge" data-status="${escapeHtml(claim.status)}">${escapeHtml(claim.status)}</span>
      </div>
      <div class="drawer-field">
        <label>Serial</label>
        <span class="mono">${escapeHtml(claim.serial)}</span>
      </div>
      <div class="drawer-field">
        <label>Model</label>
        <span>${escapeHtml(claim.model)}</span>
      </div>
      <div class="drawer-field">
        <label>City</label>
        <span>${escapeHtml(claim.city)}</span>
      </div>
      <div class="drawer-field">
        <label>Claim Date</label>
        <span>${escapeHtml(formatDate(claim.date))} ${ageLine}</span>
      </div>
      <div class="drawer-field" style="grid-column:1/-1">
        <label>Warranty</label>
        <span>${warrantyLine}</span>
      </div>
    </div>

    <!-- Actions -->
    <div>
      <div class="timeline-heading">Actions</div>
      <div class="drawer-actions">${actionBtns}</div>
    </div>

    <!-- Timeline -->
    <div>
      <div class="timeline-heading">Status History</div>
      <div class="timeline">${timelineHtml}</div>
    </div>
  `;

  elDrawer.hidden         = false;
  elDrawerBackdrop.hidden = false;
}

/* ══════════════════════════════════════════════════════════
   render  –  Top-level orchestrator. Call after any state change.
   ══════════════════════════════════════════════════════════ */
function render() {
  renderPipeline();
  renderTable();
  renderCount();
  renderDrawer();
}
