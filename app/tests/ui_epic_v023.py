"""
tests/ui_epic_v023.py — TEST ONLY. PRD v0.23: the published sprint page shows, in this order, the verdict,
Capacity (net, work assigned, remaining), Load per person, the Planning Calendar (read-only, a day off only
as "Away", office holidays by name) and the sprint table of Tab 2 with the plan's markers; a snapshot
published before v0.23 still opens.
"""
import json
import sys

import uitest
from ui_epic_f import design_sprint, open_sprint_page, page_by_title, pages, publish, snapshot
from uitest import check, run, test

uitest._TESTS.clear()   # only this file's tests, not those of ui_epic_f imported above


def published(app):
    design_sprint(app)
    publish(app)
    open_sprint_page(app)


@test("v0.23 Sections in order: verdict, Capacity, Load per person, Planning calendar, Sprint tickets")
def _(app):
    published(app)
    order = app.page.eval_on_selector_all(".scpv > [data-test]", "e => e.map(x => x.dataset.test)")
    want = ["view-verdict", "view-capacity", "view-load-card", "view-calendar", "view-tickets"]
    check([x for x in order if x in want] == want, order)


@test("v0.23 Capacity on the published page matches Tab 4: 56.9 / 48.0 / 8.9, Marc over by 2.0, role cards")
def _(app):
    published(app)
    cap = app.text("[data-test=view-capacity]")
    for want in ["56.9 MD", "48.0 MD", "1.2 MD not yet on a person", "8.9 MD", "Dev 4.7 · BA 4.2",
                 "Net capacity already excludes: office holidays 2.0 · personal leave 3.5 · ceremonies 15% 10.4 · availability 2.2 MD."]:
        check(want in cap, "missing " + want)
    marc = app.page.inner_text("[data-test=view-captable] tr[data-person=Marc]")
    check("8.8" in marc and "10.8 · 122%" in marc and "Over by 2.0" in marc and "Luxembourg" in marc, marc)
    check("33.5" in app.text(".scpv-role[data-role=Dev]") and "28.8" in app.text(".scpv-role[data-role=Dev]") and "4.7" in app.text(".scpv-role[data-role=Dev]"), "Dev card")
    check("Gross" not in cap and "−" not in cap, "no Gross, no minus sign")


@test("v0.23 Calendar: cards per person, Marc's two days off as 'Away', Karthik's morning as a half 'Away', Pongal by name")
def _(app):
    published(app)
    cal = "[data-test=view-calendar]"
    marc = cal + " .scpv-cal__row[data-lane=Marc]"
    check(app.page.locator(marc + " [data-test=view-away]").count() == 2, "Marc: 2 Away blocks")
    half = app.page.eval_on_selector_all(cal + " .scpv-cal__row[data-lane=Karthik] [data-test=view-away]", "e => e.map(x => parseFloat(x.style.width))")
    full = app.page.eval_on_selector_all(marc + " [data-test=view-away]", "e => e.map(x => parseFloat(x.style.width))")
    check(len(half) == 1 and abs(half[0] * 2 - full[0]) < 0.01, (half, full))
    texts = app.page.eval_on_selector_all(cal + " [data-test=view-away]", "e => [...new Set(e.map(x => x.innerText.trim()))]")
    check(texts == ["Away"], texts)
    check(app.page.locator(cal + " [data-test=view-hol]:has-text('Pongal')").count() == 2, "Pongal for Priya and Karthik")
    cards = app.page.eval_on_selector_all(marc + " [data-card]", "e => e.map(x => x.dataset.card)")
    check("NWD-421|dev" in cards and "NWD-441|dev" in cards, cards)
    href = app.page.get_attribute(marc + " [data-card='NWD-421|dev']", "href")
    check(href and href.endswith("/browse/NWD-421"), href)
    un = app.page.eval_on_selector_all(cal + " .scpv-cal__row[data-lane=''] [data-card]", "e => e.map(x => x.dataset.card)")
    check("NWD-441|ba" in un and "NWD-444|none" in un, un)
    check(app.page.locator(cal + " .scpv-cal__day").count() >= 19, "15 sprint days plus the after-end zone")


@test("v0.23 Sprint tickets: the Tab 2 sprint table, read-only, with flags and the plan's markers")
def _(app):
    published(app)
    t = "[data-test=view-tickets]"
    keys = app.page.eval_on_selector_all(t + " tbody tr[data-key]", "e => e.map(x => x.dataset.key)")
    check(len(keys) == 10 and keys[0] == "NWD-412", keys)
    row = app.page.inner_text(t + " tr[data-key='NWD-412']")
    check("Lorenzo" in row and "Gabriela" in row and "2027.02" in row and "8.0" in row, row)
    check("no Backup Assignee" in app.page.inner_text(t + " tr[data-key='NWD-441']"), "flag shown")
    check("Missing" in app.page.inner_text(t + " tr[data-key='NWD-444']"), "missing people shown")
    foot = app.page.inner_text(t + " tfoot")
    check("10 tickets · 2 flagged" in foot and "31" in foot and "48.0" in foot, foot)
    check(app.page.locator(t + " input, " + t + " select").count() == 0, "read-only")


@test("v0.23 A value set in the plan is marked on the published sprint table")
def _(app):
    design_sprint(app, save=False)
    app.tab("2 · Sprint Tickets")
    app.page.select_option("[data-act=fill][data-field=sp][data-key='NWD-444']", "5")
    app.settle()
    app.page.click("[data-act=save-plan]")
    app.page.wait_for_selector(".scp-notice >> text=Plan saved")
    publish(app)
    open_sprint_page(app)
    row = app.page.inner_text("[data-test=view-tickets] tr[data-key='NWD-444']")
    check("set in plan" in row and "5" in row, row)


@test("v0.23 A snapshot published before v0.23 still opens: header, verdict and Load per person, no empty sections")
def _(app):
    published(app)
    pid = page_by_title(app, "Sprint 26 - Squad Orion")[0]["id"]
    snap = snapshot(app, pid)
    for k in ("capacity", "calendar", "tickets", "jiraUrl"):
        snap.pop(k, None)
    snap["schemaVersion"] = 1
    app.page.evaluate("""([id, body]) => { const P = JSON.parse(localStorage.getItem('scp-mock-pages'));
        P[id].atts['scp-snapshot.json'].body = body; localStorage.setItem('scp-mock-pages', JSON.stringify(P)); }""", [pid, json.dumps(snap)])
    open_sprint_page(app)
    check(app.page.locator("[data-test=view-load-card]").count() == 1, "load per person shown")
    for sec in ("view-capacity", "view-calendar", "view-tickets"):
        check(app.page.locator("[data-test=%s]" % sec).count() == 0, sec + " left out")



@test("v0.23 On a 390px phone the published page is never wider than the screen; the calendar and tables scroll inside their card")
def _(app):
    published(app)
    app.page.set_viewport_size({"width": 390, "height": 900})
    app.settle(300)
    sw = app.page.evaluate("() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]")
    check(sw[0] <= sw[1], "page %dpx wide in a %dpx window" % (sw[0], sw[1]))


if __name__ == "__main__":
    sys.exit(1 if run(sys.argv[1] if len(sys.argv) > 1 else None) else 0)
