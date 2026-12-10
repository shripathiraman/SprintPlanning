/*
 * scp-app.js — Sprint Capacity Planner · start-up, page frame and tab switching
 *
 * Loaded last by scp-macro.html. Owns SCP.state, draws the page frame
 * (restricted marker, header, tabs) and hands the header and body to the
 * active tab's render function. Also holds the small UI helpers (SCP.ui)
 * shared by every tab.
 */
(function (SCP) {
  'use strict';

  var app = SCP.app = {};
  var ui = SCP.ui = SCP.ui || {};
  SCP.tabs = SCP.tabs || {};

  /* ------------------------------------------------------------------ */
  /* UI helpers                                                          */
  /* ------------------------------------------------------------------ */

  /** Escape text for HTML. */
  ui.esc = function (s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  /** A value made safe inside a CSS attribute selector: a Jira key or user id may hold quotes. */
  ui.sel = function (s) {
    s = String(s === null || s === undefined ? '' : s);
    return window.CSS && CSS.escape ? CSS.escape(s) : s.replace(/["\\]/g, '\\$&');
  };

  /** "19 Nov 2026, 18:55" from an ISO timestamp, in the viewer's time zone. */
  ui.fmtWhen = function (iso) {
    if (!iso) { return ''; }
    var d = new Date(iso);
    if (isNaN(d.getTime())) { return ''; }
    var hh = String(d.getHours()).padStart(2, '0');
    var mm = String(d.getMinutes()).padStart(2, '0');
    return d.getDate() + ' ' + SCP.calc.MONTH_SHORT[d.getMonth()] + ' ' + d.getFullYear() + ', ' + hh + ':' + mm;
  };

  /**
   * A link address that is safe to put in href: http(s), or a path on this
   * Confluence. Anything else (javascript:, data:, //other-site) becomes '#'.
   * Escaping stops HTML injection but not a javascript: address, so every
   * address that comes from Jira or Confluence goes through here.
   */
  ui.safeUrl = function (u) {
    var s = String(u === null || u === undefined ? '' : u).trim();
    return /^https?:\/\//i.test(s) || /^\/(?!\/)/.test(s) ? s : '#';
  };

  ui.isNum = function (v) {
    return typeof v === 'number' && isFinite(v);
  };

  /** Number from an input value, or null when empty / not a number. */
  ui.num = function (v) {
    if (v === '' || v === null || v === undefined) { return null; }
    var n = Number(v);
    return isFinite(n) ? n : null;
  };

  /**
   * In-page confirmation, as the Release Impact admin tool's confirm modal,
   * instead of the browser's own window.confirm (which a user can switch off
   * for the page, after which every question silently answers No).
   * opts: { title, message (plain text; a blank line starts a new paragraph),
   * ok, cancel }. Resolves true for OK, false for Cancel, Esc or close.
   * Cancel has the focus, so Enter never confirms by accident.
   */
  ui.confirm = function (opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var host = document.createElement('div');
      host.id = 'scp-modal';
      host.className = 'scp';
      var paras = String(opts.message || '').split(/\n\s*\n/).map(function (t) {
        return '<p>' + ui.esc(t.trim()).replace(/\n/g, '<br>') + '</p>';
      }).join('');
      host.innerHTML = '<dialog class="scp-confirm" data-test="confirm" aria-labelledby="scp-confirm-title">' +
        '<h2 class="scp-confirm__title" id="scp-confirm-title">' + ui.esc(opts.title || 'Please confirm') + '</h2>' +
        '<div class="scp-confirm__msg" data-test="confirm-msg">' + paras + '</div>' +
        '<div class="scp-confirm__foot">' +
        '<button type="button" class="scp-btn" data-act="confirm-cancel">' + ui.esc(opts.cancel || 'Cancel') + '</button>' +
        '<button type="button" class="scp-btn scp-btn--primary" data-act="confirm-ok">' + ui.esc(opts.ok || 'OK') + '</button>' +
        '</div></dialog>';
      document.body.appendChild(host);
      var dlg = host.firstChild;
      var done = false;
      function finish(answer) {
        if (done) { return; }
        done = true;
        try { if (dlg.open && dlg.close) { dlg.close(); } } catch { /* already closed */ }
        host.parentNode.removeChild(host);
        resolve(answer);
      }
      dlg.querySelector('[data-act="confirm-ok"]').addEventListener('click', function () { finish(true); });
      dlg.querySelector('[data-act="confirm-cancel"]').addEventListener('click', function () { finish(false); });
      dlg.addEventListener('cancel', function (e) { e.preventDefault(); finish(false); });   // Esc
      if (typeof dlg.showModal === 'function') { dlg.showModal(); } else { dlg.setAttribute('open', ''); }
      dlg.querySelector('[data-act="confirm-cancel"]').focus();
    });
  };

  /**
   * User Guide modal opened from the top-right help icon.
   */
  ui.showHelp = function () {
    var host = document.createElement('div');
    host.id = 'scp-modal';
    host.className = 'scp';
    host.innerHTML =
      '<dialog class="scp-confirm scp-help-dialog" data-test="help-dialog" aria-labelledby="scp-help-title">' +
      '<h2 class="scp-confirm__title" id="scp-help-title">How to Use Sprint Capacity Planner</h2>' +
      '<div class="scp-confirm__msg scp-help-dialog__body" data-test="help-body">' +
      '<p>Plan sprint capacity for your squad in six steps, from initial setup to publishing the sprint summary:</p>' +
      '<ol class="scp-help-list">' +
      '<li><strong>0 &middot; Config:</strong> Set up your squad name, sprint length, working days, locations, public holidays, and role capacity defaults.</li>' +
      '<li><strong>1 &middot; JIRA Mapping:</strong> Connect to your Jira board and map the Jira fields (story points, assignee, sprint, status, etc.) used by the planner.</li>' +
      '<li><strong>2 &middot; Sprint Tickets:</strong> Pull tickets from Jira for the active or upcoming sprint and review their story points and assignees.</li>' +
      '<li><strong>3 &middot; Resources &amp; Leave:</strong> Assign team members to locations, adjust their capacity %, and record planned leave or holidays.</li>' +
      '<li><strong>4 &middot; Capacity Planning:</strong> Compare available squad capacity against committed story points and balance the workload.</li>' +
      '<li><strong>5 &middot; Planning Calendar:</strong> View the day-by-day sprint calendar, team availability, and publish or export the sprint plan.</li>' +
      '</ol>' +
      '<p class="scp-help-tip"><strong>Tip:</strong> Use <em>Save plan</em> in the header of tabs 2&ndash;5 to save your changes to Confluence.</p>' +
      '</div>' +
      '<div class="scp-confirm__foot">' +
      '<button type="button" class="scp-btn scp-btn--primary" data-act="help-close">Got it</button>' +
      '</div></dialog>';
    document.body.appendChild(host);
    var dlg = host.firstChild;
    var done = false;
    function close() {
      if (done) { return; }
      done = true;
      try { if (dlg.open && dlg.close) { dlg.close(); } } catch { /* already closed */ }
      if (host.parentNode) { host.parentNode.removeChild(host); }
    }
    dlg.querySelector('[data-act="help-close"]').addEventListener('click', close);
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    if (typeof dlg.showModal === 'function') { dlg.showModal(); } else { dlg.setAttribute('open', ''); }
    dlg.querySelector('[data-act="help-close"]').focus();
  };

  /* ------------------------------------------------------------------ */
  /* Accordion sections of Config and JIRA Mapping (FR-41, US-32)        */
  /* ------------------------------------------------------------------ */

  /**
   * Whether a section is open. The first time a section is drawn after the
   * config has loaded, it takes its default: every section is open while no
   * config is saved on the page, else dflt. From then on it keeps what the
   * SM left it at for this visit; nothing is saved in the config.
   */
  ui.sectionOpen = function (id, dflt) {
    var st = SCP.state;
    var open = st.sections;
    if (open[id] !== undefined) { return open[id]; }
    var value = !st.configMeta || !!dflt;
    if (st.configSavedJson !== undefined) { open[id] = value; }   // the config has loaded: keep it
    return value;
  };

  /**
   * One accordion section. o: { id, title (html), summary (text), open,
   * attention (bool), actions (html of header buttons), body (html),
   * cls, attrs (extra attributes for the section) }.
   * The title and summary sit in a button inside the h2, as in the ARIA
   * accordion pattern; the body is kept in the page, hidden while closed.
   */
  ui.section = function (o) {
    var bodyId = 'scp-sec-' + o.id;
    return '<section class="scp-card scp-acc' + (o.open ? ' is-open' : '') + (o.cls ? ' ' + o.cls : '') + '" data-section="' + ui.esc(o.id) + '"' + (o.attrs || '') + '>' +
      '<div class="scp-card__head scp-acc__head">' +
      '<h2 class="scp-acc__h"><button type="button" class="scp-acc__toggle" data-act="sec-toggle" data-focus="sec-' + ui.esc(o.id) + '"' +
      ' aria-expanded="' + !!o.open + '" aria-controls="' + bodyId + '">' +
      '<span class="scp-acc__title">' + o.title + '</span>' +
      '<span class="scp-acc__sum" data-test="sec-summary">' + ui.esc(o.summary) + '</span></button></h2>' +
      '<span class="scp-acc__side">' +
      (o.attention ? '<span class="scp-tag scp-tag--warn" data-test="sec-attention">Needs attention</span>' : '') +
      (o.actions || '') +
      '<span class="scp-acc__arrow" aria-hidden="true"></span></span></div>' +
      '<div class="scp-acc__body" id="' + bodyId + '" role="region" aria-label="' + ui.esc(o.label || '') + '"' + (o.open ? '' : ' hidden') + '>' +
      o.body + '</div></section>';
  };

  /**
   * Header clicks of the sections in body. Call before the tab binds its own
   * clicks: a header button (Add location, Edit) opens its section and then
   * does its own work; a click anywhere else on the header opens or closes it.
   */
  ui.bindSections = function (body) {
    body.addEventListener('click', function (e) {
      var head = e.target.closest('.scp-acc__head');
      if (!head) { return; }
      var id = head.closest('[data-section]').getAttribute('data-section');
      var open = SCP.state.sections;
      var act = e.target.closest('[data-act]');
      if (act && act.getAttribute('data-act') !== 'sec-toggle') {
        open[id] = true;   // the button's own handler re-draws the tab
        return;
      }
      open[id] = !head.closest('[data-section]').classList.contains('is-open');
      if (!act) {   // the toggle button keeps the focus through the re-draw (data-focus); elsewhere, move it there
        setTimeout(function () {
          var b = SCP.state.root.querySelector('[data-focus="sec-' + ui.sel(id) + '"]');
          if (b) { b.focus(); }
        }, 0);
      }
      SCP.app.render();
    });
  };

  /**
   * After a blocked Save: open every section of ids, then bring the first one
   * on the open tab into view at its first problem (FR-41).
   */
  ui.revealSections = function (ids) {
    var open = SCP.state.sections;
    ids.forEach(function (id) { open[id] = true; });
    SCP.app.render();
    var root = SCP.state.root;
    var first = null;
    ids.some(function (id) { first = root.querySelector('[data-section="' + ui.sel(id) + '"]'); return !!first; });
    if (!first) { return; }
    var spot = first.querySelector('.scp-acc__body .is-invalid, .scp-acc__body .scp-bad') || first;
    if (spot.scrollIntoView) { spot.scrollIntoView({ block: 'center' }); }
    var field = spot.matches('input, select') ? spot : spot.querySelector('input, select');
    if (field && !field.disabled) { field.focus({ preventScroll: true }); }
  };

  var LOCK_ICON = '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><rect x="2.5" y="4.5" width="11" height="8" rx="1.5" fill="none" stroke="currentColor"/></svg>';

  /* ------------------------------------------------------------------ */
  /* State                                                               */
  /* ------------------------------------------------------------------ */

  var TABS = [
    { id: 'config', label: '0 · Config' },
    { id: 'mapping', label: '1 · JIRA Mapping' },
    { id: 'tickets', label: '2 · Sprint Tickets' },
    { id: 'resources', label: '3 · Resources & Leave' },
    { id: 'capacity', label: '4 · Capacity Planning' },
    { id: 'calendar', label: '5 · Planning Calendar' }
  ];
  app.TABS = TABS;

  /** Tabs that open before the Jira connection test passes: the settings tabs. */
  var SETTINGS_TABS = { config: true, mapping: true };
  app.isSettingsTab = function (id) { return !!SETTINGS_TABS[id]; };

  var state = SCP.state = {
    config: null,          // scp-config.json content (edited in place by the Config tab)
    configMeta: null,      // { id, version, by, when } of the attachment, null if never saved
    plan: null,            // scp-plan.json content, null if no plan yet
    planMeta: null,
    conn: { status: 'idle', user: '', error: null },
    jira: { boards: [], sprints: [], issueTypes: [], fields: [], teams: [], releases: [], loading: {} },
    configErrors: null,    // reasons the last Save config was blocked, shown on Config and JIRA Mapping
    sections: {},          // open (true) or closed (false) accordion sections of Config, JIRA Mapping and Resources & Leave, this visit only (FR-41)
    tab: 'config',
    planDirty: false,      // plan changed since last Save plan
    saving: false,
    publishing: false,
    canWrite: null,        // may this user add attachments here? true / false / null = Confluence did not say
    access: null,          // view restrictions of this page: { restricted, users, groups } or { error } (FR-28)
    root: null
  };

  /** One team of JIRA Mapping: its boards (FR-35) and members with allocation (FR-34). */
  function normaliseTeam(t) {
    return {
      name: String(t.name || ''),
      jiraId: t.jiraId ? String(t.jiraId) : '',   // Jira's ID of the team, used in JQL (PRD v0.16)
      boards: (t.boards || []).map(function (b) { return { id: b.id, name: b.name || '' }; }),
      members: (t.members || []).map(function (m) {
        // Role and location of a member (PRD v0.21); a member saved before v0.21 has neither.
        return { id: m.id, name: m.name || m.id, alloc: Number(m.alloc) || 0,
          role: ['Dev', 'BA', 'Both'].indexOf(m.role) !== -1 ? m.role : null, location: m.location ? String(m.location) : null };
      })
    };
  }

  /**
   * Teams of a config. A config saved before v0.11 had one board and one Team
   * value: it opens with that team as the only one, mapped to that board
   * (PRD v0.11 Edge Cases).
   */
  function teamsOf(c) {
    if (Array.isArray(c.teams)) { return c.teams.map(normaliseTeam).filter(function (t) { return t.name; }); }
    var old = c.jira || {};
    if (!old.team) { return []; }
    return [normaliseTeam({ name: old.team, boards: old.boardId ? [{ id: old.boardId, name: old.boardName }] : [] })];
  }

  /** Config with every key present; defaults follow the PRD (FR-5 to FR-7, FR-33 to FR-35). */
  function normalisePublish(pub) {
    var out = { parents: {} };
    var src = (pub && pub.parents) || {};
    Object.keys(src).forEach(function (k) { if (src[k]) { out.parents[k] = String(src[k]); } });
    if (pub && pub.parentId) { out.parentId = String(pub.parentId); }
    return out;
  }

  app.normaliseConfig = function (c) {
    var calc = SCP.calc;
    c = c || {};
    var j = c.jira || {};
    return {
      schemaVersion: 2,
      jira: {
        projectKey: j.projectKey || '',
        projectName: j.projectName || '',
        issueTypes: (j.issueTypes || []).slice(),
        release: j.release && j.release.id ? { id: String(j.release.id), name: j.release.name || '', date: j.release.date || '' } : null
      },
      teams: teamsOf(c),
      fields: Object.assign({ dev: null, ba: null, sp: null, team: null }, c.fields || {}),
      bands: (c.bands && c.bands.length ? c.bands : calc.DEFAULT_BANDS).map(function (b) { return Object.assign({}, b); }),
      split: Object.assign({ ba: 40, dev: 60 }, c.split || {}),
      workingWeek: (c.workingWeek || calc.DEFAULT_WEEK).slice(),
      // Only 10-20 in whole steps (FR-7, v0.14); anything else opens empty.
      ceremonyPct: calc.ceremonyOk(c.ceremonyPct),
      thresholds: Object.assign({}, calc.DEFAULT_THRESHOLDS, c.thresholds || {}),
      locations: (c.locations || []).map(function (l) {
        return { id: l.id, name: l.name, holidays: (l.holidays || []).map(function (h) { return Object.assign({}, h); }) };
      }),
      // Page ID of each team's "Sprint plans - <Team>", set by its first Publish (FR-29: one parent
      // per team). parentId is the single parent of a config saved before v0.11; Publish uses it
      // for a team only when that page's title is the team's parent title, then files it by team.
      publish: normalisePublish(c.publish)
    };
  };

  /* ------------------------------------------------------------------ */
  /* Notices (one line under the tabs)                                   */
  /* ------------------------------------------------------------------ */

  /** Show a notice under the tabs. kind: 'ok' | 'warn' | 'error' | 'info'. */
  app.notice = function (kind, html) {
    var el = state.root && state.root.querySelector('.scp-notice');
    if (!el) { return; }
    el.className = 'scp-notice' + (html ? ' scp-notice--' + kind : '');
    el.innerHTML = html || '';
  };

  /* ------------------------------------------------------------------ */
  /* Frame and tabs                                                      */
  /* ------------------------------------------------------------------ */

  app.connected = function () {
    return state.conn.status === 'ok';
  };

  /**
   * Tabs 2-5 open once the connection test passes (FR-1). When Jira cannot be
   * reached but a plan was loaded before, they stay open on the last loaded
   * data with a banner and Reload disabled (US-11 AC-4, Edge Cases).
   */
  app.offline = function () {
    return state.conn.status === 'error' && !!(state.plan && state.plan.loadedAt);
  };

  /**
   * Once the plan's sprint is active (or closed) in Jira, the plan is the
   * commitment record and cannot be changed (FR-26, US-21).
   */
  app.readOnly = function () {
    var p = state.plan;
    return !!(p && p.sprint && (p.sprint.state === 'active' || p.sprint.state === 'closed'));
  };

  /**
   * The user may not add attachments on this page, so nothing can be saved
   * or published (checked as the Release Impact admin tool does). Unknown
   * (null) counts as allowed: the save itself then gives the answer.
   */
  app.noWrite = function () {
    return state.canWrite === false;
  };

  app.NO_WRITE = 'Read-only - you do not have Add Attachment permission on this page. Ask a page admin for access.';

  app.tabsOpen = function () {
    return app.connected() || app.offline();
  };

  /** The JIRA Mapping entry of a team, or null. */
  app.team = function (name) {
    return (state.config.teams || []).filter(function (t) { return t.name === name; })[0] || null;
  };

  /**
   * The team being planned (plan.squad; plan.team lists its people, US-12): the open plan's team, else the first mapped team
   * that has a board (FR-9; the team picker on Sprint Tickets comes with R2).
   */
  app.planTeam = function () {
    var p = state.plan;
    if (p && p.squad) { return p.squad; }
    var t = (state.config.teams || []).filter(function (x) { return x.boards.length; })[0];
    return t ? t.name : '';
  };

  /** Message that blocks a tab, or null (US-05 AC-1). */
  app.gate = function (tabId) {
    if (tabId !== 'capacity' && tabId !== 'calendar') { return null; }
    if (!ui.isNum(state.config.ceremonyPct)) {
      return { msg: 'Team ceremony % is not set. Capacity and the Planning Calendar need it: set it in Config \u2192 Team rules.',
        tab: 'config', label: 'Open Config' };
    }
    // A resource with no location blocks the capacity calculation (FR-15, US-12 AC-3).
    var missing = SCP.tabs.resources && SCP.tabs.resources.missingLocation ? SCP.tabs.resources.missingLocation() : [];
    if (missing.length) {
      return { msg: 'Capacity needs a location for every resource. Set it for ' + missing.map(function (r) { return r.name; }).join(', ') +
        ' in 3 \u00b7 Resources & Leave.', tab: 'resources', label: 'Open Resources & Leave' };
    }
    return null;
  };

  app.setTab = function (id) {
    if (!app.isSettingsTab(id) && !app.tabsOpen()) { return; }
    if (state.tab !== id && SCP.tabs[id] && SCP.tabs[id].onEnter) { SCP.tabs[id].onEnter(); }
    state.tab = id;
    app.notice('', '');
    app.render();
  };

  /** Default header used when a tab draws nothing of its own. */
  app.defaultHead = function (head) {
    var team = app.planTeam() || 'Squad';
    head.innerHTML =
      '<div class="scp-head__text"><div class="scp-eyebrow">Sprint Capacity Planner</div>' +
      '<h1 class="scp-title">' + ui.esc(team) + '</h1></div>';
  };

  /* Redraw while tickets are read, so "Reading tickets from Jira… n of N" moves (FR-46); one redraw per tick. */
  var progressQueued = false;
  SCP.jira.onProgress = function () {
    if (progressQueued) { return; }
    progressQueued = true;
    setTimeout(function () { progressQueued = false; app.render(); }, 0);
  };

  app.render = function () {
    var root = state.root;
    if (!root) { return; }
    if (!state.config) {
      root.innerHTML = '<div class="scp-loading">Loading Sprint Capacity Planner…</div>';
      return;
    }
    // Remember which field had focus so a re-draw does not break keyboard use.
    var active = document.activeElement;
    var focusKey = active && root.contains(active) ? active.getAttribute('data-focus') : null;

    var connected = app.tabsOpen();
    var nav = TABS.map(function (t) {
      var disabled = !app.isSettingsTab(t.id) && !connected;
      return '<button type="button" class="scp-tab' + (state.tab === t.id ? ' is-active' : '') + '" data-tab="' + t.id + '"' +
        (disabled ? ' disabled title="Open after the Jira connection test passes"' : '') +
        ' data-focus="tab-' + t.id + '" role="tab" aria-selected="' + (state.tab === t.id) + '">' + ui.esc(t.label) + '</button>';
    }).join('');

    var noticeEl = root.querySelector('.scp-notice');
    var notice = noticeEl ? noticeEl.outerHTML : '<div class="scp-notice"></div>';

    root.innerHTML =
      '<div class="scp-topbar">' + accessMarker() +
      (app.noWrite() ? '<span class="scp-nowrite" data-test="no-write" role="status">' + ui.esc(app.NO_WRITE) + '</span>' : '') +
      '<button type="button" class="scp-help-btn" data-act="help" data-test="help-btn" aria-label="How to use Sprint Capacity Planner" title="How to use Sprint Capacity Planner">?</button>' +
      '</div>' +
      '<div class="scp-wrap">' +
      '<header class="scp-head"></header>' +
      '<nav class="scp-tabs" role="tablist">' + nav + '</nav>' +
      notice +
      '<main class="scp-body"></main>' +
      '</div>';

    root.querySelectorAll('.scp-tab').forEach(function (b) {
      b.addEventListener('click', function () { app.setTab(b.getAttribute('data-tab')); });
    });
    var helpBtn = root.querySelector('[data-act="help"]');
    if (helpBtn) { helpBtn.addEventListener('click', ui.showHelp); }

    var head = root.querySelector('.scp-head');
    var body = root.querySelector('.scp-body');
    var tab = SCP.tabs[state.tab];
    var blocked = app.gate(state.tab);

    if (blocked) {
      app.defaultHead(head);
      body.innerHTML = '<div class="scp-card scp-blocked" data-test="blocked">' +
        '<p>' + ui.esc(blocked.msg) + '</p>' +
        '<button type="button" class="scp-btn" data-goto="' + blocked.tab + '">' + ui.esc(blocked.label) + '</button></div>';
      body.querySelector('[data-goto]').addEventListener('click', function () { app.setTab(blocked.tab); });
      return;
    }
    if (!tab) {
      app.defaultHead(head);
      body.innerHTML = '<div class="scp-card scp-blocked">This tab is not built yet.</div>';
      return;
    }
    tab.render(head, body);
    if (!app.isSettingsTab(state.tab) && app.readOnly()) { lock(head, body); }
    if (!app.isSettingsTab(state.tab) && app.offline()) {
      var e = state.conn.error;
      body.insertAdjacentHTML('afterbegin', '<div class="scp-banner scp-banner--warn" data-test="offline-banner" role="status">' +
        '<b>Jira is not available</b> (' + ui.esc(e && e.message) + '): showing the data last loaded from Jira on ' +
        ui.esc(ui.fmtWhen(state.plan.loadedAt)) + '. Reload from Jira is disabled until the connection test in JIRA Mapping passes.</div>');
    }
    if (focusKey) {
      var again = root.querySelector('[data-focus="' + ui.sel(focusKey) + '"]');
      if (again) {
        again.focus();
        // Select the content as Tab does, so typing replaces it instead of appending;
        // a search box keeps typing at the end instead (US-26 member search).
        if (again.hasAttribute('data-caret-end')) {
          var n = again.value.length;
          again.setSelectionRange(n, n);
        } else if (again.tagName === 'INPUT' && typeof again.select === 'function') { again.select(); }
      }
    }
  };

  /**
   * Marker at the top of the page: whether this planning page is restricted
   * (FR-28, US-22). It reads the page's own view restrictions; the page itself
   * is restricted in Confluence (page ··· menu > Restrictions), not by the tool.
   */
  function accessMarker() {
    var a = state.access;
    if (!a) { return ''; }
    if (a.error) {
      return '<span class="scp-restricted scp-restricted--unknown" data-test="access" data-access="unknown" title="' + ui.esc(a.error) + '">' +
        'Could not check who can view this page</span>';
    }
    if (a.restricted) {
      var who = a.users.concat(a.groups.map(function (g) { return 'group ' + g; }));
      return '<span class="scp-restricted" data-test="access" data-access="restricted" title="' + ui.esc('Can view: ' + who.join(', ')) + '">' +
        LOCK_ICON + ' Restricted \u00b7 SM &amp; PO only</span>';
    }
    return '<span class="scp-restricted scp-restricted--open" data-test="access" data-access="open">' +
      'Not restricted: everyone who can view this page sees leave and availability. Restrict it to the SM and PO (page \u00b7\u00b7\u00b7 menu \u203a Restrictions).</span>';
  }

  /** Banner and disabled inputs of a locked plan (US-21 AC-1). Viewing stays possible. */
  function lock(head, body) {
    var p = state.plan;
    body.insertAdjacentHTML('afterbegin', '<div class="scp-banner scp-banner--lock" data-test="locked-banner" role="status">' +
      '<b>This plan is locked.</b> ' + ui.esc(p.sprint.name) + (p.sprint.state === 'closed' ? ' has closed' : ' has started') +
      ' in Jira, so this plan is the commitment record and can no longer be changed. Publish still works. ' +
      'To plan the next sprint, pick it in 2 \u00b7 Sprint Tickets.</div>');
    body.querySelectorAll('input, select, textarea, button').forEach(function (el) {
      if (!el.hasAttribute('data-ro-ok')) { el.disabled = true; }
    });
    head.querySelectorAll('[data-act="save-plan"], [data-act="reload"], [data-act="cal-reload"]').forEach(function (el) { el.disabled = true; });
  }

  function publishButton() {
    var why = SCP.publish ? SCP.publish.blocker() : 'Publish is not loaded';
    var p = state.plan;
    var last = p && p.published ? 'Last published ' + ui.fmtWhen(p.published.at) + ' as \u201c' + p.published.title + '\u201d. ' : '';
    return '<button type="button" class="scp-btn scp-btn--primary" data-act="publish"' + (why ? ' disabled' : '') +
      ' title="' + ui.esc(why || last + 'Create or update the read-only sprint page for the team') + '">' +
      (state.publishing ? 'Publishing\u2026' : 'Publish to team') + '</button>';
  }

  /* ------------------------------------------------------------------ */
  /* Plan header and Save plan (FR-25)                                   */
  /* ------------------------------------------------------------------ */

  /** Something in the plan changed and is not saved yet. */
  app.markDirty = function () {
    state.planDirty = true;
  };

  /**
   * The config as last loaded from or saved to scp-config.json (PRD v0.17).
   * Config and JIRA Mapping change the config in place; comparing with this
   * tells whether anything there is still unsaved, whichever control changed it.
   */
  app.configSaved = function (data) {
    state.configSavedJson = comparable(data);
  };

  /**
   * The config as compared for unsaved changes. Jira's team IDs are left out:
   * Fetch fills them in on its own (PRD v0.16), and that alone is not a change
   * the user made; they are saved with the next Save config or Save plan.
   */
  function comparable(c) {
    var n = app.normaliseConfig(c);
    n.teams.forEach(function (t) { delete t.jiraId; });
    return JSON.stringify(n);
  }

  /** Config or JIRA Mapping holds changes not yet in scp-config.json. */
  app.configDirty = function () {
    return !!state.config && state.configSavedJson !== undefined && comparable(state.config) !== state.configSavedJson;
  };

  /** "Unsaved config changes", shown beside Save config and Save plan. */
  app.configUnsavedTag = function () {
    return app.configDirty() ? '<span class="scp-unsaved" data-test="config-unsaved">Unsaved config changes</span>' : '';
  };

  /**
   * Header shared by Tabs 2-5: title, optional sub line, the tab's own
   * controls (opts.lead), then Save plan and Publish in the same place on
   * every tab (US-20 AC-2).
   */
  app.planHead = function (head, opts) {
    opts = opts || {};
    var plan = state.plan;
    var team = app.planTeam();
    var title = plan ? plan.sprint.name + (team ? ' \u00b7 ' + team : '') : 'Sprint planning' + (team ? ' \u00b7 ' + team : '');
    head.innerHTML =
      '<div class="scp-head__text"><div class="scp-eyebrow">Sprint Capacity Planner</div>' +
      '<h1 class="scp-title" data-test="plan-title">' + ui.esc(title) + '</h1>' +
      // The sub line is always there (empty if need be), so Save plan and Publish never move (US-20 AC-2).
      '<div class="scp-sub">' + (opts.sub || '&nbsp;') + '</div></div>' +
      // The tab's own controls sit on a row above Save plan and Publish, so those two never move (US-20 AC-2).
      '<div class="scp-head__actions scp-head__actions--plan">' + (opts.lead ? '<div class="scp-head__lead">' + opts.lead + '</div>' : '') +
      '<div class="scp-head__save">' +
      app.configUnsavedTag() +
      (state.planDirty ? '<span class="scp-unsaved" data-test="unsaved">Unsaved changes</span>' : '') +
      '<button type="button" class="scp-btn" data-act="save-plan"' + (plan && !state.saving && !app.readOnly() && !app.noWrite() ? '' : ' disabled') +
      (app.noWrite() ? ' title="' + ui.esc(app.NO_WRITE) + '"' : '') + '>' +
      (state.saving ? 'Saving\u2026' : 'Save') + '</button>' +
      publishButton() +
      '</div></div>';
    head.classList.add('scp-head--plan');
    var save = head.querySelector('[data-act="save-plan"]');
    save.addEventListener('click', function () { app.savePlan(false); });
    head.querySelector('[data-act="publish"]').addEventListener('click', function () { SCP.publish.run(); });
  };

  /**
   * Save plan: one save for Tabs 2-5, with the concurrent-edit check (FR-25).
   * Unsaved changes in Config or JIRA Mapping are saved first, by Save config
   * with its own checks; if that cannot save, the plan is not saved either,
   * so the two files never disagree (PRD v0.17).
   * opts.planOnly: write scp-plan.json alone (Publish recording its page),
   * leaving unsaved config changes unsaved.
   */
  app.savePlan = function (force, opts) {
    opts = opts || {};
    if (!state.plan) { return Promise.resolve(false); }
    if (!opts.planOnly && !opts.withConfig && app.configDirty()) {
      return SCP.tabs.config.save(false).then(function (ok) {
        if (!ok) {
          app.notice('error', 'Plan not saved: Config or JIRA Mapping has changes that could not be saved. Fix them in 0 \u00b7 Config or 1 \u00b7 JIRA Mapping, then click Save again.');
          return false;
        }
        return app.savePlan(false, { withConfig: true });
      });
    }
    var withConfig = !!opts.withConfig;
    state.saving = true;
    app.render();
    var expected = state.planMeta ? state.planMeta.version : 0;
    return SCP.store.save('scp-plan.json', state.plan, expected, { force: force, comment: 'Plan saved' }).then(function (meta) {
      state.planMeta = meta;
      state.planDirty = false;
      state.saving = false;
      app.render();
      app.notice('ok', withConfig ? 'Config and plan saved.' : 'Plan saved.');
      return true;
    }, function (err) {
      state.saving = false;
      app.render();
      if (err.conflict) {
        var who = err.current ? ' by ' + (err.current.by || 'someone') + ' on ' + ui.fmtWhen(err.current.when) : '';
        return ui.confirm({ title: 'The plan was changed', ok: 'Save anyway',
          message: 'The plan was changed' + who + ' since you opened it.\n\nSave anyway and overwrite that version?' }).then(function (yes) {
          if (yes) { return app.savePlan(true, opts); }
          app.notice('warn', 'Not saved: the plan changed since you opened it. Reload the page to see the latest version (your changes will be lost).');
          return false;
        });
      }
      app.notice('error', 'Could not save the plan: ' + ui.esc(err.message));
      return false;
    });
  };

  /* ------------------------------------------------------------------ */
  /* Start-up                                                            */
  /* ------------------------------------------------------------------ */

  /** May this user add attachments here? Disables Save and Publish when not (as the Release Impact admin tool). */
  app.checkWrite = function () {
    return SCP.store.canWrite().then(function (yes) {
      state.canWrite = yes;
      if (yes === false) { app.render(); }
    });
  };

  /** Read who may view this page and show it at the top (US-22). */
  app.checkAccess = function () {
    return SCP.store.readRestrictions().then(function (a) {
      state.access = a;
    }, function (err) {
      state.access = { error: err.message };
    }).then(function () { app.render(); });
  };

  /**
   * When the page opens, ask Jira whether the plan's sprint has started: an
   * active or closed sprint locks the plan (FR-26, US-21). Nothing is saved;
   * the state is read again on every load.
   */
  app.checkSprintState = function () {
    var p = state.plan;
    if (!p || !p.sprint || !app.connected()) { return Promise.resolve(); }
    return SCP.jira.sprint(p.sprint.id).then(function (s) {
      if (s && s.state && s.state !== p.sprint.state && state.plan === p) {
        p.sprint.state = s.state;
        app.render();
      }
    }, function () { /* keep the saved state; the connection message says what is wrong */ });
  };

  app.start = function (root) {
    state.root = root;
    // Leaving the page with unsaved plan or config changes asks for confirmation (FR-25, US-20 AC-3).
    window.addEventListener('beforeunload', function (e) {
      if (state.planDirty || app.configDirty()) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
    root.classList.add('scp');
    app.render();
    return SCP.store.load('scp-config.json').then(function (cfg) {
      state.config = app.normaliseConfig(cfg.data);
      state.configMeta = cfg.meta;
      app.configSaved(cfg.data);
      return SCP.store.load('scp-plan.json').catch(function () { return { data: null, meta: null }; });
    }).then(function (plan) {
      state.plan = plan.data;
      state.planMeta = plan.meta;
      app.render();
      app.checkAccess();
      app.checkWrite();
      // Test the Jira connection straight away so Tabs 2-5 open without a click (FR-1).
      return SCP.tabs.mapping.testConnection().then(function () { return app.checkSprintState(); });
    }).catch(function (err) {
      state.config = state.config || app.normaliseConfig(null);
      if (state.configSavedJson === undefined) { app.configSaved(null); }
      app.render();
      app.notice('error', 'Could not read the page attachments: ' + ui.esc(err.message));
    });
  };
}(window.SCP = window.SCP || {}));
