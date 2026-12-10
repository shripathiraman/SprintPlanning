/*
 * scp-publish.js — Sprint Capacity Planner · Publish to team (FR-29, US-23, US-24)
 *   and the summary email after Publish (FR-42 to FR-45, US-33)
 *
 * Publish makes the plan readable by the whole team without exposing leave:
 *
 *   1. The team's parent page "Sprint plans - <Squad>" (one per team) is found by the page ID stored
 *      in the config, or by its title; the first Publish creates it next to
 *      the planning page.
 *   2. The read-only viewer (scp-view.css, scp-view.js) is written to that
 *      parent page on every Publish, so every sprint page shows the current
 *      viewer and the viewer never sits on the restricted planning page
 *      (File Structure).
 *   3. The sprint page "<Sprint name> - <Squad>" is created under the parent,
 *      or updated when this plan published it before; its body is the small
 *      HTML macro that loads the viewer from the parent page.
 *   4. The snapshot scp-snapshot.json is put on the sprint page. It holds
 *      the verdict, load and net capacity per person, the Capacity Planning
 *      figures (net, work assigned, remaining), the sprint table of Tab 2 and
 *      the Planning Calendar (PRD v0.23). On the calendar every leave is a
 *      neutral "Away" block: no leave type, availability % or note is
 *      published; office holidays keep their name (US-23 AC-3).
 *
 * A page that already has the sprint page's title but was not created by this
 * plan is never overwritten: Publish stops, or uses "(plan)" after the title
 * when the SM agrees (Edge Cases).
 */
(function (SCP) {
  'use strict';

  var publish = SCP.publish = {};
  var ui = SCP.ui = SCP.ui || {};

  function S() { return SCP.state; }

  /* ------------------------------------------------------------------ */
  /* Titles                                                              */
  /* ------------------------------------------------------------------ */

  publish.squad = function () {
    return (SCP.app.planTeam() || '').trim();
  };

  publish.parentTitle = function () {
    return 'Sprint plans - ' + publish.squad();
  };

  publish.sprintTitle = function (plan) {
    return plan.sprint.name + ' - ' + publish.squad();
  };

  /* ------------------------------------------------------------------ */
  /* Snapshot: leave only as "Away", no availability % or notes (v0.23) */
  /* ------------------------------------------------------------------ */

  /**
   * What the sprint page shows. Built from the same calendar as Tab 5, so the
   * published numbers are the planner's numbers.
   */
  publish.snapshot = function (plan, config, who, when) {
    var calc = SCP.calc;
    var cal = calc.planCalendar(plan, config);
    var v = SCP.tabs.calendar.verdictText(cal);
    function round(n) { return calc.round1(n); }
    var counted = SCP.calc.planTickets(plan);
    var sp = counted.reduce(function (s, t) { return s + (ui.isNum(t.sp) ? t.sp : 0); }, 0);
    return {
      schemaVersion: 2,
      squad: publish.squad(),
      sprint: { id: plan.sprint.id, name: plan.sprint.name, goal: plan.sprint.goal || '', start: plan.sprint.start, end: plan.sprint.end, workingDays: cal.W },
      publishedBy: who,
      publishedAt: when,
      thresholds: { under: config.thresholds.under, over: config.thresholds.over },
      verdict: { status: cal.verdict.status, title: v.title, detail: v.detail },
      totals: {
        planned: round(cal.planned), net: round(cal.capacity.totals.net), tickets: counted.length, sp: sp,
        dev: { load: round(cal.roles.dev.load), net: round(cal.roles.dev.net) },
        ba: { load: round(cal.roles.ba.load), net: round(cal.roles.ba.net) }
      },
      people: cal.rows.map(function (r) {
        return {
          name: r.resource.name, role: r.resource.role, load: round(r.load), net: round(r.net),
          pct: isFinite(r.pct) ? Math.round(r.pct) : null,
          cards: r.cards.map(function (k) { return { key: k.key, role: k.role, md: round(k.md) }; })
        };
      }),
      unassigned: {
        md: round(cal.unassigned.reduce(function (s, k) { return s + k.md; }, 0)),
        cards: cal.unassigned.map(function (k) { return { key: k.key, role: k.role, md: round(k.md), noSp: k.role === 'none' }; })
      },
      jiraUrl: SCP.jira && SCP.jira.server && SCP.jira.server.url ? String(SCP.jira.server.url).replace(/\/+$/, '') : '',
      capacity: capacityPart(cal.capacity, config),
      calendar: calendarPart(cal),
      tickets: ticketsPart(plan, config)
    };
  };

  /** Tab 4 as published (PRD v0.23): net, work assigned, remaining, per person and per role. */
  function capacityPart(cap, config) {
    var calc = SCP.calc;
    var t = cap.totals;
    function r1(n) { return calc.round1(n); }
    function loc(id) {
      var l = (config.locations || []).filter(function (x) { return x.id === id; })[0];
      return l ? l.name : '';
    }
    return {
      net: r1(t.net), assigned: r1(t.planned), remaining: r1(t.remaining), unassigned: r1(t.unassigned),
      assignedPct: t.plannedPct === null ? null : Math.round(t.plannedPct),
      dev: { net: r1(t.dev), assigned: r1(t.plannedDev), remaining: r1(t.remainingDev) },
      ba: { net: r1(t.ba), assigned: r1(t.plannedBa), remaining: r1(t.remainingBa) },
      // Team totals only: no person's own leave or availability (FR-28).
      excludes: { holidays: r1(t.holidays), leave: r1(t.leave), ceremonyPct: config.ceremonyPct, ceremonies: r1(t.ceremonies), availability: r1(t.availabilityLoss) },
      people: cap.rows.map(function (c) {
        return { name: c.resource.name, role: c.resource.role, location: loc(c.resource.location),
          net: r1(c.net || 0), assigned: r1(c.planned), pct: c.plannedPct === null ? null : Math.round(c.plannedPct), remaining: r1(c.remaining) };
      })
    };
  }

  /** Tab 5 as published: cards in days, office holidays by name, every leave as "Away" (PRD v0.23, option a). */
  function calendarPart(cal) {
    var calc = SCP.calc;
    function r2(n) { return Math.round(n * 100) / 100; }
    function parts(k) { return k.parts.map(function (p) { return { s: r2(p.s), e: r2(p.e) }; }); }
    return {
      W: cal.W, dates: cal.dates,
      rows: cal.rows.map(function (r) {
        return {
          name: r.resource.name, role: r.resource.role, load: calc.round1(r.load), net: calc.round1(r.net),
          pct: isFinite(r.pct) ? Math.round(r.pct) : null, done: r.done === null ? null : r.doneIndex,
          away: r.absences.map(function (a) {
            return { s: r2(a.s), e: r2(a.e), kind: a.kind === 'hol' ? 'hol' : 'away', label: a.kind === 'hol' ? a.label : 'Away' };
          }),
          cards: r.cards.map(function (k) { return { key: k.key, role: k.role, md: calc.round1(k.md), parts: parts(k) }; })
        };
      }),
      unassigned: cal.unassigned.map(function (k) { return { key: k.key, role: k.role, md: calc.round1(k.md), parts: parts(k) }; })
    };
  }

  /** Tab 2's sprint table as published, with the plan's markers (PRD v0.23). */
  function ticketsPart(plan, config) {
    var calc = SCP.calc;
    function nameOf(list, id) {
      var x = (list || []).filter(function (p) { return p.id === id; })[0];
      return x ? x.name : (id || null);
    }
    function mark(t, role) {
      if (!t.inPlan || !t.inPlan[role]) { return null; }
      return t.changed && t.changed[role] !== undefined ? 'changed' : 'set';
    }
    return calc.planTickets(plan).map(function (t) {
      var m = calc.ticketMd(t, config);
      return {
        key: t.key, summary: t.summary || '', type: t.type || '',
        release: (t.release || []).map(function (x) { return x.name; }).join(', '),
        dev: m.devPerson ? nameOf(t.dev, m.devPerson) : null, ba: m.baPerson ? nameOf(t.ba, m.baPerson) : null,
        sp: typeof t.sp === 'number' ? t.sp : null,
        total: calc.round1(m.total), devMd: calc.round1(m.dev), baMd: calc.round1(m.ba),
        flags: m.flags, moved: !!t.moved, marks: { dev: mark(t, 'dev'), ba: mark(t, 'ba'), sp: mark(t, 'sp') }
      };
    });
  }

  /* ------------------------------------------------------------------ */
  /* Viewer written to the parent page (scp-view.js, scp-view.css)       */
  /* ------------------------------------------------------------------ */

  /**
   * The read-only viewer. It runs on each sprint page (never here): reads the
   * page's scp-snapshot.json and draws it. It must not use anything from the
   * planner, because only its own source text is published.
   */
  function viewer() {
    'use strict';
    var root = document.getElementById('scp-view');
    if (!root) { return; }
    var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var STATUS = { feasible: 'Feasible', atRisk: 'At risk', notFeasible: 'Not feasible' };
    var SCALE = 130;                       // a bar's full width is 130% of net capacity; a line marks 100%

    function meta(name) {
      var m = document.querySelector('meta[name="' + name + '"]');
      return m ? m.getAttribute('content') || '' : '';
    }
    function esc(s) {
      return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }
    function f1(n) { return (Math.round(n * 10 + 1e-9) / 10).toFixed(1); }
    function day(iso) {
      var d = new Date(iso + 'T00:00:00Z');
      return { dow: DOW[d.getUTCDay()], n: d.getUTCDate(), m: MON[d.getUTCMonth()], y: d.getUTCFullYear() };
    }
    function range(a, b) {
      var x = day(a);
      var y = day(b);
      return x.dow + ' ' + x.n + (x.m !== y.m || x.y !== y.y ? ' ' + x.m : '') + (x.y !== y.y ? ' ' + x.y : '') +
        ' – ' + y.dow + ' ' + y.n + ' ' + y.m + ' ' + y.y;
    }
    function when(iso) {
      var d = new Date(iso);
      if (isNaN(d.getTime())) { return ''; }
      return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear() + ', ' +
        ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    }
    function loadClass(pct, t) {
      if (pct === null) { return 'over'; }
      return pct > t.over ? 'over' : (pct < t.under ? 'under' : 'ok');
    }
    function chip(c) {
      return '<span class="scpv-chip scpv-chip--' + esc(c.role) + '">' + esc(c.key) + ' · ' + (c.noSp ? 'no SP' : f1(c.md)) + '</span>';
    }
    function mark() {
      return '<div class="scpv-mark" style="left:' + (100 / SCALE * 100).toFixed(1) + '%"></div>';
    }

    function remText(x) { return x < 0 ? 'Over by ' + f1(-x) : f1(x); }
    function link(base, key) {
      return base ? '<a href="' + esc(base + '/browse/' + encodeURIComponent(key)) + '" target="_blank" rel="noopener">' + esc(key) + '</a>' : esc(key);
    }
    var FLAGS = { noSp: 'no Story Points', outside: 'SP outside bands', noDev: 'no Contributor', noBa: 'no Backup Assignee' };

    /** Tab 4 as on the planner (PRD v0.23): net, work assigned, remaining. */
    function capacityHtml(c) {
      if (!c) { return ''; }
      var over = c.remaining < 0;
      var x = c.excludes;
      var rows = c.people.map(function (p) {
        return '<tr data-person="' + esc(p.name) + '"><th scope="row">' + esc(p.name) + '</th><td>' + esc(p.role) + '</td><td>' + esc(p.location) + '</td>' +
          '<td class="num"><b>' + f1(p.net) + '</b></td><td class="num">' + f1(p.assigned) + (p.pct === null ? '' : ' · ' + p.pct + '%') + '</td>' +
          '<td class="num' + (p.remaining < 0 ? ' scpv-over' : '') + '" data-col="remaining">' + remText(p.remaining) + '</td></tr>';
      }).join('');
      if (c.unassigned > 0) {
        rows += '<tr class="scpv-muted"><th scope="row"><i>Not yet on a person</i></th><td></td><td></td><td class="num">—</td><td class="num">' + f1(c.unassigned) + '</td><td class="num">—</td></tr>';
      }
      function role(name, r) {
        return '<div class="scpv-role" data-role="' + name + '"><b>' + name + '</b><span><small>Net</small>' + f1(r.net) + '</span><span><small>Assigned</small>' + f1(r.assigned) +
          '</span><span' + (r.remaining < 0 ? ' class="scpv-over"' : '') + '><small>Remaining</small>' + remText(r.remaining) + '</span></div>';
      }
      return '<div class="scpv-card" data-test="view-capacity"><div class="scpv-card__head"><h2>Capacity</h2><span>Out of net capacity: work assigned and capacity remaining, in MD</span></div>' +
        '<div class="scpv-tiles">' +
        '<div class="scpv-tile"><span>Net capacity</span><b>' + f1(c.net) + ' MD</b><small>Dev ' + f1(c.dev.net) + ' · BA ' + f1(c.ba.net) + '</small></div>' +
        '<div class="scpv-tile"><span>Work assigned</span><b>' + f1(c.assigned) + ' MD</b><small>' +
          (c.unassigned > 0 ? f1(c.unassigned) + ' MD not yet on a person' : 'all on a person') + '</small></div>' +
        '<div class="scpv-tile scpv-tile--rem' + (over ? ' scpv-tile--over' : '') + '" data-test="view-remaining"><span>Remaining capacity</span><b>' + remText(c.remaining) + ' MD</b><small>Dev ' +
          remText(c.dev.remaining) + ' · BA ' + remText(c.ba.remaining) + '</small></div></div>' +
        '<p class="scpv-note" data-test="view-excludes">Net capacity already excludes: office holidays ' + f1(x.holidays) + ' · time away ' + f1(x.leave) +
          ' · ceremonies ' + esc(x.ceremonyPct) + '% ' + f1(x.ceremonies) + ' · availability ' + f1(x.availability) + ' MD.</p>' +
        '<div class="scpv-scroll"><table class="scpv-table" data-test="view-captable"><thead><tr><th>Resource</th><th>Role</th><th>Location</th><th class="num">Net MD</th><th class="num">Work assigned</th><th class="num">Remaining</th></tr></thead>' +
        '<tbody>' + rows + '</tbody><tfoot><tr><th scope="row" colspan="3">Sprint total</th><td class="num">' + f1(c.net) + '</td><td class="num">' + f1(c.assigned) +
        (c.assignedPct === null ? '' : ' · ' + c.assignedPct + '%') + '</td><td class="num' + (over ? ' scpv-over' : '') + '">' + remText(c.remaining) + '</td></tr></tfoot></table></div>' +
        '<div class="scpv-roles">' + role('Dev', c.dev) + role('BA', c.ba) + '</div></div>';
    }

    /** Tab 5, read-only: cards in days; leave shown only as "Away" (PRD v0.23). */
    function calendarHtml(c, base) {
      if (!c) { return ''; }
      var N = c.dates.length;
      function pos(a, b) { return 'left:' + (a / N * 100).toFixed(3) + '%;width:' + ((b - a) / N * 100).toFixed(3) + '%'; }
      function cards(list) {
        return list.map(function (k) {
          return k.parts.map(function (p, i) {
            var tag = k.role === 'none' ? 'no SP' : k.role.toUpperCase() + ' · ' + f1(k.md) + (k.parts.length > 1 ? ' · ' + (i + 1) + '/' + k.parts.length : '');
            var inner = '<b>' + esc(k.key) + '</b><span>' + esc(tag) + '</span>';
            var href = base ? ' href="' + esc(base + '/browse/' + encodeURIComponent(k.key)) + '" target="_blank" rel="noopener"' : '';
            return '<a class="scpv-cal__card scpv-cal__card--' + esc(k.role) + '"' + href + ' style="' + pos(p.s, p.e) + '" title="' + esc(k.key + ' · ' + tag) + '" data-card="' + esc(k.key + '|' + k.role) + '">' + inner + '</a>';
          }).join('');
        }).join('');
      }
      var head = c.dates.map(function (d, i) {
        var x = day(d);
        return '<div class="scpv-cal__day' + (i >= c.W ? ' is-after' : '') + '"><span>' + x.dow + '</span><b>' + x.n + '</b></div>';
      }).join('');
      var endLine = '<div class="scpv-cal__end" style="left:' + (c.W / N * 100).toFixed(3) + '%"></div>';
      var rows = c.rows.map(function (r) {
        var away = r.away.map(function (a) {
          return '<div class="scpv-cal__shade scpv-cal__shade--' + a.kind + '" style="' + pos(a.s, a.e) + '" data-test="view-' + a.kind + '">' + esc(a.label) + '</div>';
        }).join('');
        return '<div class="scpv-cal__row" data-lane="' + esc(r.name) + '"><div class="scpv-cal__who"><b>' + esc(r.name) + '</b><span>' + esc(r.role) + ' · ' + f1(r.load) + ' / ' + f1(r.net) + '</span></div>' +
          '<div class="scpv-cal__lane">' + away + endLine + cards(r.cards) + '</div></div>';
      }).join('');
      if (c.unassigned.length) {
        rows += '<div class="scpv-cal__row" data-lane=""><div class="scpv-cal__who"><b>Unassigned</b><span>' + c.unassigned.length + ' card' + (c.unassigned.length === 1 ? '' : 's') + '</span></div>' +
          '<div class="scpv-cal__lane">' + endLine + cards(c.unassigned) + '</div></div>';
      }
      return '<div class="scpv-card" data-test="view-calendar"><div class="scpv-card__head"><h2>Planning calendar</h2><span>Cards drawn in days at each person’s rate · “Away” marks a day off, without the reason · click a card to open the ticket</span></div>' +
        '<div class="scpv-scroll"><div class="scpv-cal" style="min-width:' + (170 + N * 46) + 'px">' +
        '<div class="scpv-cal__row scpv-cal__row--head"><div class="scpv-cal__who"></div><div class="scpv-cal__lane scpv-cal__days" style="grid-template-columns:repeat(' + N + ',1fr)">' + head + endLine + '</div></div>' +
        rows + '</div></div></div>';
    }

    /** Tab 2's sprint table, read-only, with the plan's markers (PRD v0.23). */
    function ticketsHtml(list, base) {
      if (!list) { return ''; }
      var sp = 0, tot = 0, dev = 0, ba = 0, flagged = 0;
      var rows = list.map(function (t) {
        sp += t.sp || 0; tot += t.total; dev += t.devMd; ba += t.baMd; if (t.flags.length) { flagged++; }
        function who(name, mk, miss) {
          return (name ? esc(name) : '<span class="scpv-over">Missing</span>') + (mk ? ' <span class="scpv-tag">' + (mk === 'changed' ? 'changed in plan' : 'set in plan') + '</span>' : '');
        }
        return '<tr data-key="' + esc(t.key) + '"' + (t.flags.length ? ' class="scpv-flagged"' : '') + '><td>' + link(base, t.key) + '</td>' +
          '<td>' + esc(t.summary) + (t.moved ? ' <span class="scpv-tag" data-test="view-moved">moved in plan</span>' : '') +
          (t.flags.length ? '<div class="scpv-flags">' + t.flags.map(function (f) { return esc(FLAGS[f] || f); }).join(' · ') + '</div>' : '') + '</td>' +
          '<td>' + esc(t.type) + '</td><td>' + (t.release ? esc(t.release) : '<span class="scpv-muted">No release</span>') + '</td>' +
          '<td>' + who(t.dev, t.marks.dev) + '</td><td>' + who(t.ba, t.marks.ba) + '</td>' +
          '<td class="num">' + (t.sp === null ? '<span class="scpv-over">—</span>' : esc(t.sp)) + (t.marks.sp ? ' <span class="scpv-tag">' + (t.marks.sp === 'changed' ? 'changed in plan' : 'set in plan') + '</span>' : '') + '</td>' +
          '<td class="num"><b>' + f1(t.total) + '</b></td><td class="num scpv-dev">' + f1(t.devMd) + '</td><td class="num scpv-ba">' + f1(t.baMd) + '</td></tr>';
      }).join('');
      return '<div class="scpv-card" data-test="view-tickets"><div class="scpv-card__head"><h2>Sprint tickets</h2><span>As planned: values marked “in plan” are not in Jira yet</span></div>' +
        '<div class="scpv-scroll"><table class="scpv-table scpv-table--tickets"><thead><tr><th>Ticket</th><th>Summary</th><th>Type</th><th>Release</th><th>Contributor (Dev)</th><th>Backup Assignee (BA)</th>' +
        '<th class="num">SP</th><th class="num">Total MD</th><th class="num">Dev MD</th><th class="num">BA MD</th></tr></thead><tbody>' + rows + '</tbody>' +
        '<tfoot><tr><th scope="row">Total</th><td colspan="5">' + list.length + ' tickets · ' + flagged + ' flagged</td><td class="num">' + sp + '</td><td class="num">' + f1(tot) +
        '</td><td class="num">' + f1(dev) + '</td><td class="num">' + f1(ba) + '</td></tr></tfoot></table></div></div>';
    }

    function draw(s) {
      var t = s.totals;
      var v = s.verdict;
      var line = v.title.split(' — ')[1] || '';
      line = line ? line.charAt(0).toUpperCase() + line.slice(1) : '';
      var rows = s.people.map(function (p) {
        var cls = loadClass(p.pct, s.thresholds);
        var w = p.pct === null ? 100 : Math.min(100, p.pct / SCALE * 100);
        return '<div class="scpv-row" data-person="' + esc(p.name) + '">' +
          '<div class="scpv-who"><b>' + esc(p.name) + '</b><span>' + esc(p.role) + '</span></div>' +
          '<div class="scpv-mid"><div class="scpv-track"><div class="scpv-fill scpv-fill--' + cls + '" style="width:' + w.toFixed(1) + '%"></div>' + mark() + '</div>' +
          '<div class="scpv-chips">' + p.cards.map(chip).join('') + '</div></div>' +
          '<span class="scpv-badge scpv-badge--' + cls + '" data-test="view-load">' + f1(p.load) + ' / ' + f1(p.net) +
          (p.pct === null ? '' : ' · ' + p.pct + '%') + '</span></div>';
      }).join('');
      var u = s.unassigned;
      if (u.cards.length) {
        rows += '<div class="scpv-row" data-person="">' +
          '<div class="scpv-who"><b>Unassigned</b><span>' + u.cards.length + (u.cards.length === 1 ? ' card' : ' cards') + '</span></div>' +
          '<div class="scpv-mid"><div class="scpv-track">' + mark() + '</div>' +
          '<div class="scpv-chips">' + u.cards.map(chip).join('') + '</div></div>' +
          '<span class="scpv-badge" data-test="view-load">' + f1(u.md) + ' MD</span></div>';
      }
      root.innerHTML =
        '<div class="scpv">' +
        '<div class="scpv-ro">Read-only · visible to everyone who can view this page</div>' +
        '<div class="scpv-sub" data-test="view-sub">' + esc(range(s.sprint.start, s.sprint.end) + ' · ' + s.sprint.workingDays + ' working days' +
          (s.sprint.goal ? ' · Goal: ' + s.sprint.goal : '')) + '</div>' +
        '<div class="scpv-pub" data-test="view-published">Snapshot published by ' + esc(s.publishedBy || 'the Scrum Master') + ' on ' +
          esc(when(s.publishedAt)) + ' · republishing updates this page</div>' +
        '<div class="scpv-verdict scpv-verdict--' + esc(v.status) + '" data-test="view-verdict" data-status="' + esc(v.status) + '">' +
        '<div class="scpv-verdict__text"><b>' + esc(STATUS[v.status] || v.status) + '</b><span>' +
          esc(line + (line && v.detail ? '. ' : '') + v.detail) + '</span></div>' +
        '<div class="scpv-figs"><div><span>Planned</span><b>' + f1(t.planned) + ' MD</b></div>' +
        '<div><span>Net capacity</span><b>' + f1(t.net) + ' MD</b></div>' +
        '<div><span>Tickets · SP</span><b>' + t.tickets + ' · ' + t.sp + '</b></div></div></div>' +
        capacityHtml(s.capacity) +
        '<div class="scpv-card" data-test="view-load-card"><div class="scpv-card__head"><h2>Load per person</h2><span>Load / net capacity in MD · line marks 100%</span></div>' +
        rows + '</div>' +
        calendarHtml(s.calendar, s.jiraUrl) +
        ticketsHtml(s.tickets, s.jiraUrl) +
        '<p class="scpv-foot">This page holds a snapshot only. On the calendar a day off shows as “Away”, without the reason; leave types and dates, availability % and notes stay on the restricted planning page.</p>' +
        '</div>';
    }

    function fail(msg) {
      root.innerHTML = '<p class="scpv-error">Sprint plan: ' + esc(msg) + '</p>';
    }

    var ctx = meta('ajs-context-path');
    var pageId = meta('ajs-page-id');
    fetch(ctx + '/rest/api/content/' + encodeURIComponent(pageId) + '/child/attachment?filename=scp-snapshot.json', {
      credentials: 'same-origin', cache: 'no-store', headers: { 'Accept': 'application/json' }
    }).then(function (res) {
      if (!res.ok) { throw new Error('could not read this page’s attachments (HTTP ' + res.status + ')'); }
      return res.json();
    }).then(function (body) {
      var att = body && body.results && body.results[0];
      if (!att) { throw new Error('scp-snapshot.json is not attached to this page. Publish the plan again'); }
      return fetch(ctx + att._links.download, { credentials: 'same-origin', cache: 'no-store' });
    }).then(function (res) {
      if (!res.ok) { throw new Error('could not download the snapshot (HTTP ' + res.status + ')'); }
      return res.json();
    }).then(draw, function (err) { fail(err.message); });
  }

  /** scp-view.js as it is written to the parent page. */
  publish.viewerJs = function () {
    return '/*\n * scp-view.js — Sprint Capacity Planner · read-only viewer for the sprint pages.\n' +
      ' * Written to this page by Publish; every sprint page below loads it.\n' +
      ' * Do not edit it here: the next Publish replaces it.\n */\n(' + viewer.toString() + '());\n';
  };

  /** scp-view.css as it is written to the parent page. */
  publish.viewerCss = function () {
    return [
      '/* scp-view.css — Sprint Capacity Planner · read-only viewer. Written by Publish; do not edit here. */',
      '/* Reset first, as the Release Impact admin tool: drop the styles the Confluence page gives these elements. */',
      '#scp-view .scpv, #scp-view .scpv *:where(:not(svg, svg *)), #scp-view .scpv *::before, #scp-view .scpv *::after { all: revert; box-sizing: border-box; }',
      '#scp-view .scpv *:where(:not(svg, svg *)) { font-family: inherit !important; }',
      '#scp-view .scpv { font: 14px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif !important; color: #16202e; display: flex; flex-direction: column; gap: 16px; max-width: 1136px; }',
      '#scp-view .scpv-ro { align-self: flex-end; font-size: 12px; color: #5a6474; }',
      '#scp-view .scpv-sub { color: #5a6474; }',
      '#scp-view .scpv-pub { color: #5a6474; font-size: 12px; margin-top: -12px; }',
      '#scp-view .scpv-verdict { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 16px 32px; align-items: center; border: 1px solid; border-radius: 12px; padding: 16px 20px; }',
      '#scp-view .scpv-verdict--atRisk { background: #fff4db; border-color: #f0d39a; color: #5c3a00; }',
      '#scp-view .scpv-verdict--notFeasible { background: #fdecea; border-color: #f3b8b1; color: #7a1a12; }',
      '#scp-view .scpv-verdict--feasible { background: #e6f4ec; border-color: #a9d8bd; color: #14532d; }',
      '#scp-view .scpv-verdict__text { display: flex; flex-direction: column; gap: 2px; flex: 1 1 420px; }',
      '#scp-view .scpv-verdict__text b { font-size: 16px; }',
      '#scp-view .scpv-figs { display: flex; gap: 28px; }',
      '#scp-view .scpv-figs div { display: flex; flex-direction: column; font-size: 12px; }',
      '#scp-view .scpv-figs b { font-size: 19px; color: #16202e; }',
      '#scp-view .scpv-card { background: #fff; border: 1px solid #e3e7ee; border-radius: 12px; padding: 20px 24px; }',
      '#scp-view .scpv-card__head { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 8px; padding-bottom: 12px; border-bottom: 1px solid #edf0f4; }',
      '#scp-view .scpv-card__head h2 { margin: 0; font-size: 16px; }',
      '#scp-view .scpv-card__head span { font-size: 12px; color: #5a6474; }',
      '#scp-view .scpv-row { display: grid; grid-template-columns: 200px 1fr 150px; gap: 20px; align-items: center; padding: 14px 0; border-bottom: 1px solid #edf0f4; }',
      '#scp-view .scpv-row:last-child { border-bottom: 0; }',
      '#scp-view .scpv-who { display: flex; flex-direction: column; }',
      '#scp-view .scpv-who span { font-size: 12px; color: #5a6474; }',
      '#scp-view .scpv-mid { display: flex; flex-direction: column; gap: 8px; min-width: 0; }',
      '#scp-view .scpv-track { position: relative; height: 10px; border-radius: 5px; background: #edf0f4; }',
      '#scp-view .scpv-fill { height: 100%; border-radius: 5px; }',
      '#scp-view .scpv-fill--under { background: #d69e24; }',
      '#scp-view .scpv-fill--ok { background: #2e8b57; }',
      '#scp-view .scpv-fill--over { background: #c0392b; }',
      '#scp-view .scpv-mark { position: absolute; top: -4px; bottom: -4px; width: 2px; background: #16202e; }',
      '#scp-view .scpv-chips { display: flex; flex-wrap: wrap; gap: 6px; }',
      '#scp-view .scpv-chip { font-size: 12px; font-weight: 600; padding: 2px 8px; border-radius: 6px; }',
      '#scp-view .scpv-chip--dev { background: #dce6fb; color: #1d3f91; }',
      '#scp-view .scpv-chip--ba { background: #fce3cc; color: #7a3e0a; }',
      '#scp-view .scpv-chip--none { background: #f1f3f6; color: #5a6474; }',
      '#scp-view .scpv-badge { justify-self: end; font-size: 13px; font-weight: 700; padding: 3px 10px; border-radius: 6px; background: #edf0f4; white-space: nowrap; }',
      '#scp-view .scpv-badge--under { background: #fff4db; color: #7a5200; }',
      '#scp-view .scpv-badge--ok { background: #e6f4ec; color: #14532d; }',
      '#scp-view .scpv-badge--over { background: #fdecea; color: #a3201a; }',
      '#scp-view .scpv-foot { font-size: 12px; color: #5a6474; margin: 0; }',
      '#scp-view .scpv-error { color: #b42318; }',
      '/* v0.23: capacity, calendar and sprint tickets */',
      '#scp-view .scpv-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 14px; }',
      '#scp-view .scpv-tile { display: flex; flex-direction: column; gap: 4px; background: #f6f7f9; border-radius: 10px; padding: 14px; }',
      '#scp-view .scpv-tile span, #scp-view .scpv-tile small { font-size: 12px; color: #5a6474; }',
      '#scp-view .scpv-tile b { font-size: 22px; }',
      '#scp-view .scpv-tile--rem { background: #16202e; color: #fff; }',
      '#scp-view .scpv-tile--rem span, #scp-view .scpv-tile--rem small { color: #c9d0db; }',
      '#scp-view .scpv-tile--over { background: #b42318; }',
      '#scp-view .scpv-note { font-size: 12.5px; color: #5a6474; margin: 10px 0 0; }',
      '#scp-view .scpv-scroll { overflow-x: auto; position: relative; margin-top: 12px; }',
      '#scp-view .scpv-table { width: 100%; border-collapse: collapse; font-size: 13px; }',
      '#scp-view .scpv-table th, #scp-view .scpv-table td { text-align: left; padding: 8px 10px; border-bottom: 1px solid #edf0f4; vertical-align: top; }',
      '#scp-view .scpv-table thead th { font-weight: 500; color: #5a6474; white-space: nowrap; }',
      '#scp-view .scpv-table tfoot th, #scp-view .scpv-table tfoot td { background: #f6f7f9; font-weight: 700; border-bottom: 0; }',
      '#scp-view .scpv-table .num { text-align: right; white-space: nowrap; }',
      '#scp-view .scpv-table--tickets { min-width: 980px; }',
      '#scp-view .scpv-table td:first-child, #scp-view .scpv-table tbody th { white-space: nowrap; }',
      '#scp-view .scpv-flagged td { background: #fffaf0; }',
      '#scp-view .scpv-flags { font-size: 12px; color: #a3201a; margin-top: 2px; }',
      '#scp-view .scpv-tag { display: inline-block; font-size: 11px; padding: 1px 6px; border-radius: 5px; background: #eef3ff; color: #1d3f91; white-space: nowrap; }',
      '#scp-view .scpv-over { color: #b42318; font-weight: 700; }',
      '#scp-view .scpv-muted, #scp-view .scpv-muted th { color: #5a6474; }',
      '#scp-view .scpv-dev { color: #1d3f91; }',
      '#scp-view .scpv-ba { color: #7a3e0a; }',
      '#scp-view .scpv-roles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 12px; }',
      '#scp-view .scpv-role { display: flex; gap: 22px; align-items: center; flex-wrap: wrap; border: 1px solid #e3e7ee; border-radius: 10px; padding: 12px 16px; }',
      '#scp-view .scpv-role > b { font-size: 16px; min-width: 32px; }',
      '#scp-view .scpv-role span { display: flex; flex-direction: column; font-weight: 700; font-size: 17px; }',
      '#scp-view .scpv-role small { font-size: 12px; font-weight: 400; color: #5a6474; }',
      '#scp-view .scpv-cal { display: flex; flex-direction: column; gap: 4px; }',
      '#scp-view .scpv-cal__row { display: grid; grid-template-columns: 170px 1fr; gap: 8px; align-items: stretch; }',
      '#scp-view .scpv-cal__who { display: flex; flex-direction: column; justify-content: center; position: sticky; left: 0; background: #fff; z-index: 2; padding-right: 6px; }',
      '#scp-view .scpv-cal__who span { font-size: 12px; color: #5a6474; }',
      '#scp-view .scpv-cal__lane { position: relative; min-height: 46px; background: #fafbfc; border-radius: 6px; }',
      '#scp-view .scpv-cal__days { display: grid; background: transparent; min-height: 0; }',
      '#scp-view .scpv-cal__day { display: flex; flex-direction: column; align-items: center; font-size: 11px; color: #5a6474; }',
      '#scp-view .scpv-cal__day b { font-size: 13px; color: #16202e; }',
      '#scp-view .scpv-cal__day.is-after { opacity: .55; }',
      '#scp-view .scpv-cal__end { position: absolute; top: 0; bottom: 0; width: 2px; background: #b42318; z-index: 1; }',
      '#scp-view .scpv-cal__shade { position: absolute; top: 0; bottom: 0; display: flex; align-items: flex-end; justify-content: center; font-size: 10.5px; padding-bottom: 2px; border-radius: 4px; overflow: hidden; }',
      '#scp-view .scpv-cal__shade--away { background: repeating-linear-gradient(135deg, #eceff3, #eceff3 4px, #f7f8fa 4px, #f7f8fa 8px); color: #5a6474; }',
      '#scp-view .scpv-cal__shade--hol { background: #ece8fa; color: #5b4a9c; }',
      '#scp-view .scpv-cal__card { position: absolute; top: 4px; bottom: 4px; display: flex; flex-direction: column; justify-content: center; padding: 0 6px; border-radius: 6px; font-size: 11px; overflow: hidden; white-space: nowrap; text-decoration: none; z-index: 1; border: 1px solid; }',
      '#scp-view .scpv-cal__card span { font-size: 10.5px; opacity: .85; }',
      '#scp-view .scpv-cal__card--dev { background: #dce6fb; border-color: #9fb6ea; color: #1d3f91; }',
      '#scp-view .scpv-cal__card--ba { background: #fce3cc; border-color: #efb98a; color: #7a3e0a; }',
      '#scp-view .scpv-cal__card--none { background: #f1f3f6; border-color: #d0d5dd; color: #5a6474; }',
      '@media (max-width: 760px) { #scp-view .scpv-tiles, #scp-view .scpv-roles { grid-template-columns: 1fr; } #scp-view .scpv-cal__row { grid-template-columns: 110px 1fr; } }',
      '@media (max-width: 760px) { #scp-view .scpv-row { grid-template-columns: 1fr; } #scp-view .scpv-badge { justify-self: start; } }'
    ].join('\n') + '\n';
  };

  /**
   * Body of the sprint page in Confluence storage format: an HTML macro that
   * loads the viewer from the parent page. Written into the page body, not as a file (PRD File Structure).
   */
  publish.macroBody = function (parentId) {
    /* Loads the viewer the way the planning page's loader does (and the
       Release Impact macro): <link href> and <script src> with each file's
       attachment version, so a republished viewer is never served from the
       browser cache. The code is never fetched as text and run, which
       security scans report as dynamic code evaluation. */
    var loader =
      '<div id="scp-view"><p>Loading the sprint plan…</p></div>\n' +
      '<script>\n' +
      '  /* Sprint Capacity Planner: loads the read-only viewer from the parent page. Written by Publish. */\n' +
      '  (function () {\n' +
      '    var PARENT = ' + JSON.stringify(String(parentId)) + ';\n' +
      '    function meta(n) { var m = document.querySelector(\'meta[name="\' + n + \'"]\'); return m ? m.getAttribute(\'content\') || \'\' : \'\'; }\n' +
      '    var ctx = meta(\'ajs-context-path\');\n' +
      '    var view = document.getElementById(\'scp-view\');\n' +
      '    function fail(text) {\n' +
      '      var p = document.createElement(\'p\');\n' +
      '      p.style.color = \'#b42318\';\n' +
      '      p.textContent = \'Sprint plan: \' + text + \'. Publish the plan again from the planning page.\';\n' +
      '      view.textContent = \'\';\n' +
      '      view.appendChild(p);\n' +
      '    }\n' +
      '    function url(name, ver) {\n' +
      '      return ctx + \'/download/attachments/\' + encodeURIComponent(PARENT) + \'/\' + name + \'?api=v2\' + (ver ? \'&v=\' + ver : \'\');\n' +
      '    }\n' +
      '    fetch(ctx + \'/rest/api/content/\' + encodeURIComponent(PARENT) + \'/child/attachment?expand=version&limit=100\',\n' +
      '      { headers: { Accept: \'application/json\' }, credentials: \'same-origin\', cache: \'no-store\' })\n' +
      '      .then(function (r) { return r.ok ? r.json() : null; })\n' +
      '      .then(function (b) {\n' +
      '        var ver = {};\n' +
      '        ((b && b.results) || []).forEach(function (a) { if (a && a.title && a.version) { ver[a.title] = a.version.number; } });\n' +
      '        return ver;\n' +
      '      }, function () { return {}; })\n' +
      '      .then(function (ver) {\n' +
      '        var css = document.createElement(\'link\');\n' +
      '        css.rel = \'stylesheet\';\n' +
      '        css.href = url(\'scp-view.css\', ver[\'scp-view.css\']);\n' +
      '        document.head.appendChild(css);\n' +
      '        var js = document.createElement(\'script\');\n' +
      '        js.onerror = function () { fail(\'scp-view.js could not be loaded from the parent page\'); };\n' +
      '        js.src = url(\'scp-view.js\', ver[\'scp-view.js\']);\n' +
      '        document.body.appendChild(js);\n' +
      '      });\n' +
      '  }());\n' +
      '</script>\n';
    return '<ac:structured-macro ac:name="html" ac:schema-version="1"><ac:plain-text-body><![CDATA[' + loader +
      ']]></ac:plain-text-body></ac:structured-macro>';
  };

  /* ------------------------------------------------------------------ */
  /* Publish                                                             */
  /* ------------------------------------------------------------------ */

  /** Why Publish cannot run now, or '' (the button's title). */
  publish.blocker = function () {
    var s = S();
    if (SCP.app.noWrite()) { return SCP.app.NO_WRITE; }
    if (!s.plan) { return 'Open a plan first'; }
    if (!publish.squad()) { return 'Map a team to a board in JIRA Mapping first: the team names the published pages'; }
    if (s.planDirty) { return 'Save the plan first: Publish shares the saved plan'; }
    if (s.saving || s.publishing) { return 'Busy…'; }
    var gate = SCP.app.gate('calendar');
    if (gate) { return 'The plan cannot be calculated yet: ' + gate.msg; }
    return '';
  };

  function step(text) {
    SCP.app.notice('info', ui.esc(text));
  }

  /**
   * The team's parent page "Sprint plans - <Team>" (FR-29, US-23 AC-5): one per team.
   * Its stored ID, else the single parent of an older config when its title is this
   * team's, else a page with that title, else a new one. The ID is kept per team.
   */
  function parentPage(here) {
    var cfg = S().config;
    cfg.publish = cfg.publish || { parents: {} };
    cfg.publish.parents = cfg.publish.parents || {};
    var team = publish.squad();
    var stored = cfg.publish.parents[team];
    var legacy = !stored && cfg.publish.parentId ? cfg.publish.parentId : null;
    var title = publish.parentTitle();
    var lookup = stored ? SCP.store.page(stored)
      : legacy ? SCP.store.page(legacy).then(function (p) { return p && p.title === title ? p : null; })
      : Promise.resolve(null);
    return lookup.then(function (p) {
      if (p) { return p; }
      var ask = !stored ? Promise.resolve(true) : ui.confirm({ title: 'Parent page deleted', ok: 'Create a new parent page',
        message: 'The parent page “' + title + '” that earlier plans of ' + team + ' were published under was deleted.\n\nCreate a new parent page?' });
      return ask.then(function (yes) {
        if (!yes) { throw new Error('stopped: the parent page was deleted and no new one was created'); }
        return SCP.store.findPage(here.space, title);
      }).then(function (found) {
        if (found) { return found; }
        var under = here.ancestors.length ? here.ancestors[here.ancestors.length - 1].id : null;
        step('Creating the parent page “' + title + '”…');
        return SCP.store.createPage(here.space, title, under,
          '<p>Published sprint plans of ' + ui.esc(team) + '. Each child page is one sprint, published from the planning page.</p>');
      });
    }).then(function (p) {
      var id = String(p.id);
      var dropLegacy = cfg.publish.parentId && cfg.publish.parentId === id;
      if (cfg.publish.parents[team] === id && !dropLegacy) { return p; }
      // Remember each team's parent by ID, so a rename or move does not lose it (Edge Cases).
      // Only that ID is written, on top of the config as saved on the page: unsaved
      // changes in Config or JIRA Mapping stay unsaved until Save config (PRD v0.17).
      function remember(c) {
        c.publish = c.publish || { parents: {} };
        c.publish.parents = c.publish.parents || {};
        c.publish.parents[team] = id;
        if (dropLegacy && c.publish.parentId === id) { delete c.publish.parentId; }
      }
      remember(cfg);
      return SCP.store.load('scp-config.json').then(function (saved) {
        var base = SCP.app.normaliseConfig(saved.data);
        remember(base);
        return SCP.store.save('scp-config.json', base, saved.meta ? saved.meta.version : 0, { comment: 'Parent page of ' + team + '’s published sprint plans' })
          .then(function (meta) { S().configMeta = meta; SCP.app.configSaved(base); return p; });
      }).then(null, function () { return p; });
    });
  }

  /** The sprint page: the one this plan published before, else a new one; never someone else's (Edge Cases). */
  function sprintPage(here, parent, body) {
    var plan = S().plan;
    var known = plan.published && plan.published.pageId;
    return (known ? SCP.store.page(known) : Promise.resolve(null)).then(function (p) {
      if (p) {
        step('Updating “' + p.title + '”…');
        return SCP.store.updatePage(p, body);
      }
      var title = publish.sprintTitle(plan);
      return SCP.store.findPage(here.space, title).then(function (clash) {
        if (!clash) { return title; }
        var alt = title + ' (plan)';
        return ui.confirm({ title: 'A page with this title exists', ok: 'Publish as “' + alt + '”',
          message: 'A page called “' + title + '” already exists in this space and was not created by this plan. ' +
            'It will not be changed.\n\nPublish as “' + alt + '” instead?\n(Cancel to stop and rename that page first.)' }).then(function (yes) {
          if (!yes) {
            throw new Error('stopped: a page called “' + title + '” already exists and was not created by this plan. ' +
              'Rename it, or publish again and accept “' + alt + '”');
          }
          return SCP.store.findPage(here.space, alt);
        }).then(function (again) {
          if (again) { throw new Error('stopped: “' + alt + '” also exists. Rename one of the two pages first'); }
          return alt;
        });
      }).then(function (t) {
        step('Creating “' + t + '”…');
        return SCP.store.createPage(here.space, t, parent.id, body);
      });
    });
  }

  /** Publish to team (FR-29, US-23). Resolves the sprint page, or null when stopped. */
  publish.run = function () {
    var why = publish.blocker();
    if (why) {
      SCP.app.notice('warn', ui.esc('Publish: ' + why + '.'));
      return Promise.resolve(null);
    }
    var s = S();
    var plan = s.plan;
    var who = SCP.store.currentUser() || s.conn.user || '';
    var when = new Date().toISOString();
    var snap = publish.snapshot(plan, s.config, who, when);
    var here;
    var parent;
    var page;
    s.publishing = true;
    SCP.app.render();
    step('Publishing…');
    return SCP.store.page(SCP.store.pageId()).then(function (p) {
      if (!p) { throw new Error('the planning page could not be read'); }
      here = p;
      return parentPage(here);
    }).then(function (p) {
      parent = p;
      step('Writing the viewer to “' + parent.title + '”…');
      return SCP.store.putFile(parent.id, 'scp-view.css', publish.viewerCss(), 'text/css').then(function () {
        return SCP.store.putFile(parent.id, 'scp-view.js', publish.viewerJs(), 'application/javascript');
      });
    }).then(function () {
      return sprintPage(here, parent, publish.macroBody(parent.id));
    }).then(function (p) {
      page = p;
      step('Writing the snapshot…');
      return SCP.store.putFile(page.id, 'scp-snapshot.json', JSON.stringify(snap, null, 2), 'application/json');
    }).then(function () {
      // Keep the sprint page's ID with the plan, so the next Publish updates the same page (US-23 AC-2).
      plan.published = { pageId: page.id, title: page.title, parentId: parent.id, at: when, by: who };
      s.publishing = false;
      // The plan only: unsaved Config changes are not saved by Publish (PRD v0.17).
      return SCP.app.savePlan(false, { planOnly: true }).then(function () {
        lastPublished = { url: page.url, title: page.title };
        SCP.app.notice('ok', 'Published to <a href="' + ui.esc(ui.safeUrl(page.url)) + '" target="_blank" rel="noopener" data-test="published-link">' +
          ui.esc(page.title) + '</a>, readable by everyone who can view it. A day off shows only as “Away”; leave types, availability % and notes are not on it.' +
          ' <button type="button" class="scp-btn scp-btn--sm" data-act="email-summary">Email summary</button>');
        return page;
      });
    }).catch(function (err) {
      s.publishing = false;
      SCP.app.render();
      var stopped = /^stopped/.test(err.message);
      SCP.app.notice(stopped ? 'warn' : 'error', ui.esc('Publish ' + (stopped ? err.message : 'failed: ' + err.message) + '.'));
      return null;
    });
  };

  /* ------------------------------------------------------------------ */
  /* Summary email after Publish (FR-42 to FR-45, US-33, PRD v0.27)      */
  /* ------------------------------------------------------------------ */

  /*
   * After a successful Publish, the success message carries an Email summary
   * button (FR-42). It opens a dialog inside the page with up to three risks
   * generated from the plan, which the SM can change (FR-43), the To line from
   * the team members' Jira emails (FR-44), a preview, Download .eml and Copy
   * email (FR-45). The email is an executive summary: no person's days away,
   * availability, role split, tickets or names. Nothing in the dialog is saved.
   */

  var EMAIL = {
    maxRisks: 3,
    maxLen: 200,
    colours: {
      bg: '#f5f6f8', card: '#ffffff', line: '#e4e7ec', text: '#101828', muted: '#667085',
      primary: '#1d4ed8',
      feasible: { fg: '#166534', bg: '#e3f4e8' },
      atRisk: { fg: '#854d0e', bg: '#fef3c7' },
      notFeasible: { fg: '#b42318', bg: '#fde4e1' }
    },
    status: { feasible: 'Feasible', atRisk: 'At risk', notFeasible: 'Not feasible' },
    font: 'Segoe UI, Helvetica, Arial, sans-serif'
  };

  /** The page published last in this visit: { url, title } (FR-42). */
  var lastPublished = null;

  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  /**
   * Up to three risks from the plan, in the order of FR-43: roles over their
   * capacity, the number of people above 100%, work on no person, flagged
   * tickets, people with work but no working time left. Counts, never names.
   */
  publish.emailRisks = function (cal) {
    var calc = SCP.calc;
    var v = cal.verdict;
    var out = [];
    v.gaps.forEach(function (g) {
      var role = g.role === 'dev' ? 'Dev' : 'BA';
      out.push(role + ' work is ' + calc.fmt1(g.gap) + ' MD over ' + role + ' capacity');
    });
    if (v.over.length) {
      out.push(v.over.length === 1 ? '1 person is planned above their capacity'
        : v.over.length + ' people are planned above their capacity');
    }
    var un = cal.unassigned.reduce(function (s, k) { return s + k.md; }, 0);
    if (un > 0.05) { out.push(calc.fmt1(un) + ' MD of work is not yet on a person'); }
    if (cal.flagged.length) {
      out.push(cal.flagged.length === 1 ? '1 ticket has missing Story Points, Dev or BA'
        : cal.flagged.length + ' tickets have missing Story Points, Dev or BA');
    }
    if (v.onAbsence.length) {
      out.push(v.onAbsence.length === 1 ? '1 person has work planned but no working time left in the sprint'
        : v.onAbsence.length + ' people have work planned but no working time left in the sprint');
    }
    return out.slice(0, EMAIL.maxRisks);
  };

  /** An absolute link for the email: Confluence gives a path on this site. */
  function absolute(url) {
    var u = ui.safeUrl(url);
    return /^\//.test(u) ? window.location.origin + u : u;
  }

  /** What the email shows, from the open plan and the page just published (FR-45). */
  publish.emailModel = function (page) {
    var s = S();
    var plan = s.plan;
    var calc = SCP.calc;
    var cal = calc.planCalendar(plan, s.config);
    var t = cal.capacity.totals;
    var pub = plan.published || {};
    return {
      squad: publish.squad(),
      sprint: plan.sprint.name,
      dates: calc.fmtRange(plan.sprint.start, plan.sprint.end),
      workingDays: cal.W,
      status: cal.verdict.status,
      // The verdict's own sentence, without the status the badge already shows ("At risk — …").
      verdict: SCP.tabs.calendar.verdictText(cal).title.replace(/^[^\u2014]*\u2014\s*/, '').replace(/^./, function (c) { return c.toUpperCase(); }),
      net: calc.fmt1(t.net),
      assigned: calc.fmt1(t.planned),
      remaining: calc.fmt1(Math.abs(t.remaining)),
      over: t.remaining < -0.05,
      url: absolute(page.url),
      publishedBy: pub.by || SCP.store.currentUser() || '',
      publishedAt: pub.at || new Date().toISOString(),
      risks: publish.emailRisks(cal)
    };
  };

  publish.emailSubject = function (m) {
    return 'Sprint plan: ' + m.sprint + ' - ' + m.squad;
  };

  /**
   * The email body: tables and inline styles only, 600px wide, so Outlook
   * (which ignores most CSS) shows it as designed (FR-45).
   */
  publish.emailHtml = function (m, risks) {
    var c = EMAIL.colours;
    var v = c[m.status] || c.atRisk;
    var e = ui.esc;
    var font = 'font-family:' + EMAIL.font + ';';
    function fig(label, value, colour) {
      return '<td width="33%" valign="top" style="padding:14px 16px;border:1px solid ' + c.line + ';background:' + c.card + ';">' +
        '<div style="' + font + 'font-size:12px;color:' + c.muted + ';text-transform:uppercase;letter-spacing:.4px;">' + e(label) + '</div>' +
        '<div style="' + font + 'font-size:22px;font-weight:700;color:' + (colour || c.text) + ';padding-top:4px;">' + e(value) + ' MD</div></td>';
    }
    var riskRows = risks.length ? risks.map(function (r) {
      return '<tr><td width="18" valign="top" style="' + font + 'font-size:14px;color:' + v.fg + ';padding:3px 0;">&#9679;</td>' +
        '<td style="' + font + 'font-size:14px;color:' + c.text + ';padding:3px 0;line-height:20px;">' + e(r) + '</td></tr>';
    }).join('') : '<tr><td style="' + font + 'font-size:14px;color:' + c.muted + ';padding:3px 0;">No open risks</td></tr>';
    var when = ui.fmtWhen(m.publishedAt);
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>' + e(publish.emailSubject(m)) + '</title></head>' +
      '<body style="margin:0;padding:0;background:' + c.bg + ';">' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:' + c.bg + ';">' +
      '<tr><td align="center" style="padding:24px 12px;">' +
      '<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:' + c.card + ';border:1px solid ' + c.line + ';">' +
      // Header band
      '<tr><td style="background:' + c.primary + ';padding:22px 28px;">' +
      '<div style="' + font + 'font-size:12px;color:#dbe6fd;text-transform:uppercase;letter-spacing:.6px;">Sprint plan published</div>' +
      '<div style="' + font + 'font-size:22px;font-weight:700;color:#ffffff;padding-top:6px;">' + e(m.sprint) + ' - ' + e(m.squad) + '</div>' +
      '<div style="' + font + 'font-size:14px;color:#dbe6fd;padding-top:4px;">' + e(m.dates) + ' · ' + e(plural(m.workingDays, 'working day', 'working days')) + '</div>' +
      '</td></tr>' +
      // Verdict
      '<tr><td style="padding:22px 28px 6px;">' +
      '<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>' +
      '<td style="background:' + v.bg + ';border:1px solid ' + v.fg + ';padding:6px 14px;' + font + 'font-size:14px;font-weight:700;color:' + v.fg + ';">' +
      e(EMAIL.status[m.status] || m.status) + '</td></tr></table>' +
      '<div style="' + font + 'font-size:14px;color:' + c.muted + ';padding-top:10px;">' + e(m.verdict) + '</div>' +
      '</td></tr>' +
      // Figures
      '<tr><td style="padding:16px 28px 6px;">' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;"><tr>' +
      fig('Net capacity', m.net) + fig('Work assigned', m.assigned) +
      fig(m.over ? 'Over by' : 'Remaining', m.remaining, m.over ? c.notFeasible.fg : c.feasible.fg) +
      '</tr></table></td></tr>' +
      // Risks
      '<tr><td style="padding:18px 28px 4px;">' +
      '<div style="' + font + 'font-size:15px;font-weight:700;color:' + c.text + ';padding-bottom:6px;">Key risks</div>' +
      '<table role="presentation" cellpadding="0" cellspacing="0" border="0">' + riskRows + '</table>' +
      '</td></tr>' +
      // Button
      '<tr><td style="padding:22px 28px 26px;">' +
      '<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>' +
      '<td style="background:' + c.primary + ';">' +
      '<a href="' + e(m.url) + '" target="_blank" style="display:inline-block;padding:12px 22px;' + font + 'font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;">' +
      'View the full plan in Confluence</a></td></tr></table>' +
      '</td></tr>' +
      // Footer
      '<tr><td style="padding:14px 28px;border-top:1px solid ' + c.line + ';background:#f9fafb;' + font + 'font-size:12px;color:' + c.muted + ';">' +
      'Published by ' + e(m.publishedBy || 'the Scrum Master') + (when ? ' on ' + e(when) : '') +
      '</td></tr>' +
      '</table></td></tr></table></body></html>';
  };

  /** The plain-text copy that goes with the HTML (FR-45). */
  publish.emailText = function (m, risks) {
    var when = ui.fmtWhen(m.publishedAt);
    return [
      m.sprint + ' - ' + m.squad,
      m.dates + ' · ' + plural(m.workingDays, 'working day', 'working days'),
      '',
      'Verdict: ' + (EMAIL.status[m.status] || m.status),
      m.verdict,
      '',
      'Net capacity: ' + m.net + ' MD',
      'Work assigned: ' + m.assigned + ' MD',
      (m.over ? 'Over by: ' : 'Remaining: ') + m.remaining + ' MD',
      '',
      'Key risks:'
    ].concat(risks.length ? risks.map(function (r) { return '- ' + r; }) : ['No open risks']).concat([
      '',
      'View the full plan in Confluence: ' + m.url,
      '',
      'Published by ' + (m.publishedBy || 'the Scrum Master') + (when ? ' on ' + when : '')
    ]).join('\r\n');
  };

  /** Base64 of a string's UTF-8 bytes, in lines of 76 (MIME). */
  function b64(text) {
    var bytes = new TextEncoder().encode(text);
    var bin = '';
    for (var i = 0; i < bytes.length; i += 0x8000) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(bin).replace(/(.{76})/g, '$1\r\n');
  }

  /** A header value in RFC 2047 encoding when it is not plain ASCII. */
  function headerWord(text) {
    return /^[\x20-\x7e]*$/.test(text) ? text : '=?UTF-8?B?' + b64(text).replace(/\r\n/g, '') + '?=';
  }

  /**
   * The .eml: To, Subject, X-Unsent (Outlook opens it as a new email ready to
   * send) and an HTML part with a plain-text copy (FR-45).
   */
  publish.eml = function (to, subject, html, text) {
    var boundary = 'scp-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
    return [
      'To: ' + to.join(', '),
      'Subject: ' + headerWord(subject),
      'X-Unsent: 1',
      'MIME-Version: 1.0',
      'Content-Type: multipart/alternative; boundary="' + boundary + '"',
      '',
      '--' + boundary,
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: base64',
      '',
      b64(text),
      '--' + boundary,
      'Content-Type: text/html; charset=UTF-8',
      'Content-Transfer-Encoding: base64',
      '',
      b64(html),
      '--' + boundary + '--',
      ''
    ].join('\r\n');
  };

  /** "Sprint 26 - Squad Orion - plan summary.eml", without characters a file name may not hold. */
  publish.emlName = function (m) {
    return (m.sprint + ' - ' + m.squad + ' - plan summary').replace(/[\\/:*?"<>|]+/g, '_') + '.eml';
  };

  /** An address Jira really gives: hidden or masked ones ("ana at example dot com") do not count (FR-44). */
  function realEmail(a) {
    return typeof a === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.trim());
  }

  /**
   * To from Jira (FR-44): each member of the plan's team, read one by one.
   * Resolves { to: [addresses], missing: [names], failed: bool }.
   */
  publish.memberEmails = function () {
    var team = (S().config.teams || []).filter(function (t) { return t.name === publish.squad(); })[0];
    var members = team ? team.members : [];
    return Promise.all(members.map(function (mb) {
      return SCP.jira.get('/rest/api/2/user?username=' + encodeURIComponent(mb.id)).then(function (u) {
        return { name: mb.name, email: u && realEmail(u.emailAddress) ? u.emailAddress.trim() : '' };
      }, function () { return { name: mb.name, email: '', failed: true }; });
    })).then(function (list) {
      var to = [];
      list.forEach(function (x) { if (x.email && to.indexOf(x.email) === -1) { to.push(x.email); } });
      return {
        to: to,
        missing: list.filter(function (x) { return !x.email; }).map(function (x) { return x.name; }),
        failed: list.length > 0 && list.every(function (x) { return x.failed; }),
        members: list.length
      };
    });
  };

  /** Put text on the clipboard: HTML with a plain-text copy where the browser allows it. */
  function clip(html, text) {
    if (navigator.clipboard && window.ClipboardItem && navigator.clipboard.write) {
      var item = {};
      if (html) { item['text/html'] = new Blob([html], { type: 'text/html' }); }
      item['text/plain'] = new Blob([text], { type: 'text/plain' });
      return navigator.clipboard.write([new ClipboardItem(item)]);
    }
    if (!html && navigator.clipboard && navigator.clipboard.writeText) { return navigator.clipboard.writeText(text); }
    return Promise.reject(new Error('no clipboard'));
  }

  /** Select the preview's body, then try the browser's own copy (FR-45 fallback). */
  function selectPreview(frame) {
    try {
      var doc = frame.contentDocument;
      var range = doc.createRange();
      range.selectNodeContents(doc.body);
      var sel = doc.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      frame.focus();
      return doc.execCommand('copy');
    } catch {
      return false;
    }
  }

  /** The Email summary dialog (FR-42 to FR-45). */
  publish.openEmail = function () {
    if (!lastPublished || !S().plan) { return null; }
    var m = publish.emailModel(lastPublished);
    var risks = m.risks.slice();
    var rcpt = { to: [], missing: [], loading: true };
    var host = document.createElement('div');
    host.id = 'scp-modal';
    host.className = 'scp';
    host.innerHTML = '<dialog class="scp-confirm scp-email" data-test="email-dialog" aria-labelledby="scp-email-title">' +
      '<h2 class="scp-confirm__title" id="scp-email-title">Email summary</h2>' +
      '<div class="scp-email__body">' +
      '<div class="scp-email__field"><div class="scp-email__label">To</div><div data-test="email-to"></div></div>' +
      '<div class="scp-email__field"><div class="scp-email__label">Subject</div><div data-test="email-subject">' + ui.esc(publish.emailSubject(m)) + '</div></div>' +
      '<div class="scp-email__field"><div class="scp-email__label">Key risks <span class="scp-email__hint">(at most ' + EMAIL.maxRisks + '; change them before you download or copy)</span></div>' +
      '<div data-test="email-risks"></div></div>' +
      '<div class="scp-email__label">Preview</div>' +
      '<iframe class="scp-email__preview" data-test="email-preview" title="Email preview" sandbox="allow-same-origin"></iframe>' +
      '<div class="scp-email__msg" data-test="email-msg" role="status"></div>' +
      '</div>' +
      '<div class="scp-confirm__foot">' +
      '<button type="button" class="scp-btn" data-act="email-close">Close</button>' +
      '<button type="button" class="scp-btn" data-act="email-copy">Copy email</button>' +
      '<button type="button" class="scp-btn scp-btn--primary" data-act="email-download">Download .eml</button>' +
      '</div></dialog>';
    document.body.appendChild(host);
    var dlg = host.firstChild;
    var frame = dlg.querySelector('[data-test=email-preview]');

    function q(sel) { return dlg.querySelector(sel); }
    function say(kind, text) {
      var el = q('[data-test=email-msg]');
      el.className = 'scp-email__msg' + (text ? ' scp-email__msg--' + kind : '');
      el.textContent = text || '';
    }
    function kept() {
      return risks.map(function (r) { return r.trim(); }).filter(Boolean);
    }
    function preview() {
      frame.srcdoc = publish.emailHtml(m, kept());
    }
    function drawTo() {
      var el = q('[data-test=email-to]');
      if (rcpt.loading) { el.innerHTML = '<span class="scp-email__hint">Reading the team’s emails from Jira…</span>'; return; }
      var html = rcpt.to.length
        ? '<div class="scp-email__to"><span data-test="email-to-list">' + ui.esc(rcpt.to.join('; ')) + '</span>' +
          '<button type="button" class="scp-btn scp-btn--sm" data-act="email-copy-to">Copy addresses</button></div>'
        : '<div class="scp-email__hint" data-test="email-to-empty">' +
          (rcpt.failed ? 'Jira could not be asked for the team’s emails. ' : 'Jira gives no email for anyone in ' + ui.esc(m.squad) + '. ') +
          'Add the recipients in your mail app.</div>';
      if (rcpt.missing.length && !rcpt.failed) {
        html += '<div class="scp-email__hint" data-test="email-missing">No email from Jira: ' + ui.esc(rcpt.missing.join(', ')) +
          '. Add them in your mail app.</div>';
      }
      html += '<div class="scp-email__hint">Add management and anyone outside the team in your mail app.</div>';
      el.innerHTML = html;
      var b = q('[data-act=email-copy-to]');
      if (b) {
        b.addEventListener('click', function () {
          clip('', rcpt.to.join('; ')).then(function () { say('ok', 'Addresses copied.'); },
            function () { say('warn', 'The browser did not allow copying. Select the addresses and copy them by hand.'); });
        });
      }
    }
    function drawRisks() {
      var el = q('[data-test=email-risks]');
      el.innerHTML = risks.map(function (r, i) {
        return '<div class="scp-email__risk"><input type="text" class="scp-input" data-act="email-risk" data-i="' + i + '" maxlength="' + EMAIL.maxLen + '"' +
          ' aria-label="Risk ' + (i + 1) + '" value="' + ui.esc(r) + '">' +
          '<button type="button" class="scp-btn scp-btn--sm" data-act="email-risk-del" data-i="' + i + '" aria-label="Delete risk ' + (i + 1) + '">Delete</button></div>';
      }).join('') +
        (risks.length ? '' : '<div class="scp-email__hint" data-test="email-no-risks">No open risks: the email says so.</div>') +
        '<button type="button" class="scp-btn scp-btn--sm" data-act="email-risk-add"' + (risks.length >= EMAIL.maxRisks ? ' disabled' : '') + '>Add a risk</button>';
      el.querySelectorAll('[data-act=email-risk]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          risks[+inp.getAttribute('data-i')] = inp.value.slice(0, EMAIL.maxLen);
          preview();
        });
      });
      el.querySelectorAll('[data-act=email-risk-del]').forEach(function (b) {
        b.addEventListener('click', function () {
          risks.splice(+b.getAttribute('data-i'), 1);
          drawRisks();
          preview();
        });
      });
      q('[data-act=email-risk-add]').addEventListener('click', function () {
        if (risks.length >= EMAIL.maxRisks) { return; }
        risks.push('');
        drawRisks();
        var last = el.querySelectorAll('[data-act=email-risk]');
        last[last.length - 1].focus();
      });
    }
    function close() {
      try { if (dlg.open && dlg.close) { dlg.close(); } } catch { /* already closed */ }
      if (host.parentNode) { host.parentNode.removeChild(host); }
    }

    q('[data-act=email-close]').addEventListener('click', close);
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });   // Esc
    q('[data-act=email-download]').addEventListener('click', function () {
      var r = kept();
      var file = publish.eml(rcpt.to, publish.emailSubject(m), publish.emailHtml(m, r), publish.emailText(m, r));
      var blob = new Blob([file], { type: 'message/rfc822' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = publish.emlName(m);
      a.setAttribute('data-test', 'email-eml');
      host.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); if (a.parentNode) { a.parentNode.removeChild(a); } }, 1000);
      say('ok', 'Downloaded “' + a.download + '”. Open it to get a new email ready to send.');
    });
    q('[data-act=email-copy]').addEventListener('click', function () {
      var r = kept();
      clip(publish.emailHtml(m, r), publish.emailText(m, r)).then(function () {
        say('ok', 'Email copied. Paste it into a new email; it keeps its layout.');
      }, function () {
        if (selectPreview(frame)) {
          say('ok', 'Email copied. Paste it into a new email; it keeps its layout.');
        } else {
          say('warn', 'The browser did not allow copying. The preview is selected: press Ctrl+C (Cmd+C on a Mac) to copy it.');
        }
      });
    });

    drawTo();
    drawRisks();
    preview();
    if (typeof dlg.showModal === 'function') { dlg.showModal(); } else { dlg.setAttribute('open', ''); }
    q('[data-act=email-close]').focus();

    return publish.memberEmails().then(function (r) {
      rcpt = r;
      drawTo();
      return dlg;
    }, function () {
      rcpt = { to: [], missing: [], failed: true };
      drawTo();
      return dlg;
    });
  };

  // The success message is redrawn from its HTML, so its button is answered here (FR-42).
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('#scp-root [data-act="email-summary"]') : null;
    if (b) { publish.openEmail(); }
  });
}(window.SCP = window.SCP || {}));
