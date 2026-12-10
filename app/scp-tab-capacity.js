/*
 * scp-tab-capacity.js — Sprint Capacity Planner · Tab 4 Capacity Planning (US-15)
 *
 * Read-only: net capacity, work assigned and remaining capacity per person,
 * per role and for the sprint (FR-14, FR-16, FR-19, PRD v0.22). What net
 * capacity already excludes is listed in the footer of the top card. Every figure comes from
 * SCP.calc.capacitySummary; every input is edited in Config or Tab 3, so this
 * tab has no field of its own. "Edit resources & leave" opens Tab 3.
 *
 * Planned MD per person is the ticket load from Tab 2 (Dev MD on the
 * Contributor, BA MD on the Backup Assignee); Tab 5 drags will change it.
 */
(function (SCP) {
  'use strict';

  SCP.tabs = SCP.tabs || {};
  var tab = SCP.tabs.capacity = {};
  var ui = SCP.ui = SCP.ui || {};
  var calc = SCP.calc;

  function cfg() { return SCP.state.config; }
  function plan() { return SCP.state.plan; }

  function locationName(id) {
    var l = (cfg().locations || []).filter(function (x) { return x.id === id; })[0];
    return l ? l.name : '';
  }

  function roleTag(role) {
    var cls = role === 'Dev' ? 'scp-role--dev' : role === 'BA' ? 'scp-role--ba' : 'scp-role--both';
    return '<span class="scp-role ' + cls + '">' + ui.esc(role || 'Dev') + '</span>';
  }

  /** "8.4 · 66%" coloured by the Config load thresholds (FR-7). */
  function loadBadge(planned, pct) {
    if (pct === null) { return '<span class="scp-muted">—</span>'; }
    var cls = calc.loadClass(pct, cfg().thresholds);
    return '<span class="scp-badge scp-badge--' + cls + '" data-load="' + cls + '">' +
      calc.fmt1(planned) + ' · ' + Math.round(pct) + '%</span>';
  }

  /* ------------------------------------------------------------------ */
  /* Net capacity, work assigned, remaining (PRD v0.22)                  */
  /* ------------------------------------------------------------------ */

  function stat(key, label, value, note, strong) {
    return '<div class="scp-stat' + (strong ? ' scp-stat--net' : '') + '" data-stat="' + key + '">' +
      '<span class="scp-stat__label">' + ui.esc(label) + '</span>' +
      '<span class="scp-stat__value">' + ui.esc(value) + '</span>' +
      '<span class="scp-stat__note">' + ui.esc(note) + '</span></div>';
  }

  /** "8.9 MD" when capacity is left, "Over by 2.0 MD" when the work is more than the capacity. */
  function remainingText(x, unit) {
    var u = unit === false ? '' : ' MD';
    return calc.round1(x) < 0 ? 'Over by ' + calc.fmt1(-x) + u : calc.fmt1(x) + u;
  }

  function isOver(x) { return calc.round1(x) < 0; }

  function plain(n) { return calc.fmt1(n); }

  function renderStrip(sum) {
    var t = sum.totals;
    var over = isOver(t.remaining);
    var assignedNote = t.unassigned > 0
      ? calc.fmt1(t.unassigned) + ' MD not yet on a person'
      : (t.plannedPct === null ? 'all on a person' : Math.round(t.plannedPct) + '% of net capacity · all on a person');
    return '<section class="scp-card" data-test="strip"><div class="scp-card__head"><div><h2>Net capacity and remaining capacity</h2></div></div>' +
      '<div class="scp-strip scp-strip--3">' +
      stat('net', 'Net capacity', calc.fmt1(t.net) + ' MD', 'Dev ' + calc.fmt1(t.dev) + ' · BA ' + calc.fmt1(t.ba)) +
      stat('assigned', 'Work assigned', calc.fmt1(t.planned) + ' MD', assignedNote) +
      '<div class="scp-stat scp-stat--net' + (over ? ' scp-stat--over' : '') + '" data-stat="remaining">' +
        '<span class="scp-stat__label">Remaining capacity</span>' +
        '<span class="scp-stat__value">' + ui.esc(remainingText(t.remaining)) + '</span>' +
        '<span class="scp-stat__note">Dev ' + ui.esc(remainingText(t.remainingDev, false)) + ' · BA ' + ui.esc(remainingText(t.remainingBa, false)) + '</span></div>' +
      '</div>' +
      '<p class="scp-strip__foot scp-muted" data-test="excludes">Net capacity already excludes: office holidays ' + plain(t.holidays) +
        ' · leave, training & travel ' + plain(t.leave) + ' · ceremonies ' + ui.esc(cfg().ceremonyPct) + '% ' + plain(t.ceremonies) +
        ' · availability ' + plain(t.availabilityLoss) + ' MD.</p>' +
      '</section>';
  }

  /* ------------------------------------------------------------------ */
  /* Per-resource table                                                  */
  /* ------------------------------------------------------------------ */

  function remainingCell(x) {
    return '<td class="num' + (isOver(x) ? ' scp-bad scp-strong' : '') + '" data-col="remaining">' + ui.esc(remainingText(x, false)) + '</td>';
  }

  function renderTable(sum) {
    var t = sum.totals;
    var rows = sum.rows.map(function (c) {
      var r = c.resource;
      return '<tr data-id="' + ui.esc(r.id) + '">' +
        '<th scope="row">' + ui.esc(r.name) + '</th>' +
        '<td>' + roleTag(r.role) + '</td>' +
        '<td>' + ui.esc(locationName(r.location)) + '</td>' +
        '<td class="num scp-strong" data-col="net">' + calc.fmt1(c.net) + '</td>' +
        '<td class="num" data-col="planned">' + loadBadge(c.planned, c.plannedPct) + '</td>' +
        remainingCell(c.remaining) + '</tr>';
    }).join('');
    var un = t.unassigned > 0
      ? '<tr class="scp-unassigned-row" data-test="capacity-unassigned"><th scope="row" class="scp-muted">Not yet on a person</th><td></td><td></td>' +
        '<td class="num scp-muted">—</td><td class="num scp-muted" data-col="planned">' + calc.fmt1(t.unassigned) + '</td><td class="num scp-muted">—</td></tr>'
      : '';
    return '<div class="scp-card scp-card--flush"><div class="scp-scroll">' +
      '<table class="scp-table scp-captable" data-test="capacity"><thead><tr>' +
      '<th>Resource</th><th>Role</th><th>Location</th>' +
      '<th class="num">Net MD</th><th class="num">Work assigned</th><th class="num">Remaining</th>' +
      '</tr></thead><tbody>' + rows + un + '</tbody><tfoot><tr data-test="capacity-total">' +
      '<th scope="row" colspan="3">Sprint total</th>' +
      '<td class="num" data-col="net">' + calc.fmt1(t.net) + '</td>' +
      '<td class="num" data-col="planned">' +
      (t.plannedPct === null ? calc.fmt1(t.planned) : calc.fmt1(t.planned) + ' · ' + Math.round(t.plannedPct) + '%') + '</td>' +
      remainingCell(t.remaining) +
      '</tr></tfoot></table></div></div>';
  }

  /** Dev and BA: net capacity, work assigned and remaining (FR-19, PRD v0.22). */
  function renderRoles(sum) {
    var t = sum.totals;
    function card(role, net, assigned, remaining) {
      return '<div class="scp-card scp-rolecard" data-role="' + role + '">' +
        '<span class="scp-rolecard__role">' + role + '</span>' +
        '<span class="scp-rolecard__fig"><span class="scp-stat__label">Net</span><b data-fig="net">' + calc.fmt1(net) + '</b></span>' +
        '<span class="scp-rolecard__fig"><span class="scp-stat__label">Assigned</span><b data-fig="assigned">' + calc.fmt1(assigned) + '</b></span>' +
        '<span class="scp-rolecard__fig' + (isOver(remaining) ? ' scp-bad' : '') + '"><span class="scp-stat__label">Remaining</span><b data-fig="remaining">' +
          ui.esc(remainingText(remaining, false)) + '</b></span></div>';
    }
    return '<div class="scp-roles">' +
      card('Dev', t.dev, t.plannedDev, t.remainingDev) +
      card('BA', t.ba, t.plannedBa, t.remainingBa) + '</div>';
  }

  /* ------------------------------------------------------------------ */
  /* Tab                                                                 */
  /* ------------------------------------------------------------------ */

  tab.render = function (head, body) {
    var p = plan();
    var lead = '<span class="scp-muted scp-readonly">Calculated · read-only</span>' +
      '<button type="button" class="scp-btn" data-act="edit-resources">Edit resources &amp; leave</button>';
    if (!p) {
      SCP.app.planHead(head, { lead: lead });
      body.innerHTML = '<div class="scp-card scp-empty" data-test="no-plan"><h2>No plan open</h2>' +
        '<p class="scp-muted">Open a plan in 2 · Sprint Tickets first.</p></div>';
    } else {
      if (SCP.tabs.resources && SCP.tabs.resources.sync(p, null)) { SCP.app.markDirty(); }
      var sum = calc.capacitySummary(p, cfg());
      var locs = [];
      sum.rows.forEach(function (c) { if (locs.indexOf(c.resource.location) === -1) { locs.push(c.resource.location); } });
      SCP.app.planHead(head, {
        lead: lead,
        sub: ui.esc(sum.totals.days + ' working days · ceremonies ' + cfg().ceremonyPct + '% · ' +
          sum.totals.people + (sum.totals.people === 1 ? ' resource' : ' resources') + ' in ' +
          locs.length + (locs.length === 1 ? ' location' : ' locations'))
      });
      body.innerHTML = sum.rows.length
        ? renderStrip(sum) + renderTable(sum) + renderRoles(sum)
        : '<div class="scp-card scp-empty" data-test="no-resources"><h2>No resources yet</h2>' +
          '<p class="scp-muted">Add the people on this sprint in 3 · Resources &amp; Leave.</p></div>';
    }
    head.querySelector('[data-act="edit-resources"]').addEventListener('click', function () { SCP.app.setTab('resources'); });
  };
}(window.SCP = window.SCP || {}));
