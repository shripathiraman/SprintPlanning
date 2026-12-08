"""
tests/ui_epic_b.py — TEST ONLY. Browser tests for Epic B · Tab 2 Sprint Tickets (US-07 to US-11).
Run: python3 tests/ui_epic_b.py
"""
import sys

from uitest import check, run, test
from fixtures import att, saved_config

TICKETS = "2 · Sprint Tickets"


def start(app, config=None, **kw):
    """Open the page with a saved Squad Orion config and go to Tab 2."""
    app.open("ok", attachments=att("scp-config.json", config or saved_config()), **kw)
    app.page.wait_for_function("() => window.SCP.state.jira.sprints.length > 0")
    app.tab(TICKETS)


def open_plan(app, sprint="2600", save=False):
    app.page.select_option("[data-act=sprint]", sprint)
    app.settle()
    app.page.click("[data-act=new-plan]")
    app.page.wait_for_selector("[data-test=tickets]")
    app.settle()
    if save:
        app.page.click("[data-act=save-plan]")
        app.page.wait_for_selector(".scp-notice >> text=Plan saved")


CELL_TEXT = """e => {
  const c = e.cloneNode(true);
  c.querySelectorAll('select').forEach(s => {
    const o = s.querySelector('option[selected]') || s.querySelector('option');
    s.replaceWith(' ' + (o ? o.textContent : '') + ' ');
  });
  c.querySelectorAll('.scp-plantag, s, .scp-movebtn').forEach(t => t.replaceWith(' ' + t.textContent + ' '));
  return c.textContent.replace(/\\s+/g, ' ').trim();
}"""


def row(app, key):
    """The row's text, cell by cell (tab-separated); a picker shows its chosen option."""
    return "\t".join(app.page.eval_on_selector_all("[data-test=tickets] tr[data-key='%s'] > td" % key,
                                                   "tds => tds.map(" + CELL_TEXT + ")"))





def cell(app, key, col, table="tickets"):
    """A cell's text as shown; a picker shows its chosen option (US-31)."""
    return app.page.eval_on_selector("[data-test=%s] tr[data-key='%s'] [data-col=%s]" % (table, key, col), CELL_TEXT)


def with_issue(app, key, **changes):
    """Change one fixture ticket in the fake Jira."""
    issues = app.fixture("issues")
    for i in issues["2600"]:
        if i["key"] == key:
            i.update(changes)
    app.set_fixture("issues", issues)


# ---------------------------------------------------------------- US-07

@test("US-07 AC-1 The sprint selector lists only future sprints")
def _(app):
    start(app)
    opts = app.page.eval_on_selector("[data-act=sprint]", "s => [...s.options].map(o => o.text)")
    check(opts == ["Choose a future sprint", "Sprint 26 · 4–22 Jan · NWD Scrum board", "Sprint 27 · 25 Jan–12 Feb · NWD Scrum board"], opts)


@test("US-07 AC-2 Header shows name, goal, dates and 15 working days")
def _(app):
    start(app)
    open_plan(app)
    check(app.text("[data-test=plan-title]") == "Sprint 26 · Squad Orion", app.text("[data-test=plan-title]"))
    check(app.text("[data-test=goal]") == "Delivery fee lines live for all store customers", app.text("[data-test=goal]"))
    check(app.text("[data-test=dates]") == "Mon 4 – Fri 22 Jan 2027", app.text("[data-test=dates]"))
    check(app.text("[data-test=working-days]") == "15", app.text("[data-test=working-days]"))


@test("US-07 AC-2 A plan for 3-21 Aug shows 15 working days")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    sprints = app.fixture("sprints")
    sprints["41"].append({"id": 1800, "name": "Sprint 18", "state": "future", "goal": "Summer release",
                          "startDate": "2026-08-03T09:00:00.000+02:00", "endDate": "2026-08-21T18:00:00.000+02:00"})
    issues = app.fixture("issues")
    issues["1800"] = []
    app.set_fixture("sprints", sprints)
    app.set_fixture("issues", issues)
    app.reload()
    app.page.wait_for_function("() => window.SCP.state.jira.sprints.length > 4")
    app.tab(TICKETS)
    app.page.select_option("[data-act=sprint]", "1800")
    app.settle()
    app.page.click("[data-act=new-plan]")
    app.page.wait_for_selector("[data-test=working-days]")
    check(app.text("[data-test=working-days]") == "15", app.text("[data-test=working-days]"))
    check(app.text("[data-test=dates]") == "Mon 3 – Fri 21 Aug 2026", app.text("[data-test=dates]"))


@test("US-07 AC-3 Starting another plan asks to close the current one first")
def _(app):
    start(app)
    open_plan(app, save=True)
    app.on_dialog(accept=False)
    app.page.select_option("[data-act=sprint]", "2700")
    app.settle(300)
    check(app.dialogs and "Close the Sprint 26 plan" in app.dialogs[0], app.dialogs)
    check(app.state("S.plan.sprint.name") == "Sprint 26", "plan kept when declined")
    check(app.page.eval_on_selector("[data-act=sprint]", "s => s.selectedOptions[0].text").startswith("Sprint 26"), "selector reset")
    app.on_dialog(accept=True)
    app.page.select_option("[data-act=sprint]", "2700")
    app.page.wait_for_selector("[data-test=plan-title] >> text=Sprint 27")
    check(app.state("S.plan.tickets.length") == 1, "Sprint 27 tickets loaded")


@test("US-07 A new plan shows Unsaved changes; Save plan keeps it after a page reload")
def _(app):
    start(app)
    open_plan(app)
    check(app.page.is_visible("[data-test=unsaved]"), "unsaved marker")
    app.page.click("[data-act=save-plan]")
    app.page.wait_for_selector(".scp-notice >> text=Plan saved")
    check(not app.page.is_visible("[data-test=unsaved]"), "marker cleared")
    check(app.attachment("scp-plan.json")["sprint"]["name"] == "Sprint 26", "saved")
    app.reload()
    app.tab(TICKETS)
    check(app.text("[data-test=plan-title]") == "Sprint 26 · Squad Orion", "plan back after reload")
    check(app.page.locator("[data-test=tickets] tbody tr").count() == 10, "10 tickets")


# ---------------------------------------------------------------- US-08

@test("US-08 AC-1 Each row shows Ticket, Summary, Type, Release, Contributor, Backup Assignee, SP, Total, Dev and BA MD")
def _(app):
    start(app)
    open_plan(app)
    heads = app.page.eval_on_selector_all("[data-test=tickets] thead th", "e => e.map(x => x.innerText)")
    check(heads == ["Ticket", "Summary", "Type", "Release", "Contributor (Dev)", "Backup Assignee (BA)", "SP", "Total MD", "Dev MD", "BA MD"], heads)
    r = row(app, "NWD-412").split("\t")
    check([x.strip() for x in r] == ["NWD-412", "Order confirmation email — new fee line", "Story", "2027.02", "Lorenzo", "Gabriela", "5", "8.0", "4.8", "3.2"], r)
    r = [x.strip() for x in row(app, "NWD-421").split("\t")]
    check(r[3:] == ["2027.02", "Marc", "Gabriela", "8", "12.0", "7.2", "4.8"], r)


@test("US-08 AC-2 The 10-ticket fixture's totals match the hand-calculated values")
def _(app):
    start(app)
    open_plan(app)
    tot = [x.strip() for x in app.text("[data-test=totals]").split("\t")]
    # Hand-calculated from the PRD bands at 40/60: SP 31, MD 48.0, Dev 28.8, BA 19.2
    check(tot == ["Total", "10 tickets · 2 flagged · 1 highlighted", "31", "48.0", "28.8", "19.2"], tot)
    check(app.text("[data-test=ticket-facts]") == "10 · 31 · 48.0", app.text("[data-test=ticket-facts]"))


@test("US-08 AC-3 A ticket key links to that ticket on jira.northwind.example")
def _(app):
    start(app)
    open_plan(app)
    a = app.page.locator("[data-test=tickets] tr[data-key='NWD-412'] a")
    check(a.get_attribute("href") == "https://jira.northwind.example/browse/NWD-412", a.get_attribute("href"))
    check(a.get_attribute("target") == "_blank", "opens in a new tab")


@test("US-02 AC-3 / FR-3 Unticking Bug: no Bug tickets in Tab 2; Task and other squads never load")
def _(app):
    start(app)
    open_plan(app)
    check("NWD-450" not in app.text("[data-test=tickets]") and "NWD-460" not in app.text("[data-test=tickets]"), "Task / Vega filtered")
    check('cf[11200] = 10100' in app.page.evaluate("() => window.SCP_MOCK.lastJql"), "team filter in JQL, by Jira's ID (PRD v0.16)")
    app.mapping()
    app.page.uncheck("[data-act=issuetype][value=Bug]")
    app.settle()
    app.tab(TICKETS)
    app.page.click("[data-act=reload]")
    app.page.wait_for_selector("[data-test=changes]")
    t = app.text("[data-test=tickets]")
    check("NWD-427" not in t and "NWD-441" not in t, "Bug tickets still listed")
    check(app.page.locator("[data-test=tickets] tbody tr").count() == 8, "8 stories")
    check('issuetype in ("Story")' in app.page.evaluate("() => window.SCP_MOCK.lastJql"), app.page.evaluate("() => window.SCP_MOCK.lastJql"))


# ---------------------------------------------------------------- US-09

@test("US-09 AC-1 No Story Points: flagged and 0 MD")
def _(app):
    start(app)
    open_plan(app)
    tr = app.page.locator("[data-test=tickets] tr[data-key='NWD-444']")
    check("is-flagged" in tr.get_attribute("class"), "row flagged")
    check([cell(app, "NWD-444", c) for c in ["total", "devmd", "bamd"]] == ["0.0", "0.0", "0.0"], "0 MD")
    check(cell(app, "NWD-444", "sp") == "⚠ —", cell(app, "NWD-444", "sp"))
    # The greyed card in the Unassigned lane is tested with US-16.


@test("US-09 AC-2 No BA: Dev 1.8 MD stays, BA 1.2 MD marked for Unassigned")
def _(app):
    start(app)
    open_plan(app)
    check(cell(app, "NWD-441", "dev") == "Marc", cell(app, "NWD-441", "dev"))
    check(cell(app, "NWD-441", "devmd") == "1.8" and cell(app, "NWD-441", "bamd") == "1.2", "MD kept")
    check("Missing → Unassigned" in cell(app, "NWD-441", "ba"), cell(app, "NWD-441", "ba"))


@test("US-09 AC-3 SP 13 with bands only up to 8: 'SP outside bands' and 0 MD")
def _(app):
    cfg = saved_config(bands=saved_config()["bands"][:5])
    app.open("ok", attachments=att("scp-config.json", cfg))
    with_issue(app, "NWD-421", sp=13)
    app.reload()
    app.page.wait_for_function("() => window.SCP.state.jira.sprints.length > 0")
    app.tab(TICKETS)
    open_plan(app)
    check(cell(app, "NWD-421", "total") == "0.0", cell(app, "NWD-421", "total"))
    check("NWD-421 SP outside bands (0 MD)" in app.text("[data-test=flags]"), app.text("[data-test=flags]"))


@test("US-09 AC-4 The summary states how many tickets are flagged and why")
def _(app):
    start(app)
    open_plan(app)
    t = app.text("[data-test=flags]")
    check("2 tickets flagged — fix in Jira, then reload" in t, t)
    check("NWD-441 no Backup Assignee" in t and "NWD-444 no Story Points, no Dev, no BA (0 MD)" in t, t)


# ---------------------------------------------------------------- US-10

@test("US-10 AC-1 Contributor A and B: dropdown with A selected, ticket planned on A")
def _(app):
    start(app)
    open_plan(app)
    sel = app.page.locator("[data-act=fill][data-key='NWD-418'][data-field=dev]")
    check(sel.eval_on_selector_all("option", "o => o.map(x => x.text)") if False else
          app.page.eval_on_selector("[data-act=fill][data-key='NWD-418'][data-field=dev]", "s => [...s.options].map(o => o.text)") == ["Priya", "Marc"], "options")
    check(app.page.eval_on_selector("[data-act=fill][data-key='NWD-418'][data-field=dev]", "s => s.selectedOptions[0].text") == "Priya", "default first")
    t = app.text("[data-test=multi]")
    check("1 ticket has more than one" in t and "NWD-418 lists Priya and Marc · planned on Priya (first listed)" in t, t)
    check(app.page.locator("[data-test=flags] >> text=NWD-418").count() == 0, "not flagged")


@test("US-10 AC-2 Pick B, save, reload: still planned on B")
def _(app):
    start(app)
    open_plan(app)
    app.page.select_option("[data-act=fill][data-key='NWD-418'][data-field=dev]", "marc")
    app.settle()
    check(app.page.is_visible("[data-test=unsaved]"), "dirty")
    check("planned on Marc (your choice)" in app.text("[data-test=multi]"), app.text("[data-test=multi]"))
    app.page.click("[data-act=save-plan]")
    app.page.wait_for_selector(".scp-notice >> text=Plan saved")
    app.reload()
    app.tab(TICKETS)
    check(app.page.eval_on_selector("[data-act=fill][data-key='NWD-418'][data-field=dev]", "s => s.selectedOptions[0].text") == "Marc", "kept after reload")
    app.page.click("[data-act=reload]")                       # also survives Reload from Jira
    app.page.wait_for_selector("[data-test=changes]")
    check(app.page.eval_on_selector("[data-act=fill][data-key='NWD-418'][data-field=dev]", "s => s.selectedOptions[0].text") == "Marc", "kept after Reload")


@test("US-10 AC-3 B removed in Jira: ticket returns to A and Reload lists the change")
def _(app):
    start(app)
    open_plan(app)
    app.page.select_option("[data-act=fill][data-key='NWD-418'][data-field=dev]", "marc")
    app.settle()
    app.page.click("[data-act=save-plan]")
    app.page.wait_for_selector(".scp-notice >> text=Plan saved")
    with_issue(app, "NWD-418", dev=["priya", "lorenzo"])
    app.page.click("[data-act=reload]")
    app.page.wait_for_selector("[data-test=changes]")
    check(app.page.eval_on_selector("[data-act=fill][data-key='NWD-418'][data-field=dev]", "s => s.selectedOptions[0].text") == "Priya", "back to A")
    t = app.text("[data-test=changes]")
    check("NWD-418 Marc no longer in Contributor → back to Priya" in t, t)


# ---------------------------------------------------------------- US-11

@test("US-11 AC-1 SP changed and a ticket removed: both listed with the last-loaded time")
def _(app):
    start(app)
    open_plan(app, save=True)
    first_load = app.state("S.plan.loadedAt")
    issues = app.fixture("issues")
    issues["2600"] = [i for i in issues["2600"] if i["key"] != "NWD-438"]
    for i in issues["2600"]:
        if i["key"] == "NWD-421":
            i["sp"] = 5
        if i["key"] == "NWD-427":
            i["ba"] = ["gabriela"]
    issues["2600"].append({"key": "NWD-446", "summary": "New late ticket", "type": "Story", "team": "Squad Orion",
                           "sp": 1, "dev": ["priya"], "ba": ["karthik"]})
    app.set_fixture("issues", issues)
    app.page.click("[data-act=reload]")
    app.page.wait_for_selector("[data-test=changes]")
    t = app.text("[data-test=changes]")
    when = app.page.evaluate("iso => window.SCP.ui.fmtWhen(iso)", first_load)
    check("Changed since last load (" + when + ")" in t, t)
    for c in ["NWD-421 SP 8 → 5", "− NWD-438 removed", "+ NWD-446 added", "NWD-427 BA Karthik → Gabriela"]:
        check(c in t, "missing change '%s' in: %s" % (c, t))
    check(app.page.is_visible("[data-test=unsaved]"), "reload result needs Save plan")


@test("US-11 AC-1 Reload with nothing changed says so")
def _(app):
    start(app)
    open_plan(app)
    app.page.click("[data-act=reload]")
    app.page.wait_for_selector("[data-test=changes]")
    check("No changes since last load" in app.text("[data-test=changes]"), app.text("[data-test=changes]"))


@test("US-11 AC-2 A ticket that left the sprint has its cards deleted from the plan")
def _(app):
    start(app)
    open_plan(app)
    app.page.evaluate("""() => { window.SCP.state.plan.cards = [
        { key: 'NWD-438', role: 'dev', person: 'lorenzo' }, { key: 'NWD-412', role: 'dev', person: 'lorenzo' }]; }""")
    issues = app.fixture("issues")
    issues["2600"] = [i for i in issues["2600"] if i["key"] != "NWD-438"]
    app.set_fixture("issues", issues)
    app.page.click("[data-act=reload]")
    app.page.wait_for_selector("[data-test=changes]")
    check(app.state("S.plan.cards.map(c => c.key)") == ["NWD-412"], app.state("S.plan.cards"))
    check("NWD-438" not in app.text("[data-test=tickets]"), "row gone")


@test("US-11 AC-3 (Tab 2 part) Sprint end moved earlier: change listed, working days recalculated")
def _(app):
    start(app)
    open_plan(app)
    sprints = app.fixture("sprints")
    for s in sprints["41"]:
        if s["id"] == 2600:
            s["endDate"] = "2027-01-20T18:00:00.000+01:00"
    app.set_fixture("sprints", sprints)
    app.page.click("[data-act=reload]")
    app.page.wait_for_selector("[data-test=changes]")
    check("Sprint end Fri 22 Jan → Wed 20 Jan" in app.text("[data-test=changes]"), app.text("[data-test=changes]"))
    check(app.text("[data-test=working-days]") == "13", app.text("[data-test=working-days]"))
    # Capacity recalculation and cards beyond the new end moving to Unassigned are tested with US-15 / US-16.


@test("US-11 AC-4 Jira unreachable at page load: last data visible with a banner, Reload disabled")
def _(app):
    start(app)
    open_plan(app, save=True)
    app.page.evaluate("() => localStorage.setItem('scp-mock-scenario', 'down')")
    app.reload(wait_connected=False)
    app.mapping()
    app.page.wait_for_selector("[data-test=conn-status] >> text=could not be reached")
    app.tab(TICKETS)
    check(app.page.locator("[data-test=tickets] tbody tr").count() == 10, "last data visible")
    banner = app.text("[data-test=offline-banner]")
    check("Jira is not available" in banner and "last loaded" in banner, banner)
    check(app.page.is_disabled("[data-act=reload]"), "Reload disabled")


@test("US-11 Reload is disabled before a plan is open")
def _(app):
    start(app)
    check(app.page.is_disabled("[data-act=reload]"), "no plan, no reload")
    check(app.page.is_visible("[data-test=no-plan]"), "empty state")


# ---------------------------------------------------------------- v0.11 · R2 (US-07, US-08, US-11, US-28, US-29)

def member(pid, name, alloc=100):
    return {"id": pid, "name": name, "alloc": alloc}


def v2_config(orion_boards=((41, "NWD Scrum board"),), orion_members=None, release=True):
    """Config in the v0.11 shape: Squad Orion and Squad Vega mapped to boards, Squad Lyra to none."""
    cfg = saved_config()
    for k in ("boardId", "boardName", "team"):
        cfg["jira"].pop(k, None)
    if not release:
        cfg["jira"].pop("release", None)
    cfg["schemaVersion"] = 2
    cfg["teams"] = [
        {"name": "Squad Orion", "boards": [{"id": i, "name": n} for i, n in orion_boards], "members": orion_members or []},
        {"name": "Squad Vega", "boards": [{"id": 44, "name": "NWD Payments board"}], "members": [member("anna", "Anna Schmit")]},
        {"name": "Squad Lyra", "boards": [], "members": []},
    ]
    return cfg


def options(app, sel):
    return app.page.eval_on_selector(sel, "s => [...s.options].map(o => o.text)")


def backlog_keys(app):
    return app.page.eval_on_selector_all("[data-test=backlog] tbody tr[data-key]", "rs => rs.map(r => r.dataset.key)")


@test("US-07 AC-1 Team first: only teams with a board; the sprint list follows the team picked")
def _(app):
    start(app, v2_config(orion_boards=((41, "NWD Scrum board"), (43, "NWD Support board"))))
    check(options(app, "[data-act=team]") == ["Squad Orion", "Squad Vega"], options(app, "[data-act=team]"))
    sprints = options(app, "[data-act=sprint]")
    check(sprints == ["Choose a future sprint", "Sprint 26 · 4–22 Jan · NWD Scrum board, NWD Support board",
                      "Sprint 27 · 25 Jan–12 Feb · NWD Scrum board", "Support 9 · 4–15 Jan · NWD Support board"], sprints)
    app.page.select_option("[data-act=team]", "Squad Vega")
    app.page.wait_for_function("() => document.querySelector('[data-act=sprint]').options.length === 2")
    check(options(app, "[data-act=sprint]") == ["Choose a future sprint", "Vega 13 · 4–15 Jan · NWD Payments board"],
          options(app, "[data-act=sprint]"))


@test("US-07 AC-2 A plan opened for Squad Vega belongs to Vega: title, plan and its backlog")
def _(app):
    start(app, v2_config())
    app.page.select_option("[data-act=team]", "Squad Vega")
    app.page.wait_for_function("() => document.querySelector('[data-act=sprint]').options.length === 2")
    open_plan(app, sprint="4402")
    check(app.text("[data-test=plan-title]") == "Vega 13 · Squad Vega", app.text("[data-test=plan-title]"))
    check(app.state("S.plan.squad") == "Squad Vega", "plan records its team")
    check(backlog_keys(app) == ["NWD-480"], backlog_keys(app))


@test("US-07 No release chosen: no plan can be opened until JIRA Mapping has one")
def _(app):
    start(app, v2_config(release=False))
    check("the release to plan" in app.text("[data-test=no-plan]"), app.text("[data-test=no-plan]"))


@test("US-28 AC-1/2/3/4/5 Backlog: the team's open tickets of the release outside the sprint, another sprint named")
def _(app):
    start(app)
    open_plan(app)
    check(backlog_keys(app) == ["NWD-436", "NWD-446", "NWD-455", "NWD-470"], backlog_keys(app))
    heads = app.page.eval_on_selector_all("[data-test=backlog] thead th", "e => e.map(x => x.innerText)")
    check(heads == ["Ticket", "Summary", "Type", "Release", "Sprint", "Contributor (Dev)", "Backup Assignee (BA)", "SP", "Total MD", "Dev MD", "BA MD"], heads)
    r = [x.strip() for x in app.page.inner_text("[data-test=backlog] tr[data-key='NWD-470']").split("\t")]
    check(r == ["NWD-470", "Customer export v2", "Story", "2027.02", "Sprint 27", "Lorenzo", "Gabriela", "3", "5.0", "3.0", "2.0"], r)
    check("4 tickets · not counted in the sprint" in app.text("[data-test=backlog-totals]"), app.text("[data-test=backlog-totals]"))
    check(app.text("[data-test=ticket-facts]") == "10 · 31 · 48.0", "KPI cards count the sprint only")
    jql = app.page.evaluate("() => window.SCP_MOCK.lastBoardJql")
    check("fixVersion = 10012" in jql and 'status not in ("UAT","Ready for Deployment","Done","Closed","Cancelled","On Hold")' in jql and 'cf[11200] = 10100' in jql, jql)
    t = app.text("[data-test=backlog]")
    for k in ("NWD-451", "NWD-456", "NWD-457", "NWD-458", "NWD-462", "NWD-412"):
        check(k not in t, k + " must not be in the backlog")


@test("US-28 Two boards: each ticket once; the planned sprint's tickets stay out")
def _(app):
    start(app, v2_config(orion_boards=((41, "NWD Scrum board"), (43, "NWD Support board"))))
    open_plan(app)
    keys = backlog_keys(app)
    check(keys == ["NWD-436", "NWD-446", "NWD-455", "NWD-459", "NWD-470"], keys)
    check("Support 9" in app.page.inner_text("[data-test=backlog] tr[data-key='NWD-459']"), "sprint named")


@test("US-29 AC-1/2/4 Another release and no release: highlighted with the reason, still counted")
def _(app):
    start(app)
    with_issue(app, "NWD-435", release=None)
    open_plan(app)
    check("Release 2027.03, not 2027.02" in cell(app, "NWD-438", "release").replace("\n", " ") or
          "Release 2027.03, not 2027.02" in row(app, "NWD-438"), row(app, "NWD-438"))
    check("No release" in row(app, "NWD-435"), row(app, "NWD-435"))
    hl = app.text("[data-test=highlights]")
    check("2 tickets highlighted · still counted" in hl and "NWD-438 Release 2027.03, not 2027.02" in hl and "NWD-435 No release" in hl, hl)
    check(app.text("[data-test=ticket-facts]") == "10 · 31 · 48.0", "still counted")


@test("US-29 AC-3 A Contributor or Backup Assignee outside the team is highlighted 'not in team'")
def _(app):
    members = [member("lorenzo", "Lorenzo"), member("marc", "Marc"), member("priya", "Priya"), member("gabriela", "Gabriela")]
    start(app, v2_config(orion_members=members))
    open_plan(app)
    r = row(app, "NWD-427")
    check("not in team: Karthik (Backup Assignee)" in r, r)
    check("not in team" not in row(app, "NWD-412"), row(app, "NWD-412"))
    check("highlighted" in app.text("[data-test=highlights]"), "counted in the panel")


@test("US-11 AC-5 Reload lists a ticket new in the backlog")
def _(app):
    start(app)
    open_plan(app)
    b = app.fixture("backlog")
    b["41"].append({"key": "NWD-490", "summary": "Fee refunds", "type": "Story", "team": "Squad Orion", "sp": 2, "dev": ["priya"], "ba": ["karthik"]})
    app.set_fixture("backlog", b)
    app.page.click("[data-act=reload]")
    app.page.wait_for_selector("[data-test=changes]")
    check("+ NWD-490 in the backlog" in app.text("[data-test=changes]"), app.text("[data-test=changes]"))
    check("NWD-490" in backlog_keys(app), backlog_keys(app))


@test("US-28 A plan saved before v0.11 has no backlog yet: Reload loads it")
def _(app):
    start(app)
    open_plan(app)
    app.page.evaluate("() => { delete SCP.state.plan.backlog; SCP.app.render(); }")
    check("Click Reload from Jira to load the backlog" in app.text("[data-test=backlog-none]"), "hint")
    app.page.click("[data-act=reload]")
    app.page.wait_for_selector("[data-test=backlog]")
    check(len(backlog_keys(app)) == 4, backlog_keys(app))


# ---------------------------------------------------------------- R3 · shaping the plan (US-30, US-31, US-11 AC-6/7)

ORION = [member("lorenzo", "Lorenzo"), member("marc", "Marc"), member("priya", "Priya"),
         member("gabriela", "Gabriela"), member("karthik", "Karthik")]


def sprint_keys(app):
    return app.page.eval_on_selector_all("[data-test=tickets] tbody tr[data-key]", "rs => rs.map(r => r.dataset.key)")


def move(app, key):
    app.page.click("tr[data-key='%s'] [data-act=move]" % key)
    app.settle()


def fill(app, key, field, value):
    app.page.select_option("[data-act=fill][data-key='%s'][data-field=%s]" % (key, field), value)
    app.settle(250)


def drag(app, source, target):
    """HTML5 drag and drop as the browser fires it. The test Chrome does not start a
    native drag from mouse moves, so the drag events are dispatched in order."""
    app.page.evaluate("""([s, t]) => {
        const src = document.querySelector(s), dt = new DataTransfer();
        src.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
        const tg = document.querySelector(t);
        const over = new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt });
        tg.dispatchEvent(over);
        if (over.defaultPrevented) { tg.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); }
        src.isConnected && src.dispatchEvent(new DragEvent('dragend', { bubbles: true, dataTransfer: dt })); }""", [source, target])
    app.settle()


def calendar_keys(app):
    return app.page.evaluate("""() => { const c = SCP.calc.planCalendar(SCP.state.plan, SCP.state.config);
        const ks = new Set(); c.rows.forEach(r => r.cards.forEach(k => ks.add(k.key))); c.unassigned.forEach(k => ks.add(k.key));
        return [...ks]; }""")


@test("US-30 AC-1 Out of the sprint: NWD-427 shows in the backlog 'moved in plan'; KPI cards and calendar drop it")
def _(app):
    start(app)
    open_plan(app)
    check("NWD-427" in calendar_keys(app), "on the calendar before")
    move(app, "NWD-427")
    check("NWD-427" not in sprint_keys(app), sprint_keys(app))
    check("NWD-427" in backlog_keys(app), backlog_keys(app))
    check("moved in plan" in app.page.inner_text("[data-test=backlog] tr[data-key='NWD-427']"), "tag")
    check("Sprint 26 in Jira" in app.page.inner_text("[data-test=backlog] tr[data-key='NWD-427']"), "Jira sprint shown")
    check(app.text("[data-test=ticket-facts]") == "9 · 29 · 45.0", app.text("[data-test=ticket-facts]"))
    check("NWD-427" not in calendar_keys(app), calendar_keys(app))
    check(app.page.is_visible("[data-test=unsaved]"), "unsaved")


@test("US-30 AC-2 Into the sprint by drag: NWD-455 shows in the sprint 'moved in plan' and its MD counts")
def _(app):
    start(app)
    open_plan(app)
    drag(app, "[data-test=backlog] tr[data-key='NWD-455']", "[data-drop=sprint] tbody")
    check("NWD-455" in sprint_keys(app) and "NWD-455" not in backlog_keys(app), (sprint_keys(app), backlog_keys(app)))
    check("moved in plan" in row(app, "NWD-455"), row(app, "NWD-455"))
    check(app.text("[data-test=ticket-facts]") == "11 · 32 · 49.0", app.text("[data-test=ticket-facts]"))
    check("NWD-455" in calendar_keys(app), "on the calendar")
    # Dropping on the table it came from does nothing.
    drag(app, "[data-test=tickets] tr[data-key='NWD-412']", "[data-drop=sprint] tbody")
    check("NWD-412" in sprint_keys(app) and app.state("Object.keys(S.plan.moves)") == ["NWD-455"], app.state("Object.keys(S.plan.moves)"))


@test("US-30 Rows can really be dragged: the style reset keeps Chrome's draggable rule (user-drag: element)")
def _(app):
    start(app)
    open_plan(app)
    v = app.page.eval_on_selector("[data-test=tickets] tr[data-key='NWD-412']", "r => getComputedStyle(r).webkitUserDrag")
    check(v == "element", "-webkit-user-drag is " + repr(v) + ": Chrome will not start a drag")
    v = app.page.eval_on_selector("[data-test=backlog] tr[data-key='NWD-436']", "r => getComputedStyle(r).webkitUserDrag")
    check(v == "element", "backlog row: " + repr(v))


@test("US-30 While dragging, the table it can be dropped on is outlined")
def _(app):
    start(app)
    open_plan(app)
    out = app.page.evaluate("""() => {
        const row = document.querySelector("[data-test=tickets] tr[data-key='NWD-412']");
        const dt = new DataTransfer();
        row.dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: dt }));
        const r = [document.querySelector('[data-drop=backlog]').classList.contains('is-droptarget'),
                   document.querySelector('[data-drop=sprint]').classList.contains('is-droptarget')];
        row.dispatchEvent(new DragEvent('dragend', { bubbles: true, dataTransfer: dt }));
        return r.concat([!!document.querySelector('.is-droptarget')]); }""")
    check(out == [True, False, False], out)


@test("US-30 AC-3/4 Two moves are kept by Save plan and a page reload; Jira is not written")
def _(app):
    start(app)
    open_plan(app)
    move(app, "NWD-427")
    move(app, "NWD-470")
    app.page.click("[data-act=save-plan]")
    app.page.wait_for_selector(".scp-notice >> text=Plan saved")
    app.reload()
    app.tab(TICKETS)
    check("NWD-470" in sprint_keys(app) and "NWD-427" in backlog_keys(app), (sprint_keys(app), backlog_keys(app)))
    check(app.text("[data-test=ticket-facts]") == "10 · 32 · 50.0", app.text("[data-test=ticket-facts]"))
    calls = app.page.evaluate("() => window.SCP_MOCK.calls")
    check(not [c for c in calls if "/rest/api/2/issue/" in c], [c for c in calls if "/issue/" in c])
    check(app.state("Object.keys(SCP.jira).filter(k => /update|put|edit|move|write/i.test(k))") == [], "no Jira write calls in the code")


@test("US-30 AC-5 Keyboard: M on a focused row moves it to the other table and back")
def _(app):
    start(app)
    open_plan(app)
    app.page.focus("[data-test=tickets] tr[data-key='NWD-430']")
    app.page.keyboard.press("m")
    app.settle()
    check("NWD-430" in backlog_keys(app), backlog_keys(app))
    check(app.page.evaluate("() => document.activeElement.dataset.key") == "NWD-430", "focus stays on the row")
    app.page.keyboard.press("m")
    app.settle()
    check("NWD-430" in sprint_keys(app), "moved back")
    check(app.state("Object.keys(S.plan.moves).length") == 0, "moving back undoes the move")
    check("moved in plan" not in row(app, "NWD-430"), "no tag once back")


@test("US-30 A read-only or closed plan has no move buttons and no draggable rows")
def _(app):
    start(app)
    open_plan(app)
    app.page.evaluate("() => { SCP.state.plan.status = 'closed'; SCP.app.render(); }")
    check(app.page.locator("[data-act=move]").count() == 0, "no move buttons")
    check(app.page.locator("tr[draggable=true]").count() == 0, "no drag")
    check(app.page.locator("[data-act=fill]").count() == 0, "no fill pickers")


@test("US-31 AC-1/3 SP 5 picked on NWD-444: 8 MD, 'set in plan', 'no Story Points' clears; bands offered")
def _(app):
    start(app, v2_config(orion_members=ORION))
    open_plan(app)
    opts = options(app, "[data-act=fill][data-key='NWD-444'][data-field=sp]")
    check(opts == ["⚠ —", "1", "2", "3", "5", "8", "13", "21", "34", "55", "89", "144"], opts)
    fill(app, "NWD-444", "sp", "5")
    check(cell(app, "NWD-444", "total") == "8.0", cell(app, "NWD-444", "total"))
    check(cell(app, "NWD-444", "sp") == "5 set in plan", cell(app, "NWD-444", "sp"))
    check("NWD-444 no Story Points" not in app.text("[data-test=flags]"), app.text("[data-test=flags]"))
    check("NWD-444" in app.text("[data-test=flags]"), "still flagged for Dev and BA")


@test("US-31 AC-2 An empty Backup Assignee offers only Orion's members; the pick counts at once")
def _(app):
    start(app, v2_config(orion_members=ORION))
    open_plan(app)
    opts = options(app, "[data-act=fill][data-key='NWD-441'][data-field=ba]")
    check(opts == ["⚠ Missing → Unassigned", "Lorenzo", "Marc", "Priya", "Gabriela", "Karthik"], opts)
    fill(app, "NWD-441", "ba", "gabriela")
    check(cell(app, "NWD-441", "ba") == "Gabriela set in plan", cell(app, "NWD-441", "ba"))
    check(app.state("SCP.calc.planTickets(S.plan).filter(t => t.key === 'NWD-441')[0].ba[0].id") == "gabriela", "planned on Gabriela")
    check(app.state("S.plan.tickets.filter(t => t.key === 'NWD-441')[0].ba.length") == 0, "the Jira ticket is unchanged")
    check("chloe" not in str(app.state("[...document.querySelectorAll('[data-act=fill] option')].map(o => o.value)")), "no Vega people")


@test("US-31 AC-4 Values set in the plan are kept by Save plan and a page reload; Clear removes one")
def _(app):
    start(app, v2_config(orion_members=ORION))
    open_plan(app)
    fill(app, "NWD-444", "sp", "5")
    fill(app, "NWD-444", "dev", "priya")
    app.page.click("[data-act=save-plan]")
    app.page.wait_for_selector(".scp-notice >> text=Plan saved")
    app.reload()
    app.tab(TICKETS)
    check(cell(app, "NWD-444", "sp") == "5 set in plan" and cell(app, "NWD-444", "dev") == "Priya set in plan",
          (cell(app, "NWD-444", "sp"), cell(app, "NWD-444", "dev")))
    fill(app, "NWD-444", "dev", "")
    check(app.state("S.plan.values['NWD-444'].dev === undefined && S.plan.values['NWD-444'].sp === 5"), "dev cleared, SP kept")


@test("US-31 AC-5 Change a Jira value: Lorenzo to Priya, 'changed in plan', Lorenzo struck, Dev MD on Priya, footer count")
def _(app):
    start(app, v2_config(orion_members=ORION + [member("marco", "Marco Rossi", 50)]))
    open_plan(app)
    opts = options(app, "[data-act=fill][data-key='NWD-412'][data-field=dev]")
    check(opts == ["Lorenzo", "Marc", "Priya", "Gabriela", "Karthik", "Marco Rossi"], opts)
    before = app.state("SCP.calc.planCalendar(S.plan, S.config).rows.filter(r => r.resource.id === 'priya')[0].cards.length")
    fill(app, "NWD-412", "dev", "priya")
    check(cell(app, "NWD-412", "dev") == "Priya Lorenzo changed in plan", cell(app, "NWD-412", "dev"))
    check(app.page.inner_text("[data-test=tickets] tr[data-key='NWD-412'] [data-test=jira-was]") == "Lorenzo", "struck")
    check(app.page.eval_on_selector("[data-test=tickets] tr[data-key='NWD-412'] [data-test=jira-was]", "e => e.tagName") == "S", "struck through")
    after = app.state("SCP.calc.planCalendar(S.plan, S.config).rows.filter(r => r.resource.id === 'priya')[0].cards.length")
    check(after == before + 1, (before, after))
    check(app.text("[data-test=changed-count]") == "1 value changed in plan", app.text("[data-test=totals]"))
    check(app.state("S.plan.tickets.filter(t => t.key === 'NWD-412')[0].dev[0].id") == "lorenzo", "Jira ticket unchanged")
    fill(app, "NWD-412", "sp", "8")
    check(cell(app, "NWD-412", "sp") == "8 5 changed in plan" and cell(app, "NWD-412", "total") == "12.0", (cell(app, "NWD-412", "sp"), cell(app, "NWD-412", "total")))
    check(app.text("[data-test=changed-count]") == "2 values changed in plan", app.text("[data-test=changed-count]"))


@test("US-31 AC-6 'Jira value' undoes a change; picking the Jira person again also undoes it")
def _(app):
    start(app, v2_config(orion_members=ORION))
    open_plan(app)
    fill(app, "NWD-412", "dev", "priya")
    check(options(app, "[data-act=fill][data-key='NWD-412'][data-field=dev]")[0] == "↺ Jira value (Lorenzo)", "undo option")
    fill(app, "NWD-412", "dev", "")
    check(cell(app, "NWD-412", "dev") == "Lorenzo", cell(app, "NWD-412", "dev"))
    check(app.page.locator("[data-test=changed-count]").count() == 0, "count gone")
    fill(app, "NWD-412", "ba", "karthik")
    fill(app, "NWD-412", "ba", "gabriela")
    check(app.state("S.plan.values['NWD-412'] === undefined"), "back to Jira")


@test("US-10 / US-31 Multi-person ticket: listed people first, then the team; a listed pick is not a change")
def _(app):
    start(app, v2_config(orion_members=ORION))
    open_plan(app)
    opts = options(app, "[data-act=fill][data-key='NWD-418'][data-field=dev]")
    check(opts == ["Priya", "Marc", "Lorenzo", "Gabriela", "Karthik"], opts)
    fill(app, "NWD-418", "dev", "marc")
    check(cell(app, "NWD-418", "dev") == "Marc", cell(app, "NWD-418", "dev"))
    check(app.state("S.plan.values['NWD-418'] === undefined && S.plan.tickets.filter(t => t.key === 'NWD-418')[0].devPick === 'marc'"), "FR-32 pick")
    fill(app, "NWD-418", "dev", "lorenzo")
    check(cell(app, "NWD-418", "dev") == "Lorenzo Priya & Marc changed in plan", cell(app, "NWD-418", "dev"))


@test("US-31 AC-7 A ticket moved into the sprint can be set; backlog rows cannot")
def _(app):
    start(app, v2_config(orion_members=ORION))
    open_plan(app)
    move(app, "NWD-455")
    check(app.page.locator("[data-test=tickets] [data-act=fill][data-key='NWD-455']").count() == 3, "three pickers")
    check(app.page.locator("[data-test=backlog] [data-act=fill]").count() == 0, "backlog read-only")


@test("US-31 AC-8 / US-29 AC-3 'not in team' follows the planned person")
def _(app):
    start(app, v2_config(orion_members=[m for m in ORION if m["id"] != "karthik"]))
    open_plan(app)
    check(app.page.locator("[data-test=tickets] tr[data-key='NWD-427'] [data-test=hl-team]").count() == 1, "Karthik outside the team")
    fill(app, "NWD-427", "ba", "gabriela")
    check(app.page.locator("[data-test=tickets] tr[data-key='NWD-427'] [data-test=hl-team]").count() == 0, "cleared by a member")
    fill(app, "NWD-427", "ba", "")
    check(app.page.locator("[data-test=tickets] tr[data-key='NWD-427'] [data-test=hl-team]").count() == 1, "back with Jira's person")


@test("US-11 AC-8 A changed value stays while Jira keeps its value; Jira changing it wins")
def _(app):
    start(app, v2_config(orion_members=ORION))
    open_plan(app)
    fill(app, "NWD-412", "dev", "priya")
    app.page.click("[data-act=reload]")
    app.page.wait_for_selector("[data-test=changes]")
    check(cell(app, "NWD-412", "dev") == "Priya Lorenzo changed in plan", cell(app, "NWD-412", "dev"))
    with_issue(app, "NWD-412", dev=["marc"])
    app.page.click("[data-act=reload]")
    app.settle(400)
    check(cell(app, "NWD-412", "dev") == "Marc replaced by Jira", cell(app, "NWD-412", "dev"))
    check("NWD-412 Contributor Priya changed in plan → replaced by Jira (Marc)" in app.text("[data-test=changes]"), app.text("[data-test=changes]"))


@test("US-31 With no team members mapped, Dev and BA cannot be filled; SP still can")
def _(app):
    start(app)
    open_plan(app)
    check(app.page.locator("[data-act=fill][data-key='NWD-441'][data-field=ba]").count() == 0, "no picker for an empty cell")
    check("Add members in JIRA Mapping" in cell(app, "NWD-441", "ba"), cell(app, "NWD-441", "ba"))
    check(app.page.locator("[data-act=fill][data-key='NWD-444'][data-field=sp]").count() == 1, "SP picker")


@test("US-31 A ticket moved to the backlog cannot be filled; moved into the sprint, it can")
def _(app):
    start(app, v2_config(orion_members=ORION))
    open_plan(app)
    move(app, "NWD-444")
    check(app.page.locator("[data-act=fill][data-key='NWD-444']").count() == 0, "no picker in the backlog")
    check(app.state("SCP.tabs.tickets.setValue('NWD-444', 'sp', 5)") is False, "refused")


@test("US-11 AC-6 A value set in the plan stays on Reload while Jira still has none")
def _(app):
    start(app, v2_config(orion_members=ORION))
    open_plan(app)
    fill(app, "NWD-444", "sp", "5")
    app.page.click("[data-act=reload]")
    app.page.wait_for_selector("[data-test=changes]")
    check(cell(app, "NWD-444", "sp") == "5 set in plan", cell(app, "NWD-444", "sp"))
    check("replaced by Jira" not in app.text("[data-test=tickets]"), "nothing replaced")


@test("US-11 AC-7 Jira wins: SP 3 in Jira replaces the plan's 5, marked and listed")
def _(app):
    start(app, v2_config(orion_members=ORION))
    open_plan(app)
    fill(app, "NWD-444", "sp", "5")
    with_issue(app, "NWD-444", sp=3)
    app.page.click("[data-act=reload]")
    app.page.wait_for_selector("[data-test=changes]")
    check(cell(app, "NWD-444", "sp") == "3 replaced by Jira", cell(app, "NWD-444", "sp"))
    check("NWD-444 SP 5 set in plan → replaced by Jira (3)" in app.text("[data-test=changes]"), app.text("[data-test=changes]"))
    check(app.state("S.plan.values['NWD-444'] === undefined"), "plan value dropped")
    check(cell(app, "NWD-444", "total") == "5.0", cell(app, "NWD-444", "total"))


@test("US-11 AC-7 Jira wins for a person set in the plan")
def _(app):
    start(app, v2_config(orion_members=ORION))
    open_plan(app)
    fill(app, "NWD-441", "ba", "priya")
    with_issue(app, "NWD-441", ba=["karthik"])
    app.page.click("[data-act=reload]")
    app.page.wait_for_selector("[data-test=changes]")
    check(cell(app, "NWD-441", "ba") == "Karthik replaced by Jira", cell(app, "NWD-441", "ba"))
    check("NWD-441 Backup Assignee Priya set in plan → replaced by Jira (Karthik)" in app.text("[data-test=changes]"), app.text("[data-test=changes]"))


@test("US-11 AC-7 Jira wins for a move: NWD-470 moved in, then Jira takes it out of Sprint 27")
def _(app):
    start(app)
    open_plan(app)
    move(app, "NWD-470")
    issues = app.fixture("issues")
    t = [i for i in issues["2700"] if i["key"] == "NWD-470"][0]
    issues["2700"] = []
    app.set_fixture("issues", issues)
    b = app.fixture("backlog")
    b["41"].append(t)
    app.set_fixture("backlog", b)
    app.page.click("[data-act=reload]")
    app.page.wait_for_selector("[data-test=changes]")
    check("NWD-470" in backlog_keys(app), backlog_keys(app))
    check("replaced by Jira" in app.page.inner_text("[data-test=backlog] tr[data-key='NWD-470']"), "marked")
    check("NWD-470 moved into Sprint 26 in plan → replaced by Jira (now in no sprint)" in app.text("[data-test=changes]"), app.text("[data-test=changes]"))
    check(app.state("Object.keys(S.plan.moves).length") == 0, "move dropped")


@test("US-11 AC-6 A move stays on Reload while Jira has not moved the ticket; Jira doing the same move drops it quietly")
def _(app):
    start(app)
    open_plan(app)
    move(app, "NWD-427")
    move(app, "NWD-455")
    app.page.click("[data-act=reload]")
    app.page.wait_for_selector("[data-test=changes]")
    check("NWD-427" in backlog_keys(app) and "NWD-455" in sprint_keys(app), "both kept")
    issues = app.fixture("issues")
    issues["2600"] = [i for i in issues["2600"] if i["key"] != "NWD-427"]
    app.set_fixture("issues", issues)
    app.page.click("[data-act=reload]")
    app.settle(400)
    check(app.state("Object.keys(S.plan.moves)") == ["NWD-455"], app.state("Object.keys(S.plan.moves)"))
    check("replaced by Jira" not in app.text("[data-test=changes]"), app.text("[data-test=changes]"))


if __name__ == "__main__":
    sys.exit(1 if run(sys.argv[1] if len(sys.argv) > 1 else None) else 0)
