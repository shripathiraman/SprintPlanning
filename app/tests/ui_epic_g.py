"""
tests/ui_epic_g.py — TEST ONLY. Browser tests for Epic G · JIRA Mapping (US-01 to US-03, US-25 to US-27), PRD v0.11.
Run: python3 tests/ui_epic_g.py   (or tests/run-all.sh)
"""
import sys

from uitest import check, run, test

from fixtures import att, saved_config


def tabs_enabled(app):
    return app.page.evaluate("() => [...document.querySelectorAll('.scp-tab')].slice(2).every(b => !b.disabled)")


def tabs_disabled(app):
    return app.page.evaluate("() => [...document.querySelectorAll('.scp-tab')].slice(2).every(b => b.disabled)")


# ---------------------------------------------------------------- US-01

@test("US-01 AC-1 Success: 'Connected as <name>' and Tabs 2-5 available")
def _(app):
    app.open("ok")
    app.mapping()
    status = app.text("[data-test=conn-status]")
    check("Connected as Shripathi Raman Radhakrishnan" in status, status)
    check("no API token stored" in status, status)
    check("jira.northwind.example · via Confluence" in status, "names the linked Jira: " + status)
    check(tabs_enabled(app), "tabs 1-4 should be enabled")
    app.page.click("[data-act=test]")            # clicking Test connection again also works
    app.page.wait_for_selector("[data-test=conn-status] >> text=Connected as")


@test("US-01 AC-2 Not authorised: message with the step to authorise, Tabs 2-5 disabled")
def _(app):
    app.open("unauthorised", wait_connected=False)
    app.mapping()
    app.page.wait_for_selector("[data-test=conn-status] >> text=Not authorised")
    check(app.page.is_visible("[data-test=authorise]"), "authorise link missing")
    href = app.page.get_attribute("[data-test=authorise]", "href")
    check("login-dance/authorize" in href, href)
    check(tabs_disabled(app), "tabs should stay disabled")
    app.page.click(".scp-tab >> text=2 · Sprint Tickets", force=True)
    check(app.state("S.tab") == "mapping", "a disabled tab must not open")


@test("US-01 AC-3 Link missing: says the link is not configured and whom to contact")
def _(app):
    app.open("nolink", wait_connected=False)
    app.mapping()
    app.page.wait_for_selector("[data-test=conn-status] >> text=not configured")
    t = app.text("[data-test=conn-status]")
    check("Confluence administrator" in t, t)
    check(tabs_disabled(app), "tabs should stay disabled")


@test("US-01 Jira is found through Confluence's linked servers: no link ID set anywhere")
def _(app):
    app.open("ok")
    check(app.page.evaluate("() => window.SCP.settings.jiraServer") == "", "no server configured")
    check(app.page.evaluate("() => window.SCP.jira.server.id") == "mock-link", "link id discovered")
    check(app.page.evaluate("() => window.SCP.jira.browseUrl('NWD-1')") == "https://jira.northwind.example/browse/NWD-1", "browse URL from the link")


@test("US-01 Proxy wants Jira's full URL: the planner switches path form and connects")
def _(app):
    app.open("absolute")
    check(tabs_enabled(app), "connected with the absolute path form")


@test("US-01 AC-4 Proxy blocked (HTTP 403, not JSON): says so and whom to contact")
def _(app):
    app.open("proxyblocked", wait_connected=False)
    app.mapping()
    app.page.wait_for_selector("[data-test=conn-status] >> text=refused to pass the call")
    check("Confluence administrator" in app.text("[data-test=conn-status]"), app.text("[data-test=conn-status]"))
    check(tabs_disabled(app), "tabs should stay disabled")


@test("US-01 Jira unreachable: reason shown, tabs disabled")
def _(app):
    app.open("down", wait_connected=False)
    app.mapping()
    app.page.wait_for_selector("[data-test=conn-status] >> text=could not be reached")
    check(tabs_disabled(app), "tabs should stay disabled")


@test("US-01 Test connection needs no project and does not check one (FR-1)")
def _(app):
    app.open("noperm")                      # no rights on NWD, but the link and the user are fine
    check(tabs_enabled(app), "connection passes without a project check")
    calls = app.page.evaluate("() => window.SCP_MOCK.calls")
    check("/rest/api/2/myself" in calls and not any(c.startswith("/rest/api/2/project") for c in calls), calls)


@test("US-01 Out of scope: scp-jira.js only ever sends GET (no write to Jira)")
def _(app):
    import os
    with open(os.path.join(os.path.dirname(__file__), "..", "scp-jira.js")) as f:
        src = f.read()
    check("method:" not in src and "'POST'" not in src and "'PUT'" not in src, "scp-jira.js must not write")
    app.open("ok")


# ---------------------------------------------------------------- US-02

def fetch(app, key):
    app.page.fill("[data-act=project-key]", key)
    app.page.click("[data-act=fetch]")
    app.settle(400)


def fetched(app):
    """Open JIRA Mapping and wait until the saved project has been fetched."""
    app.mapping()
    app.page.wait_for_selector("[data-test=project-name] >> text=boards fetched")


@test("US-02 AC-1 Type a key, Fetch from Jira: project name, issue types, releases, teams and boards load")
def _(app):
    app.open("ok")
    app.mapping()
    check(app.page.get_attribute("[data-act=project-key]", "placeholder") == "e.g. NWD", "text field")
    check(app.page.is_disabled("[data-act=fetch]"), "Fetch disabled while the key is empty")
    fetch(app, "NWD")
    app.page.wait_for_selector("[data-test=project-name] >> text=boards fetched")
    t = app.text("[data-test=project-name]")
    check("NWD · Northwind Orders · 5 issue types, 4 releases, 3 teams, 4 boards fetched" in t, t)
    types = app.text("[data-test=issuetypes]")
    for name in ["Story", "Bug", "Task", "Sub-task", "Epic"]:
        check(name in types, "missing issue type " + name)
    check(app.page.locator("[data-act=release] option", has_text="2027.02").count() == 1, "releases listed")
    check(app.page.locator("[data-test=members-card] [data-act=member-team] option").count() == 3, "teams listed")
    check(app.page.locator("[data-act=board-add][data-team='Squad Orion'] option").count() == 5, "4 boards + the prompt")
    check(app.state("S.config.fields.dev.id") == "customfield_10412", "fields loaded and mapped")


@test("US-02 AC-2 Project & team has the key and Fetch only: no Board or Team dropdown")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    fetched(app)
    card = app.page.locator("[data-test=project-card]")
    check(card.locator("[data-act=board]").count() == 0 and card.locator("[data-act=team]").count() == 0, "no selectors")
    check(card.locator("select").count() == 1, "only the Release dropdown")


@test("US-02 AC-3 Issue types are toggles, three to a row, aligned in columns")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    fetched(app)
    cols = app.page.eval_on_selector("[data-test=issuetypes]", "g => getComputedStyle(g).gridTemplateColumns.split(' ').length")
    check(cols == 3, "columns: %s" % cols)
    boxes = app.page.eval_on_selector_all("[data-test=issuetypes] .scp-toggle", "ls => ls.map(l => Math.round(l.getBoundingClientRect().left))")
    check(boxes[0] == boxes[3] and boxes[1] == boxes[4] and len(set(boxes[:3])) == 3, boxes)
    check(app.page.locator("[data-act=issuetype][role=switch]").count() == 5, "switches")
    check("2 of 5 on: Story, Bug." in app.text("[data-test=types-msg]"), app.text("[data-test=types-msg]"))


@test("US-02 AC-4 At least one issue type: all off blocks Save config with the reason")
def _(app):
    cfg = saved_config()
    cfg["jira"]["release"] = {"id": "10012", "name": "2027.02", "date": ""}
    app.open("ok", attachments=att("scp-config.json", cfg))
    fetched(app)
    app.page.uncheck("[data-act=issuetype][value=Story]")
    app.settle()
    app.page.uncheck("[data-act=issuetype][value=Bug]")
    app.settle()
    check("Switch on at least one issue type" in app.text("[data-test=types-msg]"), app.text("[data-test=types-msg]"))
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector("[data-test=save-errors]")
    check("Issue types to plan: switch on at least one" in app.text("[data-test=save-errors]"), app.text("[data-test=save-errors]"))
    check(app.attachment("scp-config.json")["jira"]["issueTypes"] == ["Story", "Bug"], "nothing overwritten")


@test("US-02 AC-5 (config part) Switching Bug off leaves only the switched-on types to plan")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    fetched(app)
    app.page.uncheck("[data-act=issuetype][value=Bug]")
    app.settle()
    check(app.state("S.config.jira.issueTypes") == ["Story"], app.state("S.config.jira.issueTypes"))
    # The Tab 2 half (no Bug ticket listed) is tested in ui_epic_b.py.


@test("US-02 The key is upper-cased as typed; Enter fetches too")
def _(app):
    app.open("ok")
    app.mapping()
    app.page.type("[data-act=project-key]", "nwd")
    check(app.page.input_value("[data-act=project-key]") == "NWD", app.page.input_value("[data-act=project-key]"))
    app.page.press("[data-act=project-key]", "Enter")
    app.page.wait_for_selector("[data-test=project-name] >> text=boards fetched")
    check(app.state("S.config.jira.projectKey") == "NWD", "fetched")


@test("US-02 AC-6 Unknown key: 'not found, or you lack Browse Projects', nothing loads")
def _(app):
    app.open("ok")
    app.mapping()
    fetch(app, "XYZ")
    app.page.wait_for_selector("[data-test=project-error]")
    t = app.text("[data-test=project-error]")
    check("XYZ was not found, or you lack the Browse Projects permission on it" in t, t)
    check(app.state("S.config.jira.projectKey") == "" and app.state("S.jira.boards.length") == 0, "nothing loaded")


@test("US-02 AC-6 No Browse Projects on the key: the same message (Jira cannot tell them apart)")
def _(app):
    app.open("noperm")
    app.mapping()
    fetch(app, "NWD")
    app.page.wait_for_selector("[data-test=project-error]")
    check("NWD was not found, or you lack the Browse Projects permission" in app.text("[data-test=project-error]"),
          app.text("[data-test=project-error]"))
    check(app.state("S.jira.releases.length") == 0 and app.state("S.jira.teams.length") == 0, "nothing loaded")


@test("US-02 AC-7 Key edited after a fetch: stale, Save config blocked until the next fetch")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    fetched(app)
    app.page.fill("[data-act=project-key]", "TC316")
    app.page.press("[data-act=project-key]", "Tab")
    app.settle()
    stale = app.text("[data-test=project-stale]")
    check("Key changed: click Fetch from Jira to load TC316" in stale and "releases, teams and boards" in stale, stale)
    check(app.page.is_disabled("[data-act=release]") and app.page.is_disabled("[data-act=issuetype][value=Story]"), "stale fields locked")
    check(app.page.is_disabled("[data-act=member-q]") and app.page.is_disabled("[data-act=board-add][data-team='Squad Orion']"), "mapping locked")
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector("[data-test=save-errors]")
    check("click Fetch from Jira before saving" in app.text("[data-test=save-errors]"), app.text("[data-test=save-errors]"))
    check(app.attachment("scp-config.json")["jira"]["projectKey"] == "NWD", "nothing overwritten")
    app.page.click("[data-act=fetch]")
    app.page.wait_for_selector("[data-test=issuetypes] >> text=Incident")
    app.settle(300)
    check(app.page.locator("[data-test=project-stale]").count() == 0, "no longer stale")
    check(app.state("S.config.jira.issueTypes") == [] and app.state("S.config.teams") == [], "new project's values, reset")
    check(app.state("S.config.jira.release") is None, "release reset")
    check(app.page.locator("[data-test=release-none]").count() == 1, "TC316 has no release to plan")


@test("US-02 AC-8 Page load with a saved key: connection test and fetch run without a click")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    fetched(app)
    check(app.page.input_value("[data-act=project-key]") == "NWD", "saved key shown")
    check(app.state("S.config.jira.issueTypes") == ["Story", "Bug"], "saved types kept")
    check(app.state("S.config.teams[0].name") == "Squad Orion", "team kept")


# ---------------------------------------------------------------- US-03

@test("US-03 AC-1 Field picker lists the instance's fields with type and Standard/Custom")
def _(app):
    app.open("ok")
    app.mapping()
    opts = app.page.eval_on_selector("[data-act=field][data-role=dev]", "s => [...s.options].map(o => o.text)")
    check("Contributor · customfield_10412 · Multi-user picker · Custom" in opts, opts)
    check("Assignee · assignee · User picker · Standard" in opts, opts)
    check("Dev notes · customfield_10500 · Text · Custom" in opts, opts)
    table = app.text("[data-test=field-mapping]")
    check(table.count("Type OK") == 4, "the four same-named fields are mapped automatically:\n" + table)


@test("US-03 AC-2 A text field for Contributor is rejected with the expected type named")
def _(app):
    app.open("ok")
    app.mapping()
    app.page.select_option("[data-act=field][data-role=dev]", "customfield_10500")
    app.page.wait_for_selector("[data-test=field-reject-dev]")
    msg = app.text("[data-test=field-reject-dev]")
    check("Dev notes is Text" in msg and "expected User picker" in msg, msg)
    check(app.state("S.config.fields.dev.id") == "customfield_10412", "previous mapping is kept")


@test("US-03 AC-3 A multi-user picker is accepted for Contributor")
def _(app):
    app.open("ok")
    app.mapping()
    app.page.select_option("[data-act=field][data-role=dev]", "assignee")
    app.settle()
    app.page.select_option("[data-act=field][data-role=dev]", "customfield_10412")
    app.settle()
    row = app.page.inner_text("[data-test=field-mapping] tr:has-text('Contributor (Dev)')")
    check("Multi-user picker" in row and "Type OK" in row, row)
    check(app.state("S.config.fields.dev.id") == "customfield_10412", "mapped")


@test("US-03 Story Points must be a number, Team a select list")
def _(app):
    app.open("ok")
    app.mapping()
    app.page.select_option("[data-act=field][data-role=sp]", "customfield_10500")
    app.page.wait_for_selector("[data-test=field-reject-sp]")
    check("expected Number" in app.text("[data-test=field-reject-sp]"), app.text("[data-test=field-reject-sp]"))
    app.page.select_option("[data-act=field][data-role=team]", "assignee")
    app.page.wait_for_selector("[data-test=field-reject-team]")
    check("expected Select list" in app.text("[data-test=field-reject-team]"), "team")


# ---------------------------------------------------------------- US-25

@test("US-25 AC-1 Release dropdown: every unreleased release, overdue too, oldest first, undated last (PRD v0.28)")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    fetched(app)
    opts = app.page.eval_on_selector("[data-act=release]", "s => [...s.options].map(o => o.text)")
    check(len(opts) == 5 and opts[0].startswith("— choose"), opts)
    check(opts[1].startswith("2026.12 · release ") and opts[1].endswith(" · overdue"), opts)
    check(opts[2].startswith("2027.02 · release ") and opts[3].startswith("2027.03 · release "), opts)
    check("overdue" not in opts[2] and "overdue" not in opts[3], "only the overdue one is marked")
    check(opts[4] == "2027.Q2 Hotfixes · no date", opts)
    check(not any(o.startswith("2026.11") or o.startswith("2026.10") for o in opts), "released and archived releases are left out")
    check("/rest/api/2/project/NWD/versions" in app.page.evaluate("() => window.SCP_MOCK.calls"), "read from Jira")


def no_release():
    cfg = saved_config()
    del cfg["jira"]["release"]
    return cfg


@test("US-25 AC-2 One release, required: Save config blocked while none is chosen; the choice is saved")
def _(app):
    app.open("ok", attachments=att("scp-config.json", no_release()))
    fetched(app)
    check("Required: choose the release to plan" in app.text("[data-test=release-msg]"), "hint")
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector("[data-test=save-errors]")
    check("Release to plan: choose one" in app.text("[data-test=save-errors]"), app.text("[data-test=save-errors]"))
    app.page.select_option("[data-act=release]", "10012")
    app.settle()
    check(app.page.locator("[data-test=save-errors]").count() == 0, "the blocked list clears once fixed")
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector(".scp-notice >> text=Config saved")
    rel = app.attachment("scp-config.json")["jira"]["release"]
    check(rel["id"] == "10012" and rel["name"] == "2027.02" and rel["date"], rel)
    app.reload()
    fetched(app)
    check(app.page.eval_on_selector("[data-act=release]", "s => s.selectedOptions[0].text").startswith("2027.02"), "kept after reload")


@test("US-25 AC-4 No release to plan: the dropdown is empty with a message")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    app.set_fixture("versions", {"NWD": [{"id": "1", "name": "2026.11", "released": True}]})
    app.reload()
    app.mapping()
    app.page.wait_for_selector("[data-test=release-none]")
    check("has no unreleased release." in app.text("[data-test=release-none]"), app.text("[data-test=release-none]"))


@test("US-25 AC-5 A slipped release can be chosen, saved and planned (PRD v0.28)")
def _(app):
    app.open("ok", attachments=att("scp-config.json", no_release()))
    fetched(app)
    app.page.select_option("[data-act=release]", "10011")
    app.settle()
    check(app.page.eval_on_selector("[data-act=release]", "s => s.selectedOptions[0].text").endswith(" · overdue"), "marked overdue")
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector(".scp-notice >> text=Config saved")
    rel = app.attachment("scp-config.json")["jira"]["release"]
    check(rel["id"] == "10011" and rel["name"] == "2026.12", rel)
    app.reload()
    fetched(app)
    sel = app.page.eval_on_selector("[data-act=release]", "s => s.selectedOptions[0].text")
    check(sel.startswith("2026.12") and "no longer open" not in sel, sel)


# ---------------------------------------------------------------- US-26

def find(app, text):
    app.page.fill("[data-act=member-q]", text)
    # Wait for Jira's answer to this text, not a list left from an earlier search.
    app.page.wait_for_function("t => window.SCP_MOCK.calls.some(c => c.indexOf('/user/search?username=' + encodeURIComponent(t) + '&') !== -1)", arg=text)
    app.settle(300)
    app.page.wait_for_selector("[data-test=member-results], [data-test=member-none]")


def add(app, team, query, name, alloc, location="lu", role=None):
    app.page.select_option("[data-act=member-team]", team)
    app.settle()
    if role:
        app.page.select_option("[data-act=member-role]", role)
    app.page.select_option("[data-act=member-loc]", location)
    app.settle()
    find(app, query)
    app.page.click("[data-test=member-results] [data-act=member-pick]:has-text('%s')" % name)
    app.settle()
    app.page.fill("[data-act=member-alloc]", str(alloc))
    app.page.press("[data-act=member-alloc]", "Tab")
    app.settle()
    app.page.click("[data-act=member-add]")
    app.settle()


@test("US-26 AC-1 Teams are the distinct Team values on the project's open tickets, not the field's full list")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    fetched(app)
    teams = app.page.eval_on_selector("[data-act=member-team]", "s => [...s.options].map(o => o.text)")
    check(teams == ["Squad Lyra", "Squad Orion", "Squad Vega"], teams)
    jql = app.page.evaluate("() => window.SCP_MOCK.lastSearchJql")
    check('project = "NWD"' in jql and "statusCategory != Done" in jql and "cf[11200] is not EMPTY" in jql, jql)


@test("US-26 AC-2 Typing an employee code or a name lists matching Jira users")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    fetched(app)
    app.section("members")
    find(app, "mar")
    res = app.page.eval_on_selector_all("[data-act=member-pick]", "bs => bs.map(b => b.innerText.replace(/\\s+/g, ' ').trim())")
    check(res == ["Marc marc", "Marco Rossi marco"], res)
    find(app, "Schmit")
    check(app.page.locator("[data-act=member-pick]").count() == 1 and "anna" in app.text("[data-test=member-results]"), "by name")
    find(app, "zzz")
    check("No Jira user matches" in app.text("[data-test=member-none]"), "no match says so")
    check(app.page.is_disabled("[data-act=member-add]"), "Add needs a picked person")


@test("US-26 AC-3 (v0.23) Allocation is a spin field: 100 by default, arrows move by 5 between 5 and 100, any whole number from 5 to 100 typed")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    fetched(app)
    app.section("members")
    f = "[data-act=member-alloc]"
    attrs = app.page.eval_on_selector(f, "e => [e.type, e.value, e.min, e.max, e.step]")
    check(attrs == ["number", "100", "5", "100", "5"], attrs)
    app.page.focus(f)
    app.page.keyboard.press("ArrowDown")
    check(app.page.input_value(f) == "95", app.page.input_value(f))
    app.page.keyboard.press("ArrowUp"); app.page.keyboard.press("ArrowUp")
    check(app.page.input_value(f) == "100", "arrows stop at 100: " + app.page.input_value(f))
    app.page.fill(f, "5"); app.page.focus(f); app.page.keyboard.press("ArrowDown")
    check(app.page.input_value(f) == "5", "arrows stop at 5: " + app.page.input_value(f))
    # Pick a person and a location, then try typed values.
    app.page.select_option("[data-act=member-team]", "Squad Orion")
    find(app, "marc")
    app.page.click("[data-test=member-results] [data-act=member-pick]:has-text('Marc')")
    app.page.select_option("[data-act=member-loc]", "lu")
    app.settle()
    for bad in ["0", "4", "120", "33.5", "-10"]:
        app.page.fill(f, bad)
        check(app.page.is_disabled("[data-act=member-add]"), bad + " keeps Add disabled")
        app.page.press(f, "Tab"); app.settle()
        check("whole number from 5 to 100" in app.text("[data-test=alloc-msg]"), bad + ": rule shown")
    app.page.fill(f, "33")
    check(not app.page.is_disabled("[data-act=member-add]"), "33 enables Add")
    app.page.press(f, "Tab"); app.settle()
    check(app.page.locator("[data-test=alloc-msg]").count() == 0, "no message for 33")
    app.page.click("[data-act=member-add]"); app.settle()
    row = app.text("[data-test=team-members][data-team='Squad Orion'] [data-test=member]")
    check("33%" in row, row)
    check(app.page.input_value(f) == "100", "back to 100 for the next member: " + app.page.input_value(f))


@test("US-26 AC-4/AC-5 Above 100% across teams is refused naming the other team; 50% + 50% is accepted")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    fetched(app)
    app.section("members")
    add(app, "Squad Orion", "marc", "Marc", 50)
    add(app, "Squad Vega", "marc", "Marc", 75)
    err = app.text("[data-test=member-error]")
    check("Marc can’t join Squad Vega at 75%: already 50% in Squad Orion" in err and "At most 50% is left" in err, err)
    check(app.state("S.config.teams.filter(t => t.name === 'Squad Vega').length") == 0, "not added")
    app.page.fill("[data-act=member-alloc]", "50")
    app.page.press("[data-act=member-alloc]", "Tab")
    app.settle()
    app.page.click("[data-act=member-add]")
    app.settle()
    check(app.page.locator("[data-test=member-error]").count() == 0, "accepted")
    vega = app.text("[data-test=team-members][data-team='Squad Vega']")
    check("Marc" in vega and "50%" in vega and "Also Squad Orion 50%" in vega, vega)


@test("US-26 AC-6 Removing a member frees their allocation; members are saved with the config")
def _(app):
    cfg = saved_config()
    cfg["jira"]["release"] = {"id": "10012", "name": "2027.02", "date": ""}
    app.open("ok", attachments=att("scp-config.json", cfg))
    fetched(app)
    app.section("members")
    add(app, "Squad Orion", "marc", "Marc", 100)
    add(app, "Squad Orion", "priya", "Priya", 100)
    app.page.click("[data-act=member-del][data-team='Squad Orion'][data-id=marc]")
    app.settle()
    add(app, "Squad Vega", "marc", "Marc", 100)
    check(app.page.locator("[data-test=member-error]").count() == 0, "Marc's 100% is free again")
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector(".scp-notice >> text=Config saved")
    teams = {t["name"]: t["members"] for t in app.attachment("scp-config.json")["teams"]}
    check(teams["Squad Orion"] == [{"id": "priya", "name": "Priya", "alloc": 100, "role": "Dev", "location": "lu"}], teams)
    check(teams["Squad Vega"] == [{"id": "marc", "name": "Marc", "alloc": 100, "role": "Dev", "location": "lu"}], teams)


# ---------------------------------------------------------------- US-27

@test("US-27 AC-1 A team can have several boards; its sprints come from all of them, each once")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    fetched(app)
    app.section("boards")
    app.page.select_option("[data-act=board-add][data-team='Squad Orion']", "43")
    app.settle(500)
    chips = app.page.eval_on_selector_all("[data-test=board-row][data-team='Squad Orion'] [data-test=board-chip]",
                                          "cs => cs.map(c => c.firstChild.textContent)")
    check(chips == ["NWD Scrum board", "NWD Support board"], chips)
    names = app.state("S.jira.sprints.map(s => s.name)")
    check(names.count("Sprint 26") == 1 and "Support 9" in names, names)


@test("US-27 AC-2 A board mapped to one team is not offered to another")
def _(app):
    app.open("ok", attachments=att("scp-config.json", saved_config()))
    fetched(app)
    app.section("boards")
    vega = app.page.eval_on_selector("[data-act=board-add][data-team='Squad Vega']", "s => [...s.options].map(o => o.text)")
    check("NWD Scrum board" not in vega and "NWD Payments board" in vega, vega)
    app.page.select_option("[data-act=board-add][data-team='Squad Vega']", "44")
    app.settle()
    orion = app.page.eval_on_selector("[data-act=board-add][data-team='Squad Orion']", "s => [...s.options].map(o => o.text)")
    check("NWD Payments board" not in orion, orion)
    app.page.click("[data-act=board-del][data-team='Squad Vega'][data-id='44']")
    app.settle()
    orion = app.page.eval_on_selector("[data-act=board-add][data-team='Squad Orion']", "s => [...s.options].map(o => o.text)")
    check("NWD Payments board" in orion, "unmapped board is free again")


# ---------------------------------------------------------------- v0.10 config

@test("v0.10 config opens with its Team value as the only team, mapped to its board; Save config asks for a release")
def _(app):
    app.open("ok", attachments=att("scp-config.json", no_release()))
    fetched(app)
    check(app.state("S.config.teams") == [{"name": "Squad Orion", "jiraId": "10100", "boards": [{"id": 41, "name": "NWD Scrum board"}], "members": []}],
          app.state("S.config.teams"))
    row = app.text("[data-test=board-row][data-team='Squad Orion']")
    check("NWD Scrum board" in row, row)
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector("[data-test=save-errors]")
    check(app.text("[data-test=save-errors]").count("\n") <= 2 and "Release to plan" in app.text("[data-test=save-errors]"),
          app.text("[data-test=save-errors]"))
    app.page.select_option("[data-act=release]", "10013")
    app.page.click("[data-act=save-config]")
    app.page.wait_for_selector(".scp-notice >> text=Config saved")
    saved = app.attachment("scp-config.json")
    check(saved["schemaVersion"] == 2 and "team" not in saved["jira"] and "boardId" not in saved["jira"], saved["jira"])



if __name__ == "__main__":
    sys.exit(1 if run(sys.argv[1] if len(sys.argv) > 1 else None) else 0)
