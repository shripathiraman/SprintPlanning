/*
 * scp-tab-config.js — Sprint Capacity Planner · Config tab (US-04 to US-06)
 *
 * Three accordion sections that need no Jira data (PRD v0.11; sections and
 * their order from PRD v0.24 FR-41, US-32: Team rules, Locations, bands): SP -> MD bands and BA/Dev
 * split (FR-5, FR-6), team rules: working week, ceremony % and load
 * thresholds (FR-7), one set for every team, and locations with yearly
 * office holidays (FR-27). Save config (FR-8) saves this tab and JIRA
 * Mapping (scp-tab-mapping.js) together in scp-config.json.
 *
 * Edits change SCP.state.config in place.
 */
(function (SCP) {
  'use strict';

  SCP.tabs = SCP.tabs || {};
  var tab = SCP.tabs.config = {};
  var ui = SCP.ui = SCP.ui || {};   // helpers are filled in by scp-app.js, used at run time
  var calc = SCP.calc;

  /* Local, unsaved UI state of this tab. */
  var view = {
    editBands: false,        // bands table in edit mode
    openLocation: null,      // id of the location whose editor is open
    holidayError: {},        // location id -> message (US-06 AC-2)
    ceremonyRaw: null,       // ceremony % as typed, while it is not a whole number from 10 to 20
    saving: false
  };

  function S() { return SCP.state; }
  function cfg() { return SCP.state.config; }

  /** Re-draw after the browser has moved focus (keeps keyboard flow on change events). */
  function redraw() {
    setTimeout(function () { SCP.app.render(); }, 0);
  }

  /* ------------------------------------------------------------------ */
  /* Links from other tabs                                               */
  /* ------------------------------------------------------------------ */

  /** Open and bring the Locations & office holidays section into view (link from Tab 3, US-14 AC-3). */
  tab.showLocations = function () {
    S().sections.locations = true;   // open it if the SM had closed it (FR-41)
    setTimeout(function () {
      SCP.app.render();
      var el = SCP.state.root && SCP.state.root.querySelector('#scp-locations');
      if (el) {
        if (el.scrollIntoView) { el.scrollIntoView({ block: 'start' }); }
        el.focus({ preventScroll: true });
      }
    }, 0);
  };

  /* ------------------------------------------------------------------ */
  /* Validation and save (FR-8)                                          */
  /* ------------------------------------------------------------------ */

  function holidayErrors(loc) {
    var errs = [];
    (loc.holidays || []).forEach(function (h) {
      var e = calc.validateHoliday(h.date, cfg().workingWeek);
      if (e) { errs.push(loc.name + ': ' + e); }
    });
    return errs;
  }

  /** Every reason Save config is blocked: this tab's, then JIRA Mapping's. */
  tab.validate = function () {
    var c = cfg();
    var errors = [];
    var b = calc.validateBands(c.bands);
    if (!b.ok) { errors.push('Story Points bands: ' + b.message); }
    var s = calc.validateSplit(c.split);
    if (!s.ok) { errors.push('BA / Dev split: ' + s.message + ', must be 100%'); }
    var t = calc.validateThresholds(c.thresholds);
    if (!t.ok) { errors.push('Load thresholds: ' + t.message); }
    if (ceremonyBad()) { errors.push('Team ceremony %: ' + ceremonyRule()); }
    if (!c.workingWeek.length) { errors.push('Working week: pick at least one day'); }
    (c.locations || []).forEach(function (l) {
      if (!String(l.name || '').trim()) { errors.push('A location has no name'); }
      errors = errors.concat(holidayErrors(l));
    });
    return errors.concat(SCP.tabs.mapping ? SCP.tabs.mapping.validate() : []);
  };

  /** The rule for ceremony %, as said in messages (FR-7). */
  function ceremonyRule() {
    return 'a whole number from ' + calc.CEREMONY_LIMITS.min + ' to ' + calc.CEREMONY_LIMITS.max;
  }

  /** True while the ceremony field holds something that is not a whole number from 10 to 20. */
  function ceremonyBad() {
    return view.ceremonyRaw !== null && view.ceremonyRaw !== '' && calc.ceremonyOk(ui.num(view.ceremonyRaw)) === null;
  }

  tab.save = function (force) {
    var errors = tab.validate();
    S().configErrors = errors.length ? errors : null;
    if (errors.length) {
      // Open every section with a problem, Config's and JIRA Mapping's, and show the first on this tab (FR-41).
      var bad = function (t) { return t.SECTIONS.filter(function (id) { return t.attention[id](); }); };
      var mine = S().tab === 'mapping' ? SCP.tabs.mapping : tab;   // Config's or JIRA Mapping's, whichever tab Save was clicked on
      var other = mine === tab ? SCP.tabs.mapping : tab;
      ui.revealSections(bad(mine).concat(other && other.SECTIONS ? bad(other) : []));
      SCP.app.notice('error', 'Save blocked: ' + errors.length + ' item(s) to fix, listed below.');
      return Promise.resolve(false);
    }
    view.saving = true;
    SCP.app.render();
    var meta = S().configMeta;
    return SCP.store.save('scp-config.json', cfg(), meta ? meta.version : 0, { force: force, comment: 'Config saved' })
      .then(function (newMeta) {
        S().configMeta = newMeta;
        SCP.app.configSaved(cfg());
        view.saving = false;
        SCP.app.render();
        SCP.app.notice('ok', 'Config saved.');
        return true;
      }, function (err) {
        view.saving = false;
        if (err.conflict) {
          var who = err.current ? ' by ' + (err.current.by || 'someone') + ' on ' + ui.fmtWhen(err.current.when) : '';
          SCP.app.render();
          return ui.confirm({ title: 'The config was changed', ok: 'Overwrite',
            message: 'The config was changed' + who + ' since you opened this page.\n\nOverwrite it with your version?' }).then(function (yes) {
            if (yes) { return tab.save(true); }
            SCP.app.notice('warn', 'Not saved: the config changed since you opened it. Reload the page to see the latest version.');
            return false;
          });
        }
        SCP.app.render();
        SCP.app.notice('error', 'Could not save the config: ' + ui.esc(err.message));
        return false;
      });
  };

  /* ------------------------------------------------------------------ */
  /* Rendering                                                           */
  /* ------------------------------------------------------------------ */

  /** Save config, the same button on Config and JIRA Mapping. */
  tab.saveButton = function () {
    return '<button type="button" class="scp-btn scp-btn--primary" data-act="save-config"' + (view.saving || SCP.app.noWrite() ? ' disabled' : '') +
      (SCP.app.noWrite() ? ' title="' + ui.esc(SCP.app.NO_WRITE) + '"' : '') + '>' +
      (view.saving ? 'Saving\u2026' : 'Save') + '</button>';
  };

  tab.bindSave = function (head) {
    head.querySelector('[data-act="save-config"]').addEventListener('click', function () { tab.save(false); });
  };

  function renderHead(head) {
    var meta = S().configMeta;
    var sub = meta
      ? 'Saved as scp-config.json on this page, with JIRA Mapping \u00b7 last changed by ' + ui.esc(meta.by) + ' on ' + ui.esc(ui.fmtWhen(meta.when))
      : 'Not saved yet \u00b7 defaults shown until you click Save';
    head.innerHTML =
      '<div class="scp-head__text">' +
      '<div class="scp-eyebrow">Sprint Capacity Planner</div>' +
      '<h1 class="scp-title">Configuration</h1>' +
      '<div class="scp-sub" data-test="config-saved">' + sub + '</div>' +
      '</div>' +
      '<div class="scp-head__actions">' + SCP.app.configUnsavedTag() + tab.saveButton() + '</div>';
    tab.bindSave(head);
  }

  /* --- FR-41 Section summaries and problems -------------------------- */

  /** "Mon–Fri" for a run of days, else the days listed ("Mon, Wed, Fri"). */
  function weekText(week) {
    var order = [1, 2, 3, 4, 5, 6, 0].filter(function (d) { return week.indexOf(d) !== -1; });
    if (!order.length) { return 'no working day'; }
    var all = [1, 2, 3, 4, 5, 6, 0];
    var from = all.indexOf(order[0]);
    var run = order.every(function (d, i) { return all[from + i] === d; });
    if (run && order.length > 2) { return calc.WEEKDAY_SHORT[order[0]] + '–' + calc.WEEKDAY_SHORT[order[order.length - 1]]; }
    return order.map(function (d) { return calc.WEEKDAY_SHORT[d]; }).join(', ');
  }

  /** One line per section, read from the values on screen, saved or not (FR-41). */
  var summary = tab.summary = {
    rules: function () {
      var c = cfg();
      var t = c.thresholds;
      var cer = ceremonyBad() ? 'ceremony ' + view.ceremonyRaw + '%' : (ui.isNum(c.ceremonyPct) ? 'ceremony ' + c.ceremonyPct + '%' : 'ceremony not set');
      return 'BA ' + c.split.ba + ' / Dev ' + c.split.dev + ' · ' + weekText(c.workingWeek) + ' · ' + cer + ' · OK ' + t.under + '–' + t.over + '%';
    },
    locations: function () {
      var locs = cfg().locations || [];
      if (!locs.length) { return 'not set'; }
      return locs.map(function (l) { return l.name || 'New location'; }).join(', ') + ' · ' + locs.length + ' location' + (locs.length === 1 ? '' : 's');
    },
    bands: function () {
      var b = cfg().bands;
      if (!b.length) { return 'not set'; }
      var v = calc.validateBands(b);
      var top = Math.max.apply(null, b.map(function (x) { return ui.isNum(x.sp) ? x.sp : 0; }));
      return b.length + ' band' + (b.length === 1 ? '' : 's') + (v.ok ? ' · cover 1–' + top + ' ✓' : '');
    }
  };

  /** Sections holding a value that blocks Save, or a required value that is missing (FR-41). */
  var attention = tab.attention = {
    rules: function () {
      var c = cfg();
      return !calc.validateSplit(c.split).ok || !calc.validateThresholds(c.thresholds).ok || ceremonyBad() ||
        !ui.isNum(c.ceremonyPct) || !c.workingWeek.length;
    },
    locations: function () {
      return (cfg().locations || []).some(function (l) { return !String(l.name || '').trim() || holidayErrors(l).length > 0; });
    },
    bands: function () { return !calc.validateBands(cfg().bands).ok; }
  };

  /** Config's sections in page order (FR-41). */
  tab.SECTIONS = ['rules', 'locations', 'bands'];

  /** Re-write the summaries in place while typing (the tab is re-drawn on change). */
  function refreshSummaries() {
    var root = S().root;
    tab.SECTIONS.forEach(function (id) {
      var el = root && root.querySelector('[data-section="' + id + '"] [data-test="sec-summary"]');
      if (el) { el.textContent = summary[id](); }
    });
  }

  /* --- US-04 / US-05 Team rules ------------------------------------ */

  function splitLine() {
    var c = cfg();
    var v = calc.validateSplit(c.split);
    if (!v.ok) { return '<span class="scp-bad" data-test="split-msg">' + ui.esc(v.message) + ' — BA + Dev must be 100%</span>'; }
    var ex = calc.splitMd(3, c.split);
    return '<span class="scp-good" data-test="split-msg">Sum 100% ✓ · 3 MD ticket = BA ' + calc.fmt1(ex.ba) + ' + Dev ' + calc.fmt1(ex.dev) + '</span>';
  }

  function renderRules() {
    var c = cfg();
    var week = [1, 2, 3, 4, 5, 6, 0].map(function (d) {
      var on = c.workingWeek.indexOf(d) !== -1;
      return '<button type="button" class="scp-day' + (on ? ' is-on' : '') + '" data-act="weekday" data-day="' + d + '" data-focus="day-' + d + '" aria-pressed="' + on + '">' +
        calc.WEEKDAY_SHORT[d] + '</button>';
    }).join('');
    var t = c.thresholds;
    var tv = calc.validateThresholds(t);
    var ceremonyMissing = !ui.isNum(c.ceremonyPct);
    var cBad = ceremonyBad();
    var cShown = view.ceremonyRaw !== null ? view.ceremonyRaw : (ceremonyMissing ? '' : String(c.ceremonyPct));
    return ui.section({ id: 'rules', title: 'Team rules', label: 'Team rules', summary: summary.rules(), attention: attention.rules(),
      open: ui.sectionOpen('rules', true),
      body: '<div class="scp-hint scp-muted scp-acc__note">One set for every team on this page</div>' +
      '<div class="scp-grid2">' +
      '<div><div class="scp-label">BA / Dev split</div>' +
      '<div class="scp-inline">BA <input class="scp-input scp-input--num" type="number" min="0" max="100" data-act="split" data-key="ba" data-focus="split-ba" value="' + ui.esc(c.split.ba) + '" aria-label="BA %"> %' +
      ' Dev <input class="scp-input scp-input--num" type="number" min="0" max="100" data-act="split" data-key="dev" data-focus="split-dev" value="' + ui.esc(c.split.dev) + '" aria-label="Dev %"> %</div>' +
      '<div class="scp-hint" id="scp-split-line">' + splitLine() + '</div></div>' +
      '<div><div class="scp-label">Working week</div><div class="scp-week" data-test="week">' + week + '</div></div>' +
      '<div><div class="scp-label">Team ceremony % (required)</div>' +
      '<div class="scp-inline"><input class="scp-input scp-input--num' + (ceremonyMissing || cBad ? ' is-invalid' : '') + '" type="number" min="' + calc.CEREMONY_LIMITS.min +
      '" max="' + calc.CEREMONY_LIMITS.max + '" step="1" inputmode="numeric" data-act="ceremony" data-focus="ceremony" value="' + ui.esc(cShown) + '" aria-label="Team ceremony %"> % of every working day</div>' +
      (cBad ? '<div class="scp-hint scp-bad" data-test="ceremony-msg">Must be ' + ceremonyRule() + '; Save is blocked until it is</div>'
        : ceremonyMissing ? '<div class="scp-hint scp-bad" data-test="ceremony-msg">Required, ' + ceremonyRule() + ': Capacity and Planning Calendar stay blocked until it is set</div>' : '') + '</div>' +
      '<div><div class="scp-label">Load thresholds</div><div class="scp-thresholds">' +
      '<span class="scp-badge scp-badge--under">Under-loaded &lt; <input class="scp-input scp-input--tiny" type="number" data-act="threshold" data-key="under" data-focus="th-under" min="' + calc.THRESHOLD_LIMITS.underMin + '" max="' + calc.THRESHOLD_LIMITS.underMax + '" step="1" value="' + ui.esc(t.under) + '" aria-label="Under-loaded below %">%</span>' +
      '<span class="scp-badge scp-badge--ok" data-test="ok-band">OK ' + ui.esc(t.under) + '–' + ui.esc(t.over) + '%</span>' +
      '<span class="scp-badge scp-badge--over">Overloaded &gt; <input class="scp-input scp-input--tiny" type="number" data-act="threshold" data-key="over" data-focus="th-over" max="' + calc.THRESHOLD_LIMITS.overMax + '" step="1" value="' + ui.esc(t.over) + '" aria-label="Overloaded above %">%</span>' +
      '</div>' + (tv.ok ? '' : '<div class="scp-hint scp-bad">' + ui.esc(tv.message) + '</div>') + '</div>' +
      '</div>' });
  }

  /* --- US-04 Bands -------------------------------------------------- */

  function bandLabel(b) {
    return b.lower === 0 ? 'up to ' + b.upper : '> ' + b.lower + ' – ' + b.upper;
  }

  function renderBands() {
    var c = cfg();
    var v = calc.validateBands(c.bands);
    var rows = c.bands.map(function (b, i) {
      var err = v.rows[i];
      var md = ui.isNum(b.upper) ? b.upper : 0;
      var sp = calc.splitMd(md, c.split);
      if (view.editBands) {
        return '<tr class="' + (err ? 'is-invalid' : '') + '" data-test="band-row">' +
          '<td><input class="scp-input scp-input--tiny" type="number" data-act="band" data-i="' + i + '" data-key="sp" data-focus="band-' + i + '-sp" value="' + ui.esc(b.sp) + '" aria-label="SP"></td>' +
          '<td>&gt; <input class="scp-input scp-input--tiny" type="number" step="0.5" data-act="band" data-i="' + i + '" data-key="lower" data-focus="band-' + i + '-lower" value="' + ui.esc(b.lower) + '" aria-label="MD lower bound (exclusive)">' +
          ' – <input class="scp-input scp-input--tiny" type="number" step="0.5" data-act="band" data-i="' + i + '" data-key="upper" data-focus="band-' + i + '-upper" value="' + ui.esc(b.upper) + '" aria-label="MD upper bound (inclusive)"></td>' +
          '<td class="num">' + calc.fmt1(md) + '</td>' +
          '<td class="num">' + (err ? '<span class="scp-bad" data-test="band-error">' + ui.esc(err) + '</span>' : '') + '</td>' +
          '<td class="num"><button type="button" class="scp-btn scp-btn--icon" data-act="band-del" data-i="' + i + '" aria-label="Remove band ' + ui.esc(b.sp) + '">−</button></td></tr>';
      }
      return '<tr class="' + (err ? 'is-invalid' : '') + '" data-test="band-row"><td><b>' + ui.esc(b.sp) + '</b></td><td>' + ui.esc(bandLabel(b)) +
        (err ? ' <span class="scp-bad" data-test="band-error">' + ui.esc(err) + '</span>' : '') + '</td>' +
        '<td class="num"><b>' + calc.fmt1(md) + '</b></td><td class="num scp-ba">' + calc.fmt1(sp.ba) + '</td><td class="num scp-dev">' + calc.fmt1(sp.dev) + '</td></tr>';
    }).join('');
    var head = view.editBands
      ? '<tr><th>SP</th><th>MD band</th><th class="num">MD used</th><th class="num"></th><th class="num"></th></tr>'
      : '<tr><th>SP</th><th>MD band</th><th class="num">MD used</th><th class="num">BA ' + ui.esc(c.split.ba) + '%</th><th class="num">Dev ' + ui.esc(c.split.dev) + '%</th></tr>';
    return ui.section({ id: 'bands', title: 'Story Points → Man-Days', label: 'Story Points to Man-Days', summary: summary.bands(), attention: attention.bands(),
      open: ui.sectionOpen('bands', false),
      actions: '<button type="button" class="scp-link" data-act="bands-edit">' + (view.editBands ? 'Done' : 'Edit') + '</button>',
      body: '<div class="scp-hint scp-muted scp-acc__note">Upper bound is used</div>' +
      '<div class="scp-scroll"><table class="scp-table" data-test="bands"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div>' +
      (view.editBands ? '<button type="button" class="scp-link" data-act="band-add">+ Add band</button>' : '') +
      '<div class="scp-hint ' + (v.ok ? 'scp-good' : 'scp-bad') + '" data-test="bands-msg">' + ui.esc(v.message) + (v.ok ? ' ✓' : '') + '</div>' });
  }

  /* --- US-06 Locations ---------------------------------------------- */

  function resourcesAt(locId) {
    var plan = S().plan;
    return plan && plan.resources ? plan.resources.filter(function (r) { return r.location === locId; }).length : 0;
  }

  function inSprintChip(loc) {
    var plan = S().plan;
    if (!plan || !plan.sprint || !plan.sprint.start) { return ''; }
    var days = calc.workingDays(plan.sprint.start, plan.sprint.end, cfg().workingWeek);
    var hits = (loc.holidays || []).filter(function (h) { return days.indexOf(h.date) !== -1; });
    if (!hits.length) { return '<span class="scp-muted">In ' + ui.esc(plan.sprint.name) + ': none</span>'; }
    return '<span class="scp-chip-hol">In ' + ui.esc(plan.sprint.name) + ': ' +
      hits.map(function (h) { return ui.esc(calc.fmtDay(h.date) + ' · ' + h.name); }).join(', ') + '</span>';
  }

  function years(loc) {
    var ys = {};
    (loc.holidays || []).forEach(function (h) { ys[h.date.slice(0, 4)] = true; });
    var list = Object.keys(ys).sort();
    return list.length ? list.join(', ') + ' calendar loaded' : 'no holidays yet';
  }

  function renderLocationEditor(loc) {
    var hol = (loc.holidays || []).slice().sort(function (a, b) { return a.date.localeCompare(b.date); });
    var rows = hol.map(function (h) {
      var err = calc.validateHoliday(h.date, cfg().workingWeek);
      return '<tr class="' + (err ? 'is-invalid' : '') + '"><td>' + ui.esc(calc.fmtDay(h.date)) + ' ' + h.date.slice(0, 4) + '</td><td>' + ui.esc(h.name) +
        (err ? ' <span class="scp-bad">' + ui.esc(err) + '</span>' : '') + '</td>' +
        '<td class="num"><button type="button" class="scp-btn scp-btn--icon" data-act="hol-del" data-loc="' + ui.esc(loc.id) + '" data-date="' + ui.esc(h.date) + '" aria-label="Remove ' + ui.esc(h.name) + '">−</button></td></tr>';
    }).join('');
    return '<div class="scp-loc__editor" data-test="loc-editor">' +
      '<div class="scp-inline"><label class="scp-field scp-field--inline"><span>Name</span><input class="scp-input" data-act="loc-name" data-loc="' + ui.esc(loc.id) + '" data-focus="loc-name-' + ui.esc(loc.id) + '" value="' + ui.esc(loc.name) + '"></label>' +
      '<button type="button" class="scp-link scp-link--danger" data-act="loc-del" data-loc="' + ui.esc(loc.id) + '">Delete location</button></div>' +
      '<div class="scp-scroll"><table class="scp-table scp-table--compact"><thead><tr><th>Date</th><th>Office holiday</th><th></th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="3" class="scp-muted">No holidays yet</td></tr>') + '</tbody></table></div>' +
      '<div class="scp-inline scp-addhol">' +
      '<input class="scp-input" type="date" data-hol-date="' + ui.esc(loc.id) + '" aria-label="Holiday date">' +
      '<input class="scp-input" placeholder="Holiday name" data-hol-name="' + ui.esc(loc.id) + '" aria-label="Holiday name">' +
      '<button type="button" class="scp-btn" data-act="hol-add" data-loc="' + ui.esc(loc.id) + '">Add holiday</button></div>' +
      (view.holidayError[loc.id] ? '<div class="scp-hint scp-bad" data-test="hol-error">' + ui.esc(view.holidayError[loc.id]) + '</div>' : '') +
      '</div>';
  }

  function renderLocations() {
    var locs = cfg().locations;
    var list = locs.map(function (l) {
      var open = view.openLocation === l.id;
      var n = resourcesAt(l.id);
      return '<div class="scp-loc' + (open ? ' is-open' : '') + '" data-test="location">' +
        '<button type="button" class="scp-loc__row" data-act="loc-open" data-loc="' + ui.esc(l.id) + '" aria-expanded="' + open + '">' +
        '<span><b>' + ui.esc(l.name || 'New location') + '</b><br><span class="scp-muted">' + n + ' resource' + (n === 1 ? '' : 's') + ' · ' + ui.esc(years(l)) + '</span></span>' +
        inSprintChip(l) + '</button>' +
        (open ? renderLocationEditor(l) : '') + '</div>';
    }).join('');
    return ui.section({ id: 'locations', title: 'Locations &amp; office holidays', label: 'Locations and office holidays',
      summary: summary.locations(), attention: attention.locations(), open: ui.sectionOpen('locations', true),
      attrs: ' id="scp-locations" data-test="locations-card" tabindex="-1"',
      actions: '<button type="button" class="scp-btn" data-act="loc-add">Add location</button>',
      body: list || '<div class="scp-muted">No locations yet. Add one per office (e.g. Luxembourg, Chennai) with its holidays for the year.</div>' });
  }

  /* --- Body ---------------------------------------------------------- */

  /** Why the last Save config was blocked; shown on Config and JIRA Mapping. */
  tab.renderErrors = function () {
    var errs = S().configErrors;
    if (!errs) { return ''; }
    return '<div class="scp-card scp-errors" data-test="save-errors"><b>Save blocked</b><ul>' +
      errs.map(function (e) { return '<li>' + ui.esc(e) + '</li>'; }).join('') + '</ul></div>';
  };

  tab.render = function (head, body) {
    renderHead(head);
    body.innerHTML = tab.renderErrors() +
      '<div class="scp-banner scp-banner--info" data-test="config-note">Config needs no Jira data. The Jira connection, project, field mapping, team members and boards are on ' +
      '<button type="button" class="scp-link" data-act="goto-mapping">JIRA Mapping</button>.</div>' +
      '<div class="scp-cols">' +
      '<div class="scp-col">' + renderRules() + renderLocations() + '</div>' +
      '<div class="scp-col">' + renderBands() + '</div>' +
      '</div>';
    bind(body);
  };

  /* ------------------------------------------------------------------ */
  /* Events                                                              */
  /* ------------------------------------------------------------------ */

  function findLoc(id) {
    return cfg().locations.filter(function (l) { return l.id === id; })[0];
  }

  /** After an edit: refresh an old "save blocked" list so it never shows stale messages. */
  function edited() {
    var st = S();
    if (st.configErrors) { st.configErrors = tab.validate(); if (!st.configErrors.length) { st.configErrors = null; } }
  }
  tab.edited = edited;

  function onClick(e) {
    var el = e.target.closest('[data-act]');
    if (!el) { return; }
    var act = el.getAttribute('data-act');
    var c = cfg();
    if (act === 'goto-mapping') {
      SCP.app.setTab('mapping');
    } else if (act === 'weekday') {
      var d = Number(el.getAttribute('data-day'));
      var i = c.workingWeek.indexOf(d);
      if (i === -1) { c.workingWeek.push(d); c.workingWeek.sort(); } else { c.workingWeek.splice(i, 1); }
      edited(); redraw();
    } else if (act === 'bands-edit') {
      view.editBands = !view.editBands; redraw();
    } else if (act === 'band-add') {
      var last = c.bands[c.bands.length - 1];
      c.bands.push({ sp: null, lower: last ? last.upper : 0, upper: null });
      edited(); redraw();
    } else if (act === 'band-del') {
      c.bands.splice(Number(el.getAttribute('data-i')), 1);
      edited(); redraw();
    } else if (act === 'loc-add') {
      var id = 'loc-' + Date.now().toString(36);
      c.locations.push({ id: id, name: '', holidays: [] });
      view.openLocation = id;
      redraw();
    } else if (act === 'loc-open') {
      var lid = el.getAttribute('data-loc');
      view.openLocation = view.openLocation === lid ? null : lid;
      redraw();
    } else if (act === 'loc-del') {
      var dl = findLoc(el.getAttribute('data-loc'));
      var used = resourcesAt(dl.id);
      var drop = function () {
        c.locations = c.locations.filter(function (l) { return l !== dl; });
        edited(); redraw();
      };
      if (!used) { drop(); return; }
      ui.confirm({ title: 'Delete ' + dl.name + '?', ok: 'Delete',
        message: dl.name + ' is the location of ' + used + ' resource(s) in the open plan. Delete it anyway?' }).then(function (yes) {
        if (yes) { drop(); }
      });
    } else if (act === 'hol-add') {
      addHoliday(el.getAttribute('data-loc'));
    } else if (act === 'hol-del') {
      var hl = findLoc(el.getAttribute('data-loc'));
      var date = el.getAttribute('data-date');
      hl.holidays = hl.holidays.filter(function (h) { return h.date !== date; });
      edited(); redraw();
    }
  }

  /** Add a yearly office holiday; a non-working day is rejected (US-06 AC-2). */
  function addHoliday(locId) {
    var root = SCP.state.root;
    var loc = findLoc(locId);
    var date = root.querySelector('[data-hol-date="' + ui.sel(locId) + '"]').value;
    var name = root.querySelector('[data-hol-name="' + ui.sel(locId) + '"]').value.trim();
    var err = calc.validateHoliday(date, cfg().workingWeek);
    if (!err && !name) { err = 'Enter the holiday name'; }
    if (!err && loc.holidays.some(function (h) { return h.date === date; })) { err = calc.fmtDay(date) + ' is already a holiday here'; }
    view.holidayError[locId] = err;
    if (!err) { loc.holidays.push({ date: date, name: name }); edited(); }
    redraw();
  }

  function onChange(e) {
    var el = e.target;
    var act = el.getAttribute('data-act');
    if (act === 'split' || act === 'ceremony' || act === 'threshold' || act === 'band' || act === 'loc-name') {
      onInput(e);
      edited();
      redraw();
    }
  }

  /** Live typing: update the config and the small derived lines without re-drawing. */
  function onInput(e) {
    var el = e.target;
    var act = el.getAttribute('data-act');
    var c = cfg();
    if (act === 'split') {
      c.split[el.getAttribute('data-key')] = ui.num(el.value);
      var line = SCP.state.root.querySelector('#scp-split-line');
      if (line) { line.innerHTML = splitLine(); }
    } else if (act === 'ceremony') {
      // Kept as typed until it is a whole number from 10 to 20; only then does it count (FR-7).
      c.ceremonyPct = calc.ceremonyOk(ui.num(el.value));
      view.ceremonyRaw = c.ceremonyPct === null ? el.value : null;
    } else if (act === 'threshold') {
      c.thresholds[el.getAttribute('data-key')] = ui.num(el.value);
    } else if (act === 'band') {
      c.bands[Number(el.getAttribute('data-i'))][el.getAttribute('data-key')] = ui.num(el.value);
    } else if (act === 'loc-name') {
      findLoc(el.getAttribute('data-loc')).name = el.value;
    }
    refreshSummaries();
  }

  function bind(body) {
    ui.bindSections(body);
    body.addEventListener('click', onClick);
    body.addEventListener('change', onChange);
    body.addEventListener('input', onInput);
  }
}(window.SCP = window.SCP || {}));
