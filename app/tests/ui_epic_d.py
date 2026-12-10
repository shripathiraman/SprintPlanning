"""
tests/ui_epic_d.py — TEST ONLY. Browser tests for Epic D · Tab 4 Capacity Planning (US-15),
plus the end of US-12 AC-3 (a resource with no location blocks Tab 4).
Run: python3 tests/ui_epic_d.py
"""
import sys

from fixtures import att, last_plan, saved_config
from uitest import check, run, test

TICKETS = "2 · Sprint Tickets"
RESOURCES = "3 · Resources & Leave"
CAPACITY = "4 · Capacity Planning"
MINUS = "−"


def start(app, with_last_plan=True, config=None):
    """Saved config (+ saved Sprint 25 plan), New Sprint Planning for Sprint 26, then Tab 3."""
    a = att("scp-config.json", config or saved_config())
    if with_last_plan:
        a.update(att("scp-plan.json", last_plan()))
    app.open("ok", attachments=a)
    app.page.wait_for_function("() => window.SCP.state.jira.sprints.length > 0")
    app.tab(TICKETS)
    if with_last_plan:
        app.on_dialog(accept=True)            # close the Sprint 25 plan first (US-07 AC-3)
        app.page.select_option("[data-act=sprint]", "2600")
    else:
        app.page.select_option("[data-act=sprint]", "2600")
        app.settle()
        app.page.click("[data-act=new-plan]")
    app.page.wait_for_selector("[data-test=tickets]")
    app.tab(RESOURCES)
    app.page.wait_for_selector("[data-test=resources]")


def leave(app, pid, date):
    app.page.click("[data-focus='leave-%s-%s']" % (pid, date))
    app.settle()


def design_sprint(app):
    """Tab 3 as on the Resources & Leave screen: Marc 80% with 7-8 Jan off, Gabriela 19 Jan, Karthik half of 21 Jan."""
    start(app)
    app.page.fill("[data-act=availability][data-id=marc]", "80")
    app.page.press("[data-act=availability][data-id=marc]", "Tab")
    app.settle()
    for pid, d in [("marc", "2027-01-07"), ("marc", "2027-01-08"), ("gabriela", "2027-01-19")]:
        leave(app, pid, d)
    leave(app, "karthik", "2027-01-21")
    leave(app, "karthik", "2027-01-21")       # full day -> morning
    app.tab(CAPACITY)
    app.page.wait_for_selector("[data-test=strip]")


def stat(app, key):
    v = app.page.inner_text("[data-stat=%s] .scp-stat__value" % key)
    n = app.page.inner_text("[data-stat=%s] .scp-stat__note" % key)
    return v, n


def cell(app, pid, col):
    return app.page.inner_text("[data-test=capacity] tr[data-id=%s] [data-col=%s]" % (pid, col)).strip()


def num(s):
    return float(s.replace(MINUS, "-").replace(" MD", "").replace("%", ""))


# ---------------------------------------------------------------- US-15

@test("US-15 AC-1 (v0.22) Top card: Net capacity, Work assigned and Remaining; no Gross tile")
def _(app):
    design_sprint(app)
    keys = app.page.eval_on_selector_all("[data-test=strip] [data-stat]", "e => e.map(x => x.dataset.stat)")
    check(keys == ["net", "assigned", "remaining"], keys)
    got = [stat(app, k) for k in keys]
    check(got == [("56.9 MD", "Dev 33.5 · BA 23.4"), ("48.0 MD", "1.2 MD not yet on a person"),
                  ("8.9 MD", "Dev 4.7 · BA 4.2")], got)
    check(app.text("[data-test=plan-title]") == "Sprint 26 · Squad Orion", "title")
    check("15 working days · ceremonies 15% · 5 resources in 2 locations" in app.text(".scp-sub"), app.text(".scp-sub"))


@test("US-15 AC-5 (v0.22) The footer lists what Net capacity already excludes, without minus signs")
def _(app):
    design_sprint(app)
    foot = app.text("[data-test=excludes]")
    check(foot == "Net capacity already excludes: office holidays 2.0 · leave, training & travel 3.5 · ceremonies 15% 10.4 · availability 2.2 MD.", foot)
    check(MINUS not in app.text("[data-test=strip]") and "Gross" not in app.text(".scp-body"), "no minus sign, no Gross")


@test("US-15 (v0.22) Per-resource rows: Net MD, Work assigned and Remaining; a person over shows 'Over by'")
def _(app):
    design_sprint(app)
    heads = app.page.eval_on_selector_all(".scp-captable thead th", "e => e.map(x => x.innerText.trim())")
    check(heads == ["Resource", "Role", "Location", "Net MD", "Work assigned", "Remaining"], heads)
    # All six columns are in view at the laptop-in-Confluence width, with no sideways scrolling.
    app.page.set_viewport_size({"width": 1366, "height": 900})
    app.page.evaluate("() => { document.getElementById('scp-root').style.maxWidth = '900px'; }")
    app.settle(200)
    fits = app.page.evaluate("() => { const s = document.querySelector('[data-test=capacity]').closest('.scp-scroll'); return s.scrollWidth <= s.clientWidth + 1; }")
    check(fits, "capacity table needs sideways scrolling at 900px")
    want = {
        "lorenzo": ["12.8", "8.4 · 66%", "4.4"],
        "marc": ["8.8", "10.8 · 122%", "Over by 2.0"],
        "priya": ["11.9", "9.6 · 81%", "2.3"],
        "gabriela": ["11.9", "10.4 · 87%", "1.5"],
        "karthik": ["11.5", "7.6 · 66%", "3.9"],
    }
    for pid, w in want.items():
        got = [cell(app, pid, c) for c in ["net", "planned", "remaining"]]
        check(got == w, (pid, got))
    check("scp-bad" in app.page.get_attribute("tr[data-id=marc] [data-col=remaining]", "class"), "Marc's over is red")
    un = app.page.inner_text("[data-test=capacity-unassigned]")
    check("Not yet on a person" in un and "1.2" in un, un)
    tot = [app.page.inner_text("[data-test=capacity-total] [data-col=%s]" % c) for c in ["net", "planned", "remaining"]]
    check(tot == ["56.9", "48.0 · 84%", "8.9"], tot)


@test("US-15 AC-2 Worked example: Luxembourg Dev at 80%, 2 days' leave, 1 Luxembourg holiday, 15% -> 8.2 MD")
def _(app):
    design_sprint(app)
    app.tab(RESOURCES)
    app.section("holidays")
    app.page.fill("[data-oneoff-date]", "2027-01-22")
    app.page.fill("[data-oneoff-name]", "Office closure")
    app.page.check("[data-oneoff-loc][value=lu]")
    app.page.click("[data-act=oneoff-add]")
    app.settle()
    app.tab(CAPACITY)
    check(cell(app, "marc", "net") == "8.2", cell(app, "marc", "net"))        # (15 - 1 - 2) x 0.85 x 0.8 = 8.16
    check("office holidays 5.0" in app.text("[data-test=excludes]"), app.text("[data-test=excludes]"))   # Pongal 2 in Chennai + closure 3 in Luxembourg


@test("US-15 AC-3 (v0.22) Figures add up: per person, the Not-yet row, the total, the tiles and the role cards")
def _(app):
    design_sprint(app)
    ids = app.page.eval_on_selector_all("[data-test=capacity] tbody tr[data-id]", "e => e.map(r => r.dataset.id)")
    net = planned = 0.0
    for pid in ids:
        n, a = num(cell(app, pid, "net")), num(cell(app, pid, "planned").split(" · ")[0])
        r = cell(app, pid, "remaining")
        rv = -num(r.replace("Over by ", "")) if r.startswith("Over by") else num(r)
        check(abs(n - a - rv) <= 0.101, (pid, n, a, rv))
        net += n; planned += a
    planned += num(app.page.inner_text("[data-test=capacity-unassigned] [data-col=planned]"))
    v = {k: num(stat(app, k)[0]) for k in ["net", "assigned", "remaining"]}
    check(abs(net - v["net"]) <= 0.2 and abs(planned - v["assigned"]) <= 0.2, (net, planned, v))
    check(abs(v["net"] - v["assigned"] - v["remaining"]) <= 0.101, v)
    fig = lambda role, f: num(app.page.inner_text("[data-role=%s] [data-fig=%s]" % (role, f)))
    check((fig("Dev", "net"), fig("Dev", "assigned"), fig("Dev", "remaining")) == (33.5, 28.8, 4.7), "Dev card")
    check((fig("BA", "net"), fig("BA", "assigned"), fig("BA", "remaining")) == (23.4, 19.2, 4.2), "BA card")
    check(abs(fig("Dev", "assigned") + fig("BA", "assigned") - v["assigned"]) <= 0.101, "roles add up to Work assigned")


@test("US-15 AC-4 Read-only: no inputs on Tab 4, and 'Edit resources & leave' opens Tab 3")
def _(app):
    design_sprint(app)
    n = app.page.locator(".scp-body input, .scp-body select, .scp-body textarea, .scp-body [contenteditable]").count()
    check(n == 0, "%d editable fields on Tab 4" % n)
    check("Calculated · read-only" in app.text(".scp-head"), "read-only marker")
    app.page.click("[data-act=edit-resources]")
    app.settle()
    check(app.state("S.tab") == "resources", app.state("S.tab"))


@test("US-15 Planned load per person from the tickets, coloured by the Config thresholds")
def _(app):
    design_sprint(app)
    got = {pid: (cell(app, pid, "planned"),
                 app.page.get_attribute("tr[data-id=%s] [data-load]" % pid, "data-load"))
           for pid in ["lorenzo", "marc", "priya", "gabriela", "karthik"]}
    check(got == {"lorenzo": ("8.4 · 66%", "under"), "marc": ("10.8 · 122%", "over"),
                  "priya": ("9.6 · 81%", "ok"), "gabriela": ("10.4 · 87%", "ok"),
                  "karthik": ("7.6 · 66%", "under")}, got)
    check(app.page.inner_text("[data-test=capacity-total] [data-col=planned]") == "48.0 · 84%",
          "sprint total includes the 1.2 MD unassigned BA half of NWD-441")


@test("US-15 Changes in Tab 3 recalculate Tab 4 straight away")
def _(app):
    design_sprint(app)
    app.tab(RESOURCES)
    leave(app, "lorenzo", "2027-01-11")
    app.tab(CAPACITY)
    check(cell(app, "lorenzo", "net") == "11.9" and stat(app, "net")[0] == "56.0 MD", (cell(app, "lorenzo", "net"), stat(app, "net")))
    check(app.state("S.planDirty") is True, "unsaved marker on")


@test("US-15 Role Both counts half toward Dev and half toward BA")
def _(app):
    design_sprint(app)
    app.tab(RESOURCES)
    app.page.select_option("[data-act=role][data-id=lorenzo]", "Both")
    app.settle()
    app.tab(CAPACITY)
    dev = app.page.inner_text("[data-role=Dev] [data-fig=net]")
    ba = app.page.inner_text("[data-role=BA] [data-fig=net]")
    check((dev, ba) == ("27.1", "29.8"), (dev, ba))   # Lorenzo's 12.8 split 6.4 / 6.4


@test("US-12 AC-3 / US-15 Tab 4 is blocked until every resource has a location, then shows capacity")
def _(app):
    start(app, with_last_plan=False)
    app.tab(CAPACITY)
    check(app.page.locator("[data-test=blocked]").count() == 1, "blocked")
    for pid, loc in [("lorenzo", "lu"), ("marc", "lu"), ("priya", "ch"), ("gabriela", "lu"), ("karthik", "ch")]:
        app.tab(RESOURCES)
        app.page.select_option("[data-act=location][data-id=%s]" % pid, loc)
        app.settle()
    app.tab(CAPACITY)
    check(app.page.locator("[data-test=strip]").count() == 1 and stat(app, "net")[0] == "62.1 MD", stat(app, "net"))   # 3 x 12.75 + 2 x 11.9


@test("US-05 AC-1 / US-15 Tab 4 is blocked while the ceremony % is not set")
def _(app):
    start(app, config=saved_config(ceremonyPct=None))
    app.tab(CAPACITY)
    check("ceremony %" in app.text("[data-test=blocked]"), app.text("[data-test=blocked]"))


@test("US-15 No plan open: Tab 4 says so")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    app.tab(CAPACITY)
    check(app.page.locator("[data-test=no-plan]").count() == 1, app.text(".scp-body"))


if __name__ == "__main__":
    sys.exit(1 if run(sys.argv[1] if len(sys.argv) > 1 else None) else 0)
