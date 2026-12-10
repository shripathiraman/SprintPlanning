"""
tests/ui_epic_v026.py — TEST ONLY. PRD v0.26: 3 · Resources & Leave shows Resources, Leave and Office
holidays in this sprint as accordion sections (FR-41, US-32 AC-12 to AC-14), and a team member with no
location blocks the config Save (FR-34, US-26 AC-9).
Run: python3 tests/ui_epic_v026.py
"""
import sys

from fixtures import att
from ui_epic_c import members_config, start
from ui_epic_f import design_sprint
from uitest import _TESTS, check, run, test

_TESTS.clear()   # only this file's tests, not those of the files imported above

RESOURCES = "3 · Resources & Leave"


def sections(app):
    """{id: (title, summary, open, attention)} of the sections on the tab."""
    return {s[0]: tuple(s[1:]) for s in app.page.eval_on_selector_all("[data-section]", """ss => ss.map(s => [s.dataset.section,
        s.querySelector('.scp-acc__title').textContent, s.querySelector('[data-test=sec-summary]').textContent,
        s.classList.contains('is-open'), !!s.querySelector('[data-test=sec-attention]')])""")}


@test("US-32 AC-12 Resources & Leave: Resources and Leave open, Office holidays closed, Mark as inside Leave")
def _(app):
    start(app)
    order = app.page.eval_on_selector_all("[data-section]", "ss => ss.map(s => s.dataset.section)")
    check(order == ["resources", "leave", "holidays"], order)
    s = sections(app)
    check([s[k][0] for k in order] == ["Resources", "Leave", "Office holidays in this sprint"], s)
    check([s[k][2] for k in order] == [True, True, False], s)
    check(not app.page.is_visible("[data-test=holiday-row]"), "holidays hidden while closed")
    check(app.page.locator("[data-section=leave] .scp-acc__body [data-test=mark-as]").count() == 1, "Mark as inside Leave")
    app.page.click("[data-section=holidays] [data-act=sec-toggle]")
    app.settle()
    check(sections(app)["holidays"][2] and app.page.is_visible("[data-test=holiday-row]"), "opens on click")
    check(sections(app)["resources"][2], "opening one never closes another")


@test("US-32 AC-13 Summaries: Resources people, roles and net; Leave 3.5 days away · 3 people; holidays 1 · 2.0 days")
def _(app):
    design_sprint(app, save=False)
    s = sections(app)
    check(s["resources"][1] == "5 people · 3 Dev · 2 BA · net 56.9 MD", s["resources"])
    check(s["leave"][1] == "3.5 days away · 3 people", s["leave"])
    check(s["holidays"][1] == "1 holiday · 2.0 days", s["holidays"])


@test("US-32 AC-13 No days away and no holiday: 'no days away', 'none in this sprint'")
def _(app):
    start(app)
    check(sections(app)["leave"][1] == "no days away", sections(app)["leave"])
    app.page.evaluate("() => { SCP.state.config.locations.forEach(l => l.holidays = []); SCP.app.render(); }")
    app.settle()
    check(sections(app)["holidays"][1] == "none in this sprint", sections(app)["holidays"])



@test("US-32 AC-13 A day away that later becomes an office holiday is not counted in the Leave summary")
def _(app):
    start(app)
    app.page.click("[data-focus='leave-priya-2027-01-13']")
    app.settle()
    check(sections(app)["leave"][1] == "1 day away · 1 person", sections(app)["leave"])
    app.page.evaluate("() => { SCP.state.config.locations.find(l => l.id === 'ch').holidays.push({date: '2027-01-13', name: 'Bhogi'}); SCP.app.render(); }")
    app.settle()
    check(sections(app)["leave"][1] == "no days away", sections(app)["leave"])

@test("US-32 AC-14 Resources says 'Needs attention' while a person has no location, and stops once set")
def _(app):
    start(app, with_last_plan=False)
    check(sections(app)["resources"][3], "needs attention")
    check(not sections(app)["leave"][3] and not sections(app)["holidays"][3], sections(app))
    app.page.evaluate("() => { SCP.state.plan.resources.forEach(r => r.location = 'lu'); SCP.app.render(); }")
    app.settle()
    check(not sections(app)["resources"][3], "cleared")


@test("US-32 AC-10 Resources & Leave sections keep their state while switching tabs")
def _(app):
    start(app)
    app.page.click("[data-section=holidays] [data-act=sec-toggle]")
    app.page.click("[data-section=resources] [data-act=sec-toggle]")
    app.settle()
    app.tab("4 · Capacity Planning")
    app.tab(RESOURCES)
    s = sections(app)
    check((s["resources"][2], s["leave"][2], s["holidays"][2]) == (False, True, True), s)


@test("US-26 AC-9 A member with no location blocks the config Save, named with the team; Team members opens")
def _(app):
    app.open("ok", attachments=att("scp-config.json", members_config([("marc", "Marc", 100)])))
    app.mapping()
    app.page.wait_for_selector("[data-test=project-name] >> text=boards fetched")
    before = app.attachment("scp-config.json")
    check("is-open" not in app.page.get_attribute("[data-section=members]", "class"), "Team members closed on arrival")
    app.page.click("[data-act=save-config]")
    app.settle(300)
    errs = app.text("[data-test=save-errors]")
    check("Set a location for Marc in Squad Orion" in errs, errs)
    check("is-open" in app.page.get_attribute("[data-section=members]", "class"), "Save opened Team members")
    check(app.page.is_visible("[data-test=member-no-loc]"), "the member without location is in view")
    check(app.attachment("scp-config.json") == before, "nothing saved")
    app.page.evaluate("() => { SCP.state.config.teams[0].members[0].location = 'lu'; SCP.app.render(); }")
    app.settle()
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector(".scp-notice >> text=Config saved")
    check(app.attachment("scp-config.json")["teams"][0]["members"][0]["location"] == "lu", "saved once set")


if __name__ == "__main__":
    sys.exit(1 if run(sys.argv[1] if len(sys.argv) > 1 else None) else 0)
