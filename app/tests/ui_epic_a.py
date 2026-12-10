"""
tests/ui_epic_a.py — TEST ONLY. Browser tests for Epic A · Config (US-04 to US-06).
The Jira cards moved to JIRA Mapping in PRD v0.11: their tests are in ui_epic_g.py.
Run: python3 tests/ui_epic_a.py   (or tests/run-all.sh)
"""
import sys

from uitest import check, run, test

from fixtures import att, saved_config


# ---------------------------------------------------------------- Config (v0.11)

@test("Config v0.11 Three cards only: Story Points to Man-days, Team rules, Locations; no Jira cards")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    heads = app.page.eval_on_selector_all(".scp-body .scp-card .scp-acc__title", "hs => hs.map(h => h.textContent)")
    check(heads == ["Team rules", "Locations & office holidays", "Story Points \u2192 Man-Days"], heads)   # in this order (FR-41)
    for sel in ["[data-test=conn-status]", "[data-act=project-key]", "[data-test=field-mapping]", "[data-act=board]", "[data-act=team]"]:
        check(app.page.locator(sel).count() == 0, sel + " is not on Config any more")
    check("One set for every team" in app.text(".scp-body"), "team rules apply to every team")
    check(app.text(".scp-title") == "Configuration", app.text(".scp-title"))
    app.page.click("[data-act=goto-mapping]")
    app.settle()
    check(app.state("S.tab") == "mapping", "the note links to JIRA Mapping")


@test("Config v0.11 needs no Jira: editable while the connection fails")
def _(app):
    app.open("unauthorised", wait_connected=False)
    check(app.state("S.tab") == "config", "opens on Config")
    app.page.fill("[data-act=ceremony]", "12")
    app.page.press("[data-act=ceremony]", "Tab")
    app.settle()
    check(app.state("S.config.ceremonyPct") == 12, "edited without Jira")


# ---------------------------------------------------------------- US-04

@test("US-04 AC-1 Bands table: SP 2 is '> 1 - 3' and uses 3.0 MD, BA 1.2, Dev 1.8")
def _(app):
    app.open("ok")
    row = app.page.inner_text("[data-test=bands] tbody tr:nth-child(2)")
    check(row.split() == ["2", ">", "1", "–", "3", "3.0", "1.2", "1.8"], row)
    check("cover 1–144" in app.text("[data-test=bands-msg]"), app.text("[data-test=bands-msg]"))


@test("US-04 AC-2 Overlapping bands: save blocked, faulty row marked, nothing saved")
def _(app):
    app.open("ok")
    app.page.click("[data-act=bands-edit]")
    app.page.fill("[data-focus=band-2-lower]", "2")
    app.page.press("[data-focus=band-2-lower]", "Tab")
    app.settle()
    check("Overlaps the band above" in app.text("[data-test=bands]"), app.text("[data-test=bands]"))
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector("[data-test=save-errors]")
    check(app.attachment("scp-config.json") is None, "nothing must be saved")
    check(app.page.locator("[data-test=band-row].is-invalid").count() == 1, "one row marked")


@test("US-04 AC-2 Descending bands: save blocked")
def _(app):
    app.open("ok")
    app.page.click("[data-act=bands-edit]")
    app.page.fill("[data-focus=band-3-sp]", "2")
    app.page.press("[data-focus=band-3-sp]", "Tab")
    app.settle()
    check("SP must ascend" in app.text("[data-test=bands]"), app.text("[data-test=bands]"))
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector("[data-test=save-errors]")
    check(app.attachment("scp-config.json") is None, "nothing saved")


@test("US-04 Add band: a 233 SP band can be added and saved")
def _(app):
    app.open("ok")
    app.page.click("[data-act=bands-edit]")
    app.page.click("[data-act=band-add]")
    app.settle()
    app.page.fill("[data-focus=band-11-sp]", "233")
    app.page.fill("[data-focus=band-11-upper]", "130")
    app.page.press("[data-focus=band-11-upper]", "Tab")
    app.page.click("[data-act=bands-edit]")
    app.settle()
    check("cover 1–233" in app.text("[data-test=bands-msg]"), app.text("[data-test=bands-msg]"))
    app.page.fill("[data-act=ceremony]", "15")
    app.page.press("[data-act=ceremony]", "Tab")
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector(".scp-notice >> text=Config saved")
    check(app.attachment("scp-config.json")["bands"][-1] == {"sp": 233, "lower": 100, "upper": 130}, "saved band")


@test("US-04 AC-3 BA 40 + Dev 50: save blocked showing 'Sum 90%'")
def _(app):
    app.open("ok")
    app.page.fill("[data-focus=split-dev]", "50")
    app.settle()
    check("Sum 90%" in app.text("[data-test=split-msg]"), app.text("[data-test=split-msg]"))
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector("[data-test=save-errors]")
    check("Sum 90%" in app.text("[data-test=save-errors]"), app.text("[data-test=save-errors]"))
    check(app.attachment("scp-config.json") is None, "nothing saved")


@test("US-04 AC-4 40/60: '3 MD ticket = BA 1.2 + Dev 1.8'")
def _(app):
    app.open("ok")
    check("3 MD ticket = BA 1.2 + Dev 1.8" in app.text("[data-test=split-msg]"), app.text("[data-test=split-msg]"))


# ---------------------------------------------------------------- US-05

@test("US-05 AC-1 Ceremony % empty: Tabs 4 and 5 blocked with a message pointing to Config")
def _(app):
    app.open("ok")
    check("Required" in app.text("[data-test=ceremony-msg]"), "required hint")
    for label in ["4 · Capacity Planning", "5 · Planning Calendar"]:
        app.tab(label)
        t = app.text("[data-test=blocked]")
        check("ceremony %" in t and "Config" in t, t)
    app.page.click("[data-goto=config]")
    app.settle()
    check(app.state("S.tab") == "config", "Open Config goes to Config")
    app.page.fill("[data-act=ceremony]", "15")
    app.page.press("[data-act=ceremony]", "Tab")
    app.settle()
    app.tab("4 · Capacity Planning")
    check(app.page.locator("[data-test=blocked]").count() == 0, "no longer blocked")


@test("US-05 AC-2 (config part) Overloaded 100% -> 110% changes the OK band to 80-110%")
def _(app):
    app.open("ok")
    app.page.fill("[data-focus=th-over]", "110")
    app.page.press("[data-focus=th-over]", "Tab")
    app.settle()
    check("OK 80–110%" in app.text("[data-test=ok-band]"), app.text("[data-test=ok-band]"))
    check(app.state("S.config.thresholds.over") == 110, "threshold in config")
    # Row badges recolouring in Tab 5 is tested with US-16; the colour rule is unit-tested.


@test("US-05 AC-3 Save config, reload: values persist and show last editor and date")
def _(app):
    app.open("ok", user="Shripathi R.")
    app.page.fill("[data-act=ceremony]", "15")
    app.page.press("[data-act=ceremony]", "Tab")
    app.page.fill("[data-focus=th-over]", "110")
    app.page.press("[data-focus=th-over]", "Tab")
    app.page.click("[data-act=weekday][data-day='6']")       # add Saturday
    app.settle()
    app.mapping()
    app.page.fill("[data-act=project-key]", "NWD")
    app.page.click("[data-act=fetch]")
    app.page.wait_for_selector("[data-test=project-name] >> text=boards fetched")
    app.page.check("[data-act=issuetype][value=Story]")
    app.settle()
    app.page.select_option("[data-act=release]", "10012")
    app.settle()
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector(".scp-notice >> text=Config saved")
    app.reload()
    check(app.state("S.config.ceremonyPct") == 15, "ceremony")
    check(app.state("S.config.thresholds.over") == 110, "threshold")
    check(app.state("S.config.workingWeek") == [1, 2, 3, 4, 5, 6], app.state("S.config.workingWeek"))
    check(app.state("S.config.jira.release.name") == "2027.02", "release")
    check(app.page.input_value("[data-act=ceremony]") == "15", "ceremony shown")
    sub = app.text("[data-test=config-saved]")
    check("last changed by Shripathi R. on" in sub and "scp-config.json" in sub, sub)
    check(app.text(".scp-title") == "Configuration", app.text(".scp-title"))


@test("US-05 Concurrent save: warned before overwriting someone else's config")
def _(app):
    cfg = saved_config()
    cfg["jira"]["release"] = {"id": "10012", "name": "2027.02", "date": ""}
    app.open("ok", attachments=att("scp-config.json", cfg))
    # The PO saves after we opened the page:
    app.page.evaluate("""() => { const a = JSON.parse(localStorage.getItem('scp-mock-attachments'));
        a['scp-config.json'].version = 2; a['scp-config.json'].by = 'Product Owner';
        localStorage.setItem('scp-mock-attachments', JSON.stringify(a)); }""")
    app.on_dialog(accept=False)
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector(".scp-notice >> text=Not saved")
    check(app.dialogs and "Product Owner" in app.dialogs[0], app.dialogs)
    app.on_dialog(accept=True)
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector(".scp-notice >> text=Config saved")


# ---------------------------------------------------------------- US-06

@test("US-06 Add locations with yearly holidays; saved with the config")
def _(app):
    app.open("ok")
    app.page.click("[data-act=loc-add]")
    app.settle()
    app.page.fill("[data-act=loc-name]", "Chennai")
    app.page.press("[data-act=loc-name]", "Tab")
    app.settle()
    loc = app.state("S.config.locations[0].id")
    app.page.fill("[data-hol-date='%s']" % loc, "2027-01-14")
    app.page.fill("[data-hol-name='%s']" % loc, "Pongal")
    app.page.click("[data-act=hol-add]")
    app.settle()
    check("Thu 14 Jan 2027" in app.text("[data-test=loc-editor]") and "Pongal" in app.text("[data-test=loc-editor]"), "listed")
    check("2027 calendar loaded" in app.text("[data-test=location]"), app.text("[data-test=location]"))
    app.page.fill("[data-act=ceremony]", "15")
    app.page.press("[data-act=ceremony]", "Tab")
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector(".scp-notice >> text=Config saved")
    saved = app.attachment("scp-config.json")["locations"][0]
    check(saved["name"] == "Chennai" and saved["holidays"] == [{"date": "2027-01-14", "name": "Pongal"}], saved)


@test("US-06 AC-2 A holiday on a Saturday is rejected with a message")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    app.page.click("[data-act=loc-open][data-loc=ch]")
    app.settle()
    app.page.fill("[data-hol-date=ch]", "2027-01-16")
    app.page.fill("[data-hol-name=ch]", "Saturday party")
    app.page.click("[data-act=hol-add]")
    app.page.wait_for_selector("[data-test=hol-error]")
    check("not a working day" in app.text("[data-test=hol-error]"), app.text("[data-test=hol-error]"))
    check(len(app.state("S.config.locations[1].holidays")) == 1, "not added")


@test("US-06 AC-2 Removing Thursday from the week blocks save of a Thursday holiday")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    app.page.click("[data-act=weekday][data-day='4']")
    app.settle()
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector("[data-test=save-errors]")
    check("Chennai" in app.text("[data-test=save-errors]") and "not a working day" in app.text("[data-test=save-errors]"),
          app.text("[data-test=save-errors]"))


@test("US-06 AC-1/AC-3 Each calendar is kept per location and shown for the open sprint")
def _(app):
    plan = {"sprint": {"id": 2600, "name": "Sprint 26", "start": "2027-01-04", "end": "2027-01-22"},
            "resources": [{"name": "Priya", "location": "ch"}, {"name": "Karthik", "location": "ch"},
                          {"name": "Lorenzo", "location": "lu"}, {"name": "Marc", "location": "lu"}, {"name": "Gabriela", "location": "lu"}]}
    a = att("scp-config.json", saved_config())
    a.update(att("scp-plan.json", plan))
    app.open("ok", attachments=a)
    locs = app.page.locator("[data-test=location]")
    lu, ch = locs.nth(0).inner_text(), locs.nth(1).inner_text()
    check("3 resources" in lu and "In Sprint 26: none" in lu, lu)
    check("2 resources" in ch and "In Sprint 26: Thu 14 Jan · Pongal" in ch, ch)


if __name__ == "__main__":
    sys.exit(1 if run(sys.argv[1] if len(sys.argv) > 1 else None) else 0)
