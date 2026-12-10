"""
tests/ui_epic_v018.py — TEST ONLY. Layout at the widths people use (PRD v0.18 User Experience):
a laptop inside Confluence (planner 900px wide in a 1366px window), a laptop at 1024px, a tablet
(768px) and phones (390px, 360px). The layout follows the planner's own width, not the window's.
"""
import sys

from fixtures import att, last_plan, saved_config
from uitest import check, run, test

TABS = ["0 · Config", "1 · JIRA Mapping", "2 · Sprint Tickets", "3 · Resources & Leave", "4 · Capacity Planning", "5 · Planning Calendar"]
SIZES = [("laptop in Confluence", 1366, 900), ("laptop", 1024, None), ("tablet", 768, None), ("phone", 390, None), ("small phone", 360, None)]

# Elements reaching past the planner's right edge, outside the tables and calendar that scroll on purpose.
OVERFLOW = """() => { const r = document.getElementById('scp-root').getBoundingClientRect(); const out = [];
  document.querySelectorAll('#scp-root *').forEach(e => { if (e.closest('.scp-scroll') && !e.classList.contains('scp-scroll')) return;
    const b = e.getBoundingClientRect(); if (b.width && b.right > r.right + 1) out.push(String(e.className || e.tagName)); });
  return Array.from(new Set(out)).slice(0, 5); }"""
TABS_VISIBLE = """() => { const r = document.getElementById('scp-root').getBoundingClientRect();
  return Array.from(document.querySelectorAll('.scp-tab')).every(t => { const b = t.getBoundingClientRect();
    return b.left >= r.left - 1 && b.right <= r.right + 1 && t.scrollWidth <= t.clientWidth + 1; }); }"""
# Controls in a header row must not sit on top of each other.
OVERLAP = """() => { const els = Array.from(document.querySelectorAll('.scp-head__actions select, .scp-head__actions button, .scp-head__actions .scp-inline > span'))
    .filter(e => e.getBoundingClientRect().width);
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
    const a = els[i].getBoundingClientRect(), b = els[j].getBoundingClientRect();
    if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) return [els[i].outerHTML.slice(0, 60), els[j].outerHTML.slice(0, 60)];
  } return null; }"""


def plan_open(app):
    a = att("scp-config.json", saved_config())
    a.update(att("scp-plan.json", last_plan()))
    app.open("ok", attachments=a)
    app.page.wait_for_function("() => window.SCP.state.jira.sprints.length > 0")
    app.tab(TABS[2])
    app.on_dialog(accept=True)
    app.page.select_option("[data-act=sprint]", "2600")
    app.page.wait_for_selector("[data-test=tickets]")
    app.settle()


def size(app, vw, rw):
    app.page.set_viewport_size({"width": vw, "height": 900})
    app.page.evaluate("w => { document.getElementById('scp-root').style.maxWidth = w ? w + 'px' : ''; }", rw)
    app.settle(200)


@test("v0.18 Every tab at every width: nothing runs past the planner's edge, every tab label is whole and visible, no header controls overlap")
def _(app):
    plan_open(app)
    for label, vw, rw in SIZES:
        size(app, vw, rw)
        for t in TABS:
            app.tab(t)
            app.settle(150)
            where = "%s · %s" % (label, t)
            check(app.page.evaluate(OVERFLOW) == [], "%s: %s" % (where, app.page.evaluate(OVERFLOW)))
            check(app.page.evaluate(TABS_VISIBLE), where + ": a tab is cut or hidden")
            check(app.page.evaluate(OVERLAP) is None, "%s: %s" % (where, app.page.evaluate(OVERLAP)))


@test("v0.18 Inside Confluence on a laptop (planner 900px wide) Config is one column, Team rules keeps two")
def _(app):
    plan_open(app)
    size(app, 1366, 900)
    app.tab(TABS[0])
    cols = app.page.eval_on_selector(".scp-cols", "e => getComputedStyle(e).gridTemplateColumns.split(' ').length")
    rules = app.page.eval_on_selector("section.scp-card:has([data-act=ceremony]) .scp-grid2", "e => getComputedStyle(e).gridTemplateColumns.split(' ').length")
    check(cols == 1, "Config columns: %s" % cols)
    check(rules == 2, "Team rules columns: %s" % rules)
    top = app.page.eval_on_selector_all("[data-act=split]", "e => e.map(x => Math.round(x.getBoundingClientRect().top))")
    check(len(set(top)) == 1, "BA and Dev on one line: %s" % top)


@test("v0.18 The same 1366px window without Confluence's margins keeps Config in two columns")
def _(app):
    plan_open(app)
    size(app, 1366, None)
    app.tab(TABS[0])
    cols = app.page.eval_on_selector(".scp-cols", "e => getComputedStyle(e).gridTemplateColumns.split(' ').length")
    check(cols == 2, "Config columns: %s" % cols)


@test("v0.18 On a phone the tabs sit two to a row, and wide tables scroll inside their card")
def _(app):
    plan_open(app)
    size(app, 390, None)
    rows = app.page.eval_on_selector_all(".scp-tab", "e => new Set(e.map(x => Math.round(x.getBoundingClientRect().top))).size")
    check(rows == 3, "tab rows: %s" % rows)
    app.tab(TABS[3])
    sc = app.page.evaluate("""() => { const th = Array.from(document.querySelectorAll('#scp-root th')).find(x => x.textContent === 'Availability note');
      const s = th.closest('.scp-scroll'); return s ? [s.scrollWidth > s.clientWidth, getComputedStyle(s).overflowX] : null; }""")
    check(sc == [True, "auto"], "resources table scrolls inside its card: %s" % sc)



@test("v0.21 At every width, on every tab, the page itself never gets wider than the window (wide tables scroll inside their card)")
def _(app):
    plan_open(app)
    for label, vw, rw in SIZES:
        size(app, vw, rw)
        for t in TABS:
            app.tab(t)
            app.settle(150)
            sw = app.page.evaluate("() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]")
            check(sw[0] <= sw[1], "%s · %s: page %dpx wide in a %dpx window" % (label, t, sw[0], sw[1]))


@test("v0.21 Resources at 850px: '100 %' stays on one line and Source tags do not wrap")
def _(app):
    plan_open(app)
    size(app, 1366, 900)
    app.tab(TABS[3])
    app.settle(200)
    one_line = app.page.evaluate("""() => [...document.querySelectorAll('[data-test=resources] tbody td .scp-inline, [data-test=resources] tbody .scp-tag')]
        .every(e => { const r = e.getClientRects(); return e.getBoundingClientRect().height < 48 && (e.classList.contains('scp-inline') || r.length === 1); })""")
    check(one_line, "a cell broke over two lines")


if __name__ == "__main__":
    sys.exit(1 if run(sys.argv[1] if len(sys.argv) > 1 else None) else 0)
