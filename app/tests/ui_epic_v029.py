"""
tests/ui_epic_v029.py — TEST ONLY. PRD v0.29 / FR-46: every ticket is read from Jira, with no cap.
The Team values page by ticket ID past the old 2,000 cap; the sprint and the backlog read past the
old 4,000 cap; "Reading tickets from Jira… n of N" shows while they are read; when Jira stops paging
before the end, the list is not used and the message points to the release and issue types.
Run: python3 tests/ui_epic_v029.py
"""
import sys

from fixtures import att, saved_config
from ui_epic_c import TICKETS
from uitest import _TESTS, check, run, test

_TESTS.clear()   # only this file's tests, not those of the file imported above


def fetched(app):
    app.mapping()
    app.page.wait_for_selector("[data-test=project-name] >> text=boards fetched", timeout=30000)


def big_sprint(app, count):
    """Sprint 2600 with `count` tickets, copies of its first ticket. Returns that ticket's team."""
    issues = app.fixture("issues")
    first = issues["2600"][0]
    issues["2600"] = [dict(first, key="NWD-%d" % (40000 + n)) for n in range(count)]
    app.set_fixture("issues", issues)
    return first["team"]


def read_sprint(app, team):
    return app.page.evaluate("""t => window.SCP.jira.sprintIssues('2600', window.SCP.state.config, t)
        .then(l => ({ n: l.length }), e => ({ kind: e.kind, msg: e.message }))""", team)


@test("US-26 AC-10 Every team found: a Team value first seen after ticket 2,000 is listed, read by ticket ID")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    app.set_fixture("openFiller", 2500)
    app.reload()
    fetched(app)
    teams = app.page.eval_on_selector("[data-act=member-team]", "s => [...s.options].map(o => o.text)")
    check("Squad Lyra" in teams, teams)
    jql = app.page.evaluate("() => window.SCP_MOCK.lastSearchJql")
    check(" AND id > " in jql and jql.endswith("ORDER BY id ASC"), jql)
    calls = [c for c in app.page.evaluate("() => window.SCP_MOCK.calls") if c.startswith("/rest/api/2/search")]
    check(len(calls) >= 3 and all("startAt=0&maxResults=1000" in c for c in calls), calls)


@test("FR-46 An empty page before the end of the Team values fails the fetch instead of keeping part of the teams")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    app.set_fixture("openFiller", 2500)
    app.set_fixture("searchStopAfter", 1000)
    app.reload()
    app.mapping()
    app.page.wait_for_selector("text=Jira stopped after 1,000 of", timeout=30000)
    r = app.page.evaluate("""() => window.SCP.jira.teamValues('customfield_11200', 'NWD')
        .then(t => ({ teams: t }), e => ({ kind: e.kind, msg: e.message }))""")
    check(r.get("kind") == "pagingLimit" and "1,000 of 2,5" in r.get("msg", ""), r)


@test("FR-46 'Reading tickets from Jira… n of N' shows while the Team values are read")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    app.set_fixture("openFiller", 2500)
    app.set_fixture("jiraDelayMs", 250)
    app.reload()
    app.mapping()
    el = app.page.wait_for_selector("[data-test=reading] >> text=Reading tickets from Jira", timeout=30000)
    t = el.text_content()
    check(" of 2,5" in t, t)
    app.page.wait_for_selector("[data-test=project-name] >> text=boards fetched", timeout=30000)
    check(app.page.locator("[data-test=reading]").count() == 0, "gone once read")


@test("US-08 AC-6 Every ticket: a sprint of 4,200 tickets is read whole")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    team = big_sprint(app, 4200)
    app.reload()
    app.page.wait_for_function("() => window.SCP.state.jira.sprints.length > 0")
    r = read_sprint(app, team)
    check(r.get("n") == 4200, r)


@test("US-28 AC-8 Past Jira's limit: the list fails whole and the message points to release and issue types")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    team = big_sprint(app, 450)
    app.set_fixture("pageWindow", 300)
    app.reload()
    app.page.wait_for_function("() => window.SCP.state.jira.sprints.length > 0")
    r = read_sprint(app, team)
    check(r.get("kind") == "pagingLimit", r)
    check("after 300 of 450 tickets" in r["msg"] and "release or the issue types in 1" in r["msg"], r)
    # Through the screen: New Sprint Planning opens no plan and says why.
    app.tab(TICKETS)
    app.page.select_option("[data-act=sprint]", "2600")
    app.settle()
    app.page.click("[data-act=new-plan]")
    app.page.wait_for_selector(".scp-notice >> text=Jira stopped after", timeout=30000)
    check(app.page.locator("[data-test=tickets]").count() == 0, "no plan opened from part of the sprint")


if __name__ == "__main__":
    sys.exit(run())
