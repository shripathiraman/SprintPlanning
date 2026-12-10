"""
tests/ui_epic_v021.py — TEST ONLY. PRD v0.21:
a team member's Role and Location are entered in 1 · JIRA Mapping (Location required to add) and shown,
not edited, in 3 · Resources & Leave; people not mapped keep the Role and Location dropdowns there.
Sprint and backlog JQL leave out status UAT, Ready for Deployment, Done, Closed, Cancelled and On Hold.
"""
import sys

from fixtures import att, saved_config
from ui_epic_b import member, open_plan, start, v2_config
from ui_epic_g import add, fetched
from uitest import _TESTS, check, run, test

_TESTS.clear()   # only this file's tests, not those of the files imported above

RESOURCES = "3 · Resources & Leave"
STATUSES = 'status not in ("UAT","Ready for Deployment","Done","Closed","Cancelled","On Hold")'


def mapped(pid, name, role, location, alloc=100):
    m = member(pid, name, alloc)
    m.update({"role": role, "location": location})
    return m


@test("v0.21 Member form: Role is Dev, BA or Both; Add stays disabled until a Location is picked; the row shows role and location")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    fetched(app)
    app.section("members")
    roles = app.page.eval_on_selector("[data-act=member-role]", "s => [...s.options].map(o => o.text)")
    check(roles == ["Dev", "BA", "Both"], roles)
    locs = app.page.eval_on_selector("[data-act=member-loc]", "s => [...s.options].map(o => o.text)")
    check(locs == ["Choose…", "Luxembourg", "Chennai"], locs)
    app.page.select_option("[data-act=member-team]", "Squad Orion")
    from ui_epic_g import find
    find(app, "marc")
    app.page.click("[data-test=member-results] [data-act=member-pick]:has-text('Marc')")
    app.settle()
    check(app.page.is_disabled("[data-act=member-add]"), "Add disabled with no location")
    app.page.select_option("[data-act=member-role]", "BA")
    app.page.select_option("[data-act=member-loc]", "ch")
    app.settle()
    check(not app.page.is_disabled("[data-act=member-add]"), "Add enabled once a location is picked")
    app.page.click("[data-act=member-add]")
    app.settle()
    row = app.text("[data-test=team-members][data-team='Squad Orion'] [data-test=member]")
    check("BA · Chennai" in row, row)
    m = app.page.evaluate("() => window.SCP.state.config.teams.filter(t => t.name === 'Squad Orion')[0].members[0]")
    check(m["role"] == "BA" and m["location"] == "ch", m)
    add(app, "Squad Orion", "marc", "Marc", 100, location="lu", role="Both")
    row = app.text("[data-test=team-members][data-team='Squad Orion'] [data-test=member]")
    check("Both · Luxembourg" in row and app.page.locator("[data-test=team-members][data-team='Squad Orion'] [data-test=member]").count() == 1, row)
    # Kept by Save and a page reload.
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector(".scp-notice >> text=Config saved")
    saved = [m for t in app.attachment("scp-config.json")["teams"] if t["name"] == "Squad Orion" for m in t["members"]]
    check(saved and saved[0]["role"] == "Both" and saved[0]["location"] == "lu", saved)
    app.reload()
    app.mapping()
    app.settle()
    row = app.text("[data-test=team-members][data-team='Squad Orion'] [data-test=member]")
    check("Both · Luxembourg" in row, "after reload: " + row)


@test("v0.21 Resources: a mapped member's Role and Location are shown from JIRA Mapping, not editable; a person not mapped keeps the dropdowns")
def _(app):
    start(app, v2_config(orion_members=[mapped("lorenzo", "Lorenzo", "Dev", "lu"), mapped("marc", "Marc", "Both", "ch")]))
    open_plan(app)
    app.tab(RESOURCES)
    app.settle()
    lor = "[data-test=resources] tr[data-id=lorenzo]"
    check(app.text(lor + " [data-test=role-mapped]") == "Dev" and app.text(lor + " [data-test=loc-mapped]") == "Luxembourg", app.text(lor))
    check(app.page.locator(lor + " select").count() == 0, "no dropdowns for a mapped member")
    check(app.text("[data-test=resources] tr[data-id=marc] [data-test=role-mapped]") == "Both", "Marc Both")
    check(app.text("[data-test=resources] tr[data-id=marc] [data-test=loc-mapped]") == "Chennai", "Marc Chennai")
    pri = "[data-test=resources] tr[data-id=priya]"
    check(app.page.locator(pri + " select[data-act=role]").count() == 1 and app.page.locator(pri + " select[data-act=location]").count() == 1,
          "ticket-only person keeps both dropdowns")
    # A change in JIRA Mapping shows in Resources and in the plan the capacity reads.
    app.page.evaluate("() => { const t = window.SCP.state.config.teams.filter(t => t.name === 'Squad Orion')[0]; t.members[0].location = 'ch'; t.members[0].role = 'BA'; }")
    app.tab("2 · Sprint Tickets")
    app.tab(RESOURCES)
    app.settle()
    check(app.text(lor + " [data-test=loc-mapped]") == "Chennai" and app.text(lor + " [data-test=role-mapped]") == "BA", app.text(lor))
    r = app.page.evaluate("() => window.SCP.state.plan.resources.filter(r => r.id === 'lorenzo')[0]")
    check(r["location"] == "ch" and r["role"] == "BA", r)


@test("v0.21 A member saved before v0.21 (no role or location in the mapping) keeps the plan's location; one with none is pointed to JIRA Mapping")
def _(app):
    start(app, v2_config(orion_members=[member("lorenzo", "Lorenzo")]))
    open_plan(app)
    app.tab(RESOURCES)
    app.settle()
    lor = "[data-test=resources] tr[data-id=lorenzo]"
    check("Set in 1 · JIRA Mapping" in app.text(lor + " [data-test=loc-mapped]"), app.text(lor))
    check("Lorenzo" in app.text("[data-test=location-missing]"), "missing location still blocks Capacity")


@test("v0.21 Sprint and backlog JQL leave out the six statuses: a UAT ticket is not in the sprint table, an In Review ticket is")
def _(app):
    from fixtures import att as _att
    app.open("ok", attachments=_att("scp-config.json", saved_config()))
    issues = app.fixture("issues")
    issues["2600"][0]["status"] = "UAT"
    issues["2600"][1]["status"] = "In Review"
    uat, review = issues["2600"][0]["key"], issues["2600"][1]["key"]
    start(app, fixtures={"issues": issues})
    app.page.select_option("[data-act=sprint]", "2600")
    app.settle()
    app.page.click("[data-act=new-plan]")
    app.page.wait_for_selector("[data-test=tickets]")
    app.settle()
    keys = app.page.eval_on_selector_all("[data-test=tickets] tbody tr[data-key]", "rs => rs.map(r => r.dataset.key)")
    check(uat not in keys and review in keys, keys)
    row = app.text("[data-test=sprint-jql-row]")
    check(STATUSES in row and "statusCategory" not in row, row)
    blj = app.page.evaluate("() => window.SCP.jira.boardJql(window.SCP.state.config, 'Squad Orion')")
    check(blj.endswith(STATUSES) and "statusCategory" not in blj, blj)


if __name__ == "__main__":
    sys.exit(1 if run(sys.argv[1] if len(sys.argv) > 1 else None) else 0)
