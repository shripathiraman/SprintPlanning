"""
tests/ui_epic_v027.py — TEST ONLY. PRD v0.27 / US-33: after Publish, an Email summary dialog with up to
three risks from the plan that the SM can change, To from the team members' Jira emails, Download .eml
and Copy email of an executive summary (FR-42 to FR-45).
Run: python3 tests/ui_epic_v027.py
"""
import base64
import email
import email.policy
import re
import sys

from fixtures import att, last_plan
from ui_epic_c import TEAM, members_config
from ui_epic_f import leave, publish, save_plan
from uitest import _TESTS, check, run, test

_TESTS.clear()   # only this file's tests, not those of the files imported above

TICKETS = "2 · Sprint Tickets"
RESOURCES = "3 · Resources & Leave"


def published(app, config=None):
    """Sprint 26 for Squad Orion with its team mapped, saved and published."""
    a = att("scp-config.json", config or members_config(TEAM[:5]))
    a.update(att("scp-plan.json", last_plan()))
    app.open("ok", attachments=a)
    app.page.wait_for_function("() => window.SCP.state.jira.sprints.length > 0")
    app.tab(TICKETS)
    app.on_dialog(accept=True)            # "close the Sprint 25 plan first"
    app.page.select_option("[data-act=sprint]", "2600")
    app.page.wait_for_selector("[data-test=tickets]")
    app.tab(RESOURCES)
    for pid, d in [("marc", "2027-01-07"), ("marc", "2027-01-08")]:
        leave(app, pid, d)
    save_plan(app)
    publish(app)
    app.page.wait_for_selector("[data-test=published-link]")


def open_email(app):
    app.page.click(".scp-notice [data-act=email-summary]")
    app.page.wait_for_selector("dialog[data-test=email-dialog][open]")
    app.page.wait_for_selector("[data-test=email-to-list], [data-test=email-to-empty]")
    app.settle()


def risks(app):
    return app.page.eval_on_selector_all("[data-act=email-risk]", "e => e.map(x => x.value)")


def preview_text(app):
    return app.page.frame_locator("[data-test=email-preview]").locator("body").inner_text()


def download(app):
    with app.page.expect_download() as d:
        app.page.click("[data-act=email-download]")
    dl = d.value
    with open(dl.path(), "rb") as f:
        raw = f.read()
    return dl.suggested_filename, raw, email.message_from_bytes(raw, policy=email.policy.default)


def parts(msg):
    out = {}
    for p in msg.walk():
        if p.get_content_maintype() == "text":
            out[p.get_content_subtype()] = p.get_content()
    return out


@test("US-33 AC-1 Email summary shows in the Publish success message only, and opens a dialog in the page")
def _(app):
    a = att("scp-config.json", members_config(TEAM[:5]))
    a.update(att("scp-plan.json", last_plan()))
    app.open("ok", attachments=a)
    check(app.page.locator("[data-act=email-summary]").count() == 0, "no button before Publish")
    published(app)
    check(app.page.locator(".scp-notice [data-act=email-summary]").count() == 1, "button in success message")
    open_email(app)
    check(app.page.inner_text("[data-test=email-subject]") == "Sprint plan: Sprint 26 - Squad Orion",
          app.page.inner_text("[data-test=email-subject]"))
    check(app.page.locator("dialog[data-test=confirm]").count() == 0, "not a confirm dialog")


@test("US-33 AC-1 Once another message replaces the success message, Publish again offers the email again")
def _(app):
    published(app)
    app.tab("4 · Capacity Planning")    # option A: the button lives only in the success message
    check(app.page.locator("[data-act=email-summary]").count() == 0, "gone with the message")
    publish(app)
    pages = app.page.evaluate("() => Object.values(JSON.parse(localStorage.getItem('scp-mock-pages') || '{}')).filter(p => p.title === 'Sprint 26 - Squad Orion').length")
    check(pages == 1, "same page updated, not a second one: %s" % pages)
    open_email(app)
    check(app.page.locator("dialog[data-test=email-dialog][open]").count() == 1, "dialog open")


@test("US-33 AC-2 Risks are filled in from the plan, in order, three at most, as counts with no names")
def _(app):
    published(app)
    open_email(app)
    check(risks(app) == ["1 person is planned above their capacity", "1.2 MD of work is not yet on a person",
                         "2 tickets have missing Story Points, Dev or BA"], risks(app))
    # The rules on a made-up plan: Dev over by 3.2 MD, two people above 100%, 4 MD on no one.
    got = app.page.evaluate("""() => SCP.publish.emailRisks({
        verdict: { gaps: [{ role: 'dev', gap: 3.2 }], over: [{}, {}], onAbsence: [{}] },
        unassigned: [{ md: 2.5 }, { md: 1.5 }], flagged: [{}, {}, {}] })""")
    check(got == ["Dev work is 3.2 MD over Dev capacity", "2 people are planned above their capacity",
                  "4.0 MD of work is not yet on a person"], got)
    none = app.page.evaluate("() => SCP.publish.emailRisks({ verdict: { gaps: [], over: [], onAbsence: [] }, unassigned: [], flagged: [] })")
    check(none == [], none)
    names = [n for _, n, _ in TEAM]
    check(not any(n in r for r in risks(app) for n in names), "no names in risks")


@test("US-33 AC-3 Risks can be edited, deleted and added up to three, each at most 200 characters")
def _(app):
    published(app)
    open_email(app)
    app.page.fill("[data-act=email-risk][data-i='0']", "Marc is overloaded <b>by 2 MD</b>")
    app.page.click("[data-act=email-risk-del][data-i='1']")
    app.settle()
    check(len(risks(app)) == 2, risks(app))
    check(app.page.is_enabled("[data-act=email-risk-add]"), "add enabled below three")
    app.page.click("[data-act=email-risk-add]")
    app.settle()
    check(len(risks(app)) == 3 and app.page.is_disabled("[data-act=email-risk-add]"), "add disabled at three")
    app.page.fill("[data-act=email-risk][data-i='2']", "x" * 260)
    check(len(risks(app)[2]) == 200, len(risks(app)[2]))
    text = preview_text(app)
    check("Marc is overloaded <b>by 2 MD</b>" in text, "edited line shown as text, not HTML")
    check("1.2 MD of work is not yet on a person" not in text, "deleted line gone")
    _, _, msg = download(app)
    html = parts(msg)["html"]
    check("Marc is overloaded &lt;b&gt;by 2 MD&lt;/b&gt;" in html, "escaped in the .eml")
    check("2 tickets have missing Story Points, Dev or BA" in html, "kept line in the .eml")


@test("US-33 AC-4 With every risk deleted the email says No open risks")
def _(app):
    published(app)
    open_email(app)
    for _ in range(3):
        app.page.click("[data-act=email-risk-del][data-i='0']")
        app.settle()
    check(app.page.locator("[data-test=email-no-risks]").count() == 1, "hint shown")
    check("No open risks" in preview_text(app), "preview")
    _, _, msg = download(app)
    check("No open risks" in parts(msg)["plain"], "plain text")


@test("US-33 AC-5 To holds the members Jira gives an email for; masked and missing ones are named")
def _(app):
    published(app)
    open_email(app)
    to = app.page.inner_text("[data-test=email-to-list]")
    check(to == "lorenzo@northwind.example; gabriela@northwind.example; karthik@northwind.example", to)
    missing = app.page.inner_text("[data-test=email-missing]")
    check("Marc" in missing and "Priya" in missing and "@" not in missing, missing)
    app.ctx.grant_permissions(["clipboard-read", "clipboard-write"], origin=app.base)
    app.page.click("[data-act=email-copy-to]")
    app.page.wait_for_selector("[data-test=email-msg] >> text=Addresses copied")
    got = app.page.evaluate("() => navigator.clipboard.readText()")
    check(got == to, got)
    _, _, msg = download(app)
    check(msg["To"] == "lorenzo@northwind.example, gabriela@northwind.example, karthik@northwind.example", msg["To"])


@test("US-33 AC-5 When Jira gives no email for anyone, To is empty and the email can still be made")
def _(app):
    published(app)
    app.set_fixture("emails", {})
    open_email(app)
    check(app.page.locator("[data-test=email-to-empty]").count() == 1, "empty To message")
    name, _, msg = download(app)
    check(name.endswith(".eml") and (msg["To"] or "") == "", msg["To"])


@test("US-33 AC-6 Download .eml: file name, To, subject, X-Unsent, HTML and plain-text parts")
def _(app):
    published(app)
    open_email(app)
    name, raw, msg = download(app)
    check(name == "Sprint 26 - Squad Orion - plan summary.eml", name)
    check(msg["Subject"] == "Sprint plan: Sprint 26 - Squad Orion", msg["Subject"])
    check(msg["X-Unsent"] == "1", msg["X-Unsent"])
    check(msg.get_content_type() == "multipart/alternative", msg.get_content_type())
    p = parts(msg)
    check(set(p) == {"plain", "html"}, list(p))
    check(b"\r\n" in raw and all(len(l) <= 998 for l in raw.split(b"\r\n")), "MIME line lengths")
    check(app.page.locator("[data-test=email-msg] >> text=Downloaded").count() == 1, "message")


@test("US-33 AC-7 Copy email puts formatted HTML and plain text on the clipboard")
def _(app):
    published(app)
    app.ctx.grant_permissions(["clipboard-read", "clipboard-write"], origin=app.base)
    open_email(app)
    app.page.click("[data-act=email-copy]")
    app.page.wait_for_selector("[data-test=email-msg] >> text=Email copied")
    types = app.page.evaluate("""async () => { const items = await navigator.clipboard.read();
        const out = {}; for (const t of items[0].types) { out[t] = await (await items[0].getType(t)).text(); } return out; }""")
    check("text/html" in types and "text/plain" in types, list(types))
    check("View the full plan in Confluence" in types["text/html"] and "width=\"600\"" in types["text/html"], "html body")


@test("US-33 AC-7 When the browser refuses the clipboard, the dialog says so and selects the preview")
def _(app):
    published(app)
    open_email(app)
    app.page.evaluate("""() => {
        navigator.clipboard.write = () => Promise.reject(new Error('denied'));
        const d = document.querySelector('[data-test=email-preview]').contentDocument;
        d.execCommand = () => false; }""")
    app.page.click("[data-act=email-copy]")
    app.page.wait_for_selector("[data-test=email-msg] >> text=did not allow copying")
    sel = app.page.evaluate("() => document.querySelector('[data-test=email-preview]').contentDocument.getSelection().toString()")
    check("View the full plan in Confluence" in sel, "preview selected")


@test("US-33 AC-8 The email is an executive summary: verdict, three figures, risks, link; no leave, tickets or names")
def _(app):
    published(app)
    page_url = app.page.get_attribute("[data-test=published-link]", "href")
    open_email(app)
    _, _, msg = download(app)
    html = parts(msg)["html"]
    plain = parts(msg)["plain"]
    for want in ["Sprint 26 - Squad Orion", "Mon 4 – Fri 22 Jan 2027", "15 working days", "At risk",
                 "Net capacity", "Work assigned", "Remaining", "57.6 MD", "48.0 MD", "9.6 MD", "Key risks",
                 "View the full plan in Confluence"]:
        check(want in html, "html lacks " + want)
    check(re.search(r'href="https?://[^"]+' + re.escape(page_url.split("/")[-1]) + '"', html), "absolute link to the page")
    check(page_url.split("/")[-1] in plain, "link in plain text")
    for banned in ["Leave", "leave", "Training", "Travel", "Away", "availability", "NWD-", "Lorenzo", "Marc", "Priya",
                   "Gabriela", "Karthik", "Dev MD", "BA MD"]:
        check(banned not in html and banned not in plain, "email holds " + banned)
    check("<style" not in html and "class=" not in html, "inline styles only")
    check('width="600"' in html, "600px table")


@test("US-33 AC-9 Nothing is saved: closing and reopening generates the risks again")
def _(app):
    published(app)
    open_email(app)
    before = risks(app)
    app.page.click("[data-act=email-risk-del][data-i='0']")
    app.page.click("[data-act=email-close]")
    app.settle()
    check(app.page.locator("dialog[data-test=email-dialog]").count() == 0, "closed")
    open_email(app)
    check(risks(app) == before, risks(app))
    plan = app.attachment("scp-plan.json")
    check("email" not in str(plan.keys()).lower(), plan.keys())


if __name__ == "__main__":
    sys.exit(run(sys.argv[1] if len(sys.argv) > 1 else None))
