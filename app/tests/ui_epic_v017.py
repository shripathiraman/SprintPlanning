"""
tests/ui_epic_v017.py — TEST ONLY. Browser tests for PRD v0.17 (FR-8, FR-25, FR-29):
unsaved Config / JIRA Mapping changes are shown, saved by Save plan before the plan,
never half-saved by Publish, and asked about before leaving the page.
"""
import sys

from fixtures import att, last_plan, saved_config
from uitest import check, run, test

TICKETS = "2 · Sprint Tickets"


def design_sprint(app):
    """Sprint 26 opened from the saved config and saved (plan and config both saved, nothing unsaved)."""
    a = att("scp-config.json", saved_config())
    a.update(att("scp-plan.json", last_plan()))
    app.open("ok", attachments=a)
    app.page.wait_for_function("() => window.SCP.state.jira.sprints.length > 0")
    app.tab(TICKETS)
    app.on_dialog(accept=True)
    app.page.select_option("[data-act=sprint]", "2600")
    app.page.wait_for_selector("[data-test=tickets]")
    app.page.click("[data-act=save-plan]")
    app.page.wait_for_selector(".scp-notice >> text=Plan saved")
    app.settle()


def publish(app):
    app.page.click("[data-act=publish]")
    app.page.wait_for_selector("[data-test=published-link], .scp-notice--warn, .scp-notice--error", timeout=8000)
    app.settle()


def set_ceremony(app, value):
    app.tab("0 · Config")
    app.page.fill("[data-act=ceremony]", value)
    app.page.press("[data-act=ceremony]", "Tab")
    app.settle()


@test("FR-8 'Unsaved config changes' shows beside Save config and Save plan, and goes once saved")
def _(app):
    design_sprint(app)
    check(app.page.locator("[data-test=config-unsaved]").count() == 0, "nothing unsaved after opening")
    set_ceremony(app, "18")
    check(app.page.locator("[data-test=config-unsaved]").count() == 1, "on Config")
    app.mapping()
    check(app.page.locator("[data-test=config-unsaved]").count() == 1, "on JIRA Mapping")
    app.tab(TICKETS)
    check(app.page.locator("[data-test=config-unsaved]").count() == 1, "beside Save plan")
    app.tab("0 · Config")
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector(".scp-notice >> text=Config saved")
    check(app.page.locator("[data-test=config-unsaved]").count() == 0, "gone after Save config")


@test("FR-25 Save plan saves unsaved Config changes first: after a page reload both are kept")
def _(app):
    design_sprint(app)
    set_ceremony(app, "18")
    app.tab(TICKETS)
    app.page.evaluate("() => { window.SCP.app.markDirty(); window.SCP.app.render(); }")
    app.page.click("[data-act=save-plan]")
    app.page.wait_for_selector(".scp-notice >> text=Config and plan saved")
    check(app.attachment("scp-config.json")["ceremonyPct"] == 18, "config written")
    check(app.attachment("scp-plan.json")["sprint"]["id"] in (2600, "2600"), "plan written")
    app.reload()
    check(app.state("S.config.ceremonyPct") == 18, "kept after reload")
    check(app.page.locator("[data-test=config-unsaved]").count() == 0, "nothing unsaved")


@test("FR-25 Config changes that cannot be saved stop Save plan too, with the reason")
def _(app):
    design_sprint(app)
    before = app.attachment("scp-plan.json")
    app.tab("0 · Config")
    app.page.fill("[data-focus=th-under]", "70")
    app.page.press("[data-focus=th-under]", "Tab")
    app.settle()
    app.tab(TICKETS)
    app.page.evaluate("() => { window.SCP.app.markDirty(); window.SCP.app.render(); }")
    app.page.click("[data-act=save-plan]")
    app.page.wait_for_selector(".scp-notice >> text=Plan not saved")
    check(app.attachment("scp-plan.json") == before, "plan not written")
    check(app.attachment("scp-config.json")["thresholds"]["under"] == 80, "config not written")


@test("FR-29 Publish writes only the parent page's ID to the config: unsaved Config changes stay unsaved")
def _(app):
    design_sprint(app)
    set_ceremony(app, "18")
    app.tab(TICKETS)
    publish(app)
    saved = app.attachment("scp-config.json")
    check(saved["ceremonyPct"] == 15, "unsaved 18 not written by Publish: %s" % saved["ceremonyPct"])
    check(saved["publish"]["parents"].get("Squad Orion"), saved["publish"])
    check(app.state("S.config.ceremonyPct") == 18, "still in the open page")
    check(app.page.locator("[data-test=config-unsaved]").count() == 1, "still shown as unsaved")
    app.tab("0 · Config")
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector(".scp-notice >> text=Config saved")
    saved = app.attachment("scp-config.json")
    check(saved["ceremonyPct"] == 18 and saved["publish"]["parents"].get("Squad Orion"), "both kept by Save config")


@test("FR-25 Leaving the page with unsaved Config changes asks first; with nothing unsaved it does not")
def _(app):
    design_sprint(app)
    ask = "() => { const e = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; }"
    check(app.page.evaluate(ask) is False, "nothing unsaved: no question")
    set_ceremony(app, "18")
    check(app.page.evaluate(ask) is True, "unsaved config: asks")


@test("PRD v0.16/v0.17 Team IDs filled in by Fetch alone are not reported as unsaved, and are saved with the next save")
def _(app):
    design_sprint(app)
    check(app.state("S.config.teams[0].jiraId") == "10100", "filled by Fetch")
    check(app.page.locator("[data-test=config-unsaved]").count() == 0, "not shown as unsaved")
    set_ceremony(app, "18")
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector(".scp-notice >> text=Config saved")
    check(app.attachment("scp-config.json")["teams"][0]["jiraId"] == "10100", "saved")


if __name__ == "__main__":
    sys.exit(1 if run(sys.argv[1] if len(sys.argv) > 1 else None) else 0)
