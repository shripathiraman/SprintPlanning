/*
 * scp-tab-mapping.js — Sprint Capacity Planner · JIRA Mapping tab (US-01 to US-03, US-25 to US-27)
 *
 * The Jira connection card, always shown, then four accordion sections in
 * this order (PRD v0.11; sections, order and names from PRD v0.24 FR-41, US-32):
 *   Jira connection test (FR-1)
 *   Project & Release: project key + Fetch from Jira, issue types to plan, release (FR-2, FR-3, FR-33)
 *   Field mapping with type check (FR-4)
 *   Team members with allocation, at most 100% per person across teams (FR-34)
 *   Team & board mapping, a board belongs to one team (FR-35)
 *
 * Edits change SCP.state.config in place; Save config (shared with the Config
 * tab) writes scp-config.json. Nothing is ever written to Jira.
 */
(function (SCP) {
  'use strict';

  SCP.tabs = SCP.tabs || {};
  var tab = SCP.tabs.mapping = {};
  var ui = SCP.ui = SCP.ui || {};   // helpers are filled in by scp-app.js, used at run time

  /* Allocation is a spin field (PRD v0.23): any whole number from 5 to 100, default 100, arrows step 5. */
  var ALLOC = { min: 5, max: 100, step: 5, dflt: 100 };

  /** The allocation as a number when it is a whole number from 5 to 100; otherwise null. */
  tab.allocOk = function (v) {
    var s = String(v === null || v === undefined ? '' : v).trim();
    if (!/^\d+$/.test(s)) { return null; }
    var n = Number(s);
    return n >= ALLOC.min && n <= ALLOC.max ? n : null;
  };
  var ALLOC_RULE = 'a whole number from 5 to 100';
  var MEMBER_ROLES = ['Dev', 'BA', 'Both'];

  /* Local, unsaved UI state of this tab. */
  var view = {
    fieldReject: {},         // role -> rejection message (US-03 AC-2)
    keyInput: null,          // project key as typed; null = the saved key (US-02)
    projectError: null,      // why the last Fetch from Jira failed (US-02 AC-6)
    memberTeam: '',          // Team picked in the Team members card
    query: '',               // text typed in the member search box
    results: null,           // users found for the query; null = no search yet
    searching: false,
    picked: null,            // { id, name } chosen from the results
    alloc: 100,
    allocRaw: '100',         // allocation as typed (PRD v0.23)
    role: 'Dev',             // role of the member being added (PRD v0.21)
    location: '',            // location id of the member being added, required (PRD v0.21)
    memberError: null        // why the last Add was refused (US-26 AC-4)
  };
  var searchTimer = null;
  var searchSeq = 0;

  function S() { return SCP.state; }
  function cfg() { return SCP.state.config; }
  function J() { return SCP.state.jira; }

  /** Re-draw after the browser has moved focus (keeps keyboard flow on change events). */
  function redraw() {
    setTimeout(function () { SCP.app.render(); }, 0);
  }

  /** Today in the user's time zone, as YYYY-MM-DD. */
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  /* ------------------------------------------------------------------ */
  /* Field types (FR-4)                                                  */
  /* ------------------------------------------------------------------ */

  var ROLES = [
    { key: 'dev', label: 'Contributor (Dev)', match: 'Contributor', expect: 'User picker (single or multi)' },
    { key: 'ba', label: 'Backup Assignee (BA)', match: 'Backup Assignee', expect: 'User picker (single or multi)' },
    { key: 'sp', label: 'Story Points', match: 'Story Points', expect: 'Number' },
    { key: 'team', label: 'Team', match: 'Team', expect: 'Select list' }
  ];

  /** Kind and label of a Jira field from its schema. */
  function fieldType(f) {
    var s = f.schema || {};
    var custom = s.custom || '';
    if (s.type === 'user') { return { kind: 'user', label: 'User picker' }; }
    if (s.type === 'array' && s.items === 'user') { return { kind: 'user', label: 'Multi-user picker' }; }
    if (s.type === 'number') { return { kind: 'number', label: 'Number' }; }
    if (s.type === 'option') { return { kind: 'select', label: 'Select list' }; }
    if (s.type === 'array' && s.items === 'option') { return { kind: 'select', label: 'Multi-select list' }; }
    if (/teams-custom-field-team/.test(custom)) { return { kind: 'select', label: 'Team' }; }
    if (s.type === 'string') { return { kind: 'text', label: 'Text' }; }
    if (!s.type) { return { kind: 'none', label: 'No type' }; }
    return { kind: s.type, label: s.type.charAt(0).toUpperCase() + s.type.slice(1) };
  }

  var EXPECT_KIND = { dev: 'user', ba: 'user', sp: 'number', team: 'select' };

  function typeOk(roleKey, f) {
    return fieldType(f).kind === EXPECT_KIND[roleKey];
  }

  function toMapping(f) {
    var t = fieldType(f);
    return { id: f.id, name: f.name, type: t.label, custom: !!f.custom };
  }

  /** Map each role to the field of the same name when nothing is mapped yet. */
  function autoMapFields() {
    ROLES.forEach(function (r) {
      if (cfg().fields[r.key]) { return; }
      var f = J().fields.filter(function (x) { return x.name === r.match && typeOk(r.key, x); })[0];
      if (f) { cfg().fields[r.key] = toMapping(f); }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Teams (FR-34, FR-35)                                                */
  /* ------------------------------------------------------------------ */

  /** Team names to offer: those found on the project's tickets, then any saved one Jira no longer shows. */
  tab.teamNames = function () {
    var names = J().teams.slice();
    cfg().teams.forEach(function (t) { if (names.indexOf(t.name) === -1) { names.push(t.name); } });
    return names;
  };

  /** The mapping entry of a team, made on first use. */
  function teamEntry(name) {
    var t = SCP.app.team(name);
    if (!t) {
      t = { name: name, jiraId: SCP.jira.teamIds[name] || '', boards: [], members: [] };
      cfg().teams.push(t);
    }
    return t;
  }

  /** Name of a Config location by its id; '' when unknown or not set. */
  tab.locationName = function (id) {
    var l = (cfg().locations || []).filter(function (x) { return x.id === id; })[0];
    return l ? l.name : '';
  };

  /** Every team one person belongs to, with the allocation. */
  tab.allocationsOf = function (userId) {
    var out = [];
    cfg().teams.forEach(function (t) {
      t.members.forEach(function (m) { if (m.id === userId) { out.push({ team: t.name, alloc: m.alloc }); } });
    });
    return out;
  };

  /**
   * Why adding userId to team at alloc % is refused, or null. A person's
   * allocations add up to 100% at most (FR-34, US-26 AC-4).
   */
  tab.allocationProblem = function (user, team, alloc) {
    var others = tab.allocationsOf(user.id).filter(function (a) { return a.team !== team; });
    var used = others.reduce(function (n, a) { return n + a.alloc; }, 0);
    if (used + alloc <= 100) { return null; }
    var left = 100 - used;
    return user.name + ' can’t join ' + team + ' at ' + alloc + '%: already ' +
      others.map(function (a) { return a.alloc + '% in ' + a.team; }).join(' and ') +
      ', and one person’s allocations add up to 100% at most.' +
      (left > 0 ? ' At most ' + left + '% is left.' : ' Nothing is left.');
  };

  /** The team a board is mapped to, or null (FR-35). */
  function boardOwner(boardId) {
    var t = cfg().teams.filter(function (x) { return x.boards.some(function (b) { return String(b.id) === String(boardId); }); })[0];
    return t ? t.name : null;
  }

  /* ------------------------------------------------------------------ */
  /* Jira loading (US-01, US-02)                                         */
  /* ------------------------------------------------------------------ */

  /** Test connection (US-01). Also called once at page load by scp-app.js. */
  tab.testConnection = function () {
    var st = S();
    st.conn = { status: 'testing', user: '', error: null };
    SCP.app.render();
    return SCP.jira.testConnection().then(function (r) {
      st.conn = { status: 'ok', user: r.user, error: null };
      SCP.app.render();
      return tab.loadJira();
    }, function (err) {
      st.conn = { status: 'error', user: '', error: err };
      SCP.app.render();
    });
  };

  /** Fields for mapping, then, with a saved key, Fetch from Jira on its own (US-02 AC-8). */
  tab.loadJira = function () {
    J().loading.base = true;
    return SCP.jira.fields().then(function (fields) {
      J().fields = (fields || []).slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
      J().loading.base = false;
      autoMapFields();
      SCP.app.render();
      if (cfg().jira.projectKey) { return tab.fetchProject(cfg().jira.projectKey); }
    }).catch(function (err) {
      J().loading.base = false;
      SCP.app.render();
      SCP.app.notice('error', 'Could not load the Jira fields: ' + ui.esc(err.message));
    });
  };

  /** Typed key differs from the key last fetched: types, releases, teams and boards are stale (US-02 AC-7). */
  tab.isStale = function () {
    var typed = view.keyInput === null ? cfg().jira.projectKey : view.keyInput;
    return !!typed && typed !== cfg().jira.projectKey;
  };

  /**
   * Fetch from Jira (US-02, FR-2): check the project, then load its issue
   * types, releases, boards and the teams on its open tickets. Fetching the
   * saved key again keeps the saved choices; a new key resets them.
   */
  tab.fetchProject = function (rawKey) {
    var jc = cfg().jira;
    var key = String(rawKey || '').trim().toUpperCase();
    if (!key || !SCP.app.connected()) { return Promise.resolve(false); }
    var keep = key === jc.projectKey;
    view.projectError = null;
    J().loading.project = true;
    SCP.app.render();
    return SCP.jira.checkProject(key).then(function (project) {
      jc.projectKey = key;
      jc.projectName = project.name || '';
      view.keyInput = key;
      if (!keep) {
        jc.issueTypes = [];
        jc.release = null;
        cfg().teams = [];
        J().sprints = [];
      }
      J().issueTypes = (project.issueTypes || []).map(function (t) {
        return { name: t.name, subtask: !!t.subtask };
      });
      return Promise.all([SCP.jira.boards(key), tab.loadTeams(), SCP.jira.releases(key)]);
    }).then(function (r) {
      J().boards = r[0] || [];
      J().releases = r[2] || [];
      J().releasesFor = cfg().jira.projectKey;
      J().loading.project = false;
      SCP.app.render();
      return tab.loadSprints();
    }).catch(function (err) {
      // Nothing of the new key loads; the last fetched project stays as it was (US-02 AC-6).
      J().loading.project = false;
      view.projectError = err.kind === 'projectNotReadable'
        ? err.message
        : 'Could not fetch ' + key + ' from Jira: ' + err.message;
      SCP.app.render();
      return false;
    });
  };

  /** Teams found on the project's open tickets (FR-34). Needs the Team field mapped. */
  tab.loadTeams = function () {
    var f = cfg().fields.team;
    var key = cfg().jira.projectKey;
    if (!f || !key) { J().teams = []; return Promise.resolve([]); }
    return SCP.jira.teamValues(f.id, key).then(function (teams) {
      J().teams = teams;
      // Keep Jira's ID with each mapped team, so the JQL uses the ID (PRD v0.16).
      (cfg().teams || []).forEach(function (t) {
        var id = SCP.jira.teamIds[t.name];
        if (id) { t.jiraId = id; }
      });
      return teams;
    });
  };

  /**
   * Sprints of a team's boards (default: the team being planned), each sprint
   * once with the boards it is on (FR-9). Sprint Tickets offers the future ones.
   */
  tab.loadSprints = function (teamName) {
    var name = teamName || SCP.app.planTeam();
    var t = SCP.app.team(name);
    var boards = t ? t.boards : [];
    J().sprintsTeam = name;
    if (!boards.length) { J().sprints = []; SCP.app.render(); return Promise.resolve([]); }
    J().loading.sprints = true;
    // Each board on its own: a board that has no sprints (e.g. a Kanban board)
    // must not stop the sprints of the team's other boards from loading.
    var failed = [];
    return Promise.all(boards.map(function (b) {
      return SCP.jira.sprints(b.id).catch(function (err) {
        if (err && err.kind === 'notAuthorised') { throw err; }
        failed.push(b.name + ': ' + err.message);
        return [];
      });
    })).then(function (lists) {
      if (J().sprintsTeam !== name) { return J().sprints; }   // another team was picked meanwhile
      if (failed.length) {
        SCP.app.notice('error', 'Could not load sprints of ' + failed.length + ' board' + (failed.length === 1 ? '' : 's') +
          ' of ' + ui.esc(name) + ' (' + ui.esc(failed.join(' · ')) + '). Map only boards that have sprints in 1 · JIRA Mapping.');
      }
      var byId = {};
      var out = [];
      lists.forEach(function (list, i) {
        list.forEach(function (s) {
          if (!byId[s.id]) { byId[s.id] = Object.assign({}, s, { boards: [] }); out.push(byId[s.id]); }
          byId[s.id].boards.push(boards[i].name);
        });
      });
      J().sprints = out;
      J().loading.sprints = false;
      SCP.app.render();
      return J().sprints;
    }).catch(function (err) {
      J().loading.sprints = false;
      SCP.app.render();
      SCP.app.notice('error', 'Could not load sprints: ' + ui.esc(err.message));
      return [];
    });
  };

  /** Search Jira users as the SM types (US-26 AC-2); the last answer wins. */
  function search(text) {
    var seq = ++searchSeq;
    view.searching = true;
    return SCP.jira.userSearch(text).then(function (users) {
      if (seq !== searchSeq) { return; }
      view.results = users;
      view.searching = false;
      SCP.app.render();
    }, function (err) {
      if (seq !== searchSeq) { return; }
      view.results = [];
      view.searching = false;
      SCP.app.render();
      SCP.app.notice('error', 'Could not search Jira users: ' + ui.esc(err.message));
    });
  }

  /* ------------------------------------------------------------------ */
  /* Validation (part of Save config, FR-8)                              */
  /* ------------------------------------------------------------------ */

  /** Every reason this tab blocks Save config. */
  tab.validate = function () {
    var c = cfg();
    var errors = [];
    if (tab.isStale()) {
      errors.push('Project key changed to ' + view.keyInput + ': click Fetch from Jira before saving');
    }
    if (c.jira.projectKey && !c.jira.issueTypes.length) {
      errors.push('Issue types to plan: switch on at least one');
    }
    if (c.jira.projectKey && !c.jira.release) {
      errors.push('Release to plan: choose one');
    }
    ROLES.forEach(function (r) {
      var m = c.fields[r.key];
      var f = m && J().fields.filter(function (x) { return x.id === m.id; })[0];
      if (f && !typeOk(r.key, f)) { errors.push(r.label + ': ' + m.name + ' is ' + fieldType(f).label + ', expected ' + r.expect); }
    });
    var people = {};
    c.teams.forEach(function (t) {
      t.members.forEach(function (m) {
        people[m.id] = people[m.id] || { name: m.name, total: 0 };
        people[m.id].total += m.alloc;
      });
    });
    Object.keys(people).forEach(function (id) {
      if (people[id].total > 100) { errors.push(people[id].name + ' is allocated ' + people[id].total + '% across teams: 100% at most'); }
    });
    // A member saved before v0.21 may have no location: it blocks Save (FR-34, PRD v0.26).
    c.teams.forEach(function (t) {
      t.members.forEach(function (m) {
        if (!tab.locationName(m.location)) { errors.push('Set a location for ' + m.name + ' in ' + t.name); }
      });
    });
    return errors;
  };

  /* ------------------------------------------------------------------ */
  /* Rendering                                                           */
  /* ------------------------------------------------------------------ */

  function renderHead(head) {
    var meta = S().configMeta;
    var sub = meta
      ? 'Saved with Config in scp-config.json · last changed by ' + ui.esc(meta.by) + ' on ' + ui.esc(ui.fmtWhen(meta.when))
      : 'Not saved yet · saved with Config by Save';
    head.innerHTML =
      '<div class="scp-head__text">' +
      '<div class="scp-eyebrow">Sprint Capacity Planner</div>' +
      '<h1 class="scp-title">JIRA Mapping</h1>' +
      '<div class="scp-sub" data-test="config-saved">' + sub + '</div>' +
      '</div>' +
      '<div class="scp-head__actions">' + SCP.app.configUnsavedTag() + SCP.tabs.config.saveButton() + '</div>';
    SCP.tabs.config.bindSave(head);
  }

  /* --- US-01 Jira connection --------------------------------------- */

  function connectionMessage(conn) {
    var e = conn.error;
    if (conn.status === 'testing') {
      return { cls: 'neutral', title: 'Testing the connection…', detail: '' };
    }
    if (conn.status === 'ok') {
      return { cls: 'ok', title: 'Connected as ' + ui.esc(conn.user), detail: ui.esc(SCP.jira.hostName()) + ' · via Confluence application link · no API token stored' };
    }
    if (conn.status === 'idle' || !e) {
      return { cls: 'neutral', title: 'Not tested yet', detail: 'Tabs 2–5 open once the connection test passes.' };
    }
    if (e.kind === 'notAuthorised') {
      return {
        cls: 'error', title: 'Not authorised: Confluence may not read Jira for you yet',
        detail: (e.authUrl
          ? '<a href="' + ui.esc(ui.safeUrl(e.authUrl)) + '" target="_blank" rel="noopener" data-test="authorise">Allow access to ' + ui.esc(SCP.jira.hostName()) + '</a> (once per person), approve, then click Test connection again.'
          : 'Allow Confluence to use your Jira account (any Jira macro on a Confluence page offers "Login & approve"), then click Test connection again.')
      };
    }
    if (e.kind === 'noLink') {
      return {
        cls: 'error', title: 'The Confluence–Jira application link is not configured',
        detail: ui.esc(e.message) + '. Contact your Confluence administrator to link Confluence to Jira (Application Links).'
      };
    }
    if (e.kind === 'proxyBlocked') {
      return {
        cls: 'error', title: 'Confluence refused to pass the call to Jira',
        detail: 'The Jira link proxy may be switched off. Contact your Confluence administrator.'
      };
    }
    if (e.kind === 'notSignedIn') {
      return { cls: 'error', title: 'You are not signed in to Confluence', detail: 'Sign in, then click Test connection again.' };
    }
    if (e.kind === 'unreachable') {
      return { cls: 'error', title: 'Jira could not be reached', detail: ui.esc(e.message) + '. Try again in a few minutes.' };
    }
    return { cls: 'error', title: 'Connection failed', detail: ui.esc(e.message) };
  }

  function renderConnection() {
    var m = connectionMessage(S().conn);
    return '<section class="scp-card">' +
      '<div class="scp-card__head"><h2>Jira connection</h2>' +
      '<button type="button" class="scp-btn" data-act="test"' + (S().conn.status === 'testing' ? ' disabled' : '') + '>Test connection</button></div>' +
      '<div class="scp-status scp-status--' + m.cls + '" data-test="conn-status" role="status">' +
      '<span class="scp-status__icon" aria-hidden="true"></span><div>' +
      '<div class="scp-status__title">' + m.title + '</div>' +
      (m.detail ? '<div class="scp-status__detail">' + m.detail + '</div>' : '') +
      '</div></div></section>';
  }

  /* --- FR-41 Section summaries and problems -------------------------- */

  /** People over 100% across teams (FR-34). */
  function overAllocated() {
    var people = {};
    cfg().teams.forEach(function (t) {
      t.members.forEach(function (m) { people[m.id] = (people[m.id] || 0) + m.alloc; });
    });
    return Object.keys(people).some(function (id) { return people[id] > 100; });
  }

  /** One line per section, read from the values on screen, saved or not (FR-41). */
  var summary = tab.summary = {
    project: function () {
      var jc = cfg().jira;
      if (!jc.projectKey) { return 'not set'; }
      var n = jc.issueTypes.length;
      return jc.projectKey + ' · ' + (jc.release ? 'release ' + jc.release.name : 'release not set') + ' · ' + n + ' issue type' + (n === 1 ? '' : 's');
    },
    fields: function () {
      var n = ROLES.filter(function (r) { return !!cfg().fields[r.key]; }).length;
      return n + ' of ' + ROLES.length + ' fields mapped';
    },
    members: function () {
      var teams = cfg().teams.filter(function (t) { return t.members.length; });
      if (!teams.length) { return 'not set'; }
      var n = teams.reduce(function (a, t) { return a + t.members.length; }, 0);
      return teams.length + ' team' + (teams.length === 1 ? '' : 's') + ' · ' + n + ' member' + (n === 1 ? '' : 's');
    },
    boards: function () {
      var teams = cfg().teams.filter(function (t) { return t.boards && t.boards.length; });
      if (!teams.length) { return 'not set'; }
      var n = teams.reduce(function (a, t) { return a + t.boards.length; }, 0);
      return teams.length + ' team' + (teams.length === 1 ? '' : 's') + ' · ' + n + ' board' + (n === 1 ? '' : 's');
    }
  };

  /** Sections holding a value that blocks Save, or a required value that is missing (FR-41). */
  var attention = tab.attention = {
    project: function () {
      var jc = cfg().jira;
      return tab.isStale() || !!view.projectError || (!!jc.projectKey && (!jc.issueTypes.length || !jc.release));
    },
    fields: function () {
      return ROLES.some(function (r) {
        var m = cfg().fields[r.key];
        var f = m && J().fields.filter(function (x) { return x.id === m.id; })[0];
        return !!(f && !typeOk(r.key, f));
      });
    },
    members: function () {
      return tab.isStale() || overAllocated() ||
        cfg().teams.some(function (t) { return t.members.some(function (m) { return !tab.locationName(m.location); }); });
    },
    boards: function () { return tab.isStale(); }
  };

  /** JIRA Mapping's sections in page order; the Jira connection card is not one (FR-41). */
  tab.SECTIONS = ['project', 'fields', 'members', 'boards'];

  /* --- US-02 / US-25 Project & Release ----------------------------- */

  function fmtRelease(r) {
    // A release past its date and not released yet is still planned, marked overdue (FR-33, PRD v0.28).
    return r.name + ' · ' + (r.date ? 'release ' + SCP.calc.fmtDay(r.date) + ' ' + r.date.slice(0, 4) +
      (r.date < today() ? ' · overdue' : '') : 'no date');
  }

  function renderRelease(dis) {
    var jc = cfg().jira;
    var list = J().releases.slice();
    var saved = jc.release;
    var loaded = J().releasesFor === jc.projectKey && !J().loading.project;
    var gone = saved && loaded && !list.some(function (r) { return r.id === saved.id; });
    var opts = '<option value="">' + (list.length ? '— choose a release —' : 'No release to plan') + '</option>' +
      (saved && !list.some(function (r) { return r.id === saved.id; })
        ? '<option value="' + ui.esc(saved.id) + '" selected>' + ui.esc(fmtRelease(saved) + (gone ? ' (no longer open in Jira)' : '')) + '</option>' : '') +
      list.map(function (r) {
        return '<option value="' + ui.esc(r.id) + '"' + (saved && saved.id === r.id ? ' selected' : '') + '>' + ui.esc(fmtRelease(r)) + '</option>';
      }).join('');
    var hint;
    if (loaded && !list.length && !tab.isStale()) {
      hint = '<div class="scp-hint scp-bad" data-test="release-none">' + ui.esc(jc.projectKey) +
        ' has no unreleased release. Create one in Jira, then Fetch from Jira again.</div>';
    } else if (jc.projectKey && !saved) {
      hint = '<div class="scp-hint scp-bad" data-test="release-msg">Required: choose the release to plan</div>';
    } else {
      hint = '<div class="scp-hint scp-muted">Unreleased releases, oldest first; a release past its date is marked overdue</div>';
    }
    return '<label class="scp-field"><span>Release to plan (required)</span>' +
      '<select data-act="release" data-focus="release" data-test="release"' + dis + '>' + opts + '</select></label>' + hint;
  }

  function renderProject() {
    var jc = cfg().jira;
    var on = SCP.app.connected();
    var stale = tab.isStale();
    var typed = view.keyInput === null ? jc.projectKey : view.keyInput;
    var dis = on && !stale ? '' : ' disabled';
    var types = J().issueTypes.length ? J().issueTypes : jc.issueTypes.map(function (n) { return { name: n }; });
    var toggles = types.map(function (t) {
      var checked = jc.issueTypes.indexOf(t.name) !== -1;
      return '<label class="scp-toggle' + (checked ? ' is-on' : '') + '"><span>' + ui.esc(t.name) + '</span>' +
        '<input type="checkbox" role="switch" class="scp-switch" data-act="issuetype" data-focus="type-' + ui.esc(t.name) + '" value="' +
        ui.esc(t.name) + '"' + (checked ? ' checked' : '') + dis + ' aria-label="Plan ' + ui.esc(t.name) + '"></label>';
    }).join('');
    var onCount = jc.issueTypes.length;
    var keyHint = '';
    if (view.projectError) {
      keyHint = '<div class="scp-hint scp-bad" data-test="project-error">' + ui.esc(view.projectError) + '</div>';
    } else if (stale) {
      keyHint = '<div class="scp-hint scp-bad" data-test="project-stale">Key changed: click Fetch from Jira to load ' + ui.esc(typed) +
        '. Issue types, releases, teams and boards below are still ' + ui.esc(jc.projectKey) + '’s.</div>';
    } else if (jc.projectKey && jc.projectName) {
      keyHint = '<div class="scp-hint scp-muted" data-test="project-name">' + ui.esc(jc.projectKey + ' · ' + jc.projectName) +
        (J().boards.length || J().teams.length ? ' · ' + J().issueTypes.length + ' issue types, ' + J().releases.length + ' releases, ' +
          J().teams.length + ' teams, ' + J().boards.length + ' boards fetched' : '') + '</div>';
    }
    return ui.section({ id: 'project', title: 'Project &amp; Release', label: 'Project and Release', summary: summary.project(), attention: attention.project(),
      open: ui.sectionOpen('project', true), cls: stale ? 'is-stale' : '', attrs: ' data-test="project-card"',
      actions: J().loading.project ? '<span class="scp-muted" data-test="reading">' + ui.esc(SCP.jira.readingText() || 'Loading from Jira\u2026') + '</span>' : '',
      body: '<div class="scp-field"><span>Project key</span><div class="scp-inline">' +
      '<input class="scp-input scp-input--key" data-act="project-key" data-focus="project-key" value="' + ui.esc(typed) + '" placeholder="e.g. NWD"' +
      ' autocomplete="off" spellcheck="false" aria-label="Jira project key"' + (on ? '' : ' disabled') + '>' +
      '<button type="button" class="scp-btn" data-act="fetch"' + (on && typed && !J().loading.project ? '' : ' disabled') + '>Fetch from Jira</button>' +
      '</div>' + keyHint + '</div>' +
      '<fieldset class="scp-fieldset"><legend>Issue types to plan (at least one)</legend>' +
      '<div class="scp-toggles" data-test="issuetypes">' +
      (toggles || '<span class="scp-muted">Fetch a project to load its issue types</span>') + '</div>' +
      (types.length ? '<div class="scp-hint ' + (onCount ? 'scp-muted' : 'scp-bad') + '" data-test="types-msg">' +
        (onCount ? onCount + ' of ' + types.length + ' on: ' + ui.esc(jc.issueTypes.join(', ')) + '.' : 'Switch on at least one issue type: Save is blocked while none is on.') +
        '</div>' : '') + '</fieldset>' +
      renderRelease(dis) });
  }

  /* --- US-03 Field mapping ----------------------------------------- */

  function renderFields() {
    var fields = J().fields;
    var rows = ROLES.map(function (r) {
      var m = cfg().fields[r.key];
      var f = m && fields.filter(function (x) { return x.id === m.id; })[0];
      var picker;
      if (fields.length) {
        picker = '<select data-act="field" data-role="' + r.key + '" data-focus="field-' + r.key + '" aria-label="Jira field for ' + ui.esc(r.label) + '">' +
          '<option value="">— choose a field —</option>' +
          fields.map(function (x) {
            var t = fieldType(x);
            return '<option value="' + ui.esc(x.id) + '"' + (m && m.id === x.id ? ' selected' : '') + '>' +
              ui.esc(x.name + ' · ' + x.id + ' · ' + t.label + ' · ' + (x.custom ? 'Custom' : 'Standard')) + '</option>';
          }).join('') + '</select>';
      } else {
        picker = m ? ui.esc(m.name) + ' <span class="scp-muted">' + ui.esc(m.id) + '</span>' : '<span class="scp-muted">Connect to list fields</span>';
      }
      var type = f ? fieldType(f).label : (m ? m.type : '');
      var kind = f ? f.custom : (m ? m.custom : null);
      var check;
      if (view.fieldReject[r.key]) {
        check = '<span class="scp-bad" data-test="field-reject-' + r.key + '">✕ ' + ui.esc(view.fieldReject[r.key]) + '</span>';
      } else if (!m) {
        check = '<span class="scp-muted">Not mapped</span>';
      } else if (f && !typeOk(r.key, f)) {
        check = '<span class="scp-bad">✕ Expected ' + ui.esc(r.expect) + '</span>';
      } else {
        check = '<span class="scp-good">✓ Type OK</span>';
      }
      return '<tr><th scope="row">' + ui.esc(r.label) + '</th><td>' + picker + '</td><td>' + ui.esc(type) + '</td>' +
        '<td>' + (kind === null ? '' : '<span class="scp-tag">' + (kind ? 'Custom' : 'Standard') + '</span>') + '</td>' +
        '<td>' + check + '</td></tr>';
    }).join('');
    return ui.section({ id: 'fields', title: 'Field mapping', label: 'Field mapping', summary: summary.fields(), attention: attention.fields(),
      open: ui.sectionOpen('fields', false),
      body: '<div class="scp-scroll"><table class="scp-table" data-test="field-mapping"><thead><tr><th>Planner role</th><th>Jira field</th><th>Type</th><th>Kind</th><th>Check</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>' });
  }

  /* --- US-26 Team members ------------------------------------------- */

  function renderResults() {
    if (view.searching && !view.results) { return '<div class="scp-hint scp-muted">Searching Jira…</div>'; }
    if (!view.results || view.picked) { return ''; }
    if (!view.results.length) {
      return '<div class="scp-hint scp-muted" data-test="member-none">No Jira user matches “' + ui.esc(view.query) + '”</div>';
    }
    return '<ul class="scp-results" role="listbox" id="scp-member-list" aria-label="Matching Jira users" data-test="member-results">' +
      view.results.map(function (u, i) {
        return '<li role="presentation"><button type="button" role="option" aria-selected="false" class="scp-result" data-act="member-pick" data-i="' + i + '" data-focus="member-pick-' + i + '">' +
          '<b>' + ui.esc(u.name) + '</b><span class="scp-muted">' + ui.esc(u.id) + '</span></button></li>';
      }).join('') + '</ul>';
  }

  function renderMembers() {
    var on = SCP.app.connected() && !tab.isStale();
    var names = tab.teamNames();
    if (names.indexOf(view.memberTeam) === -1) { view.memberTeam = names[0] || ''; }
    var dis = on && names.length ? '' : ' disabled';
    var locs = cfg().locations || [];
    if (view.location && !locs.some(function (l) { return l.id === view.location; })) { view.location = ''; }
    var allocBad = tab.allocOk(view.allocRaw) === null;
    var canAdd = on && view.memberTeam && view.picked && view.location && !allocBad;
    var form =
      '<div class="scp-memberform">' +
      '<label class="scp-field"><span>Team</span><select data-act="member-team" data-focus="member-team"' + dis + '>' +
      (names.length ? names.map(function (n) { return '<option' + (n === view.memberTeam ? ' selected' : '') + '>' + ui.esc(n) + '</option>'; }).join('')
        : '<option value="">' + (cfg().fields.team ? 'Fetch a project first' : 'Map the Team field first') + '</option>') + '</select></label>' +
      '<div class="scp-field scp-memberform__q"><label for="scp-member-q">Member (code or name)</label>' +
      '<input id="scp-member-q" type="search" class="scp-input" data-act="member-q" data-focus="member-q" autocomplete="off" spellcheck="false"' +
      ' value="' + ui.esc(view.picked ? view.picked.name : view.query) + '" placeholder="Type 2 letters" data-caret-end' +
      ' aria-controls="scp-member-list" aria-expanded="' + !!(view.results && view.results.length && !view.picked) + '"' + dis + '>' +
      renderResults() + '</div>' +
      '<label class="scp-field"><span>Role</span><select data-act="member-role" data-focus="member-role"' + dis + '>' +
      MEMBER_ROLES.map(function (r) { return '<option' + (r === view.role ? ' selected' : '') + '>' + r + '</option>'; }).join('') + '</select></label>' +
      '<label class="scp-field"><span>Location</span><select data-act="member-loc" data-focus="member-loc" class="' + (view.location ? '' : 'is-invalid') + '"' + dis + '>' +
      '<option value="">' + (locs.length ? 'Choose…' : 'Add locations in Config') + '</option>' +
      locs.map(function (l) { return '<option value="' + ui.esc(l.id) + '"' + (l.id === view.location ? ' selected' : '') + '>' + ui.esc(l.name) + '</option>'; }).join('') +
      '</select></label>' +
      '<div class="scp-field"><label for="scp-member-alloc">Allocation</label>' +
      '<span class="scp-inline scp-alloc"><input id="scp-member-alloc" class="scp-input scp-input--num' + (allocBad ? ' is-invalid' : '') + '" type="number"' +
      ' min="' + ALLOC.min + '" max="' + ALLOC.max + '" step="' + ALLOC.step + '" inputmode="numeric" data-act="member-alloc" data-focus="member-alloc"' +
      ' value="' + ui.esc(view.allocRaw) + '"' + dis + '> %</span>' +
      (allocBad ? '<div class="scp-hint scp-bad" data-test="alloc-msg">Must be ' + ALLOC_RULE + '</div>' : '') + '</div>' +
      '<button type="button" class="scp-btn scp-btn--primary scp-memberform__add" data-act="member-add"' + (canAdd ? '' : ' disabled') + '>Add</button>' +
      '</div>' +
      (view.memberError ? '<div class="scp-alert" role="alert" data-test="member-error">' + ui.esc(view.memberError) + '</div>' : '');
    var lists = cfg().teams.filter(function (t) { return t.members.length; }).map(function (t) {
      var rows = t.members.map(function (m) {
        var other = tab.allocationsOf(m.id).filter(function (a) { return a.team !== t.name; });
        return '<li class="scp-member" data-test="member">' +
          '<span><b>' + ui.esc(m.name) + '</b> <span class="scp-muted">' + ui.esc(m.id) + '</span></span>' +
          '<span class="scp-tag">' + m.alloc + '%</span>' +
          '<span data-test="member-role-loc">' + ui.esc(m.role || 'Dev') + ' · ' +
          (tab.locationName(m.location) ? ui.esc(tab.locationName(m.location)) : '<span class="scp-bad" data-test="member-no-loc">no location</span>') + '</span>' +
          '<span class="scp-muted">' + ui.esc(other.map(function (a) { return 'Also ' + a.team + ' ' + a.alloc + '%'; }).join(', ')) + '</span>' +
          '<button type="button" class="scp-btn scp-btn--icon" data-act="member-del" data-team="' + ui.esc(t.name) + '" data-id="' + ui.esc(m.id) + '"' +
          (on ? '' : ' disabled') + ' aria-label="Remove ' + ui.esc(m.name) + ' from ' + ui.esc(t.name) + '">✕</button></li>';
      }).join('');
      return '<div class="scp-teamlist" data-test="team-members" data-team="' + ui.esc(t.name) + '">' +
        '<div class="scp-teamlist__head"><b>' + ui.esc(t.name) + '</b><span class="scp-muted">' + t.members.length + ' member' + (t.members.length === 1 ? '' : 's') + '</span></div>' +
        '<ul class="scp-members">' + rows + '</ul></div>';
    }).join('');
    return ui.section({ id: 'members', title: 'Team members', label: 'Team members', summary: summary.members(), attention: attention.members(),
      open: ui.sectionOpen('members', false), attrs: ' data-test="members-card"',
      body: '<div class="scp-hint scp-muted scp-acc__note">Teams found on ' + ui.esc(cfg().jira.projectKey || 'the project') + '’s open tickets</div>' +
      form + (lists || '<div class="scp-muted">No members yet. Pick a team, find a person and set their allocation.</div>') });
  }

  /* --- US-27 Team & board mapping ----------------------------------- */

  function renderBoards() {
    var on = SCP.app.connected() && !tab.isStale();
    var names = tab.teamNames();
    var rows = names.map(function (n) {
      var t = SCP.app.team(n);
      var mine = t ? t.boards : [];
      var free = J().boards.filter(function (b) { return !boardOwner(b.id); });
      var chips = mine.map(function (b) {
        return '<span class="scp-boardchip" data-test="board-chip">' + ui.esc(b.name) +
          '<button type="button" class="scp-boardchip__x" data-act="board-del" data-team="' + ui.esc(n) + '" data-id="' + ui.esc(b.id) + '"' +
          (on ? '' : ' disabled') + ' aria-label="Unmap ' + ui.esc(b.name) + ' from ' + ui.esc(n) + '">✕</button></span>';
      }).join('');
      return '<div class="scp-boardrow" data-test="board-row" data-team="' + ui.esc(n) + '">' +
        '<b class="scp-boardrow__team">' + ui.esc(n) + '</b>' +
        '<div class="scp-boardrow__boards">' + chips +
        '<select data-act="board-add" data-team="' + ui.esc(n) + '" data-focus="board-add-' + ui.esc(n) + '" aria-label="Add a board to ' + ui.esc(n) + '"' +
        (on && free.length ? '' : ' disabled') + '><option value="">+ Add board</option>' +
        free.map(function (b) { return '<option value="' + ui.esc(b.id) + '">' + ui.esc(b.name) + '</option>'; }).join('') +
        '</select></div></div>';
    }).join('');
    return ui.section({ id: 'boards', title: 'Team &amp; board mapping', label: 'Team and board mapping', summary: summary.boards(), attention: attention.boards(),
      open: ui.sectionOpen('boards', false), attrs: ' data-test="boards-card"',
      body: '<div class="scp-hint scp-muted scp-acc__note">A board belongs to one team</div>' +
      (rows || '<div class="scp-muted">Fetch a project to map its boards to its teams.</div>') +
      '<div class="scp-hint scp-muted">Each team’s future sprints in Sprint Tickets come from its own boards only. A team with no board can’t be planned.</div>' });
  }

  tab.render = function (head, body) {
    renderHead(head);
    body.innerHTML = SCP.tabs.config.renderErrors() +
      '<div class="scp-cols">' +
      '<div class="scp-col">' + renderConnection() + renderProject() + renderFields() + '</div>' +
      '<div class="scp-col">' + renderMembers() + renderBoards() + '</div>' +
      '</div>';
    bind(body);
  };

  /* ------------------------------------------------------------------ */
  /* Events                                                              */
  /* ------------------------------------------------------------------ */

  function edited() {
    SCP.tabs.config.edited();
  }

  function addMember() {
    var team = view.memberTeam;
    var user = view.picked;
    if (!team || !user || view.alloc === null) { return; }
    var problem = tab.allocationProblem(user, team, view.alloc);
    view.memberError = problem;
    if (!problem) {
      var t = teamEntry(team);
      var m = t.members.filter(function (x) { return x.id === user.id; })[0];
      if (m) { m.alloc = view.alloc; m.role = view.role; m.location = view.location; }
      else { t.members.push({ id: user.id, name: user.name, alloc: view.alloc, role: view.role, location: view.location }); }
      view.picked = null;
      view.query = '';
      view.results = null;
      view.alloc = ALLOC.dflt;        // the next member starts at 100% again
      view.allocRaw = String(ALLOC.dflt);
      edited();
    }
    redraw();
  }

  function onClick(e) {
    var el = e.target.closest('[data-act]');
    if (!el) { return; }
    var act = el.getAttribute('data-act');
    if (act === 'test') {
      tab.testConnection();
    } else if (act === 'fetch') {
      tab.fetchProject(view.keyInput === null ? cfg().jira.projectKey : view.keyInput);
    } else if (act === 'member-pick') {
      view.picked = view.results[Number(el.getAttribute('data-i'))];
      view.memberError = null;
      redraw();
    } else if (act === 'member-add') {
      addMember();
    } else if (act === 'member-del') {
      var t = SCP.app.team(el.getAttribute('data-team'));
      var id = el.getAttribute('data-id');
      if (t) { t.members = t.members.filter(function (m) { return m.id !== id; }); }
      view.memberError = null;
      edited(); redraw();
    } else if (act === 'board-del') {
      var bt = SCP.app.team(el.getAttribute('data-team'));
      var bid = el.getAttribute('data-id');
      if (bt) { bt.boards = bt.boards.filter(function (b) { return String(b.id) !== bid; }); }
      edited(); redraw();
      tab.loadSprints();
    }
  }

  function onChange(e) {
    var el = e.target;
    var act = el.getAttribute('data-act');
    var c = cfg();
    if (act === 'issuetype') {
      var list = c.jira.issueTypes.filter(function (n) { return n !== el.value; });
      if (el.checked) { list.push(el.value); }
      c.jira.issueTypes = list;
      edited(); redraw();
    } else if (act === 'release') {
      var r = J().releases.filter(function (x) { return x.id === el.value; })[0];
      if (r) { c.jira.release = { id: r.id, name: r.name, date: r.date }; } else if (!el.value) { c.jira.release = null; }
      edited(); redraw();
    } else if (act === 'field') {
      onFieldPicked(el);
    } else if (act === 'member-team') {
      view.memberTeam = el.value;
      view.memberError = null;
      redraw();
    } else if (act === 'member-role') {
      view.role = el.value;
      view.memberError = null;
      redraw();
    } else if (act === 'member-loc') {
      view.location = el.value;
      view.memberError = null;
      redraw();
    } else if (act === 'member-alloc') {
      view.allocRaw = el.value;
      view.alloc = tab.allocOk(el.value);
      view.memberError = null;
      redraw();
    } else if (act === 'board-add') {
      var b = J().boards.filter(function (x) { return String(x.id) === el.value; })[0];
      if (b && !boardOwner(b.id)) { teamEntry(el.getAttribute('data-team')).boards.push({ id: b.id, name: b.name }); }
      edited(); redraw();
      tab.loadSprints();
    } else if (act === 'project-key') {
      onInput(e);
      edited(); redraw();
    }
  }

  /** Field picker: the wrong type is rejected and the previous mapping kept (US-03 AC-2). */
  function onFieldPicked(el) {
    var role = el.getAttribute('data-role');
    var r = ROLES.filter(function (x) { return x.key === role; })[0];
    var f = J().fields.filter(function (x) { return x.id === el.value; })[0];
    if (!f) {
      cfg().fields[role] = null;
      view.fieldReject[role] = null;
    } else if (!typeOk(role, f)) {
      view.fieldReject[role] = 'Rejected: ' + f.name + ' is ' + fieldType(f).label + '; expected ' + r.expect;
    } else {
      cfg().fields[role] = toMapping(f);
      view.fieldReject[role] = null;
      if (role === 'team') {
        tab.loadTeams().then(function () { SCP.app.render(); });
      }
    }
    edited(); redraw();
  }

  /** Live typing: the project key and the member search. */
  function onInput(e) {
    var el = e.target;
    var act = el.getAttribute('data-act');
    if (act === 'project-key') {
      // Upper-case as typed; the stale state shows once the field is left (change).
      var pos = el.selectionStart;
      el.value = el.value.toUpperCase();
      if (pos !== null) { el.setSelectionRange(pos, pos); }
      view.keyInput = el.value.trim();
      view.projectError = null;
      var fetchBtn = SCP.state.root.querySelector('[data-act="fetch"]');
      if (fetchBtn) { fetchBtn.disabled = !view.keyInput || !SCP.app.connected(); }
    } else if (act === 'member-alloc') {
      // Live typing: Add follows the value without re-drawing the form (PRD v0.23).
      view.allocRaw = el.value;
      view.alloc = tab.allocOk(el.value);
      el.classList.toggle('is-invalid', view.alloc === null);
      var add = SCP.state.root.querySelector('[data-act="member-add"]');
      if (add) { add.disabled = !(SCP.app.connected() && !tab.isStale() && view.memberTeam && view.picked && view.location && view.alloc !== null); }
    } else if (act === 'member-q') {
      view.query = el.value;
      view.picked = null;
      view.memberError = null;
      clearTimeout(searchTimer);
      var text = el.value.trim();
      if (text.length < 2) {
        view.results = null;
        redraw();
        return;
      }
      searchTimer = setTimeout(function () { search(text); }, 250);
    }
  }

  function bind(body) {
    ui.bindSections(body);
    body.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.getAttribute('data-act') === 'project-key') {
        e.preventDefault();
        onInput(e);
        tab.fetchProject(view.keyInput);
      }
    });
    body.addEventListener('click', onClick);
    body.addEventListener('change', onChange);
    body.addEventListener('input', onInput);
  }
}(window.SCP = window.SCP || {}));
