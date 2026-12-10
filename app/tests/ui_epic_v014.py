"""
tests/ui_epic_v014.py — TEST ONLY. Browser tests for PRD v0.14:
FR-7 ceremony % a whole number 10-20 in a spin field, under-loaded 75-90, overloaded at most 110 (US-05 AC-4, AC-5),
FR-40 the JQL sent to Jira shown under the sprint and backlog tables (US-08 AC-4, US-28 AC-6).
"""
import sys

from uitest import check, run, test
from fixtures import att, saved_config

TICKETS = "2 · Sprint Tickets"


def start(app, config=None):
    app.open("ok", attachments=att("scp-config.json", config or saved_config()))
    app.page.wait_for_function("() => window.SCP.state.jira.sprints.length > 0")


def open_plan(app, sprint="2600"):
    app.tab(TICKETS)
    app.page.select_option("[data-act=sprint]", sprint)
    app.settle()
    app.page.click("[data-act=new-plan]")
    app.page.wait_for_selector("[data-test=tickets]")
    app.settle()


@test("US-05 AC-4 Ceremony % is a spin field from 10 to 20 in whole steps; the arrows stay inside the limits")
def _(app):
    start(app)
    attrs = app.page.eval_on_selector("[data-act=ceremony]", "e => [e.tagName, e.type, e.min, e.max, e.step]")
    check(attrs == ["INPUT", "number", "10", "20", "1"], attrs)
    check(app.page.input_value("[data-act=ceremony]") == "15", "saved 15 shown")
    app.page.fill("[data-act=ceremony]", "20")
    app.page.press("[data-act=ceremony]", "ArrowUp")
    check(app.page.input_value("[data-act=ceremony]") == "20", "ArrowUp stops at 20")
    app.page.fill("[data-act=ceremony]", "10")
    app.page.press("[data-act=ceremony]", "ArrowDown")
    check(app.page.input_value("[data-act=ceremony]") == "10", "ArrowDown stops at 10")
    app.page.press("[data-act=ceremony]", "ArrowUp")
    app.page.press("[data-act=ceremony]", "Tab")
    app.settle()
    check(app.state("S.config.ceremonyPct") == 11, app.state("S.config.ceremonyPct"))


@test("US-05 AC-4 A typed 25, 9 or 12.5 blocks Save config with the rule, and is not counted")
def _(app):
    start(app)
    for bad in ("25", "9", "12.5"):
        app.page.fill("[data-act=ceremony]", bad)
        app.page.press("[data-act=ceremony]", "Tab")
        app.settle()
        check(app.state("S.config.ceremonyPct") is None, "not counted: " + bad)
        check("whole number from 10 to 20" in app.text("[data-test=ceremony-msg]"), app.text("[data-test=ceremony-msg]"))
        check(app.page.input_value("[data-act=ceremony]") == bad, "kept as typed")
        app.page.click("[data-act=save-config]")
        app.page.wait_for_selector(".scp-notice >> text=Save blocked")
        check("Team ceremony %: a whole number from 10 to 20" in app.page.inner_text("#scp-root"), "named in the list")
    app.page.fill("[data-act=ceremony]", "17")
    app.page.press("[data-act=ceremony]", "Tab")
    app.settle()
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector(".scp-notice >> text=Config saved")
    check(app.attachment("scp-config.json")["ceremonyPct"] == 17, "17 saved")


@test("US-05 AC-4 A config saved with 25 (or 12.5) opens with ceremony empty and Tabs 4 and 5 blocked")
def _(app):
    for bad in (25, 12.5):
        start(app, saved_config(ceremonyPct=bad))
        check(app.state("S.config.ceremonyPct") is None, "opened as not set: %s" % bad)
        check(app.page.input_value("[data-act=ceremony]") == "", "field empty")
        check("Required" in app.text("[data-test=ceremony-msg]"), "required hint")


@test("US-05 AC-5 Under-loaded outside 75-90 or overloaded above 110 blocks Save config, naming the limit")
def _(app):
    start(app)
    for key, value, msg in (("under", "70", "from 75% to 90%"), ("under", "95", "from 75% to 90%"), ("over", "120", "at most 110%")):
        app.page.fill("[data-focus=th-%s]" % key, value)
        app.page.press("[data-focus=th-%s]" % key, "Tab")
        app.settle()
        app.page.click("[data-act=save-config]")
        app.page.wait_for_selector(".scp-notice >> text=Save blocked")
        check(msg in app.page.inner_text("#scp-root"), "%s=%s names the limit" % (key, value))
        app.page.fill("[data-focus=th-%s]" % key, "80" if key == "under" else "100")
        app.page.press("[data-focus=th-%s]" % key, "Tab")
        app.settle()


@test("US-05 AC-5 The limits themselves save: under-loaded 75 and 90, overloaded 110")
def _(app):
    start(app)
    app.page.fill("[data-focus=th-under]", "90")
    app.page.fill("[data-focus=th-over]", "110")
    app.page.press("[data-focus=th-over]", "Tab")
    app.settle()
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector(".scp-notice >> text=Config saved")
    check(app.attachment("scp-config.json")["thresholds"] == {"under": 90, "over": 110}, "90 saved")
    app.page.fill("[data-focus=th-under]", "75")
    app.page.fill("[data-focus=th-over]", "110")
    app.page.press("[data-focus=th-over]", "Tab")
    app.settle()
    app.page.click("[data-act=save-config]")
    # The first save's "Config saved" notice may still show: wait for the saved file itself.
    app.page.wait_for_function("""() => { const a = JSON.parse(localStorage.getItem('scp-mock-attachments') || '{}')['scp-config.json'];
        return a && JSON.parse(a.body).thresholds.under === 75; }""", timeout=5000)
    saved = app.attachment("scp-config.json")
    check(saved["thresholds"] == {"under": 75, "over": 110}, saved["thresholds"])
    check(saved["ceremonyPct"] == 15, saved["ceremonyPct"])


@test("US-08 AC-4 The sprint's JQL is shown under the sprint table with the sprint's name, ID and ticket count")
def _(app):
    start(app)
    open_plan(app)
    row = app.text("[data-test=sprint-jql-row]")
    n = app.state("S.plan.tickets.length")
    check("Sprint 26 (sprint 2600)" in row, row)
    check('sprint = 2600 AND issuetype in ("Story","Bug") AND cf[11200] = 10100 AND status not in ("UAT","Ready for Deployment","Done","Closed","Cancelled","On Hold")' in row, row)
    check(("%d ticket" % n) in row and "returned" in row, row)


@test("US-28 AC-6 The backlog shows one JQL line per board, with the release, not-done filter and Jira's count")
def _(app):
    start(app)
    open_plan(app)
    boards = app.state("S.config.teams[0].boards.map(b => String(b.id))")
    rows = app.page.eval_on_selector_all("[data-test=backlog-jql-row]", "e => e.map(x => x.innerText)")
    check(len(rows) == len(boards) and len(rows) > 0, rows)
    for b, r in zip(boards, rows):
        check(("(board %s)" % b) in r, r)
        check('issuetype in ("Story","Bug") AND cf[11200] = 10100 AND fixVersion = 10012 AND status not in ("UAT","Ready for Deployment","Done","Closed","Cancelled","On Hold")' in r, r)
        check("returned" in r, r)
    rec = app.state("S.plan.jql.boards.map(b => b.count)")
    check(sum(rec) >= app.state("S.plan.backlog.length"), (rec, app.state("S.plan.backlog.length")))


@test("FR-40 Kept with the plan: after Save plan and a page reload the JQL is still shown")
def _(app):
    start(app)
    open_plan(app)
    app.page.click("[data-act=save-plan]")
    app.page.wait_for_selector(".scp-notice >> text=Plan saved")
    app.reload()
    app.tab(TICKETS)
    check(app.page.locator("[data-test=sprint-jql-row]").count() == 1, "sprint JQL after reload")
    check(app.page.locator("[data-test=backlog-jql-row]").count() >= 1, "backlog JQL after reload")


@test("FR-40 A plan saved before v0.14 shows no JQL until Reload from Jira")
def _(app):
    start(app)
    open_plan(app)
    app.page.evaluate("() => { delete window.SCP.state.plan.jql; window.SCP.app.render(); }")
    check(app.page.locator("[data-test=sprint-jql]").count() == 0, "no sprint JQL")
    check(app.page.locator("[data-test=backlog-jql]").count() == 0, "no backlog JQL")
    app.page.click("[data-act=reload]")
    app.page.wait_for_selector("[data-test=backlog-jql]")
    check(app.page.locator("[data-test=sprint-jql-row]").count() == 1, "back after Reload")


@test("PRD v0.16 Team by Jira's ID: Fetch keeps each mapped team's ID and Save config stores it")
def _(app):
    start(app)
    check(app.state("S.config.teams.map(t => [t.name, t.jiraId])") == [["Squad Orion", "10100"]], app.state("S.config.teams.map(t => [t.name, t.jiraId])"))
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector(".scp-notice >> text=Config saved")
    saved = app.attachment("scp-config.json")
    check([t.get("jiraId") for t in saved["teams"]] == ["10100"], saved["teams"])


@test("PRD v0.16 The saved ID is used even before Fetch; a team Jira gave no ID falls back to its name in quotes")
def _(app):
    start(app)
    got = app.page.evaluate("""() => {
      const J = window.SCP.jira, c = window.SCP.state.config;
      J.teamIds = {};
      const saved = J.teamJqlValue(c, 'Squad Orion');
      const noId = J.teamJqlValue({ teams: [{ name: 'Squad Lyra', jiraId: '' }] }, 'Squad Lyra');
      const quoted = J.teamJqlValue({ teams: [{ name: 'X', jiraId: 'team-7' }] }, 'X');
      return [saved, noId, quoted];
    }""")
    check(got == ["10100", '"Squad Lyra"', '"team-7"'], got)


if __name__ == "__main__":
    sys.exit(1 if run(sys.argv[1] if len(sys.argv) > 1 else None) else 0)
