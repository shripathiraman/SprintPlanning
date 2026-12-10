/*
 * scp-tab-tickets.js — Sprint Capacity Planner · Tab 2 Sprint Tickets (US-07 to US-11, US-28, US-29)
 *
 * Team picker, then the future sprints of that team's boards and New Sprint
 * Planning (FR-9), sprint header (FR-10), sprint table with Release and MD
 * per role (FR-11), the team's backlog for the release (FR-36), highlights for
 * another release, no release or someone outside the team (FR-37), Reload
 * from Jira with the change list (FR-12), flags for incomplete tickets
 * (FR-13) and the person dropdown on multi-person tickets (FR-32).
 * Nothing here writes to Jira.
 */
(function (SCP) {
  'use strict';

  SCP.tabs = SCP.tabs || {};
  var tab = SCP.tabs.tickets = {};
  var ui = SCP.ui = SCP.ui || {};
  var calc = SCP.calc;

  var view = {
    busy: false,          // a Jira call is running
    selected: null,       // sprint id picked in the selector before a plan is opened
    team: null            // team picked in the Team selector; null = the planned team
  };

  function S() { return SCP.state; }
  function cfg() { return SCP.state.config; }
  function plan() { return SCP.state.plan; }

  /* ------------------------------------------------------------------ */
  /* Sprints                                                             */
  /* ------------------------------------------------------------------ */

  function toSprint(s) {
    return {
      id: s.id,
      name: s.name,
      goal: s.goal || '',
      state: s.state,
      start: calc.jiraDate(s.startDate),
      end: calc.jiraDate(s.endDate)
    };
  }

  /** Future sprints only (FR-9, US-07 AC-1). */
  tab.futureSprints = function () {
    return S().jira.sprints.filter(function (s) { return s.state === 'future'; });
  };

  /** Teams that can be planned: mapped to at least one board (FR-9, FR-35). */
  tab.teams = function () {
    return cfg().teams.filter(function (t) { return t.boards.length; }).map(function (t) { return t.name; });
  };

  /** The team shown in the Team selector. */
  tab.pickedTeam = function () {
    var list = tab.teams();
    if (view.team && list.indexOf(view.team) !== -1) { return view.team; }
    return SCP.app.planTeam();
  };

  /** The release chosen in JIRA Mapping (FR-33), or null. */
  function release() {
    return cfg().jira.release;
  }

  /**
   * Why a ticket is highlighted (FR-37): another release, no release, or a
   * Contributor / Backup Assignee who is not a member of the team. Team
   * members are only checked once the team has members in JIRA Mapping.
   */
  tab.highlights = function (t, m, teamName) {
    var out = [];
    var r = release();
    var rel = t.release || [];
    if (r && !rel.length) {
      out.push({ kind: 'norelease', text: 'No release' });
    } else if (r && !rel.some(function (x) { return x.id === r.id; })) {
      out.push({ kind: 'release', text: 'Release ' + rel.map(function (x) { return x.name; }).join(', ') + ', not ' + r.name });
    }
    var team = SCP.app.team(teamName);
    if (team && team.members.length) {
      var ids = team.members.map(function (x) { return x.id; });
      var out2 = [];
      [['devPerson', 'Contributor'], ['baPerson', 'Backup Assignee']].forEach(function (k) {
        var id = m[k[0]];
        if (id && ids.indexOf(id) === -1) {
          var all = t.dev.concat(t.ba);
          var who = all.filter(function (x) { return x.id === id; })[0];
          out2.push((who ? who.name : id) + ' (' + k[1] + ')');
        }
      });
      if (out2.length) { out.push({ kind: 'team', text: 'not in team: ' + out2.join(', ') }); }
    }
    return out;
  };

  /** What must be set in JIRA Mapping before tickets can load. */
  function missingConfig() {
    var c = cfg();
    var miss = [];
    if (!c.jira.projectKey) { miss.push('a project'); }
    if (!tab.pickedTeam()) { miss.push('a team mapped to a board'); }
    if (!c.jira.issueTypes.length) { miss.push('at least one issue type to plan'); }
    if (!c.jira.release) { miss.push('the release to plan'); }
    if (!c.fields.dev || !c.fields.ba || !c.fields.sp || !c.fields.team) { miss.push('the four field mappings'); }
    return miss;
  }

  /* ------------------------------------------------------------------ */
  /* Open a plan (US-07)                                                 */
  /* ------------------------------------------------------------------ */

  /**
   * New Sprint Planning for a future sprint. One open plan per page: starting
   * another asks to close the current one first (FR-9, US-07 AC-3).
   */
  tab.openPlan = function (sprintId) {
    var s = S().jira.sprints.filter(function (x) { return String(x.id) === String(sprintId); })[0];
    var p = plan();
    if (!s) { return Promise.resolve(false); }
    if (p && String(p.sprint.id) === String(s.id)) { return Promise.resolve(false); }
    var ask = !(p && p.status === 'open') ? Promise.resolve(true) : ui.confirm({ title: 'Close the ' + p.sprint.name + ' plan?',
      ok: 'Close it and plan ' + s.name,
      message: 'A plan for ' + p.sprint.name + ' is open on this page. One page holds one open plan.\n\n' +
        'Close the ' + p.sprint.name + ' plan and start planning ' + s.name + '?\n' +
        'Its resources, leave and card placements are replaced when you click Save.' });
    return ask.then(function (ok) {
      if (!ok) {
        SCP.app.render();
        return false;
      }
      return start();
    });

    function start() {
      var miss = missingConfig();
      if (miss.length) {
        SCP.app.notice('warn', 'Set ' + ui.esc(miss.join(', ')) + ' in JIRA Mapping first.');
        return Promise.resolve(false);
      }
      view.busy = true;
      SCP.app.render();
      var prev = p;
      var team = tab.pickedTeam();
      return Promise.all([SCP.jira.sprintIssues(s.id, cfg(), team), tab.loadBacklog(s.id, team)]).then(function (r) {
        var issues = r[0];
        S().plan = {
          schemaVersion: 1,
          status: 'open',
          squad: team,
          sprint: toSprint(s),
          loadedAt: new Date().toISOString(),
          changesSince: null,
          changes: null,
          tickets: issues.map(function (i) { return SCP.jira.toTicket(i, cfg()); }),
          backlog: r[1],
          jql: jqlRecord(s, team, issues.length),
          resources: [],
          leave: {},
          oneOffs: [],
          cards: []
        };
        // Resources pre-filled from the tickets and the last plan's team (US-12 AC-1).
        if (SCP.tabs.resources) { SCP.tabs.resources.sync(S().plan, prev); }
        view.busy = false;
        view.selected = null;
        view.team = null;
        SCP.app.markDirty();
        SCP.app.render();
        SCP.app.notice('info', 'Plan opened for ' + ui.esc(s.name) + '. Click Save to keep it on this page.');
        return true;
      }).catch(function (err) {
        view.busy = false;
        SCP.app.render();
        SCP.app.notice('error', 'Could not load the tickets of ' + ui.esc(s.name) + ': ' + ui.esc(err.message));
        return false;
      });
    }
  };

  /**
   * Backlog of the team's boards for the release (FR-36): every board's
   * tickets, each once, without those of the planned sprint.
   */
  tab.loadBacklog = function (sprintId, teamName) {
    var t = SCP.app.team(teamName);
    var boards = t ? t.boards : [];
    tab.lastBacklogFetch = null;
    if (!boards.length || !release()) { return Promise.resolve([]); }
    return Promise.all(boards.map(function (b) { return SCP.jira.boardIssues(b.id, cfg(), teamName); })).then(function (lists) {
      // What was sent to Jira and what each board returned (FR-40).
      tab.lastBacklogFetch = boards.map(function (b, i) {
        return { id: String(b.id), name: b.name || '', jql: SCP.jira.boardJql(cfg(), teamName), count: lists[i].length };
      });
      var seen = {};
      var out = [];
      [].concat.apply([], lists).forEach(function (i) {
        if (seen[i.key]) { return; }
        seen[i.key] = true;
        var tk = SCP.jira.toTicket(i, cfg());
        if (tk.sprint && String(tk.sprint.id) === String(sprintId)) { return; }
        out.push(tk);
      });
      return out.sort(function (a, b) { return a.key.localeCompare(b.key, undefined, { numeric: true }); });
    });
  };

  /* ------------------------------------------------------------------ */
  /* Reload and change list (US-11)                                      */
  /* ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ */
  /* Shaping the plan: moves and values set in the plan (FR-38, FR-39)   */
  /* ------------------------------------------------------------------ */

  function canEdit() {
    var p = plan();
    return !!p && p.status === 'open' && !S().readOnly;
  }

  /** Jira's own ticket, from the sprint or the backlog, as loaded. */
  function jiraTicket(p, key) {
    return (p.tickets || []).concat(p.backlog || []).filter(function (t) { return t.key === key; })[0] || null;
  }

  function inJiraSprint(p, key) {
    return (p.tickets || []).some(function (t) { return t.key === key; });
  }

  function afterShape(p) {
    if (SCP.tabs.resources) { SCP.tabs.resources.sync(p, null); }
    SCP.app.markDirty();
    SCP.app.render();
  }

  /**
   * Move a ticket to the other table (FR-38, US-30). Moving it back undoes the
   * move. The move is kept in the plan only, with the Jira sprint it had then
   * (base), so Reload can tell when Jira moves it (US-11 AC-7).
   */
  tab.move = function (key) {
    var p = plan();
    if (!canEdit() || !jiraTicket(p, key)) { return false; }
    p.moves = p.moves || {};
    if (p.moves[key]) {
      delete p.moves[key];
    } else if (inJiraSprint(p, key)) {
      p.moves[key] = { dir: 'out', base: p.sprint.id };
    } else {
      var t = jiraTicket(p, key);
      p.moves[key] = { dir: 'in', base: t.sprint ? t.sprint.id : null };
    }
    if (p.replaced && p.replaced[key]) { delete p.replaced[key].move; }
    afterShape(p);
    return true;
  };

  /** Where a ticket shows now: 'sprint' or 'backlog'. */
  tab.placeOf = function (key) {
    var p = plan();
    var mv = (p.moves || {})[key];
    var inSprint = inJiraSprint(p, key);
    return (mv ? !inSprint : inSprint) ? 'sprint' : 'backlog';
  };

  /** Members of the plan's team: the only people offered in an empty cell (FR-39, US-31 AC-2). */
  tab.fillPeople = function () {
    var t = SCP.app.team(SCP.app.planTeam());
    return t ? t.members : [];
  };

  /** SP values that have a band (FR-39, US-31 AC-3). */
  tab.fillSp = function () {
    return (cfg().bands || []).map(function (b) { return b.sp; });
  };

  /** Jira's value of a field as a short signature, to see later whether Jira changed it (FR-12). */
  function jiraSig(t, field) {
    if (field === 'sp') { return t.sp === null || t.sp === undefined ? null : t.sp; }
    return (t[field] || []).map(function (x) { return x.id; }).join(',');
  }

  /**
   * Set Contributor, Backup Assignee or SP of a sprint ticket in the plan (FR-39, US-31).
   * value: a person id or an SP number; '' goes back to Jira's value. A person Jira
   * already lists in the field is the FR-32 choice, not a change. The plan keeps
   * Jira's value at that moment (was), so Reload can tell when Jira changes it.
   */
  tab.setValue = function (key, field, value) {
    var p = plan();
    var t = jiraTicket(p, key);
    if (!canEdit() || !t || tab.placeOf(key) !== 'sprint') { return false; }
    p.values = p.values || {};
    var v = p.values[key] || {};
    v.was = v.was || {};
    function clear() { delete v[field]; delete v.was[field]; }
    if (value === '' || value === null || value === undefined) {
      clear();
      if (field !== 'sp') { delete t[field + 'Pick']; }
    } else if (field === 'sp') {
      var n = Number(value);
      if (tab.fillSp().indexOf(n) === -1 && n !== t.sp) { return false; }
      if (n === t.sp) { clear(); } else { v.sp = n; v.was.sp = jiraSig(t, 'sp'); }
    } else {
      var listed = (t[field] || []).filter(function (x) { return x.id === value; })[0];
      if (listed) {
        clear();
        if (t[field].length > 1) { t[field + 'Pick'] = value; }
      } else {
        var who = tab.fillPeople().filter(function (m) { return m.id === value; })[0];
        if (!who) { return false; }
        v[field] = { id: who.id, name: who.name };
        v.was[field] = jiraSig(t, field);
      }
    }
    if (!Object.keys(v.was).length) { delete v.was; }
    if (Object.keys(v).length) { p.values[key] = v; } else { delete p.values[key]; }
    if (p.replaced && p.replaced[key]) { delete p.replaced[key][field]; }
    afterShape(p);
    return true;
  };

  var FIELD_NAME = { dev: 'Contributor', ba: 'Backup Assignee', sp: 'SP' };

  /**
   * Jira wins on Reload (FR-12, US-11 AC-6/7): a value or move set in the plan
   * stays while Jira's own value is unchanged, and is dropped, marked
   * "replaced by Jira" and listed when Jira's value changes. Changes p.values,
   * p.moves and p.replaced; returns the change lines.
   */
  tab.jiraWins = function (p, sprint, fresh, freshBacklog) {
    var out = [];
    var now = {};
    fresh.forEach(function (t) { now[t.key] = { t: t, inSprint: true }; });
    (freshBacklog || []).forEach(function (t) { if (!now[t.key]) { now[t.key] = { t: t, inSprint: false }; } });
    var replaced = {};
    function mark(key, field, text) {
      (replaced[key] = replaced[key] || {})[field] = text;
      out.push({ kind: 'jira-wins', key: key, text: text });
    }
    var values = p.values || {};
    Object.keys(values).forEach(function (key) {
      var f = now[key];
      var v = values[key];
      if (!f) { delete values[key]; return; }
      var was = v.was || {};
      ['dev', 'ba', 'sp'].forEach(function (field) {
        if (v[field] === undefined) { return; }
        var before = was[field] !== undefined ? was[field] : (field === 'sp' ? null : '');
        if (jiraSig(f.t, field) === before) { return; }
        var mine = field === 'sp' ? v.sp : v[field].name;
        var theirs = field === 'sp' ? (f.t.sp === null || f.t.sp === undefined ? 'none' : f.t.sp) : (f.t[field].length ? names(f.t[field]) : 'none');
        mark(key, field, key + ' ' + FIELD_NAME[field] + ' ' + mine + (before === '' || before === null ? ' set' : ' changed') +
          ' in plan → replaced by Jira (' + theirs + ')');
        delete v[field];
        delete was[field];
      });
      if (v.was && !Object.keys(v.was).length) { delete v.was; }
      if (!Object.keys(v).length) { delete values[key]; }
    });
    var moves = p.moves || {};
    Object.keys(moves).forEach(function (key) {
      var mv = moves[key];
      var f = now[key];
      if (!f) { delete moves[key]; return; }
      if (mv.dir === 'out') {
        // Jira took it out of the sprint too: the plan and Jira agree.
        if (!f.inSprint) { delete moves[key]; }
        return;
      }
      if (f.inSprint) { delete moves[key]; return; }
      var jiraSprint = f.t.sprint ? f.t.sprint.id : null;
      if (jiraSprint !== mv.base) {
        mark(key, 'move', key + ' moved into ' + sprint.name + ' in plan → replaced by Jira (now ' +
          (f.t.sprint ? 'in ' + f.t.sprint.name : 'in no sprint') + ')');
        delete moves[key];
      }
    });
    p.values = values;
    p.moves = moves;
    p.replaced = replaced;
    return out;
  };

  function names(list) {
    return list && list.length ? list.map(function (p) { return p.name; }).join(' & ') : '—';
  }

  function nameOf(list, id) {
    var p = (list || []).filter(function (x) { return x.id === id; })[0];
    return p ? p.name : id;
  }

  /** What changed between the stored load and the fresh one (FR-12). */
  tab.diff = function (oldPlan, sprint, fresh, freshBacklog) {
    var out = [];
    var old = {};
    var now = {};
    oldPlan.tickets.forEach(function (t) { old[t.key] = t; });
    fresh.forEach(function (t) { now[t.key] = t; });
    if (oldPlan.sprint.start !== sprint.start) {
      out.push({ kind: 'dates', text: 'Sprint start ' + calc.fmtDay(oldPlan.sprint.start) + ' → ' + calc.fmtDay(sprint.start) });
    }
    if (oldPlan.sprint.end !== sprint.end) {
      out.push({ kind: 'dates', text: 'Sprint end ' + calc.fmtDay(oldPlan.sprint.end) + ' → ' + calc.fmtDay(sprint.end) });
    }
    fresh.forEach(function (t) {
      var o = old[t.key];
      if (!o) { out.push({ kind: 'added', key: t.key, text: '+ ' + t.key + ' added' }); return; }
      if (o.sp !== t.sp) {
        out.push({ kind: 'sp', key: t.key, text: t.key + ' SP ' + (o.sp === null ? '—' : o.sp) + ' → ' + (t.sp === null ? '—' : t.sp) });
      }
      if (names(o.dev) !== names(t.dev)) { out.push({ kind: 'dev', key: t.key, text: t.key + ' Dev ' + names(o.dev) + ' → ' + names(t.dev) }); }
      if (names(o.ba) !== names(t.ba)) { out.push({ kind: 'ba', key: t.key, text: t.key + ' BA ' + names(o.ba) + ' → ' + names(t.ba) }); }
      [['devPick', 'dev', 'Contributor'], ['baPick', 'ba', 'Backup Assignee']].forEach(function (k) {
        var pick = o[k[0]];
        if (pick && t[k[1]].length && !t[k[1]].some(function (p) { return p.id === pick; })) {
          out.push({ kind: 'pick', key: t.key, text: t.key + ' ' + nameOf(o[k[1]], pick) + ' no longer in ' + k[2] + ' → back to ' + t[k[1]][0].name });
        }
      });
    });
    oldPlan.tickets.forEach(function (t) {
      if (!now[t.key]) { out.push({ kind: 'removed', key: t.key, text: '− ' + t.key + ' removed' }); }
    });
    if (oldPlan.backlog && freshBacklog) {
      var oldB = {};
      var nowB = {};
      oldPlan.backlog.forEach(function (t) { oldB[t.key] = true; });
      freshBacklog.forEach(function (t) {
        nowB[t.key] = true;
        if (!oldB[t.key] && !now[t.key]) { out.push({ kind: 'backlog-added', key: t.key, text: '+ ' + t.key + ' in the backlog' }); }
      });
      oldPlan.backlog.forEach(function (t) {
        if (!nowB[t.key] && !now[t.key]) { out.push({ kind: 'backlog-removed', key: t.key, text: '− ' + t.key + ' left the backlog' }); }
      });
    }
    fresh.forEach(function (t) {
      var o = old[t.key];
      if (o && o.release && relNames(o.release) !== relNames(t.release)) {
        out.push({ kind: 'release', key: t.key, text: t.key + ' release ' + relNames(o.release) + ' → ' + relNames(t.release) });
      }
    });
    return out;
  };

  function relNames(list) {
    return list && list.length ? list.map(function (x) { return x.name; }).join(', ') : 'none';
  }

  /** Reload from Jira (FR-12): refetch the sprint and its tickets, list what changed. */
  tab.reload = function () {
    var p = plan();
    if (!p || !SCP.app.connected() || view.busy) { return Promise.resolve(false); }
    view.busy = true;
    SCP.app.render();
    var team = SCP.app.planTeam();
    return Promise.all([SCP.jira.sprint(p.sprint.id), SCP.jira.sprintIssues(p.sprint.id, cfg(), team), tab.loadBacklog(p.sprint.id, team)]).then(function (r) {
      var sprint = toSprint(r[0]);
      var fresh = r[1].map(function (i) { return SCP.jira.toTicket(i, cfg()); });
      var changes = tab.diff(p, sprint, fresh, r[2]).concat(tab.jiraWins(p, sprint, fresh, r[2]));
      var oldSprint = p.sprint;
      // Keep the SM's dropdown choices while the person is still listed (FR-32).
      var old = {};
      p.tickets.concat(p.backlog || []).forEach(function (t) { old[t.key] = t; });
      fresh.concat(r[2]).forEach(function (t) {
        var o = old[t.key];
        if (!o) { return; }
        if (o.devPick && t.dev.some(function (x) { return x.id === o.devPick; })) { t.devPick = o.devPick; }
        if (o.baPick && t.ba.some(function (x) { return x.id === o.baPick; })) { t.baPick = o.baPick; }
      });
      // A ticket that left the sprint loses its cards (US-11 AC-2).
      var keys = {};
      p.tickets = fresh;
      p.backlog = r[2];
      p.jql = jqlRecord(sprint, team, fresh.length);
      calc.planTickets(p).forEach(function (t) { keys[t.key] = true; });
      p.cards = (p.cards || []).filter(function (c) { return keys[c.key]; });
      p.changesSince = p.loadedAt;
      p.loadedAt = new Date().toISOString();
      p.changes = changes;
      if (!p.squad) { p.squad = team; }
      p.sprint = sprint;
      // People new on the tickets join Tab 3, tagged when outside the team (US-12 AC-2).
      if (SCP.tabs.resources) { SCP.tabs.resources.sync(p, null); }
      if (SCP.tabs.calendar && SCP.tabs.calendar.afterReload) { SCP.tabs.calendar.afterReload(p, oldSprint); }
      view.busy = false;
      SCP.app.markDirty();
      SCP.app.render();
      return true;
    }).catch(function (err) {
      view.busy = false;
      SCP.app.render();
      SCP.app.notice('error', 'Reload from Jira failed: ' + ui.esc(err.message) + '. The last loaded data is still shown.');
      return false;
    });
  };

  /* ------------------------------------------------------------------ */
  /* Rendering                                                           */
  /* ------------------------------------------------------------------ */

  var FLAG_LONG = { noSp: 'no Story Points', outside: 'SP outside bands', noDev: 'no Contributor', noBa: 'no Backup Assignee' };
  var FLAG_SHORT = { noSp: 'no Story Points', outside: 'SP outside bands', noDev: 'no Dev', noBa: 'no BA' };

  /** "NWD-441 no Backup Assignee", "NWD-444 no Story Points, no Dev, no BA (0 MD)" */
  function flagText(t, m) {
    var dict = m.flags.length === 1 ? FLAG_LONG : FLAG_SHORT;
    return t.key + ' ' + m.flags.map(function (f) { return dict[f]; }).join(', ') + (m.total === 0 ? ' (0 MD)' : '');
  }

  /** The open plan's sprint is listed while its own team is picked. */
  function showsPlan() {
    var p = plan();
    return !!p && tab.pickedTeam() === SCP.app.planTeam();
  }

  function sprintOptions() {
    var p = plan();
    var list = S().jira.sprintsTeam === tab.pickedTeam() ? tab.futureSprints().slice() : [];
    if (showsPlan() && !list.some(function (s) { return String(s.id) === String(p.sprint.id); })) {
      list.unshift({ id: p.sprint.id, name: p.sprint.name, startDate: p.sprint.start, endDate: p.sprint.end });
    }
    var sel = showsPlan() ? p.sprint.id : view.selected;
    var none = S().jira.loading.sprints ? 'Loading sprints\u2026' : (list.length ? 'Choose a future sprint' : 'No future sprint on this team\u2019s boards');
    var html = showsPlan() ? '' : '<option value="">' + none + '</option>';
    return html + list.map(function (s) {
      var range = s.startDate && s.endDate ? ' · ' + calc.fmtShortRange(calc.jiraDate(s.startDate), calc.jiraDate(s.endDate)) : '';
      var boards = s.boards && s.boards.length ? ' · ' + s.boards.join(', ') : '';
      return '<option value="' + ui.esc(s.id) + '"' + (String(s.id) === String(sel) ? ' selected' : '') + '>' + ui.esc(s.name + range + boards) + '</option>';
    }).join('');
  }

  function teamOptions() {
    var list = tab.teams();
    var picked = tab.pickedTeam();
    if (!list.length) { return '<option value="">Map a team to a board in JIRA Mapping</option>'; }
    return list.map(function (n) {
      return '<option' + (n === picked ? ' selected' : '') + '>' + ui.esc(n) + '</option>';
    }).join('');
  }

  function renderHead(head) {
    var p = plan();
    var online = SCP.app.connected();
    var reloadTitle = !online ? 'Jira is not available' : (!p ? 'Open a plan first' : 'Refetch the sprint and list what changed');
    var lead =
      '<label class="scp-inline scp-muted">Team ' +
      '<select data-act="team" data-focus="team" data-test="team"' + (online && !view.busy && tab.teams().length ? '' : ' disabled') + '>' + teamOptions() + '</select></label>' +
      '<label class="scp-inline scp-muted">Future sprint ' +
      '<select class="scp-sprint-select" data-act="sprint" data-focus="sprint"' + (online && !view.busy ? '' : ' disabled') + '>' + sprintOptions() + '</select></label>' +
      (showsPlan() ? '' : '<button type="button" class="scp-btn scp-btn--primary" data-act="new-plan"' + (view.selected && online && !view.busy ? '' : ' disabled') + '>New Sprint Planning</button>') +
      '<button type="button" class="scp-btn" data-act="reload" data-test="reload" title="' + reloadTitle + '"' +
      (p && online && !view.busy ? '' : ' disabled') + '>↻ ' + (view.busy ? 'Loading…' : 'Reload from Jira') + '</button>' +
      // Every ticket is read, so a big sprint or backlog shows how far it is (FR-46).
      (view.busy && SCP.jira.readingText() ? '<span class="scp-muted" data-test="reading">' + ui.esc(SCP.jira.readingText()) + '</span>' : '');
    var r = release();
    SCP.app.planHead(head, { lead: lead, sub: r ? 'Release ' + ui.esc(r.name) + ' (set in JIRA Mapping)' : '' });
    head.querySelector('[data-act="team"]').addEventListener('change', function (e) {
      view.team = e.target.value || null;
      view.selected = null;
      SCP.tabs.mapping.loadSprints(tab.pickedTeam());
      SCP.app.render();
    });
    head.querySelector('[data-act="sprint"]').addEventListener('change', function (e) {
      var v = e.target.value;
      if (showsPlan()) { tab.openPlan(v); } else { view.selected = v || null; SCP.app.render(); }
    });
    var np = head.querySelector('[data-act="new-plan"]');
    if (np) { np.addEventListener('click', function () { tab.openPlan(view.selected); }); }
    head.querySelector('[data-act="reload"]').addEventListener('click', function () { tab.reload(); });
  }

  function renderFacts(p, totals) {
    var days = calc.workingDays(p.sprint.start, p.sprint.end, cfg().workingWeek).length;
    return '<div class="scp-facts" data-test="facts">' +
      '<div class="scp-fact scp-fact--wide"><div class="scp-fact__label">Sprint goal</div><div class="scp-fact__value" data-test="goal">' + ui.esc(p.sprint.goal || '—') + '</div></div>' +
      '<div class="scp-fact"><div class="scp-fact__label">Dates</div><div class="scp-fact__value" data-test="dates">' + ui.esc(calc.fmtRange(p.sprint.start, p.sprint.end)) + '</div></div>' +
      '<div class="scp-fact"><div class="scp-fact__label">Working days</div><div class="scp-fact__big" data-test="working-days">' + days + '</div></div>' +
      '<div class="scp-fact"><div class="scp-fact__label">Tickets · SP · MD</div><div class="scp-fact__big" data-test="ticket-facts">' +
      totals.tickets + ' · ' + totals.sp + ' · ' + calc.fmt1(totals.total) + '</div></div>' +
      '</div>';
  }

  function renderChanges(p) {
    if (p.changes === null || p.changes === undefined) { return ''; }
    var when = ui.fmtWhen(p.changesSince);
    if (!p.changes.length) {
      return '<div class="scp-panel scp-panel--info" data-test="changes"><b>No changes since last load (' + ui.esc(when) + ')</b></div>';
    }
    return '<div class="scp-panel scp-panel--info" data-test="changes"><b>Changed since last load (' + ui.esc(when) + ')</b>' +
      '<div class="scp-chips scp-chips--small">' + p.changes.map(function (c) {
        return '<span class="scp-change">' + ui.esc(c.text) + '</span>';
      }).join('') + '</div></div>';
  }

  function renderFlags(rows) {
    var flagged = rows.filter(function (r) { return r.m.flags.length; });
    if (!flagged.length) { return ''; }
    return '<div class="scp-panel scp-panel--warn" data-test="flags"><b>' + flagged.length + ' ticket' + (flagged.length === 1 ? '' : 's') +
      ' flagged — fix in Jira, then reload</b><div>' +
      flagged.map(function (r) { return ui.esc(flagText(r.t, r.m)); }).join(' · ') + '</div></div>';
  }

  /** Tickets from another release, with no release or on someone outside the team: kept and counted (FR-37). */
  function renderHighlights(rows) {
    var lit = rows.filter(function (r) { return r.h.length; });
    if (!lit.length) { return ''; }
    return '<div class="scp-panel scp-panel--hl" data-test="highlights"><b>' + lit.length + ' ticket' + (lit.length === 1 ? '' : 's') +
      ' highlighted \u00b7 still counted</b><div>' +
      lit.map(function (r) { return ui.esc(r.t.key + ' ' + r.h.map(function (h) { return h.text; }).join(', ')); }).join(' \u00b7 ') + '</div></div>';
  }

  /** Info note on multi-person tickets (FR-32): counted, not flagged. */
  function renderMulti(rows) {
    var lines = [];
    var count = 0;
    rows.forEach(function (r) {
      [['dev', 'devPerson', 'Contributor'], ['ba', 'baPerson', 'Backup Assignee']].forEach(function (k) {
        var list = r.t[k[0]];
        if (list.length > 1) {
          count++;
          var chosen = nameOf(list, r.m[k[1]]);
          var first = list[0].id === r.m[k[1]];
          lines.push(r.t.key + ' lists ' + list.map(function (x) { return x.name; }).join(' and ') + ' · planned on ' + chosen +
            (first ? ' (first listed)' : ' (your choice)') + ' · change it in the ' + k[2] + ' column');
        }
      });
    });
    if (!count) { return ''; }
    return '<div class="scp-card scp-note" data-test="multi"><b>' + count + ' ticket' + (count === 1 ? ' has' : 's have') +
      ' more than one Contributor or Backup Assignee</b><div class="scp-muted">' + lines.map(ui.esc).join('<br>') + '</div></div>';
  }

  function replacedTag(text) {
    return '<div><span class="scp-plantag scp-plantag--jira" data-test="replaced" title="' + ui.esc(text) + '">replaced by Jira</span></div>';
  }

  /** "set in plan" for a filled empty field; "changed in plan" with Jira's value struck through (FR-39). */
  function planMark(t, field) {
    if (!t.inPlan || !t.inPlan[field]) { return ''; }
    var was = t.changed && t.changed[field] !== undefined ? t.changed[field] : null;
    if (was === null) { return '<div><span class="scp-plantag" data-test="set-in-plan">set in plan</span></div>'; }
    var txt = field === 'sp' ? String(was) : names(was);
    return '<div class="scp-was"><s data-test="jira-was">' + ui.esc(txt) + '</s> <span class="scp-plantag scp-plantag--changed" data-test="changed-in-plan">changed in plan</span></div>';
  }

  function movedNote(t, role) {
    var moved = SCP.tabs.calendar && SCP.tabs.calendar.movedTo ? SCP.tabs.calendar.movedTo(t.key, role) : null;
    return moved ? '<div class="scp-moved">' + ui.esc(moved) + ' · moved in calendar</div>' : '';
  }

  /**
   * Dev / BA cell (FR-39, FR-32). Open plan: a dropdown of the ticket's people, then
   * the team's members; read-only: the name. Missing, set or changed in the plan is marked.
   */
  function personCell(t, m, role) {
    var label = role === 'dev' ? 'Contributor' : 'Backup Assignee';
    var jira = jiraTicket(plan(), t.key) || t;
    var listed = jira[role] || [];
    var chosen = m[role + 'Person'];
    var inPlan = t.inPlan && t.inPlan[role];
    var rep = t.replaced && t.replaced[role] ? replacedTag(t.replaced[role]) : '';
    var missing = '⚠ Missing' + (m.total > 0 ? ' → Unassigned' : '');
    var members = tab.fillPeople().filter(function (x) { return !listed.some(function (y) { return y.id === x.id; }); });
    if (!canEdit() || (!listed.length && !members.length)) {
      var text = chosen ? ui.esc(nameOf(t[role], chosen)) : '<span class="scp-bad">' + missing + '</span>';
      var hint = canEdit() && !listed.length ? '<div class="scp-muted scp-small" data-test="fill-nomembers">Add members in JIRA Mapping to fill it here</div>' : '';
      return text + hint + planMark(t, role) + rep + movedNote(t, role);
    }
    var opts = '';
    if (inPlan) {
      opts += '<option value="">↺ Jira value (' + ui.esc(listed.length ? names(listed) : 'none') + ')</option>';
    } else if (!listed.length) {
      opts += '<option value="" selected>' + missing + '</option>';
    }
    function opt(x) { return '<option value="' + ui.esc(x.id) + '"' + (x.id === chosen ? ' selected' : '') + '>' + ui.esc(x.name) + '</option>'; }
    opts += listed.map(opt).join('');
    if (members.length) {
      opts += listed.length ? '<optgroup label="Team">' + members.map(opt).join('') + '</optgroup>' : members.map(opt).join('');
    }
    var cls = 'scp-person' + (!chosen ? ' scp-person--missing' : '');
    return '<select class="' + cls + '" data-act="fill" data-field="' + role + '" data-key="' + ui.esc(t.key) +
      '" data-focus="fill-' + ui.esc(t.key) + '-' + role + '" aria-label="' + label + ' planned for ' + ui.esc(t.key) + '">' + opts + '</select>' +
      planMark(t, role) + rep + movedNote(t, role);
  }

  /** SP cell (FR-39): a dropdown of the SP values that have a band; Jira's value kept as an option. */
  function spCell(t, m) {
    var rep = t.replaced && t.replaced.sp ? replacedTag(t.replaced.sp) : '';
    var inPlan = t.inPlan && t.inPlan.sp;
    var jira = jiraTicket(plan(), t.key) || t;
    var jiraSp = jira.sp === null || jira.sp === undefined ? null : jira.sp;
    var bad = m.flags.indexOf('noSp') !== -1 ? '⚠ —' : (m.flags.indexOf('outside') !== -1 ? '⚠ ' + t.sp : null);
    if (!canEdit()) {
      var shown = bad ? '<span class="scp-bad" title="' + (m.flags.indexOf('noSp') !== -1 ? 'No Story Points' : 'SP outside bands') + '">' + ui.esc(bad) + '</span>' : ui.esc(t.sp);
      return shown + planMark(t, 'sp') + rep;
    }
    var vals = tab.fillSp();
    var opts = '';
    if (inPlan) {
      opts += '<option value="">↺ Jira value (' + (jiraSp === null ? 'none' : jiraSp) + ')</option>';
    } else if (jiraSp === null) {
      opts += '<option value="" selected>⚠ —</option>';
    }
    if (jiraSp !== null && vals.indexOf(jiraSp) === -1) {
      opts += '<option value="' + jiraSp + '"' + (!inPlan ? ' selected' : '') + '>⚠ ' + jiraSp + '</option>';
    }
    opts += vals.map(function (v) { return '<option value="' + v + '"' + (t.sp === v && (inPlan || jiraSp !== null) ? ' selected' : '') + '>' + v + '</option>'; }).join('');
    return '<select class="scp-person scp-person--sp' + (bad ? ' scp-person--missing' : '') + '" data-act="fill" data-field="sp" data-key="' + ui.esc(t.key) +
      '" data-focus="fill-' + ui.esc(t.key) + '-sp" aria-label="Story Points planned for ' + ui.esc(t.key) + '">' + opts + '</select>' +
      planMark(t, 'sp') + rep;
  }

  function relCell(t) {
    var rel = t.release || [];
    return rel.length ? ui.esc(rel.map(function (x) { return x.name; }).join(', ')) : '<span class="scp-muted">No release</span>';
  }

  function tagsOf(h) {
    if (!h.length) { return ''; }
    return '<div class="scp-tags">' + h.map(function (x) {
      return '<span class="scp-hltag" data-test="hl-' + x.kind + '">' + ui.esc(x.text) + '</span>';
    }).join('') + '</div>';
  }

  function keyCell(t, to) {
    var btn = to && canEdit()
      ? '<button type="button" class="scp-movebtn scp-movebtn--' + (to === 'backlog' ? 'down' : 'up') + '" data-act="move" data-key="' + ui.esc(t.key) + '" data-focus="move-' + ui.esc(t.key) +
        '" title="Move to the ' + to + ' (M)" aria-label="Move ' + ui.esc(t.key) + ' to the ' + to + '"></button>'
      : '';
    // The move arrow sits before the key, so the keys line up in one column (v0.18).
    return '<td class="scp-keycell">' + btn + '<a href="' + ui.esc(ui.safeUrl(SCP.jira.browseUrl(t.key))) + '" target="_blank" rel="noopener">' + ui.esc(t.key) + '</a></td>';
  }

  /** "moved in plan" (FR-38), or "replaced by Jira" when Jira moved it on Reload. */
  function moveTags(t) {
    var out = t.moved ? '<span class="scp-plantag" data-test="moved">moved in plan</span>' : '';
    if (t.replaced && t.replaced.move) {
      out += '<span class="scp-plantag scp-plantag--jira" data-test="replaced" title="' + ui.esc(t.replaced.move) + '">replaced by Jira</span>';
    }
    return out ? '<div class="scp-tags">' + out + '</div>' : '';
  }

  function rowAttrs(t, cls) {
    return ' class="' + cls + '" data-key="' + ui.esc(t.key) + '"' +
      (canEdit() ? ' draggable="true" tabindex="0" aria-keyshortcuts="M"' : '');
  }

  function renderTable(rows, totals) {
    var body = rows.map(function (r) {
      var t = r.t;
      var m = r.m;
      var cls = m.flags.length ? 'is-flagged' : (r.h.length ? 'is-highlit' : '');
      return '<tr' + rowAttrs(t, cls) + '>' + keyCell(t, 'backlog') +
        '<td>' + ui.esc(t.summary) + tagsOf(r.h) + moveTags(t) + '</td><td>' + ui.esc(t.type) + '</td>' +
        '<td data-col="release">' + relCell(t) + '</td>' +
        '<td data-col="dev">' + personCell(t, m, 'dev') + '</td><td data-col="ba">' + personCell(t, m, 'ba') + '</td>' +
        '<td class="num" data-col="sp">' + spCell(t, m) + '</td>' +
        '<td class="num" data-col="total"><b>' + calc.fmt1(m.total) + '</b></td>' +
        '<td class="num scp-dev" data-col="devmd">' + calc.fmt1(m.dev) + '</td>' +
        '<td class="num scp-ba" data-col="bamd">' + calc.fmt1(m.ba) + '</td></tr>';
    }).join('');
    var lit = rows.filter(function (r) { return r.h.length; }).length;
    var changedN = calc.changedCount(plan());
    return '<h2 class="scp-section-title" id="scp-sprint-h">In ' + ui.esc(plan().sprint.name) + '</h2>' +
      (canEdit() ? '<div class="scp-hint scp-muted" data-test="move-hint">Drag a row to the backlog or back, or press M on a focused row. Contributor, Backup Assignee and SP can be set on every row. Moves and values set here stay in the plan; Jira is not changed.</div>' : '') +
      '<div class="scp-card scp-card--flush scp-scroll" data-drop="sprint"><table class="scp-table scp-tickets" data-test="tickets" aria-labelledby="scp-sprint-h"><thead><tr>' +
      '<th>Ticket</th><th>Summary</th><th>Type</th><th>Release</th><th>Contributor (Dev)</th><th>Backup Assignee (BA)</th>' +
      '<th class="num">SP</th><th class="num">Total MD</th><th class="num">Dev MD</th><th class="num">BA MD</th></tr></thead>' +
      '<tbody>' + (body || '<tr><td colspan="10" class="scp-muted">No tickets of the chosen types and team in this sprint.</td></tr>') + '</tbody>' +
      '<tfoot><tr data-test="totals"><th>Total</th><td colspan="5" class="scp-muted">' + totals.tickets + ' tickets · ' + totals.flagged + ' flagged' +
      (lit ? ' · ' + lit + ' highlighted' : '') +
      (changedN ? ' · <span data-test="changed-count">' + changedN + ' value' + (changedN === 1 ? '' : 's') + ' changed in plan</span>' : '') + '</td>' +
      '<td class="num"><b>' + totals.sp + '</b></td><td class="num"><b>' + calc.fmt1(totals.total) + '</b></td>' +
      '<td class="num scp-dev"><b>' + calc.fmt1(totals.dev) + '</b></td><td class="num scp-ba"><b>' + calc.fmt1(totals.ba) + '</b></td></tr></tfoot>' +
      '</table></div>' + renderSprintJql(plan());
  }

  /** The JQL sent for the sprint and for each board's backlog, with what Jira returned (FR-40). */
  function jqlRecord(sprint, team, count) {
    return {
      // The sprint's tickets come from the sprint's own issue list; "sprint = <id>" in front makes
      // the same query work in Jira's issue search.
      sprint: { id: String(sprint.id), name: sprint.name || '', jql: 'sprint = ' + sprint.id + ' AND ' + SCP.jira.sprintJql(cfg(), team), count: count },
      boards: tab.lastBacklogFetch || []
    };
  }

  function jqlLine(label, jql, count, test) {
    return '<div class="scp-jql__row" data-test="' + test + '"><span class="scp-jql__label">' + label + '</span>' +
      '<code class="scp-jql__code">' + ui.esc(jql) + '</code>' +
      '<span class="scp-jql__count">' + count + ' ticket' + (count === 1 ? '' : 's') + ' returned</span></div>';
  }

  /** "JQL sent to Jira" under the sprint table (FR-40). */
  function renderSprintJql(p) {
    var s = p.jql && p.jql.sprint;
    if (!s) { return ''; }
    return '<div class="scp-jql" data-test="sprint-jql"><div class="scp-jql__title">JQL sent to Jira · paste it in Jira’s issue search to compare</div>' +
      jqlLine(ui.esc(s.name) + ' (sprint ' + ui.esc(s.id) + ')', s.jql, s.count, 'sprint-jql-row') + '</div>';
  }

  /** "JQL sent to Jira" under the backlog table, one line per board (FR-40). */
  function renderBacklogJql(p) {
    var b = p.jql && p.jql.boards;
    if (!b || !b.length) { return ''; }
    return '<div class="scp-jql" data-test="backlog-jql"><div class="scp-jql__title">JQL sent to Jira, per board · each board’s own filter also applies</div>' +
      b.map(function (x) { return jqlLine(ui.esc(x.name) + ' (board ' + ui.esc(x.id) + ')', x.jql, x.count, 'backlog-jql-row'); }).join('') + '</div>';
  }

  /** Backlog table (FR-36): same columns plus Sprint; not counted in the sprint. */
  function renderBacklog(p) {
    var r = release();
    var team = SCP.app.planTeam();
    var t = SCP.app.team(team);
    var boards = t ? t.boards.map(function (b) { return b.name; }) : [];
    var list = calc.planBacklog(p);
    var head = '<h2 class="scp-section-title" id="scp-backlog-h">Backlog \u00b7 ' + ui.esc(team) + (r ? ' \u00b7 release ' + ui.esc(r.name) : '') + '</h2>' +
      '<div class="scp-hint scp-muted">Open ' + ui.esc(cfg().jira.issueTypes.join(' and ')) + ' tickets on ' + ui.esc(boards.join(' and ') || 'the team\u2019s boards') +
      ', not in ' + ui.esc(p.sprint.name) + '. Tickets with no release are not listed.</div>';
    if (!list) {
      return head + '<div class="scp-card scp-muted" data-test="backlog-none">Click Reload from Jira to load the backlog.</div>';
    }
    var tot = { sp: 0, md: 0, dev: 0, ba: 0 };
    var body = list.map(function (tk) {
      var m = calc.ticketMd(tk, cfg());
      tot.sp += tk.sp || 0; tot.md += m.total; tot.dev += m.dev; tot.ba += m.ba;
      var sp = tk.moved && inJiraSprint(p, tk.key)
        ? '<span class="scp-muted">' + ui.esc(p.sprint.name) + ' in Jira</span>'
        : (tk.sprint ? '<b class="scp-elsewhere">' + ui.esc(tk.sprint.name) + '</b>' : '<span class="scp-muted">\u2014</span>');
      return '<tr' + rowAttrs(tk, '') + '>' + keyCell(tk, 'sprint') +
        '<td>' + ui.esc(tk.summary) + moveTags(tk) + '</td><td>' + ui.esc(tk.type) + '</td><td data-col="release">' + relCell(tk) + '</td>' +
        '<td data-col="sprint">' + sp + '</td>' +
        '<td data-col="dev">' + ui.esc(names(tk.dev)) + '</td><td data-col="ba">' + ui.esc(names(tk.ba)) + '</td>' +
        '<td class="num" data-col="sp">' + (tk.sp === null ? '<span class="scp-muted">\u2014</span>' : ui.esc(tk.sp)) + '</td>' +
        '<td class="num" data-col="total"><b>' + calc.fmt1(m.total) + '</b></td>' +
        '<td class="num scp-dev">' + calc.fmt1(m.dev) + '</td><td class="num scp-ba">' + calc.fmt1(m.ba) + '</td></tr>';
    }).join('');
    return head + '<div class="scp-card scp-card--flush scp-scroll" data-drop="backlog"><table class="scp-table scp-tickets" data-test="backlog" aria-labelledby="scp-backlog-h"><thead><tr>' +
      '<th>Ticket</th><th>Summary</th><th>Type</th><th>Release</th><th>Sprint</th><th>Contributor (Dev)</th><th>Backup Assignee (BA)</th>' +
      '<th class="num">SP</th><th class="num">Total MD</th><th class="num">Dev MD</th><th class="num">BA MD</th></tr></thead>' +
      '<tbody>' + (body || '<tr><td colspan="11" class="scp-muted">No open tickets of this team and release outside the sprint.</td></tr>') + '</tbody>' +
      '<tfoot><tr data-test="backlog-totals"><th>Total</th><td colspan="6" class="scp-muted">' + list.length + ' ticket' + (list.length === 1 ? '' : 's') +
      ' \u00b7 not counted in the sprint</td><td class="num"><b>' + tot.sp + '</b></td><td class="num"><b>' + calc.fmt1(tot.md) + '</b></td>' +
      '<td class="num scp-dev"><b>' + calc.fmt1(tot.dev) + '</b></td><td class="num scp-ba"><b>' + calc.fmt1(tot.ba) + '</b></td></tr></tfoot></table></div>' +
      renderBacklogJql(p);
  }

  tab.render = function (head, body) {
    var picked = tab.pickedTeam();
    if (SCP.app.connected() && picked && S().jira.sprintsTeam !== picked && !S().jira.loading.sprints) {
      SCP.tabs.mapping.loadSprints(picked);
    }
    renderHead(head);
    var p = plan();
    if (!p) {
      var miss = missingConfig();
      body.innerHTML = '<div class="scp-card scp-empty" data-test="no-plan"><h2>No plan open</h2><p class="scp-muted">' +
        (miss.length ? 'Set ' + ui.esc(miss.join(', ')) + ' in JIRA Mapping, then ' : '') +
        'pick a team and a future sprint above and click New Sprint Planning.</p></div>';
      return;
    }
    var team = SCP.app.planTeam();
    var counted = calc.planTickets(p);
    var rows = counted.map(function (t) {
      var m = calc.ticketMd(t, cfg());
      return { t: t, m: m, h: tab.highlights(t, m, team) };
    });
    var totals = calc.ticketTotals(counted, cfg());
    var changes = renderChanges(p);
    var flags = renderFlags(rows);
    var lit = renderHighlights(rows);
    body.innerHTML = renderFacts(p, totals) +
      (changes || flags || lit ? '<div class="scp-panels">' + changes + flags + lit + '</div>' : '') +
      renderMulti(rows) + renderTable(rows, totals) + renderBacklog(p);
    body.addEventListener('change', function (e) {
      var el = e.target;
      var act = el.getAttribute('data-act');
      if (act === 'fill') {
        var key = el.getAttribute('data-key');
        var field = el.getAttribute('data-field');
        setTimeout(function () { tab.setValue(key, field, el.value); }, 0);
        return;
      }
      return;
    });
    if (!canEdit()) { return; }
    body.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-act="move"]') : null;
      if (b) { tab.move(b.getAttribute('data-key')); }
    });
    // Keyboard move (US-30 AC-5): M on a focused row.
    body.addEventListener('keydown', function (e) {
      var row = e.target;
      if ((e.key === 'm' || e.key === 'M') && row.tagName === 'TR' && row.hasAttribute('data-key') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        var key = row.getAttribute('data-key');
        tab.move(key);
        var again = S().root.querySelector('tr[data-key="' + ui.sel(key) + '"]');
        if (again) { again.focus(); }
      }
    });
    // Drag between the two tables (US-30 AC-1/2); the table it can go to is outlined.
    var dragging = null;
    function zones() { return body.querySelectorAll('[data-drop]'); }
    body.addEventListener('dragstart', function (e) {
      var row = e.target.closest ? e.target.closest('tr[data-key]') : null;
      if (!row) { return; }
      dragging = row.getAttribute('data-key');
      try { e.dataTransfer.setData('text/plain', dragging); e.dataTransfer.effectAllowed = 'move'; } catch (x) { /* older browsers */ }
      var to = tab.placeOf(dragging) === 'sprint' ? 'backlog' : 'sprint';
      Array.prototype.forEach.call(zones(), function (z) { z.classList.toggle('is-droptarget', z.getAttribute('data-drop') === to); });
    });
    body.addEventListener('dragend', function () {
      dragging = null;
      Array.prototype.forEach.call(zones(), function (z) { z.classList.remove('is-droptarget'); });
    });
    body.addEventListener('dragover', function (e) {
      var z = e.target.closest ? e.target.closest('[data-drop]') : null;
      if (z && dragging && z.classList.contains('is-droptarget')) { e.preventDefault(); }
    });
    body.addEventListener('drop', function (e) {
      var z = e.target.closest ? e.target.closest('[data-drop]') : null;
      if (!z || !dragging || !z.classList.contains('is-droptarget')) { return; }
      e.preventDefault();
      var key = dragging;
      dragging = null;
      tab.move(key);
    });
  };
}(window.SCP = window.SCP || {}));
