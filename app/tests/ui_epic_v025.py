"""
tests/ui_epic_v025.py — TEST ONLY. PRD v0.25 / US-13 AC-6 to AC-10: days away as Leave, Training or
Office travel, chosen with "Mark as" above the leave grid; same capacity cut as leave; a split total;
Tab 5 labels by kind; the published page shows every kind as "Away" and its snapshot holds no kind.
Run: python3 tests/ui_epic_v025.py
"""
import json
import sys

from ui_epic_c import cell, net, start
from ui_epic_f import open_sprint_page, publish, save_plan
from uitest import _TESTS, check, run, test

_TESTS.clear()   # only this file's tests, not those of the files imported above

CALENDAR = "5 · Planning Calendar"
RESOURCES = "3 · Resources & Leave"


def mark_as(app, kind):
    app.page.click("[data-act=mark-as][data-type=%s]" % kind)
    app.settle()


def click(app, pid, date, times=1):
    for _ in range(times):
        cell(app, pid, date).click()
        app.settle()


def aria(app, pid, date):
    return cell(app, pid, date).get_attribute("aria-label").split(": ")[1]


def marc_mixed(app):
    """US-13 AC-9: Marc with a day of leave, a day of training and a morning of office travel."""
    mark_as(app, "leave")
    click(app, "marc", "2027-01-07")
    mark_as(app, "training")
    click(app, "marc", "2027-01-08")
    mark_as(app, "travel")
    click(app, "marc", "2027-01-11", 2)


@test("US-13 AC-6 Mark as offers Leave, Training and Office travel, with Leave chosen")
def _(app):
    start(app)
    opts = app.page.eval_on_selector_all("[data-test=mark-as] [data-act=mark-as]",
                                         "e => e.map(x => [x.innerText.trim(), x.getAttribute('aria-checked')])")
    check(opts == [["Leave", "true"], ["Training", "false"], ["Office travel", "false"]], opts)
    check(app.page.get_attribute("[data-test=mark-as]", "role") == "radiogroup", "radiogroup")


@test("US-13 AC-7 Training cycles Full day, Morning, Afternoon, free with a Training tag; travel reads Travel")
def _(app):
    start(app)
    mark_as(app, "training")
    states, texts = [], []
    for _ in range(4):
        click(app, "lorenzo", "2027-01-04")
        c = cell(app, "lorenzo", "2027-01-04")
        states.append(aria(app, "lorenzo", "2027-01-04"))
        texts.append(" ".join(c.text_content().split()))
        if _ == 0:
            check("is-training" in c.get_attribute("class"), "Training colour")
    check(states == ["Training, Full day", "Training, Morning", "Training, Afternoon", "working"], states)
    check(texts == ["TrainingFull day", "TrainingMorning", "TrainingAfternoon", ""], texts)   # tag span then label span
    mark_as(app, "travel")
    click(app, "lorenzo", "2027-01-05")
    c = cell(app, "lorenzo", "2027-01-05")
    check(" ".join(c.text_content().split()) == "TravelFull day" and "is-travel" in c.get_attribute("class"), c.text_content())
    check(aria(app, "lorenzo", "2027-01-05") == "Office travel, Full day", aria(app, "lorenzo", "2027-01-05"))


@test("US-13 AC-8 A Training full day clicked with Leave chosen becomes Leave · Full day")
def _(app):
    start(app)
    mark_as(app, "training")
    click(app, "marc", "2027-01-11")
    check(aria(app, "marc", "2027-01-11") == "Training, Full day", aria(app, "marc", "2027-01-11"))
    mark_as(app, "leave")
    click(app, "marc", "2027-01-11")
    check(aria(app, "marc", "2027-01-11") == "Leave, Full day", aria(app, "marc", "2027-01-11"))
    check(app.state("S.plan.leave.marc") == {"2027-01-11": 1}, app.state("S.plan.leave.marc"))


@test("US-13 AC-9 Marc: Days away 2.5 split 'leave 1 · training 1 · travel 0.5', net as for 2.5 days of leave")
def _(app):
    start(app)
    marc_mixed(app)
    row = "[data-test=leave-row][data-id=marc]"
    total = app.page.inner_text(row + " [data-test=leave-total]")
    split = app.page.inner_text(row + " [data-test=leave-split]")
    check(total == "2.5" and split == "leave 1 · training 1 · travel 0.5", (total, split))
    mixed = net(app, "marc")
    check(app.page.locator("[data-test=leave-row][data-id=lorenzo] [data-test=leave-split]").count() == 0, "no split without days away")
    start(app)                                    # same days, all as leave
    click(app, "marc", "2027-01-07")
    click(app, "marc", "2027-01-08")
    click(app, "marc", "2027-01-11", 2)
    check(net(app, "marc") == mixed, (net(app, "marc"), mixed))
    check(app.page.locator("[data-test=leave-row][data-id=marc] [data-test=leave-split]").count() == 0, "plain leave: no split")


@test("US-13 AC-10 Tab 5 reads Leave, Training, Travel; published page shows Away and the snapshot holds no kind")
def _(app):
    start(app)
    marc_mixed(app)
    app.tab(CALENDAR)
    app.page.wait_for_selector("[data-test=calendar]")
    shades = app.page.eval_on_selector_all("[data-lane=marc] .scp-shade[data-away]:not([data-away=''])",
                                           "e => e.map(x => x.innerText.trim())")
    check(shades == ["Leave", "Training", "Travel · Morning"], shades)
    save_plan(app)
    publish(app)
    pages = json.loads(app.page.evaluate("() => localStorage.getItem('scp-mock-pages') || '{}'"))
    snap = [json.loads(p["atts"]["scp-snapshot.json"]["body"]) for p in pages.values() if "scp-snapshot.json" in (p.get("atts") or {})]
    raw = json.dumps(snap).lower()
    check(snap and "training" not in raw and "travel" not in raw and "awaytype" not in raw, "no kind in the snapshot")
    open_sprint_page(app)
    away = app.page.eval_on_selector_all("[data-test=view-calendar] .scpv-cal__row[data-lane=Marc] [data-test=view-away]",
                                         "e => e.map(x => x.innerText.trim())")
    check(away == ["Away", "Away", "Away"], away)


@test("US-13 Kinds are saved with the plan; a plan saved before v0.25 opens its days away as Leave")
def _(app):
    start(app)
    marc_mixed(app)
    save_plan(app)
    saved = app.attachment("scp-plan.json")
    check(saved["awayType"].get("marc") == {"2027-01-08": "training", "2027-01-11": "travel"}, saved.get("awayType"))
    app.reload()
    app.tab(RESOURCES)
    check([aria(app, "marc", d) for d in ["2027-01-07", "2027-01-08", "2027-01-11"]] ==
          ["Leave, Full day", "Training, Full day", "Office travel, Morning"], "kept after reload")
    # The same plan without awayType, as saved before v0.25: every day away is Leave.
    app.page.evaluate("() => { delete SCP.state.plan.awayType; SCP.app.render(); }")
    app.settle()
    check([aria(app, "marc", d) for d in ["2027-01-07", "2027-01-08", "2027-01-11"]] ==
          ["Leave, Full day", "Leave, Full day", "Leave, Morning"], "loads as Leave")


if __name__ == "__main__":
    sys.exit(1 if run(sys.argv[1] if len(sys.argv) > 1 else None) else 0)
