"""
tests/ui_epic_v024.py — TEST ONLY. PRD v0.24 FR-41, US-32: Config and JIRA Mapping show their settings
as accordion sections. Each header has the title, a one-line summary and an arrow; several sections can
be open at once; some are open on arrival; a section with a problem says "Needs attention" and Save
opens it. The Jira connection card is not a section.
"""
import sys

from fixtures import att, saved_config
from uitest import check, run, test

CONFIG_TITLES = ["Team rules", "Locations & office holidays", "Story Points → Man-Days"]
MAPPING_TITLES = ["Project & Release", "Field mapping", "Team members", "Team & board mapping"]


def sections(app):
    """[(id, title, summary, open, attention)] of the sections on the tab, in page order."""
    return app.page.eval_on_selector_all("[data-section]", """ss => ss.map(s => [s.dataset.section,
        s.querySelector('.scp-acc__title').textContent, s.querySelector('[data-test=sec-summary]').textContent,
        s.classList.contains('is-open'), !!s.querySelector('[data-test=sec-attention]')])""")


def is_open(app, sid):
    sel = "[data-section='%s']" % sid
    body_shown = app.page.is_visible(sel + " .scp-acc__body")
    aria = app.page.get_attribute(sel + " [data-act=sec-toggle]", "aria-expanded")
    check((aria == "true") == body_shown, "%s: aria-expanded %s but body shown %s" % (sid, aria, body_shown))
    return body_shown


def summary(app, sid):
    return app.text("[data-section='%s'] [data-test=sec-summary]" % sid)


def saved(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))


@test("US-32 AC-1 Config: Team rules, Locations, Story Points to Man-days in that order; the first two open, Story Points closed")
def _(app):
    saved(app)
    s = sections(app)
    check([x[1] for x in s] == CONFIG_TITLES, s)
    check([is_open(app, x[0]) for x in s] == [True, True, False], s)
    check(not app.page.is_visible("[data-test=bands]"), "the bands table is hidden while closed")


@test("US-32 AC-2 JIRA Mapping: the Jira connection card on top with no arrow, then Project & Release (open) and three closed sections")
def _(app):
    saved(app)
    app.mapping()
    app.page.wait_for_selector("[data-test=project-name] >> text=boards fetched")
    s = sections(app)
    check([x[1] for x in s] == MAPPING_TITLES, s)
    check([is_open(app, x[0]) for x in s] == [True, False, False, False], s)
    conn = app.page.locator(".scp-card:has([data-test=conn-status])")
    check(conn.count() == 1 and conn.locator("[data-act=sec-toggle]").count() == 0, "the Jira connection card has no toggle")
    first = app.page.eval_on_selector_all(".scp-body .scp-card", "cs => cs.map(c => c.dataset.section || (c.querySelector('[data-test=conn-status]') ? 'conn' : ''))")
    check(first[:2] == ["conn", "project"], first)
    check("Project & team" not in app.text(".scp-body"), "the old name is gone")


@test("US-32 AC-3 First use: with no config saved on the page, every section of Config and JIRA Mapping is open")
def _(app):
    app.open("ok")
    check(all(x[3] for x in sections(app)) and len(sections(app)) == 3, sections(app))
    app.mapping()
    app.settle(300)
    check(all(x[3] for x in sections(app)) and len(sections(app)) == 4, sections(app))


@test("US-32 AC-4 A header opens and closes its section by click, Enter and Space, and says so to screen readers")
def _(app):
    saved(app)
    app.page.click("[data-section=bands] .scp-acc__title")
    app.settle()
    check(is_open(app, "bands"), "a click on the title opens it")
    app.page.focus("[data-section=bands] [data-act=sec-toggle]")
    app.page.keyboard.press("Enter")
    app.settle()
    check(not is_open(app, "bands"), "Enter closes it")
    check(app.page.evaluate("() => document.activeElement.getAttribute('data-focus')") == "sec-bands", "the header keeps the focus")
    app.page.keyboard.press("Space")
    app.settle()
    check(is_open(app, "bands"), "Space opens it")
    app.page.click("[data-section=bands] .scp-acc__arrow")
    app.settle()
    check(not is_open(app, "bands"), "a click on the arrow closes it")


@test("US-32 AC-5 Opening a section never closes another")
def _(app):
    saved(app)
    app.section("bands")
    check(is_open(app, "rules") and is_open(app, "locations") and is_open(app, "bands"), sections(app))


@test("US-32 AC-6 Each header sums up its section from the values on screen, saved or not")
def _(app):
    saved(app)
    check(summary(app, "rules") == "BA 40 / Dev 60 · Mon–Fri · ceremony 15% · OK 80–100%", summary(app, "rules"))
    check(summary(app, "locations") == "Luxembourg, Chennai · 2 locations", summary(app, "locations"))
    check(summary(app, "bands") == "11 bands · cover 1–144 ✓", summary(app, "bands"))
    app.page.fill("[data-act=split][data-key=ba]", "30")
    check(summary(app, "rules").startswith("BA 30 / Dev 60"), "updated while typing: " + summary(app, "rules"))
    app.page.fill("[data-act=split][data-key=dev]", "70")
    app.page.keyboard.press("Tab")
    app.settle()
    check(summary(app, "rules").startswith("BA 30 / Dev 70"), summary(app, "rules"))
    app.page.click("[data-act=weekday][data-day='3']")   # Wednesday off
    app.settle()
    check("Mon, Tue, Thu, Fri" in summary(app, "rules"), summary(app, "rules"))
    app.mapping()
    app.page.wait_for_selector("[data-test=project-name] >> text=boards fetched")
    check(summary(app, "project") == "NWD · release 2027.02 · 2 issue types", summary(app, "project"))
    check(summary(app, "fields") == "4 of 4 fields mapped", summary(app, "fields"))
    check(summary(app, "members") == "not set", summary(app, "members"))
    check(summary(app, "boards") == "1 team · 1 board", summary(app, "boards"))


@test("US-32 AC-6 A value not set reads 'not set'")
def _(app):
    saved(app)
    app.page.fill("[data-act=ceremony]", "")
    app.page.keyboard.press("Tab")
    app.settle()
    check("ceremony not set" in summary(app, "rules"), summary(app, "rules"))


@test("US-32 AC-7 A closed section with a problem says 'Needs attention'; Save opens it at the problem and saves nothing")
def _(app):
    saved(app)
    before = app.attachment("scp-config.json")
    app.page.fill("[data-act=ceremony]", "25")
    app.page.keyboard.press("Tab")
    app.settle()
    app.page.click("[data-section=rules] [data-act=sec-toggle]")
    app.settle()
    check(not is_open(app, "rules"), "Team rules closed")
    attn = {x[0]: x[4] for x in sections(app)}
    check(attn == {"rules": True, "locations": False, "bands": False}, attn)
    app.page.click("[data-act=save-config]")
    app.settle(300)
    check(is_open(app, "rules"), "Save opened Team rules")
    check(app.page.is_visible("[data-test=ceremony-msg]") and "whole number from 10 to 20" in app.text("[data-test=ceremony-msg]"), "the rule is shown")
    check(app.page.evaluate("() => document.activeElement.getAttribute('data-act')") == "ceremony", "the ceremony field has the focus")
    check(app.attachment("scp-config.json") == before, "nothing saved")


@test("US-32 AC-7 Save on Config also opens the JIRA Mapping section holding a problem")
def _(app):
    cfg = saved_config()
    cfg["jira"]["release"] = None
    app.open("ok", attachments=att("scp-config.json", cfg))
    app.mapping()
    app.page.wait_for_selector("[data-test=project-name] >> text=boards fetched")
    app.page.click("[data-section=project] [data-act=sec-toggle]")
    app.settle()
    check(not is_open(app, "project") and {x[0]: x[4] for x in sections(app)}["project"], sections(app))
    app.tab("0 · Config")
    app.page.click("[data-act=save-config]")
    app.settle(300)
    check("Release to plan: choose one" in app.text("[data-test=save-errors]"), app.text("[data-test=save-errors]"))
    app.mapping()
    check(is_open(app, "project"), "Project & Release was opened by the blocked Save")


@test("US-32 AC-8 Editing the project key: Project & Release shows the stale notice, the sections now stale say 'Needs attention'")
def _(app):
    saved(app)
    app.mapping()
    app.page.wait_for_selector("[data-test=project-name] >> text=boards fetched")
    app.page.fill("[data-act=project-key]", "ABC")
    app.page.press("[data-act=project-key]", "Tab")
    app.settle(300)
    check(is_open(app, "project") and app.page.is_visible("[data-test=project-stale]"), "stale notice in view")
    attn = {x[0]: x[4] for x in sections(app)}
    check(attn == {"project": True, "fields": False, "members": True, "boards": True}, attn)


@test("US-32 AC-9 A header button opens its closed section and does its own work")
def _(app):
    saved(app)
    app.page.click("[data-section=locations] [data-act=sec-toggle]")
    app.settle()
    check(not is_open(app, "locations"), "Locations closed")
    app.page.click("[data-section=locations] [data-act=loc-add]")
    app.settle()
    check(is_open(app, "locations") and app.page.is_visible("[data-test=loc-editor]"), "open with the new location form")
    app.page.click("[data-section=bands] [data-act=bands-edit]")
    app.settle()
    check(is_open(app, "bands") and app.page.locator("[data-act=band-add]").count() == 1, "Edit opens the bands in edit mode")


@test("US-32 AC-10 Sections stay as left while switching tabs; a page reload brings back the defaults")
def _(app):
    saved(app)
    app.mapping()
    app.page.wait_for_selector("[data-test=project-name] >> text=boards fetched")
    app.section("fields")
    app.tab("0 · Config")
    app.page.click("[data-section=rules] [data-act=sec-toggle]")
    app.settle()
    app.mapping()
    check(is_open(app, "fields"), "Field mapping still open")
    app.tab("0 · Config")
    check(not is_open(app, "rules"), "Team rules still closed")
    app.reload()
    check([x[3] for x in sections(app)] == [True, True, False], sections(app))
    app.mapping()
    app.settle(300)
    check([x[3] for x in sections(app)] == [True, False, False, False], sections(app))


@test("US-32 AC-11 On a 390px phone each summary sits under its title and no header runs past the planner's edge")
def _(app):
    app.page.set_viewport_size({"width": 390, "height": 800})
    saved(app)
    for tab in ["0 · Config", "1 · JIRA Mapping"]:
        app.tab(tab)
        app.settle(300)
        bad = app.page.evaluate("""() => { const r = document.getElementById('scp-root').getBoundingClientRect(); const out = [];
          document.querySelectorAll('[data-section]').forEach(s => {
            const t = s.querySelector('.scp-acc__title').getBoundingClientRect(), m = s.querySelector('[data-test=sec-summary]').getBoundingClientRect();
            if (m.top < t.bottom - 1) out.push(s.dataset.section + ': summary beside the title');
            s.querySelectorAll('.scp-acc__head *').forEach(e => { const b = e.getBoundingClientRect(); if (b.width && b.right > r.right + 1) out.push(s.dataset.section + ': ' + e.className); });
          }); return out; }""")
        check(not bad, tab + ": " + str(bad))


if __name__ == "__main__":
    sys.exit(1 if run(sys.argv[1] if len(sys.argv) > 1 else None) else 0)
