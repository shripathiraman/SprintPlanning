"""
tests/ui_epic_v019.py — TEST ONLY. Planning another team whose boards include one with no
sprints (a Kanban board answers HTTP 400), and the one "Save" label on every save button.
"""
import sys

import uitest
from ui_epic_b import start, v2_config, options
from uitest import check, run, test

uitest._TESTS.clear()   # only this file's tests, not those of ui_epic_b imported above


@test("v0.19 A team with a Kanban board: its other boards' sprints still load, the board is named, New Sprint Planning can be clicked")
def _(app):
    cfg = v2_config()
    cfg["teams"][1]["boards"].append({"id": 42, "name": "NWD Kanban"})
    start(app, cfg)
    app.page.select_option("[data-act=team]", "Squad Vega")
    app.page.wait_for_function("() => document.querySelector('[data-act=sprint]').options.length === 2")
    check(options(app, "[data-act=sprint]") == ["Choose a future sprint", "Vega 13 · 4–15 Jan · NWD Payments board"],
          options(app, "[data-act=sprint]"))
    note = app.text(".scp-notice")
    check("NWD Kanban" in note and "does not support sprints" in note and "did not answer" not in note, note)
    check(app.page.is_disabled("[data-act=new-plan]"), "disabled until a sprint is picked")
    app.page.select_option("[data-act=sprint]", "4402")
    check(not app.page.is_disabled("[data-act=new-plan]"), "New Sprint Planning enabled")


@test("v0.19 Every save button reads Save, on Config, JIRA Mapping and Tabs 2 to 5")
def _(app):
    start(app, v2_config())
    check(app.text("[data-act=save-plan]") == "Save", app.text("[data-act=save-plan]"))
    for t in ["0 · Config", "1 · JIRA Mapping"]:
        app.tab(t)
        check(app.text("[data-act=save-config]") == "Save", (t, app.text("[data-act=save-config]")))
    check("Save plan" not in app.page.inner_text("#scp-root") and "Save config" not in app.page.inner_text("#scp-root"), "no old label left")


@test("v0.19 Sprint JQL leaves out Done tickets: a Done ticket of Sprint 26 is not in the sprint table, and the JQL leaves out the six statuses")
def _(app):
    from fixtures import att, saved_config
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    issues = app.fixture("issues")
    issues["2600"][0]["done"] = True
    done_key = issues["2600"][0]["key"]
    start(app, fixtures={"issues": issues})
    app.page.select_option("[data-act=sprint]", "2600")
    app.settle()
    app.page.click("[data-act=new-plan]")
    app.page.wait_for_selector("[data-test=tickets]")
    app.settle()
    keys = app.page.eval_on_selector_all("[data-test=tickets] tbody tr[data-key]", "rs => rs.map(r => r.dataset.key)")
    check(done_key not in keys and len(keys) == 9, keys)   # 10 tickets in the sample plan, one Done
    row = app.text("[data-test=sprint-jql-row]")
    check(row.count("status not in (") == 1 and "statusCategory" not in row, row)
    check(app.page.evaluate("() => window.SCP.jira.boardJql(window.SCP.state.config, 'Squad Orion')").count("status not in (") == 1, "backlog JQL has it once")


if __name__ == "__main__":
    sys.exit(1 if run(sys.argv[1] if len(sys.argv) > 1 else None) else 0)
