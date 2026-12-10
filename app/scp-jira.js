/*
 * scp-jira.js — Sprint Capacity Planner · every Jira call (PRD Integration Points)
 *
 * Jira is read through Confluence's own link to Jira, the
 * same route as the Release Impact admin tool: Confluence lists its linked
 * Jira servers, and each call goes through the link proxy signed in as the
 * person using the page. No API token and no link ID are stored (FR-1).
 *   GET <ctx>/rest/jiraanywhere/1.0/servers                  linked Jira servers
 *   GET <ctx>/plugins/servlet/applinks/proxy?appId=<id>&path=<Jira REST path>
 * Read-only: nothing in this file writes to Jira.
 *
 * Optional setting in the macro body (scp-macro.html):
 *   SCP.settings.jiraServer  "" = the Jira this Confluence links to by default,
 *                            or the name, address or link id of another linked Jira
 */
(function (SCP) {
  'use strict';

  /** "https://jira.x///" -> "https://jira.x". A loop, not /\/+$/, which is slow on crafted input (Sonar ReDoS rule). */
  function trimSlashes(s) {
    var end = s.length;
    while (end > 0 && s.charAt(end - 1) === '/') { end -= 1; }
    return s.slice(0, end);
  }

  var jira = SCP.jira = {};

  function settings() {
    return SCP.settings || {};
  }

  function contextPath() {
    var m = document.querySelector('meta[name="ajs-context-path"]');
    return m ? m.getAttribute('content') || '' : '';
  }

  /** The linked Jira server in use: { id, name, url, authUrl }, once resolved. */
  jira.server = null;

  /* The proxy accepts either a relative path or Jira's full URL, depending on
     the Confluence version; remember the form that worked (as Release Impact does). */
  var absolutePath = false;

  /** Link to a ticket in Jira (US-08 AC-3). */
  jira.browseUrl = function (key) {
    if (!jira.server || !jira.server.url) { return '#'; }
    return trimSlashes(jira.server.url) + '/browse/' + encodeURIComponent(key);
  };

  /** Name of the linked Jira shown in Config messages: its host, else its link name, else "Jira". */
  jira.hostName = function () {
    var srv = jira.server;
    if (!srv) { return 'Jira'; }
    var m = /^[a-z]+:\/\/([^\/:]+)/i.exec(srv.url || '');
    return (m && m[1]) || srv.name || 'Jira';
  };

  /**
   * Error raised by every call. kind is one of:
   *   notSignedIn   not signed in to Confluence
   *   noLink        Confluence is not linked to Jira (or not to the configured one)
   *   proxyBlocked  Confluence refused to pass the call to Jira
   *   notAuthorised user has not allowed Confluence to use their Jira account (authUrl may be set)
   *   noPermission  403, or project hidden by missing Browse Projects
   *   notFound      404 on a Jira resource
   *   unreachable   network error or Jira/proxy down
   *   http          any other HTTP error
   *   pagingLimit   Jira stopped paging before the end of a list (FR-46)
   */
  function JiraError(kind, message, extra) {
    this.name = 'JiraError';
    this.kind = kind;
    this.message = message;
    this.status = extra && extra.status;
    this.authUrl = extra && extra.authUrl;
  }
  JiraError.prototype = Object.create(Error.prototype);
  jira.JiraError = JiraError;

  /** One HTTP GET; the body is parsed when it is JSON. */
  function raw(url) {
    return fetch(url, {
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { 'Accept': 'application/json' }
    }).then(function (res) {
      return res.text().then(function (text) {
        var body = text;
        var isJson = false;
        try { body = JSON.parse(text); isJson = true; } catch { /* not JSON */ }
        return { res: res, body: body, isJson: isJson };
      });
    }, function (e) {
      throw new JiraError('unreachable', 'Confluence could not be reached (' + (e && e.message || e) + ')');
    });
  }

  /**
   * Which Jira to use: settings.jiraServer if set, otherwise the Jira this
   * Confluence links to by default (selected / primary, else the first).
   */
  jira.resolveServer = function () {
    if (jira.server) { return Promise.resolve(jira.server); }
    return raw(contextPath() + '/rest/jiraanywhere/1.0/servers').then(function (r) {
      if (r.res.status === 401) { throw new JiraError('notSignedIn', 'You are not signed in to Confluence'); }
      if (!r.res.ok || !r.isJson) {
        throw new JiraError('noLink', 'Confluence did not list its Jira links (HTTP ' + r.res.status + ')', { status: r.res.status });
      }
      var list = Array.isArray(r.body) ? r.body : (r.body && r.body.servers) || [];
      if (!list.length) { throw new JiraError('noLink', 'This Confluence is not linked to any Jira'); }
      var want = trimSlashes(String(settings().jiraServer || '').trim().toLowerCase());
      var hit = null;
      if (want) {
        hit = list.filter(function (x) {
          return [x.id, x.name, x.url].some(function (v) { return trimSlashes(String(v || '').toLowerCase()) === want; });
        })[0];
        if (!hit) { throw new JiraError('noLink', 'No Jira link called "' + settings().jiraServer + '" (jiraServer in the macro)'); }
      } else {
        hit = list.filter(function (x) { return x.selected || x.primary; })[0] || list[0];
      }
      jira.server = { id: String(hit.id), name: hit.name || 'Jira', url: trimSlashes(String(hit.url || '')), authUrl: hit.authUrl || '' };
      return jira.server;
    });
  };

  /** "Allow access" address from a 401 answer, if Jira gave one (not the realm). */
  function readAuthUrl(r) {
    var h = r.res.headers.get('WWW-Authenticate') || '';
    var m = /oauth_authori[sz]ation_uri="([^"]+)"/i.exec(h);
    if (m) { return m[1]; }
    var b = r.body && typeof r.body === 'object' ? r.body : {};
    return b.authorisationURI || b.authorizationUri || b.authUrl || (jira.server && jira.server.authUrl) || null;
  }

  /** GET a Jira REST path (e.g. "/rest/api/2/myself") through Confluence's link proxy. */
  jira.get = function (path) {
    return jira.resolveServer().then(function (srv) {
      function viaProxy(p) {
        return contextPath() + '/plugins/servlet/applinks/proxy?appId=' + encodeURIComponent(srv.id) +
          '&path=' + encodeURIComponent(p);
      }
      return raw(viaProxy(absolutePath ? srv.url + path : path)).then(function (r) {
        // A non-JSON answer means the proxy did not reach Jira's REST API with
        // that form of path: try the other form once and keep it if it works.
        if (!r.isJson && r.res.status !== 401 && srv.url) {
          return raw(viaProxy(absolutePath ? path : srv.url + path)).then(function (r2) {
            if (r2.isJson || r2.res.status === 401) { absolutePath = !absolutePath; return r2; }
            return r;
          });
        }
        return r;
      });
    }).then(function (r) {
      var st = r.res.status;
      if (st === 401) {
        throw new JiraError('notAuthorised', 'Jira needs you to allow Confluence to use your Jira account', { status: 401, authUrl: readAuthUrl(r) });
      }
      if (st === 403 && !r.isJson) {
        throw new JiraError('proxyBlocked', 'Confluence refused to pass the call to Jira (HTTP 403)', { status: 403 });
      }
      // A 400 is Jira's own answer (e.g. "The board does not support sprints"), JSON or not.
      if (st === 400) {
        var bb = r.isJson && r.body ? r.body : {};
        var msg = (bb.errorMessages && bb.errorMessages.join(' ')) ||
          (typeof r.body === 'string' ? r.body.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200) : '');
        throw new JiraError('http', msg || 'Jira refused the request (HTTP 400)', { status: 400 });
      }
      if (st >= 500 || (!r.isJson && st !== 404)) {
        throw new JiraError('unreachable', 'Jira did not answer through Confluence (HTTP ' + st + ')', { status: st });
      }
      if (st === 403) { throw new JiraError('noPermission', 'Permission denied', { status: 403 }); }
      if (st === 404) { throw new JiraError('notFound', 'Not found', { status: 404 }); }
      if (!r.res.ok) {
        var b = r.body || {};
        throw new JiraError('http', (b.errorMessages && b.errorMessages.join(' ')) || 'Jira answered HTTP ' + st, { status: st });
      }
      return r.body;
    });
  };

  /** Read every page of an Agile API list ({ values, isLast }). */
  function getAllPages(path) {
    var all = [];
    var sep = path.indexOf('?') === -1 ? '?' : '&';
    function next(startAt, guard) {
      return jira.get(path + sep + 'startAt=' + startAt + '&maxResults=50').then(function (page) {
        var values = (page && page.values) || [];
        all = all.concat(values);
        if (page && page.isLast === false && values.length && guard < 40) {
          return next(startAt + values.length, guard + 1);
        }
        return all;
      });
    }
    return next(0, 0);
  }

  /* ------------------------------------------------------------------ */
  /* Endpoints                                                           */
  /* ------------------------------------------------------------------ */

  /** Test connection (FR-1). */
  jira.myself = function () {
    return jira.get('/rest/api/2/myself');
  };

  /** One project, with its issue types (FR-2, FR-3). */
  jira.project = function (key) {
    return jira.get('/rest/api/2/project/' + encodeURIComponent(key));
  };

  /** Boards of a project (FR-2). */
  jira.boards = function (projectKey) {
    return getAllPages('/rest/agile/1.0/board?projectKeyOrId=' + encodeURIComponent(projectKey));
  };

  /** Sprints with state, dates and goal (FR-2). */
  jira.sprints = function (boardId) {
    return getAllPages('/rest/agile/1.0/board/' + encodeURIComponent(boardId) + '/sprint?state=active,future,closed');
  };

  /** All fields with the custom flag and schema, for mapping (FR-4). */
  jira.fields = function () {
    return jira.get('/rest/api/2/field');
  };

  /** "customfield_11200" -> "cf[11200]" for JQL. Standard fields keep their id. */
  jira.jqlName = function (fieldId) {
    var m = /^customfield_(\d+)$/.exec(fieldId || '');
    return m ? 'cf[' + m[1] + ']' : fieldId;
  };

  /** A Team field value as text: select lists give { value }, other team fields { name } or { title }. */
  function teamText(v) {
    if (v === null || v === undefined) { return ''; }
    if (typeof v === 'string' || typeof v === 'number') { return String(v); }
    if (Array.isArray(v)) { return v.length ? teamText(v[0]) : ''; }
    return String(v.value || v.name || v.title || '');
  }
  jira.teamText = teamText;

  /**
   * Jira's own ID of a Team field value (PRD v0.16): the option ID of a select
   * list, or the team ID of a Team field. '' when Jira gives only text.
   */
  function teamId(v) {
    if (v === null || v === undefined || typeof v !== 'object') { return ''; }
    if (Array.isArray(v)) { return v.length ? teamId(v[0]) : ''; }
    return v.id !== undefined && v.id !== null ? String(v.id) : '';
  }
  jira.teamId = teamId;

  /** Names to Jira IDs of the teams found by the last teamValues call. */
  jira.teamIds = {};

  /* --- Reading progress (FR-46) ------------------------------------- */

  /** Lists of tickets being read now: id -> { n: read, total: Jira's count }. */
  var reading = {};
  var readingSeq = 0;

  function readStart() { readingSeq += 1; var id = 'r' + readingSeq; reading[id] = { n: 0, total: 0 }; return id; }
  function readStep(id, n, total) {
    if (!reading[id]) { return; }
    reading[id].n = n;
    reading[id].total = Math.max(total, n);
    if (jira.onProgress) { jira.onProgress(); }
  }
  function readEnd(id) { delete reading[id]; }

  function fmtCount(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /** "Reading tickets from Jira… n of N" while any list is read, else ''. */
  jira.readingText = function () {
    var n = 0;
    var total = 0;
    Object.keys(reading).forEach(function (k) { n += reading[k].n; total += reading[k].total; });
    if (!Object.keys(reading).length) { return ''; }
    return 'Reading tickets from Jira\u2026 ' + fmtCount(n) + (total ? ' of ' + fmtCount(total) : '');
  };

  /**
   * Teams of a project (FR-34): the distinct values of the Team field on the
   * project's open tickets. The field's own list holds every team in Jira, so
   * it is not used. Reads every ticket, the Team field only (FR-46): page by
   * page in order of ticket ID, each page starting after the last ID read, so
   * Jira's search limit (10,000 results by default) does not stop it.
   */
  jira.teamValues = function (teamFieldId, projectKey) {
    var cf = jira.jqlName(teamFieldId);
    var jql = 'project = ' + q(projectKey) + ' AND statusCategory != Done AND ' + cf + ' is not EMPTY';
    var seen = {};
    var teams = [];
    var rid = readStart();
    var total = 0;
    jira.teamIds = {};
    function next(lastId, read) {
      var pageJql = jql + (lastId ? ' AND id > ' + lastId : '') + ' ORDER BY id ASC';
      var path = '/rest/api/2/search?jql=' + encodeURIComponent(pageJql) + '&fields=' + encodeURIComponent(teamFieldId) +
        '&startAt=0&maxResults=1000';
      return jira.get(path).then(function (r) {
        var issues = (r && r.issues) || [];
        var left = (r && r.total) || 0;
        if (!lastId) { total = left; }
        issues.forEach(function (i) {
          var v = (i.fields || {})[teamFieldId];
          var t = teamText(v).trim();
          if (t && !seen[t]) { seen[t] = true; teams.push(t); }
          if (t && !jira.teamIds[t] && teamId(v)) { jira.teamIds[t] = teamId(v); }
        });
        read += issues.length;
        readStep(rid, read, total);
        var last = issues.length ? issues[issues.length - 1].id : null;
        if (left > issues.length) {
          if (issues.length && last) { return next(last, read); }
          // Jira gave an empty page before the end: a part of the teams is never used (FR-46).
          readEnd(rid);
          throw new JiraError('pagingLimit', 'Jira stopped after ' + fmtCount(read) + ' of ' + fmtCount(total) +
            ' tickets while reading the Team values. Fetch from Jira again', { status: 0 });
        }
        readEnd(rid);
        return teams.sort(function (a, b) { return a.localeCompare(b); });
      }, function (err) { readEnd(rid); throw err; });
    }
    return next(null, 0);
  };

  /**
   * Releases to plan (FR-33, PRD v0.28): every release not released and not
   * archived, overdue ones too; oldest first, undated last.
   */
  jira.releases = function (projectKey) {
    return jira.get('/rest/api/2/project/' + encodeURIComponent(projectKey) + '/versions').then(function (list) {
      return (list || []).filter(function (v) {
        return !v.released && !v.archived;
      }).map(function (v) {
        return { id: String(v.id), name: v.name, date: v.releaseDate || '' };
      }).sort(function (a, b) {
        if (a.date && b.date) { return a.date < b.date ? -1 : (a.date > b.date ? 1 : a.name.localeCompare(b.name)); }
        if (a.date || b.date) { return a.date ? -1 : 1; }
        return a.name.localeCompare(b.name);
      });
    });
  };

  /** Jira users matching a username (employee code) or a name (FR-34). */
  jira.userSearch = function (text) {
    return jira.get('/rest/api/2/user/search?username=' + encodeURIComponent(text) + '&maxResults=10').then(function (list) {
      return (list || []).filter(function (u) { return u.active !== false; }).map(function (u) {
        return { id: u.name || u.key, name: u.displayName || u.name };
      });
    });
  };

  /** One sprint: name, state, dates, goal (FR-10, FR-12 reload). */
  jira.sprint = function (sprintId) {
    return jira.get('/rest/agile/1.0/sprint/' + encodeURIComponent(sprintId));
  };

  /** JQL string value in double quotes. */
  function q(v) {
    return '"' + String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
  }

  /**
   * Tickets of a sprint, of the ticked issue types and the planned team
   * (Integration Points). Resolves the raw Jira issues.
   */
  /** JQL of the sprint's tickets, as sent and as shown under the sprint table (FR-40). */
  /** Issue types and team, shared by the sprint and backlog JQL. */
  function baseJql(config, team) {
    var f = config.fields;
    var jql = 'issuetype in (' + config.jira.issueTypes.map(q).join(',') + ')';
    if (f.team && team) { jql += ' AND ' + jira.jqlName(f.team.id) + ' = ' + jira.teamJqlValue(config, team); }
    return jql;
  }

  /** Statuses left out of the sprint and the backlog (PRD v0.21). */
  jira.EXCLUDED_STATUSES = ['UAT', 'Ready for Deployment', 'Done', 'Closed', 'Cancelled', 'On Hold'];
  function statusJql() {
    return 'status not in (' + jira.EXCLUDED_STATUSES.map(q).join(',') + ')';
  }

  /** Sprint tickets that are not in one of the excluded statuses. */
  jira.sprintJql = function (config, team) {
    return baseJql(config, team) + ' AND ' + statusJql();
  };

  /**
   * The Team value in JQL (PRD v0.16): Jira's ID of the team, as saved with the
   * team in the config or found by the last fetch; the name in quotes only
   * when Jira has given no ID.
   */
  jira.teamJqlValue = function (config, team) {
    var saved = (config.teams || []).filter(function (t) { return t.name === team; })[0];
    var id = (saved && saved.jiraId) || jira.teamIds[team] || '';
    if (!id) { return q(team); }
    return /^\d+$/.test(id) ? id : q(id);
  };

  jira.sprintIssues = function (sprintId, config, team) {
    var jql = jira.sprintJql(config, team);
    var base = '/rest/agile/1.0/sprint/' + encodeURIComponent(sprintId) + '/issue?jql=' + encodeURIComponent(jql) +
      '&fields=' + encodeURIComponent(wantedFields(config).join(','));
    return allIssues(base);
  };

  /** Fields the planner reads from a ticket (Data Requirements). */
  function wantedFields(config) {
    var f = config.fields;
    var wanted = ['summary', 'issuetype', 'fixVersions', 'sprint'];
    ['dev', 'ba', 'sp', 'team'].forEach(function (k) { if (f[k]) { wanted.push(f[k].id); } });
    return wanted;
  }

  /**
   * Every issue of an Agile issue list ({ issues, total }), 100 at a time, to
   * the end (FR-46). When Jira stops paging before the end (its search limit,
   * 10,000 by default), the whole list fails: a part of it is never used.
   */
  function allIssues(base) {
    var all = [];
    var total = 0;
    var rid = readStart();
    function limit(status) {
      readEnd(rid);
      return new JiraError('pagingLimit', 'Jira stopped after ' + fmtCount(all.length) + ' of ' + fmtCount(total) + ' tickets' +
        (status ? ' (HTTP ' + status + ')' : '') + '; Jira pages through at most 10,000 by default. ' +
        'Narrow the list with the release or the issue types in 1 \u00b7 JIRA Mapping', { status: status || 0 });
    }
    function next(startAt) {
      return jira.get(base + '&startAt=' + startAt + '&maxResults=100').then(function (r) {
        var issues = (r && r.issues) || [];
        total = Math.max(total, (r && r.total) || 0);
        all = all.concat(issues);
        readStep(rid, all.length, total);
        if (all.length < total) {
          if (!issues.length) { throw limit(0); }
          return next(all.length);
        }
        readEnd(rid);
        return all;
      }, function (err) {
        if (err && err.kind === 'pagingLimit') { throw err; }
        if (startAt > 0 && err && err.status >= 500) { throw limit(err.status); }
        readEnd(rid);
        throw err;
      });
    }
    return next(0);
  }

  /**
   * Backlog of one board (FR-36): tickets of the chosen issue types, team and
   * release that are not done. Tickets in a sprint are included; the caller
   * leaves out those of the planned sprint and shows the others' sprint.
   */
  /** JQL of one board's backlog, as sent and as shown under the backlog table (FR-40). */
  jira.boardJql = function (config, team) {
    var jql = baseJql(config, team);
    if (config.jira.release) { jql += ' AND fixVersion = ' + String(Number(config.jira.release.id) || q(config.jira.release.id)); }
    return jql + ' AND ' + statusJql();
  };

  jira.boardIssues = function (boardId, config, team) {
    var jql = jira.boardJql(config, team);
    var base = '/rest/agile/1.0/board/' + encodeURIComponent(boardId) + '/issue?jql=' + encodeURIComponent(jql) +
      '&fields=' + encodeURIComponent(wantedFields(config).join(','));
    return allIssues(base);
  };

  /** People of a user-picker value (single or multi) as [{ id, name }]. */
  function people(v) {
    var list = Array.isArray(v) ? v : (v ? [v] : []);
    return list.map(function (u) {
      return { id: u.name || u.key || u.accountId || u.displayName, name: u.displayName || u.name };
    });
  }

  /**
   * Raw Jira issue -> the ticket fields the plan stores (key, summary, type,
   * SP, Dev and BA people, releases, sprint). Nothing else of the ticket is kept (Data Requirements).
   */
  jira.toTicket = function (issue, config) {
    var f = issue.fields || {};
    var m = config.fields;
    var sp = m.sp ? f[m.sp.id] : null;
    var sprint = Array.isArray(f.sprint) ? f.sprint[f.sprint.length - 1] : f.sprint;
    return {
      key: issue.key,
      summary: f.summary || '',
      type: f.issuetype ? f.issuetype.name : '',
      sp: (sp === null || sp === undefined || sp === '') ? null : Number(sp),
      dev: m.dev ? people(f[m.dev.id]) : [],
      ba: m.ba ? people(f[m.ba.id]) : [],
      // Releases (fix versions) of the ticket (FR-37) and the sprint it sits in (FR-36).
      release: (f.fixVersions || []).map(function (v) { return { id: String(v.id), name: v.name }; }),
      sprint: sprint && sprint.id ? { id: sprint.id, name: sprint.name || '', state: sprint.state || '' } : null
    };
  };

  /**
   * Test connection (US-01, FR-1): the link and the user only, no project.
   * Resolves { user } or rejects with a JiraError.
   */
  jira.testConnection = function () {
    return jira.myself().then(function (me) {
      return { user: me && (me.displayName || me.name) };
    });
  };

  /**
   * Project check for Fetch from Jira (US-02, FR-2). Jira answers 404 both for
   * a key that does not exist and for one the user cannot browse, so both
   * become kind 'projectNotReadable'.
   */
  jira.checkProject = function (key) {
    return jira.project(key).catch(function (err) {
      if (err.kind === 'notFound' || err.kind === 'noPermission') {
        var e = new JiraError('projectNotReadable', key + ' was not found, or you lack the Browse Projects permission on it', { status: err.status });
        e.projectKey = key;
        throw e;
      }
      throw err;
    });
  };
}(window.SCP = window.SCP || {}));
