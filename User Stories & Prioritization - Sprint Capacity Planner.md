# User Stories & Prioritization — Sprint Capacity Planner

Nov 19, 2026 · @Shripathi Raman R

Version 0.25 (10 Dec 2026, PRD v0.29: every ticket read to the end, US-26 AC-10, US-08 AC-6, US-28 AC-7 and AC-8; approved 10 Dec 2026). Version 0.24 (10 Dec 2026, PRD v0.28: US-25 overdue releases listed, marked "overdue", AC-1 and AC-4 changed, new AC-5; approved 10 Dec 2026). Version 0.23 (10 Dec 2026, PRD v0.27: new US-33 summary email after Publish, with risks the SM can change, To from the team's Jira emails, Download .eml and Copy email; approved 10 Dec 2026). Version 0.22 (10 Dec 2026, PRD v0.26: US-32 AC-12 to AC-14 Resources & Leave sections; US-26 AC-9 a member with no location blocks the config Save; approved 10 Dec 2026). Version 0.21 (10 Dec 2026, PRD v0.25: US-13 days away as Leave, Training or Office travel with a Mark as choice, AC-6 to AC-10; approved 10 Dec 2026). Version 0.20 (10 Dec 2026, PRD v0.24: new US-32 accordion sections with a summary on Config and JIRA Mapping; Project & team renamed Project & Release; Config sections ordered Team rules, Locations, Story Points to Man-days; approved 10 Dec 2026). Version 0.19 (8 Dec 2026, PRD v0.23: US-26 AC-3 allocation as a number field; US-23 AC-3 and AC-6, US-24 AC-2 to AC-5 the published page with capacity, calendar and sprint tickets, leave only as "Away"). Version 0.18 (8 Dec 2026, PRD v0.22: US-15 reworked to net capacity, work assigned and remaining, AC-1 to AC-3 and AC-5 to AC-7). Version 0.17 (8 Dec 2026, PRD v0.21: US-26 AC-8 role and location with each member; US-12 AC-8 and AC-9 Resources shows a member's role and location from JIRA Mapping; US-08 AC-5 and US-28 AC-4 the six left-out statuses). Version 0.16 (8 Dec 2026, PRD v0.20: US-08 AC-5 Done tickets are not in the sprint table). Version 0.15 (8 Dec 2026, PRD v0.19: every save button reads "Save"; US-07 AC-6 a board with no sprints does not stop the team's other sprints; US-20 AC-10 one Save label). Version 0.14 (8 Dec 2026, PRD v0.18: layout at laptop, tablet and phone widths, a PRD User Experience requirement for every story; no story changed). Version 0.13 (8 Dec 2026, PRD v0.17: US-20 AC-7 to AC-9 Save plan also saves unsaved config changes, they are shown, and Publish never saves them). Version 0.12 (8 Dec 2026, PRD v0.16: US-26 AC-7 the Team is filtered in JQL by Jira's ID). Version 0.11 (8 Dec 2026, PRD v0.15: US-05 AC-4 ceremony % in a spin field, AC-5 under-loaded from 75% to 90%). Version 0.10 (8 Dec 2026, PRD v0.14: US-05 ceremony % picked from whole numbers 10-20 and threshold limits 75 / 110 (AC-4, AC-5); US-08 AC-4 and US-28 AC-6 show the JQL sent to Jira). Version 0.9 (8 Dec 2026: tabs numbered from 0 for PRD v0.13: 0 · Config, 1 · JIRA Mapping, 2 · Sprint Tickets, 3 · Resources & Leave, 4 · Capacity Planning, 5 · Planning Calendar; every Tab reference renumbered, no story changed). Version 0.8 (8 Dec 2026: US-31 now covers every sprint row's Dev, BA and Story Points, with "changed in plan" for a value Jira holds, for PRD v0.12; US-10, US-11 AC-7 and US-29 AC-3 aligned). Version 0.7 (7 Dec 2026: rewrite scope for PRD v0.11 on branch `feature/rewrite`: new Epic G JIRA Mapping holds US-01 to US-03 and new US-25 to US-27; US-02, US-07, US-08, US-11, US-12 and US-23 revised; new US-28 to US-31 for the backlog, highlights, moves and values set in the plan). Version 0.6 (21 Nov 2026: US-01 and US-20 updated for PRD v0.9, Confluence safeguards from the Release Impact admin tool; sample ticket keys now NWD, as in the dummy). Version 0.5 (20 Nov 2026: US-21 to US-23 notes for PRD v0.8, Epic F as built). Version 0.4 (20 Nov 2026: US-13 updated for PRD v0.7, half-day leave is the morning or the afternoon). Version 0.3 (20 Nov 2026: US-09 notes the SM convention for one person doing both Dev and BA). Version 0.2 (19 Nov 2026: US-01 and US-02 updated for PRD v0.6, typed project key with Fetch from Jira). Version 0.1 was reviewed by 3 Scrum Masters. 31 user stories cover every functional requirement in [PRD v0.18](<PRD Sprint Capacity Planner (Confluence + Jira).md>), grouped in seven epics that follow the tabs. Each epic links to its screen in the [screens folder](screens/). Acceptance criteria are Given/When/Then; the scoring at the end is a first pass to be replaced by your team's and the vendor's numbers.

## Story index

24 stories are Must for the pilot, 6 Should, 3 Could (US-11 Reload moved to Must on 19 Nov 2026; US-25 to US-31 added as Must on 7 Dec 2026; US-32 added as Should on 10 Dec 2026; US-33 added as Should on 10 Dec 2026). Estimates are T-shirt sizes as a first guess, to be sized with the vendor at refinement.

| ID | Story | Persona | PRD requirement | PRD priority | MoSCoW | Size |
| --- | --- | --- | --- | --- | --- | --- |
| US-01 | Connect to Jira and test the link | SM | FR-1 | P0 | Must | S |
| US-02 | Type the project key, fetch from Jira and choose issue types | SM | FR-2, FR-3 | P0 | Must | M |
| US-03 | Map Jira fields | SM | FR-4 | P0 | Must | M |
| US-04 | Set SP-to-MD bands and BA/Dev split | SM | FR-5, FR-6 | P0 | Must | S |
| US-05 | Set working week, ceremony % and load thresholds | SM | FR-7, FR-8 | P0 | Must | S |
| US-06 | Maintain locations and yearly holiday calendars | SM | FR-27 | P0 | Must | M |
| US-07 | Pick a team and open a plan for a future sprint of its boards | SM | FR-9, FR-10 | P0 | Must | S |
| US-08 | See the sprint's tickets with MD per role | SM | FR-11 | P0 | Must | M |
| US-09 | See incomplete tickets flagged | SM | FR-13 | P0 | Must | S |
| US-10 | Pick the person on multi-person tickets | SM | FR-32 | P0 | Could | M |
| US-11 | Reload from Jira and see what changed | SM | FR-12 | P0 | Must | L |
| US-12 | Manage resources, role, location and availability | SM | FR-15, FR-18 | P0 | Must | M |
| US-13 | Enter leave, training and office travel on a day grid | SM | FR-18, FR-20, FR-29, FR-30 | P0 | Must | M |
| US-14 | See this sprint's holidays and add one-offs | SM | FR-17, FR-31 | P0 | Should | S |
| US-15 | See net capacity, work assigned and remaining | SM, PO | FR-14, FR-16, FR-19 | P0 | Must | S |
| US-16 | See auto-placed cards drawn in days | SM | FR-20, FR-21, FR-23 | P0 | Must | L |
| US-17 | Drag cards between people and days | SM | FR-22 | P0 | Should | L |
| US-18 | Get a sprint verdict | SM, PO | FR-24 | P0 | Must | M |
| US-19 | See which tickets cause an overload | PO | FR-24 (PRD US-11) | P1 | Could | S |
| US-20 | Save the whole plan once | SM | FR-25 | P0 | Must | M |
| US-21 | Lock the plan when the sprint starts | SM, Delivery Manager | FR-26 | P0 | Should | S |
| US-22 | Keep the planning page to SM and PO | SM, PO | FR-28 | P0 | Must | S |
| US-23 | Publish a team page per sprint | SM | FR-29 | P1 | Should | L |
| US-24 | See my own load on the team page | Team member | FR-29 (PRD US-12) | P2 | Could | S |
| US-25 | Choose the release to plan | SM | FR-33 | P0 | Must | S |
| US-26 | Map team members with their allocation | SM | FR-34 | P0 | Must | M |
| US-27 | Map boards to teams | SM | FR-35 | P0 | Must | S |
| US-28 | See the team's backlog for the release | SM | FR-36 | P0 | Must | M |
| US-29 | See tickets outside the release or the team highlighted | SM | FR-37 | P0 | Must | S |
| US-30 | Move tickets between sprint and backlog | SM | FR-38 | P0 | Must | L |
| US-31 | Set Dev, BA or Story Points in the plan | SM | FR-39 | P0 | Must | M |
| US-32 | Open and close Config and JIRA Mapping sections, each with a summary | SM, PO | FR-41 (PRD US-17) | P1 | Should | M |
| US-33 | Email a summary of the published plan | SM | FR-42 to FR-45 (PRD US-18) | P1 | Should | M |

Personas follow the PRD: Scrum Master (SM, primary), Product Owner (PO), team members (Dev, BA), Delivery / Change Manager.

## Epic A — Config

Config holds three sections only, in this order: Team rules, Locations & office holidays, and Story Points to Man-days (PRD v0.11; order and accordion sections from PRD v0.24, US-32). They need no Jira data, and Team rules are one set for every team on the page. Config and JIRA Mapping are saved together with the config Save (FR-8).

Screen design: [Config](screens/screen-0-config.png) — US-04 to US-06. The screen still shows the Jira cards, which move to JIRA Mapping (Epic G); it is to be redrawn.

![Config screen](screens/screen-0-config.png)

### US-04 · Set SP-to-MD bands and BA/Dev split

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-04 | Scrum Master | P0 · Must | Config | S |

**As a** Scrum Master, **I want** to define the Story Point bands and the BA/Dev split once, **so that** every ticket converts to man-days the same way.

**Context.** FR-5 and FR-6. The band's upper bound is always used; default split 40 / 60.

**Acceptance criteria**

- **AC-1 Upper bound** — **Given** SP 2 has band above 1 up to 3, **when** a 2 SP ticket loads, **then** it counts 3 MD.
- **AC-2 Bad bands** — **Given** bands overlap or descend, **when** I save, **then** save is blocked with the faulty rows marked.
- **AC-3 Split sum** — **Given** BA 40 and Dev 50, **when** I save, **then** save is blocked showing "Sum 90%".
- **AC-4 Rounding** — **Given** 40 / 60 and a 3 MD ticket, **when** it is split, **then** BA is 1.2 and Dev 1.8.

**Technical notes.** Formulas in `scp-calc.js` only.

**Out of scope.** Per-ticket split override (v1.1 in the PRD risks).

### US-05 · Set working week, ceremony % and load thresholds

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-05 | Scrum Master | P0 · Must | Config | S |

**As a** Scrum Master, **I want** to set the working week, ceremony % and load thresholds, **so that** capacity and colours reflect how my team really works.

**Context.** FR-7 and FR-8. Ceremony % is required and has no default. Since PRD v0.15 it is entered in a spin field, a whole number from 10 to 20, and the thresholds have limits: under-loaded from 75% to 90%, overloaded at most 110%.

**Acceptance criteria**

- **AC-1 Ceremony required** — **Given** ceremony % is empty, **when** I open Tab 4 or 5, **then** they are blocked with a message pointing to Config.
- **AC-2 Thresholds recolour** — **Given** I change "overloaded" from 100% to 110%, **when** I return to Tab 5, **then** row badges recolour.
- **AC-3 Saved** — **Given** I click the config Save, **when** I reload the page, **then** values persist and show last editor and date.
- **AC-4 Ceremony spin field** — **Given** Team ceremony % shows 20, **when** I press the up arrow, **then** it stays at 20 (and at 10 for the down arrow), moving in steps of 1; **given** I type 25, 9 or 12.5, **when** I leave the field, **then** the value is not counted, the rule "a whole number from 10 to 20" shows and the config Save is blocked; **given** a config saved earlier holds 25, **when** the page opens, **then** the field is empty and Tabs 4 and 5 stay blocked until I set a value.
- **AC-5 Threshold limits** — **Given** I set under-loaded to 70 or 95, or overloaded to 120, **when** I click the config Save, **then** save is blocked and the message names the limit (under-loaded from 75% to 90%, overloaded at most 110%); under-loaded 75 and 90 and overloaded 110 save.

**Dependencies.** US-01.

### US-06 · Maintain locations and yearly holiday calendars

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-06 | Scrum Master | P0 · Must | Config | M |

**As a** Scrum Master, **I want** each location's yearly office holidays kept in one place, **so that** people in Luxembourg and Chennai lose only their own holidays.

**Context.** FR-27. Edited only in Config; Tab 3 shows the ones that fall in the sprint (US-14).

**Acceptance criteria**

- **AC-1 Per location** — **Given** Pongal is in the Chennai calendar only, **when** capacity is calculated, **then** only Chennai resources lose that day.
- **AC-2 Weekend rejected** — **Given** I enter a holiday on a Saturday, **when** I save, **then** it is rejected with a message.
- **AC-3 Shared** — **Given** a calendar is edited, **when** the next sprint is planned, **then** the change applies without re-entry.

**Dependencies.** Each member's location and each location's holiday list (pilot SM, open).

**Out of scope.** Importing holidays from HR or Outlook.

### US-32 · Open and close Config, JIRA Mapping and Resources & Leave sections, each with a summary

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-32 | Scrum Master, Product Owner | P1 · Should | Config and JIRA Mapping | M |

**As a** Scrum Master, **I want** the settings on Config and JIRA Mapping in sections I can open and close, each with a one-line summary in its header, **so that** I can check a saved setup at a glance and go straight to the part I need to change without scrolling past the rest.

**Context.** FR-41 (PRD v0.24). Config and JIRA Mapping are set up once and checked now and then; Story Points to Man-days alone fills half of Config. Resources & Leave uses the same sections from v0.26, with its working cards open. Tabs 2, 4 and 5 keep their cards: they are worked in every day and Sprint Tickets depends on dragging between two tables that are both in view.

**Acceptance criteria**

- **AC-1 Config order and arrival** — **Given** a saved config, **when** I open Config, **then** I see Team rules, Locations & office holidays and Story Points to Man-days in that order, the first two open and Story Points to Man-days closed.
- **AC-2 JIRA Mapping order and arrival** — **Given** a saved config, **when** I open JIRA Mapping, **then** the Jira connection card is at the top with no open/close arrow, followed by Project & Release (open), Field mapping, Team members and Team & board mapping (closed), and no section is called Project & team.
- **AC-3 First use** — **Given** no config has been saved on the page, **when** I open Config or JIRA Mapping, **then** every section is open.
- **AC-4 Toggle** — **Given** a closed section, **when** I click its header or press Enter or Space on it, **then** it opens, its arrow turns down, and a screen reader hears that it is expanded; doing it again closes it.
- **AC-5 Several open** — **Given** Team rules is open, **when** I open Story Points to Man-days, **then** Team rules stays open.
- **AC-6 Summary** — **Given** BA 40 / Dev 60, Mon-Fri, ceremony 15% and thresholds 80 / 100, **when** Team rules is closed, **then** its header reads "BA 40 / Dev 60 · Mon-Fri · ceremony 15% · OK 80-100%"; **and when** I change BA to 30 and Dev to 70 without saving, **then** the summary reads BA 30 / Dev 70. The other six sections summarise as in FR-41, and an empty value reads "not set".
- **AC-7 Needs attention** — **Given** I typed 25 as the ceremony % and Team rules is closed, **when** I look at Config, **then** the Team rules header shows "Needs attention" in the warning colour; **and when** I click Save, **then** Team rules opens, the page scrolls to the ceremony field with its rule shown, and nothing is saved.
- **AC-8 Stale key** — **Given** I edit the project key after a fetch, **when** I look at JIRA Mapping, **then** Project & Release is open with the stale-key notice and every section whose values are now stale shows "Needs attention" until Fetch from Jira runs.
- **AC-9 Header buttons** — **Given** Locations & office holidays is closed, **when** I click Add location, **then** the section opens with the new location form, and the click does not also close it.
- **AC-10 Kept while switching tabs** — **Given** I opened Field mapping, **when** I go to Sprint Tickets and back, **then** Field mapping is still open; **and when** I reload the page, **then** the sections are as in AC-1 and AC-2.
- **AC-11 Widths** — **Given** a 390px phone, **when** I open Config, JIRA Mapping or Resources & Leave, **then** each summary sits under its title and no header runs past the planner's edge.
- **AC-12 Resources & Leave arrival** — **Given** an open Sprint 26 plan, **when** I open Resources & Leave, **then** I see Resources and Leave open and Office holidays in this sprint closed, in that order, with Mark as inside Leave (PRD v0.26).
- **AC-13 Resources & Leave summaries** — **Given** Sprint 26 with Marc 2 days away, Gabriela 1 and Karthik a morning, and Pongal for Chennai, **when** the sections are closed, **then** Leave reads "3.5 days away · 3 people" and Office holidays reads "1 holiday · 2.0 days"; Resources reads the people, roles and net MD as in FR-41.
- **AC-14 Resources needs attention** — **Given** a person on the plan has no location, **when** Resources is closed, **then** its header shows "Needs attention" until a location is chosen.

**Design notes.** Header: title on the left, summary beside it in the muted text style, "Needs attention" tag and header buttons on the right, arrow at the far right. Same card look as today; a closed section shows its header only. Config and JIRA Mapping screens to be redrawn with the other screens at the end of the current changes.

**Technical notes.** Open/closed state lives in the page's memory for the session only; nothing new is saved in `scp-config.json`. Every browser test that clicks inside a Config or JIRA Mapping section opens the section first.

**Dependencies.** US-02 to US-06, US-25 to US-27 (the content of the sections).

**Out of scope.** Accordion sections on Tabs 2, 4 and 5 and on the published page; remembering open sections across page reloads.

## Epic G — JIRA Mapping

The JIRA Mapping tab sits between Config and Sprint Tickets (PRD v0.11). The Jira connection card (US-01) stays at the top, always shown. Below it, four accordion sections (US-32), in order: Project & Release (US-02, US-25; called Project & team before PRD v0.24), Field mapping (US-03), Team members (US-26), Team & board mapping (US-27). Saved with the config Save. Tabs 2-5 stay disabled until US-01 passes.

Screen design: none yet; to be added to the design canvas in the existing style. Until then the PRD is the reference.

### US-01 · Connect to Jira and test the link

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-01 | Scrum Master | P0 · Must | JIRA Mapping | S |

**As a** Scrum Master, **I want** to test the page's connection to Jira, **so that** I know data will load before I start planning.

**Context.** FR-1 (PRD v0.6). The planner reads Jira through Confluence's own link to Jira, as the Release Impact admin tool does: Confluence lists its linked Jira servers and the link is taken from that list, so no API token and no link ID are stored or typed. Test connection checks the link and the user only and needs no project; the project is checked by Fetch from Jira (US-02).

**Acceptance criteria**

- **AC-1 Success** — **Given** Confluence is linked to Jira and I am authorised on the link, **when** I click Test connection, **then** I see "Connected as \<my name>" and Tabs 2-5 become available.
- **AC-2 Not authorised** — **Given** I have not yet authorised the link, **when** I test, **then** I see a message saying so with an Allow access link (or the step to authorise), and Tabs 2-5 stay disabled.
- **AC-3 Link missing** — **Given** Confluence is not linked to any Jira, **when** I test, **then** the message says the link is not configured and whom to contact, and Tabs 2-5 stay disabled.
- **AC-4 Proxy blocked** — **Given** Confluence refuses to pass calls to Jira, **when** I test, **then** the message says so and whom to contact, and Tabs 2-5 stay disabled.

**Design notes.** Green status box with the user's name; red box with the reason (see the Config screen on the design canvas).

**Technical notes.** `GET <ctx>/rest/jiraanywhere/1.0/servers` to find the linked Jira, then `GET /rest/api/2/myself` through the link proxy; code in `scp-jira.js`. Runs on its own when the page loads. To use a Jira other than the default link, set `jiraServer` (its name, address or link id) in the macro's settings block (`scp-settings`, PRD v0.9 File Structure); a name that matches no link gives its own message ("No Jira link called …"). The same block's `page` names the page holding the planner's files (blank = this page). The loader adds each file's attachment version to its address, so a replaced file is never served from the browser cache, and if a file does not load it names the file, the HTTP status, Content-Type and X-Content-Type-Options and says what to do; a typo in the settings block stops the planner with a message saying the block is not valid JSON.

**Dependencies.** Confluence linked to Jira and the link authorised for planner users (Confluence admin, in place).

**Out of scope.** Any write to Jira. Checking the project (US-02).

### US-02 · Type the project key, fetch from Jira and choose issue types

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-02 | Scrum Master | P0 · Must | JIRA Mapping | M |

**As a** Scrum Master, **I want** to type our project key, fetch everything the plan needs from Jira with one click and choose the issue types to plan, **so that** I never type project data by hand and sub-tasks or epics don't inflate the load.

**Context.** FR-2 and FR-3 (PRD v0.11). The Project & Release section holds only the project key (upper-cased as typed) and Fetch from Jira; the Board and Team (Squad) selectors are gone, because teams and boards are mapped in US-26 and US-27. Fetch also checks that I can read the project.

**Acceptance criteria**

- **AC-1 Fetch** — **Given** I am connected and type NWD, **when** I click Fetch from Jira, **then** the project name, issue types, releases (US-25), teams (US-26) and boards (US-27) load, and the field lists for US-03 are filled.
- **AC-2 No selectors** — **Given** the fetch is done, **when** I look at Project & Release, **then** there is no Board or Team dropdown.
- **AC-3 Issue type toggles** — **Given** the issue types have loaded, **when** I view them, **then** each has a toggle, three to a row, aligned in columns.
- **AC-4 At least one** — **Given** I switch every issue type off, **when** I click the config Save, **then** save is blocked and the reason is shown next to the toggles.
- **AC-5 Types filter** — **Given** I switch Bug off, **when** Sprint Tickets loads, **then** no Bug tickets appear in the sprint or the backlog.
- **AC-6 Not found or no permission** — **Given** the key does not exist or I lack Browse Projects on it, **when** I click Fetch from Jira, **then** the message names the key and says it was not found or I lack Browse Projects on it, and nothing loads.
- **AC-7 Key edited** — **Given** I fetched NWD, **when** I change the key without fetching again, **then** issue types, releases, teams and boards are marked stale and the config Save is blocked until I fetch.
- **AC-8 Page load** — **Given** a key is saved in the config, **when** the page loads, **then** the connection test and the fetch run without a click.

**Design notes.** JIRA Mapping tab, section 1 of 4 (Project & Release), below the Jira connection card. To be added to the design canvas in the existing style.

**Technical notes.** `project/{key}` for the check, name and issue types; `project/{key}/versions`; Agile boards; Team values from a search of the project's open tickets; `field` for the mapping lists (PRD Integration Points). Jira answers 404 both for a missing key and for one the user cannot browse, so AC-6 cannot say which. Code in `scp-tab-mapping.js` and `scp-jira.js`.

**Dependencies.** US-01; Team field mapped (US-03) for Team values.

**Out of scope.** Picking the project from a list. Several projects on one page.

### US-03 · Map Jira fields

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-03 | Scrum Master | P0 · Must | JIRA Mapping | M |

**As a** Scrum Master, **I want** to map Contributor, Backup Assignee, Story Points and Team to my Jira fields, **so that** the planner reads the right data whatever IDs our instance uses.

**Context.** FR-4. All four are custom fields on Data Center; IDs are never hard-coded.

**Acceptance criteria**

- **AC-1 Field list** — **Given** I open a mapping picker, **when** it loads, **then** it lists the instance's fields with type and a Standard / Custom tag.
- **AC-2 Wrong type rejected** — **Given** I pick a text field for Contributor, **when** I confirm, **then** it is rejected with the expected type named.
- **AC-3 Single or multi-user** — **Given** Contributor is a multi-user picker, **when** I map it, **then** it is accepted.

**Design notes.** JIRA Mapping tab, section 2 of 4.

**Dependencies.** US-02; Team field identified and filled on tickets (Jira admin, open).

**Out of scope.** Mapping roles other than Dev and BA.

### US-25 · Choose the release to plan

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-25 | Scrum Master | P0 · Must | JIRA Mapping | S |

**As a** Scrum Master, **I want** to choose the one release we are planning for, **so that** the backlog shows only that release's tickets and anything from another release stands out.

**Context.** FR-33. Every release not yet released or archived is offered, overdue ones too (PRD v0.28): a release that slipped past its date is still the one being planned. Before v0.28 overdue releases were left out.

**Acceptance criteria**

- **AC-1 Listed** — **Given** the project has a released version, an overdue one, a future-dated one and an undated one, **when** the fetch is done, **then** the Release dropdown lists the overdue, future-dated and undated ones, oldest first and undated last, and not the released one.
- **AC-2 One, required** — **Given** no release is chosen, **when** I click the config Save, **then** save is blocked and the reason is shown.
- **AC-3 Filters the backlog** — **Given** I choose 2027.02 and save, **when** Sprint Tickets loads, **then** the backlog holds 2027.02 tickets only (US-28).
- **AC-4 None available** — **Given** every release of the project is released or archived, **when** the fetch is done, **then** the dropdown is empty with a message, and Sprint Tickets cannot open a plan.
- **AC-5 Slipped release** — **Given** 2027.01 is not released and its date was last week, **when** the fetch is done, **then** it is listed first as "2027.01 · release <date> · overdue", I can choose it and save, and the backlog holds its tickets.

**Design notes.** In Project & Release, below the issue type toggles.

**Technical notes.** `GET /rest/api/2/project/{key}/versions`, kept when `released` and `archived` are false, whatever the `releaseDate` (PRD v0.28).

**Dependencies.** US-02.

**Out of scope.** Planning several releases at once.

### US-26 · Map team members with their allocation

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-26 | Scrum Master | P0 · Must | JIRA Mapping | M |

**As a** Scrum Master, **I want** to list each team's members with the share of their time given to that team, **so that** only a team's own people can be planned and nobody is planned above 100% across teams.

**Context.** FR-34. Teams are the distinct values of the mapped Team field on the project's open tickets, not the field's full list, which holds every team in Jira. Members are found by Jira user search. The allocation becomes the person's starting availability in Resources (US-12).

**Acceptance criteria**

- **AC-1 Teams** — **Given** the project's open tickets carry the Team values Orion and Vega, **when** I open the Team dropdown, **then** it lists Orion and Vega only.
- **AC-2 Search** — **Given** I type part of an employee code or a name in Team member, **when** matching users exist, **then** they are listed by display name and username, and I can pick one.
- **AC-3 Allocation** — **Given** the Allocation field shows 100, **when** I press the down arrow, **then** it shows 95, and the arrows stop at 5 and at 100; **when** I type 33, **then** Add is enabled and the member is listed at 33%; **when** I type 0, 120 or 33.5, **then** the field says it must be a whole number from 5 to 100 and Add stays disabled; after Add the field is back at 100 (PRD v0.23).
- **AC-4 Above 100% refused** — **Given** Marc is 50% in Orion, **when** I add him at 75% to Vega, **then** it is refused and the message names Orion 50%.
- **AC-5 Split accepted** — **Given** Marc is 50% in Orion, **when** I add him at 50% to Vega, **then** it is accepted.
- **AC-6 Remove** — **Given** a team lists its members with their allocation, **when** I remove one, **then** that person's allocation is freed for other teams.
- **AC-7 Team by ID** — **Given** Jira gives Squad Orion the ID 10100, **when** I fetch from Jira and save the config, **then** the ID is saved with the team and every JQL the planner sends reads `cf[11200] = 10100`, not the name; **given** Jira gives a team no ID, **then** its name in quotes is used.
- **AC-8 Role and location** — **Given** I picked Marc for Orion, **when** no location is chosen, **then** Add is disabled; **when** I choose role BA and location Chennai and click Add, **then** Marc is listed as "BA · Chennai" with his allocation, and both are kept after Save and a page reload (PRD v0.21).
- **AC-9 Location required to save** — **Given** a config saved before v0.21 where Marc in Orion has no location, **when** I click Save, **then** nothing is saved, the message reads "Set a location for Marc in Orion", and Team members opens and scrolls to Marc; **when** I re-add Marc with a location and Save, **then** it saves (PRD v0.26).
- **AC-10 Every team found** — **Given** the project has 2,500 open tickets and Squad Lyra's Team value appears only after the 2,000th, **when** I fetch from Jira, **then** "Reading tickets from Jira… n of N" shows while it reads, and the Team dropdown lists Lyra (FR-46, PRD v0.29).

**Design notes.** JIRA Mapping tab, section 3 of 4: Team dropdown, Team member search box, Allocation dropdown, then the list of members per team.

**Technical notes.** Team values: `GET /rest/api/2/search` on the project's open tickets with the Team field only, paged by ticket ID (`id > <last ID> ORDER BY id ASC`, 1,000 per page) to the last ticket, so Jira's 10,000-result paging limit does not stop it; distinct values kept (FR-46). Users: `GET /rest/api/2/user/search?username=` (matches username and display name). Saved in `scp-config.json`.

**Dependencies.** US-02, US-03.

**Out of scope.** Allocations other than 25 / 50 / 75 / 100%. Reading team membership from an HR system.

**Open questions.**

- [ ] A team with no open ticket does not appear until one exists in Jira (PRD Dependencies). Is that acceptable for new teams?

### US-27 · Map boards to teams

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-27 | Scrum Master | P0 · Must | JIRA Mapping | S |

**As a** Scrum Master, **I want** to say which of the project's boards belong to each team, **so that** each team sees the future sprints and the backlog of its own boards only.

**Context.** FR-35. A team can have several boards; a board belongs to one team.

**Acceptance criteria**

- **AC-1 Several boards** — **Given** I pick Orion, **when** I select two boards, **then** both are mapped to Orion.
- **AC-2 Exclusive** — **Given** board NWD Scrum is mapped to Orion, **when** I pick Vega, **then** NWD Scrum is not offered.
- **AC-3 No board, no plan** — **Given** Vega has no board, **when** I open Sprint Tickets, **then** Vega is not offered as a team.

**Design notes.** JIRA Mapping tab, section 4 of 4.

**Technical notes.** Boards from `GET /rest/agile/1.0/board?projectKeyOrId={key}`. Saved in `scp-config.json`.

**Dependencies.** US-02, US-26.

**Out of scope.** Boards of other projects.

## Epic B — Tab 2 Sprint Tickets

Tab 2 turns the chosen team's future sprint into man-days per role, beside the team's backlog for the release (PRD v0.11). Moves and values set here live in the plan only; nothing here writes to Jira (write-back is the next MVP).

Screen design: [Tab 2 · Sprint Tickets](screens/screen-1-sprint-tickets.png) — sprint header (US-07), ticket table (US-08), flag panel (US-09), Contributor dropdown on NWD-418 (US-10), change list and Reload (US-11). The team picker, the backlog table (US-28), highlights (US-29), drag between tables (US-30) and editable cells (US-31) are not drawn yet; the screen is to be redrawn in the existing style.

![Tab 2 Sprint Tickets screen](screens/screen-1-sprint-tickets.png)

### US-07 · Pick a team and open a plan for a future sprint of its boards

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-07 | Scrum Master | P0 · Must | Sprint Tickets | S |

**As a** Scrum Master, **I want** to pick my team, then one future sprint of its boards, and see its dates and goal, **so that** I plan the right team against the right days.

**Context.** FR-9 and FR-10 (PRD v0.11; a board with no sprints, PRD v0.19). The page holds the mapping of every team but one open plan at a time, for one team and one sprint.

**Acceptance criteria**

- **AC-1 Team first** — **Given** Orion and Vega are mapped and only Orion has a board, **when** I open Sprint Tickets, **then** I can pick Orion only, and the sprint selector stays empty until I do.
- **AC-2 Future only** — **Given** Orion's boards have active, future and closed sprints, **when** I open the sprint selector, **then** only future sprints are listed; the active sprint never appears.
- **AC-3 Shared sprint** — **Given** two of Orion's boards share Sprint 26, **when** I open the selector, **then** Sprint 26 appears once.
- **AC-4 Header** — **Given** I open a plan for 3-21 Aug, **when** Tab 2 loads, **then** the header shows name, goal, dates and 15 working days.
- **AC-5 One open plan** — **Given** a plan is already open, **when** I start another, **then** I am asked to close the current plan first.
- **AC-6 Board with no sprints** — **Given** Vega is mapped to the Payments board and to a Kanban board, for which Jira answers HTTP 400, **when** I pick Vega, **then** Vega's sprints from the Payments board are listed, a notice names the Kanban board with Jira's reason (not "Jira did not answer"), and once I pick a sprint **New Sprint Planning** can be clicked.

**Dependencies.** US-05, US-27.

**Out of scope.** Planning two future sprints, or two teams, at once.

### US-08 · See the sprint's tickets with MD per role

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-08 | Scrum Master | P0 · Must | Sprint Tickets | M |

**As a** Scrum Master, **I want** each ticket's Dev, BA, Story Points and its Total, Dev and BA man-days, **so that** I know the workload per role before I commit.

**Context.** FR-11 (PRD v0.11). The sprint table holds the sprint's tickets of the chosen issue types and team, except those in status UAT, Ready for Deployment, Done, Closed, Cancelled or On Hold (PRD v0.21); the KPI cards above it sum this table only. Values rounded to 0.1 MD; Dev MD is the remainder so the two always add up.

**Acceptance criteria**

- **AC-1 Columns** — **Given** the sprint has tickets, **when** I click Reload from Jira, **then** the KPI cards fill and each row shows Ticket (link to Jira), Summary, Type, Release, Contributor, Backup Assignee, SP, Total MD, Dev MD, BA MD.
- **AC-2 Totals** — **Given** a 10-ticket fixture, **when** it loads, **then** the totals row matches the hand-calculated values.
- **AC-3 Link** — **Given** I click a ticket key, **when** the link opens, **then** it goes to that ticket on the Jira server Confluence is linked to.
- **AC-4 JQL shown** — **Given** the sprint has loaded, **when** I look under the sprint table, **then** I see the sprint's name and ID and the exact JQL the planner sent, which I can paste into Jira's issue search (FR-40).
- **AC-5 Left-out statuses** — **Given** one ticket of the sprint is in UAT and another In Review, **when** the sprint loads, **then** the UAT ticket is not in the sprint table or the KPI cards and the In Review ticket is; the sprint JQL ends with `status not in ("UAT","Ready for Deployment","Done","Closed","Cancelled","On Hold")` (PRD v0.21; Done, Closed, Cancelled, On Hold and Ready for Deployment are left out too).
- **AC-6 Every ticket** — **Given** the sprint holds 4,200 tickets of the team, **when** I open or reload the plan, **then** "Reading tickets from Jira… n of N" shows while it reads, and the sprint table and KPI cards count all 4,200 (FR-46, PRD v0.29).

**Design notes.** Sprint Tickets screen on the design canvas; Dev values in blue, BA in orange.

**Dependencies.** US-03, US-04, US-07.

### US-09 · See incomplete tickets flagged

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-09 | Scrum Master | P0 · Must | Sprint Tickets | S |

**As a** Scrum Master, **I want** tickets with missing data flagged and counted, **so that** I fix them in Jira before planning on wrong numbers.

**Context.** FR-13 as aligned with Edge Cases in v0.4: only a ticket with no SP (or SP outside the bands) is 0 MD; a missing Dev or BA keeps the other half.

**Acceptance criteria**

- **AC-1 No SP** — **Given** a ticket has no Story Points, **when** Tab 2 loads, **then** it is flagged, counts 0 MD and its card sits greyed in Unassigned.
- **AC-2 No BA** — **Given** a 2 SP ticket has a Dev but no BA, **when** it loads, **then** Dev 1.8 MD stays on the Dev and BA 1.2 MD goes to Unassigned.
- **AC-3 Outside bands** — **Given** SP 13 with bands only up to 8, **when** it loads, **then** it is flagged "SP outside bands" and counts 0 MD.
- **AC-4 Count** — **Given** flags exist, **when** I view the tab, **then** a summary states how many tickets are flagged and why.

**Design notes.** SM convention (agreed 20 Nov 2026): when one person does both the Dev and the BA work on a ticket, name them in both Contributor and Backup Assignee. Leaving Backup Assignee blank flags the ticket "no BA" and sends its BA MD to Unassigned (AC-2), so that person's load would be understated. With the same person in both fields, both cards sit on their row and their load counts both (PRD Edge Cases). Set that person's role to Both in Tab 3, so their net capacity counts half toward Dev and half toward BA (Calculation Rules, default 50 / 50).

**Dependencies.** US-08.

### US-10 · Pick the person on multi-person tickets

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-10 | Scrum Master | P0 · Could | Sprint Tickets | M |

**As a** Scrum Master, **I want** to choose which listed person a multi-person ticket is planned on, **so that** the load lands on whoever actually does the work.

**Context.** FR-32. Default is the first name listed; a drag in Tab 5 always wins over the dropdown. Since v0.8 the dropdown is the US-31 cell: it lists the ticket's people first, then the team's members; picking another listed person is this story's choice, picking a member not on the ticket is a change in the plan (US-31).

**Acceptance criteria**

- **AC-1 Default** — **Given** Contributor holds A and B, **when** Tab 2 loads, **then** a dropdown shows A selected and the ticket is planned on A.
- **AC-2 Pick** — **Given** I pick B and save the plan, **when** I reload, **then** the ticket is still planned on B.
- **AC-3 Removed in Jira** — **Given** B is removed from the field in Jira, **when** I reload, **then** the ticket returns to A and Reload lists the change.
- **AC-4 Calendar wins** — **Given** I drag the Dev card to C in Tab 5, **when** I return to Tab 2, **then** the cell shows C, marked "moved in calendar".

**Dependencies.** US-03, US-17 for AC-4.

**Open questions.**

- [ ] Are Contributor and Backup Assignee multi-user pickers today? If not, this story can be dropped.

### US-11 · Reload from Jira and see what changed

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-11 | Scrum Master | P0 · Must | Sprint Tickets | L |

**As a** Scrum Master, **I want** to reload the sprint and see what changed since the last load, **so that** late grooming changes don't slip past me.

**Context.** FR-12, plus the edge cases for changed sprint dates and removed tickets.

**Acceptance criteria**

- **AC-1 Change list** — **Given** SP changed on one ticket and another was removed, **when** I click Reload, **then** both changes are listed with the last-loaded time.
- **AC-2 Removed ticket** — **Given** a ticket left the sprint, **when** I reload, **then** its cards are deleted from the plan.
- **AC-3 New dates** — **Given** the sprint end moved earlier, **when** I reload, **then** capacity recalculates and cards beyond the new end move to Unassigned.
- **AC-4 Jira down** — **Given** Jira is unreachable, **when** the page loads, **then** the last data stays visible with a banner and Reload is disabled.
- **AC-5 Backlog too** — **Given** a backlog ticket was added to the release in Jira, **when** I reload, **then** it appears in the backlog and the change list names it.
- **AC-6 Plan value kept** — **Given** I set SP 5 in the plan on NWD-444 (US-31) and Jira still has none, **when** I reload, **then** SP 5 stays, marked "set in plan".
- **AC-7 Jira wins** — **Given** I set SP 5 in the plan on NWD-444 and Jira now says 3, **when** I reload, **then** the cell shows 3 marked "replaced by Jira", the plan's 5 is dropped and the change list names it. The same holds for a person set in the plan and for a move (US-30) when Jira moves the ticket.
- **AC-8 Changed value** — **Given** I changed NWD-412's Contributor from Lorenzo to Priya in the plan (US-31), **when** I reload and Jira still says Lorenzo, **then** Priya stays, marked "changed in plan"; **when** Jira now says Marc, **then** the cell shows Marc marked "replaced by Jira" and the change list names it.

**Technical notes.** Diff computed against the ticket fields stored in `scp-plan.json`. A plan value or move is dropped only when Jira's value differs from the value Jira had when the SM set it (PRD FR-12, v0.12).

**Dependencies.** US-08, US-20.

### US-28 · See the team's backlog for the release

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-28 | Scrum Master | P0 · Must | Sprint Tickets | M |

**As a** Scrum Master, **I want** the team's backlog for the chosen release below the sprint, with the same columns, **so that** I can see what else could go into the sprint.

**Context.** FR-36. The backlog is the tickets on the team's mapped boards of the chosen issue types, team and release, not in one of the six left-out statuses (PRD v0.21) and not in the planned sprint.

**Acceptance criteria**

- **AC-1 Content** — **Given** Orion's boards hold open 2027.02 Stories for Orion, **when** I reload, **then** those not in the planned sprint appear in the backlog with the sprint table's columns plus Sprint.
- **AC-2 Other sprint** — **Given** NWD-450 sits in Sprint 27, **when** the backlog loads, **then** it is listed with "Sprint 27" in the Sprint column.
- **AC-3 No release** — **Given** NWD-451 has no release, **when** the backlog loads, **then** it is not listed.
- **AC-4 Left-out statuses** — **Given** NWD-452 is Done and NWD-453 is in UAT, **when** the backlog loads, **then** neither is listed.
- **AC-5 Not counted** — **Given** the backlog has tickets, **when** I read the KPI cards, **then** they count the sprint table only.
- **AC-6 JQL per board** — **Given** the backlog has been fetched, **when** I look under the backlog table, **then** each of the team's boards shows its name and ID, the exact JQL sent and how many tickets Jira returned, so an empty backlog can be checked in Jira's issue search (FR-40).
- **AC-7 Every ticket** — **Given** one of Orion's boards holds 4,200 backlog tickets of the chosen release, **when** I reload, **then** all 4,200 are listed (FR-46, PRD v0.29).
- **AC-8 Past Jira's limit** — **Given** Jira stops paging a board's backlog before its last ticket, **when** I open or reload the plan, **then** no part of that list is used (no plan opens; Reload keeps the last loaded data), and the message gives how many were read of how many Jira found and says the release or issue types in 1 · JIRA Mapping narrow it (FR-46).

**Design notes.** Below the sprint table, same column order so a dragged ticket keeps its row (US-30).

**Technical notes.** `GET /rest/agile/1.0/board/{boardId}/issue` with the types, team, release and not-done filter, for each mapped board, the same ticket kept once.

**Dependencies.** US-07, US-08, US-25, US-27.

### US-29 · See tickets outside the release or the team highlighted

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-29 | Scrum Master | P0 · Must | Sprint Tickets | S |

**As a** Scrum Master, **I want** sprint tickets from another release, with no release, or on someone outside the team highlighted, **so that** I catch scope or people that don't belong before I commit.

**Context.** FR-37. Highlighted tickets stay in the sprint and still count toward load, so the verdict is never lighter than the real sprint.

**Acceptance criteria**

- **AC-1 Other release** — **Given** I plan 2027.02 and NWD-460 in the sprint is 2027.03, **when** I reload, **then** its row is highlighted "Release 2027.03, not 2027.02" and its MD still counts.
- **AC-2 No release** — **Given** NWD-461 in the sprint has no release, **when** I reload, **then** it is highlighted "No release" and still counts.
- **AC-3 Not in team** — **Given** NWD-462's Contributor is not an Orion member, **when** I reload, **then** it is highlighted "not in team"; **when** I set an Orion member as its Contributor in the plan (US-31), **then** the highlight clears. The check uses the person the ticket is planned on.
- **AC-4 Count** — **Given** highlights exist, **when** I view the flag summary, **then** they are counted next to the flags (US-09).

**Dependencies.** US-08, US-25, US-26.

### US-30 · Move tickets between sprint and backlog

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-30 | Scrum Master | P0 · Must | Sprint Tickets | L |

**As a** Scrum Master, **I want** to drag a ticket from the sprint to the backlog and back, **so that** I shape the sprint scope and see the capacity effect at once.

**Context.** FR-38. The move lives in the plan only; Jira is not changed until write-back in the next MVP.

**Acceptance criteria**

- **AC-1 Out of the sprint** — **Given** NWD-427 is in the sprint, **when** I drag it to the backlog, **then** it shows there marked "moved in plan", the KPI cards drop by its MD, and its cards leave Resources' load and the calendar.
- **AC-2 Into the sprint** — **Given** NWD-450 is in the backlog, **when** I drag it to the sprint, **then** it shows there marked "moved in plan" and its MD counts.
- **AC-3 Saved** — **Given** I moved two tickets, **when** I click the plan Save and reload the page, **then** both moves are kept.
- **AC-4 Jira untouched** — **Given** I moved a ticket, **when** I check Jira, **then** its sprint has not changed.
- **AC-5 Keyboard** — **Given** a ticket row has focus, **when** I use the move key, **then** it moves to the other table without a mouse.

**Design notes.** While dragging, the table it can be dropped on is outlined (PRD User Experience).

**Technical notes.** Moves stored in `scp-plan.json`; Reload applies the Jira-wins rule (US-11 AC-7).

**Dependencies.** US-28, US-20.

**Out of scope.** Writing the sprint change to Jira (next MVP).

### US-31 · Set Dev, BA or Story Points in the plan

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-31 | Scrum Master | P0 · Must | Sprint Tickets | M |

**As a** Scrum Master, **I want** to set or change the Contributor, Backup Assignee or Story Points on any ticket in the sprint table, **so that** the capacity check reflects how I plan the sprint, before Jira is updated.

**Context.** FR-39 (PRD v0.12). The value lives in the plan only and is marked; Jira wins once Jira's own value changes (US-11 AC-7, AC-8).

**Acceptance criteria**

- **AC-1 Fill an empty value** — **Given** NWD-444 has no SP, **when** I pick 5 in its cell, **then** it shows 8 MD (default bands), marked "set in plan", and its "no Story Points" flag clears.
- **AC-2 People offered** — **Given** NWD-441's Backup Assignee is empty, **when** I open its cell, **then** Orion's members are offered; **given** a cell Jira has filled, **then** the people Jira names in that field are offered first, then Orion's members.
- **AC-3 Values offered** — **Given** I open an SP cell, **when** the list shows, **then** it offers the SP values that have a band.
- **AC-4 Saved** — **Given** I set or changed values, **when** I click the plan Save and reload the page, **then** they are kept.
- **AC-5 Change a Jira value** — **Given** NWD-412's Contributor is Lorenzo in Jira, **when** I pick Priya, **then** the cell shows Priya marked "changed in plan" with Lorenzo struck through, the Dev MD moves to Priya in Resources and the calendar, and the footer counts 1 value changed in plan.
- **AC-6 Undo** — **Given** I changed a value, **when** I pick "Jira value", **then** the cell shows Jira's value again and the mark and count go.
- **AC-7 Every sprint row** — **Given** NWD-455 was moved into the sprint (US-30), **when** I look at its cells, **then** they can be set like any sprint row; backlog rows cannot be edited.
- **AC-8 Outside the team** — **Given** Jira names someone outside Orion on a ticket, **when** I keep them, **then** the ticket stays highlighted "not in team" (US-29 AC-3).

**Dependencies.** US-08, US-09, US-10, US-26.

**Out of scope.** Writing values to Jira (next MVP); searching for any Jira user in the cell (only the team and the ticket's people are offered).

## Epic C — Tab 3 Resources & Leave

Tab 3 holds every per-sprint input about people. Leave is personal data and stays on the restricted planning page (US-22).

Screen design: [Tab 3 · Resources & Leave](screens/screen-2-resources-leave.png) — resource table (US-12), clickable leave grid (US-13), holidays in this sprint and one-off form (US-14).

![Tab 3 Resources and Leave screen](screens/screen-2-resources-leave.png)

### US-12 · Manage resources, role, location and availability

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-12 | Scrum Master | P0 · Must | Resources & Leave | M |

**As a** Scrum Master, **I want** a resource list pre-filled from the tickets and team, where I set role, location and availability, **so that** capacity is based on the people who really work this sprint.

**Context.** FR-15 and the availability part of FR-18 (PRD v0.11). The list comes from the sprint table after moves and values set in the plan, plus the chosen team's members. The table keeps its columns and logic. Availability covers support duty, part-time and other projects; ceremonies are deducted separately.

**Acceptance criteria**

- **AC-1 Pre-filled** — **Given** the sprint's tickets name five people, **when** Tab 3 opens, **then** each appears once; a team member with the role and location from JIRA Mapping, anyone else with those of the last plan.
- **AC-2 Not in team** — **Given** a ticket names someone outside the team, **when** Tab 3 opens, **then** that person shows a "not in team" tag to confirm or remove.
- **AC-3 Members with no ticket** — **Given** Gabriela is an Orion member with no sprint ticket, **when** Tab 3 opens, **then** she is listed.
- **AC-4 Allocation** — **Given** Marc is 50% in Orion, **when** Tab 3 opens, **then** his availability starts at 50% and cannot be set above 50%; someone who is not a member starts at 100%.
- **AC-5 Follows moves** — **Given** I moved Lorenzo's only ticket to the backlog (US-30), **when** Tab 3 opens, **then** Lorenzo is listed only if he is an Orion member.
- **AC-6 Location required** — **Given** a resource has no location, **when** I open Tab 4, **then** capacity is blocked until one is set.
- **AC-7 Live net** — **Given** I set Marc to 80%, **when** the value changes, **then** his net MD updates on the row.
- **AC-8 Member's role and location shown** — **Given** Lorenzo is mapped to Orion as Dev in Luxembourg, **when** Tab 3 opens, **then** his row shows Dev and Luxembourg as text with no dropdown; **when** his location is changed to Chennai in JIRA Mapping, **then** Tab 3 and the capacity use Chennai (PRD v0.21).
- **AC-9 Others keep dropdowns** — **Given** Priya is on a ticket but not mapped to the team, **when** Tab 3 opens, **then** her row has Role and Location dropdowns that apply to this plan only (PRD v0.21).

**Design notes.** Resources & Leave screen on the design canvas.

**Dependencies.** US-06, US-07.

**Out of scope.** Roles other than Dev, BA or Both.

### US-13 · Enter leave, training and office travel on a day grid

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-13 | Scrum Master | P0 · Must | Resources & Leave | M |

**As a** Scrum Master, **I want** to click days on a person-by-day grid to mark leave, training or office travel, **so that** I record every day someone is away from sprint work in seconds instead of typing dates, and still see why they are away when I plan.

**Context.** FR-18 and FR-30 (PRD v0.7; Training and Office travel from PRD v0.25). A half day is the morning or the afternoon; either counts as half a day away. Training and Office travel cut capacity exactly like leave: a half day leaves the other half for sprint work. Only the SM and PO see the kind; the team sees "Away".

**Acceptance criteria**

- **AC-1 Cycle** — **Given** a working day, **when** I click it repeatedly, **then** it cycles free, Full day, Morning, Afternoon, free, and the cell shows that label.
- **AC-2 Holiday locked** — **Given** a day is an office holiday for that person's location, **when** I click it, **then** nothing changes.
- **AC-3 Totals** — **Given** Marc has two full days of leave, **when** I look at his row, **then** his leave total reads 2.0 and his net reads 8.8 MD (80%, 15% ceremonies).
- **AC-4 Keyboard** — **Given** I use the keyboard, **when** I tab to a day and press Enter, **then** it cycles as with a click.
- **AC-5 Afternoon off** — **Given** Gabriela takes the afternoon of Wed 13 Jan off, **when** Tab 5 places her cards, **then** a card that reaches that day runs through the morning, stops at midday and continues the next morning; her leave total counts 0.5, the same as a morning off.
- **AC-6 Mark as** — **Given** I open Resources & Leave, **when** I look above the grid, **then** Mark as offers Leave, Training and Office travel, with Leave chosen.
- **AC-7 Training and travel cycle** — **Given** Mark as is Training, **when** I click a free day repeatedly, **then** it cycles free, Full day, Morning, Afternoon, free, the cell reads "Training" above the label in the Training colour; **and given** Mark as is Office travel, the cell reads "Travel".
- **AC-8 Switching kind** — **Given** Mon 11 Jan is Training · Full day, **when** I choose Leave and click it, **then** it becomes Leave · Full day.
- **AC-9 Same capacity, split total** — **Given** Marc has one day of leave, one day of training and a morning of travel, **when** I look at his row, **then** his Days away total reads 2.5 with "leave 1 · training 1 · travel 0.5" under it, and his net MD equals that of 2.5 days of leave.
- **AC-10 Shown by kind, published as Away** — **Given** the plan of AC-9, **when** I open Tab 5, **then** his days read Leave, Training and Travel; **and when** I publish, **then** the published calendar shows all three as "Away" and `scp-snapshot.json` holds no kind.

**Technical notes.** Days away stored per person per day in `scp-plan.json` as full day, morning or afternoon, with their kind (leave, training or travel); never copied to the snapshot. Plans saved before PRD v0.7 hold a half day without its half: it loads as a Morning, so totals and capacity do not change. Plans saved before PRD v0.25 hold no kind: every day loads as Leave.

**Dependencies.** US-12.

**Out of scope.** Importing leave from HR or Outlook; two kinds on the same day (a morning of training and an afternoon of leave); other kinds of absence.

### US-14 · See this sprint's holidays and add one-offs

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-14 | Scrum Master | P0 · Should | Resources & Leave | S |

**As a** Scrum Master, **I want** to see which office holidays fall in this sprint and add a one-off closure, **so that** I spot capacity loss without opening Config.

**Context.** FR-17 and FR-31. Yearly calendars stay in Config (US-06).

**Acceptance criteria**

- **AC-1 List** — **Given** Pongal falls on 14 Jan, **when** Tab 3 opens, **then** it shows date, name, Chennai, source "Location calendar" and -2.0 days.
- **AC-2 One-off** — **Given** I add an office closure for Luxembourg only, **when** I add it, **then** only Luxembourg resources lose the day and the source reads "One-off".
- **AC-3 Link** — **Given** I want to change a yearly holiday, **when** I click the link, **then** Config opens at the locations section.

**Dependencies.** US-06, US-12.

## Epic D — Tab 4 Capacity Planning

Tab 4 is read-only: it calculates and shows, and every input is edited in Config or Tab 3.

Screen design: [Tab 4 · Capacity Planning](screens/screen-3-capacity.png) — net capacity, work assigned and remaining, and the per-resource table (US-15; the screen still shows the earlier gross-to-net strip).

![Tab 4 Capacity Planning screen](screens/screen-3-capacity.png)

### US-15 · See net capacity, work assigned and remaining capacity

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-15 | Scrum Master, Product Owner | P0 · Must | Capacity | S |

**As a** Scrum Master, **I want** to see, out of the team's net capacity, how much work is assigned to the sprint and how much capacity remains, for the sprint, per person and per role, **so that** I know at a glance whether the sprint fits and where it does not.

**Context.** FR-14, FR-16 and FR-19 (PRD v0.22, reworked at the reviewer's request: Gross is no longer shown, because readers asked why it differs from Net). Net per person = (working days - office holidays - leave) x (1 - ceremony %) x availability %. Remaining = net capacity - work assigned.

**Acceptance criteria**

- **AC-1 Three figures** — **Given** the sample Sprint 26, **when** Tab 4 opens, **then** the top card shows Net capacity 56.9 MD (Dev 33.5 · BA 23.4), Work assigned 48.0 MD ("1.2 MD not yet on a person") and Remaining capacity 8.9 MD (Dev 4.7 · BA 4.2), and no Gross figure.
- **AC-2 Worked example** — **Given** a Luxembourg Dev at 80% with 2 days' leave, 1 Luxembourg holiday and 15% ceremonies, **when** Tab 4 opens, **then** that person's Net MD reads 8.2 (8.16).
- **AC-3 Figures add up** — **Given** any person, **when** I read the row, **then** Net MD - Work assigned = Remaining; the people's rows plus the "Not yet on a person" row equal the Sprint total, which equals the top card; Dev and BA work assigned add up to the total.
- **AC-4 Read-only** — **Given** I am on Tab 4, **when** I look for inputs, **then** there are none, and "Edit resources & leave" opens Tab 3.
- **AC-5 What net excludes** — **Given** the sample Sprint 26, **when** I read the footer of the top card, **then** it says net capacity already excludes office holidays 2.0 · personal leave 3.5 · ceremonies 15% 10.4 · availability 2.2 MD, with no minus sign.
- **AC-6 Over** — **Given** Marc's work assigned (10.8) is more than his net (8.8), **when** I read his row, **then** Remaining reads "Over by 2.0" in red; the same applies to the sprint and to a role card.
- **AC-7 Per role** — **Given** the sample Sprint 26, **when** I read the role cards, **then** Dev shows Net 33.5 · Assigned 28.8 · Remaining 4.7 and BA shows Net 23.4 · Assigned 19.2 · Remaining 4.2.

**Design notes.** Top card of three figures with a footer, then a table of Resource, Role, Location, Net MD, Work assigned, Remaining, then two role cards. The Capacity screen on the design canvas still shows the earlier gross-to-net strip and is to be redrawn.

**Technical notes.** All values come from `scp-calc.js`; one decimal everywhere.

**Dependencies.** US-05, US-06, US-12, US-13.

## Epic E — Tab 5 Planning Calendar

Tab 5 answers the planning question: can this team finish this sprint? Cards are drawn in days at each person's net rate, so overload shows as work running past the sprint end.

Screen design: [Tab 5 · Planning Calendar](screens/screen-4-planning-calendar.png) — cards in days with the After sprint end zone (US-16), verdict banner (US-18), suggested rebalance panel (US-19). Drag and drop (US-17) is described in its acceptance criteria; the static screen shows the result, not the gesture.

![Tab 5 Planning Calendar screen](screens/screen-4-planning-calendar.png)

### US-16 · See auto-placed cards drawn in days

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-16 | Scrum Master | P0 · Must | Planning Calendar | L |

**As a** Scrum Master, **I want** every ticket placed automatically on a person-by-day calendar with cards as long as the work really takes, **so that** I see at a glance who finishes in time and who doesn't.

**Context.** FR-20, FR-21 and FR-23 (v0.4: exact card length, rounding only at each row's finish).

**Acceptance criteria**

- **AC-1 Two cards per ticket** — **Given** a ticket with a Dev and a BA, **when** Tab 5 opens, **then** a Dev card sits on the Dev's row and a BA card on the BA's row, same key, different colour and tag.
- **AC-2 Length in days** — **Given** Marc does 0.68 MD a day, **when** his 7.2 MD card is placed, **then** it spans 10.6 days and his load still counts 7.2 MD.
- **AC-3 Around absences** — **Given** a card reaches a leave or holiday day, **when** it is placed, **then** it splits around the shaded day and keeps its total MD.
- **AC-4 Past sprint end** — **Given** a row's work runs beyond the last sprint day, **when** Tab 5 opens, **then** the overflow shows in the red "After sprint end" zone and the row header shows its Done date.
- **AC-5 Unassigned** — **Given** a card has no person, **when** placed, **then** it goes to the Unassigned lane.

**Design notes.** Planning Calendar screen on the design canvas; header badge "load / net" coloured by the FR-7 thresholds; hover shows the breakdown.

**Technical notes.** Card geometry from `scp-calc.js`; one grid unit = 0.1 day.

**Dependencies.** US-08, US-15.

### US-17 · Drag cards between people and days

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-17 | Scrum Master | P0 · Should | Planning Calendar | L |

**As a** Scrum Master, **I want** to drag a card to another person or day, **so that** I can rebalance load before committing.

**Context.** FR-22. Dropped cards snap their start to the nearest half day; overlapped cards move right. Moves live only in the plan, never in Jira.

**Acceptance criteria**

- **AC-1 Live update** — **Given** I drag Marc's NWD-427 Dev card to Lorenzo, **when** I drop it, **then** both loads and the verdict update within 1 second.
- **AC-2 Snap** — **Given** I drop a card at day 3.3, **when** it lands, **then** it starts at day 3.5.
- **AC-3 No overlap** — **Given** I drop onto another card, **when** it lands, **then** later cards on that row move right and none overlap.
- **AC-4 Wrong role** — **Given** I drop a Dev card on a BA-only resource, **when** I release, **then** I am asked to confirm.
- **AC-5 Keyboard** — **Given** a card has focus, **when** I use the move keys, **then** I can change its person and day without a mouse.

**Dependencies.** US-16.

**Out of scope.** Writing reassignments back to Jira.

### US-18 · Get a sprint verdict

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-18 | Scrum Master, Product Owner | P0 · Must | Planning Calendar | M |

**As a** Scrum Master, **I want** a clear Feasible, At risk or Not feasible verdict, **so that** I decide to commit or trim scope with evidence.

**Context.** FR-24 and the verdict table in Calculation Rules.

**Acceptance criteria**

- **AC-1 Feasible** — **Given** both roles fit and nobody is above 100%, **when** Tab 5 opens, **then** the banner reads Feasible.
- **AC-2 At risk** — **Given** role totals fit but Marc is at 122%, **when** Tab 5 opens, **then** the banner reads At risk and names Marc, his overrun and his finish date.
- **AC-3 Not feasible** — **Given** BA load exceeds BA net, **when** Tab 5 opens, **then** the banner reads Not feasible and names the biggest gap.
- **AC-4 Card on absence** — **Given** a card sits on a leave day, **when** the verdict is computed, **then** it is at least At risk.

**Dependencies.** US-15, US-16.

### US-19 · See which tickets cause an overload

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-19 | Product Owner | P1 · Could | Planning Calendar | S |

**As a** Product Owner, **I want** to see which tickets push a person or role over capacity, **so that** I know what to drop or defer.

**Context.** PRD US-11. The calendar mock-up shows a "Suggested rebalance" panel; this story is the minimum: list the tickets behind each overload.

**Acceptance criteria**

- **AC-1 Overload list** — **Given** the verdict is At risk or Not feasible, **when** I open the overload detail, **then** I see each overloaded person or role with the tickets that run past capacity, largest first.
- **AC-2 Removal effect** — **Given** I select a ticket in that list, **when** I view it, **then** I see what the verdict would become without it.

**Dependencies.** US-18.

**Out of scope.** Removing the ticket from the sprint in Jira.

## Epic F — Save, access and publish

These stories keep the plan safe, keep leave private and let the whole team see the commitment.

Screen design: the plan Save and Publish to team in the header of [every tab](screens/screen-1-sprint-tickets.png) (US-20), the "Restricted · SM & PO only" marker (US-22), and the [Published sprint page](screens/screen-5-published-page.png) (US-23, US-24). The read-only state (US-21) has no screen yet.

![Published sprint page](screens/screen-5-published-page.png)

### US-20 · Save the whole plan once

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-20 | Scrum Master | P0 · Must | Save, access, publish | M |

**As a** Scrum Master, **I want** one Save button that saves every tab, **so that** I never lose changes made in another tab.

**Context.** FR-25 (v0.4: single save for Tabs 2-5; v0.9: read-only users, in-page questions) and the concurrent-edit edge case.

**Acceptance criteria**

- **AC-1 One save** — **Given** I changed a dropdown in Tab 2, leave in Tab 3 and a card in Tab 5, **when** I click the plan Save once and reload, **then** all three changes are kept.
- **AC-2 Same place** — **Given** I am on any of Tabs 2-5, **when** I look at the header, **then** the plan Save is in the same position.
- **AC-3 Unsaved warning** — **Given** I have unsaved plan or config changes, **when** I leave the page, **then** I am asked to confirm.
- **AC-4 Concurrent edit** — **Given** the PO saved after I opened the plan, **when** I save, **then** I am warned the plan changed since I opened it before anything is overwritten.
- **AC-5 Jira untouched** — **Given** I save, **when** I check Jira history, **then** no change was made by the tool.
- **AC-6 No permission to save** — **Given** I can view the planning page but may not add attachments on it, **when** the page opens, **then** a note at the top says I am read-only and why, and the config Save, the plan Save and Publish are disabled with the same reason on hover. **Given** Confluence does not report my permissions, **then** the buttons stay enabled and the save itself gives the answer.

- **AC-7 Config saved too** — **Given** I changed the ceremony % in Config and did not click the config Save, **when** I click the plan Save, **then** the config is saved first, then the plan ("Config and plan saved"), and after a page reload the new ceremony % is kept.
- **AC-8 Nothing half-saved** — **Given** my Config change fails a check (e.g. under-loaded 70%), **when** I click the plan Save, **then** neither file is saved and the message points me to Config or JIRA Mapping.
- **AC-9 Shown and kept apart** — **Given** Config or JIRA Mapping has unsaved changes, **when** I look beside the config Save or the plan Save, **then** "Unsaved config changes" shows; **when** I publish, **then** only the parent page's ID is written to the config and my changes stay unsaved.
- **AC-10 One label** — **Given** I am on Config, JIRA Mapping or any of Tabs 2-5, **when** I look at the save button, **then** it reads "Save" (PRD v0.19).

**Design notes.** Every question the planner asks (save over someone else's version, close the open plan, publish under another title, move a Dev card to a BA, delete a location in use) opens in a dialog inside the page, never a browser pop-up; Cancel has the focus and Esc answers Cancel (PRD v0.9, FR-25).

**Technical notes.** `scp-store.js` checks the attachment version before writing `scp-plan.json`. Every write sends the XSRF header and, on a 403, retries once with the other spelling (`no-check` / `nocheck`), keeping the one that works for the rest of the visit. The permission comes from `GET /rest/api/content/{pageId}?expand=operations`, as in the Release Impact admin tool.

**Dependencies.** US-07.

### US-21 · Lock the plan when the sprint starts

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-21 | Scrum Master, Delivery Manager | P0 · Should | Save, access, publish | S |

**As a** Delivery Manager, **I want** a plan to freeze when its sprint starts, **so that** it stays as the record of what the team committed to.

**Context.** FR-26. The sprint's state is read from Jira each time the page loads; Publish still works on a locked plan.

**Acceptance criteria**

- **AC-1 Read-only** — **Given** the sprint became active in Jira, **when** the planning page loads, **then** every input and drag is disabled with a banner saying why.
- **AC-2 Kept** — **Given** the plan is frozen, **when** I open it, **then** cards, loads and verdict show as at sprint start.

**Dependencies.** US-20.

### US-22 · Keep the planning page to SM and PO

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-22 | Scrum Master, Product Owner | P0 · Must | Save, access, publish | S |

**As a** Scrum Master, **I want** only the SM and PO to open the planning page, **so that** colleagues' leave and availability stay private (GDPR, Luxembourg).

**Context.** FR-28. Done with Confluence page restrictions, not code; the planner's top bar shows whether the page is restricted and warns when it is not.

**Acceptance criteria**

- **AC-1 Blocked** — **Given** I am a team member who is not SM or PO, **when** I open the planning page or one of its attachments, **then** access is refused.
- **AC-2 Allowed** — **Given** I am the SM or PO, **when** I open the page, **then** I can edit the plan and see leave.

**Dependencies.** Confluence space admin.

### US-23 · Publish a team page per sprint

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-23 | Scrum Master | P1 · Should | Save, access, publish | L |

**As a** Scrum Master, **I want** to publish a read-only page for the sprint, **so that** the whole team sees the commitment without seeing anyone's leave.

**Context.** FR-29 and File Structure: the sprint page holds its snapshot; the viewer files sit on the parent page "Sprint plans - \<Squad>". Since PRD v0.11 the squad is the plan's team, so each team has its own parent page. Cross-page loading tested on 19 Nov 2026.

**Acceptance criteria**

- **AC-1 First publish** — **Given** no page exists, **when** I click Publish, **then** "Sprint 26 - Squad Orion" is created under the parent page, creating the parent if needed.
- **AC-2 Republish** — **Given** the page exists, **when** I publish again, **then** the same page is updated and no duplicate appears.
- **AC-3 No leave detail** — **Given** the page is published, **when** I open `scp-snapshot.json`, **then** it holds no leave type, availability % or availability note; a day off appears only as an "Away" block on the calendar and the Capacity footer holds team totals only (PRD v0.23).
- **AC-4 Name clash** — **Given** a page with that title exists but was not created by this plan, **when** I publish, **then** Publish stops and names the page; nothing is overwritten.
- **AC-5 One parent per team** — **Given** I publish a plan for Orion and later one for Vega, **when** both are published, **then** they sit under "Sprint plans - Orion" and "Sprint plans - Vega".
- **AC-6 Sections** — **Given** I publish Sprint 26, **when** the page opens, **then** it shows, in order, the verdict, Capacity, Load per person, the Planning calendar and the sprint tickets (PRD v0.23).

**Technical notes.** `POST /rest/api/content` as the publishing user; parent found by the stored page ID of the plan's team (kept per team in `scp-config.json`), the sprint page by the ID kept in `scp-plan.json`. Every Publish writes `scp-view.css` and `scp-view.js` to the parent page (PRD v0.8). Publish is disabled while the plan has unsaved changes, or while the user may not add attachments on the planning page (US-20 AC-6).

**Dependencies.** US-20, US-22.

### US-24 · See my own load on the team page

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-24 | Team member (Dev or BA) | P2 · Could | Save, access, publish | S |

**As a** developer or BA, **I want** to see my planned tickets and load on the published page, **so that** I can flag a mistake before the sprint starts.

**Context.** PRD US-12. Uses the published page only; team members have no access to the planning page.

**Acceptance criteria**

- **AC-1 My row** — **Given** the plan is published, **when** I open the sprint page, **then** I see my tickets, load and net capacity.
- **AC-2 Others' privacy** — **Given** Marc is on leave on 7-8 Jan and at 80% availability, **when** I view the page, **then** his two days show only as "Away" on the calendar and neither the kind of leave, his availability % nor his note appears anywhere (PRD v0.23).
- **AC-3 Capacity** — **Given** the plan is published, **when** I read Capacity, **then** I see net capacity 56.9, work assigned 48.0 and remaining 8.9 MD, each person's net, assigned and remaining, and the Dev and BA cards, as on Tab 4.
- **AC-4 Calendar** — **Given** the plan is published, **when** I read the Planning calendar, **then** I see my cards day by day, read-only, and clicking a card opens its ticket in Jira.
- **AC-5 Sprint tickets** — **Given** the plan is published, **when** I read Sprint tickets, **then** I see the sprint table of Tab 2 with flags, Missing people and values marked "set in plan" or "changed in plan", read-only.

**Dependencies.** US-23.

**Out of scope.** Team members editing their own leave in the tool.

### US-33 · Email a summary of the published plan

| ID | Persona | Priority | Epic | Size |
| --- | --- | --- | --- | --- |
| US-33 | Scrum Master | P1 · Should | Save, access, publish | M |

**As a** Scrum Master, **I want** a short summary email of the plan I just published, ready to send from my own mail app, **so that** the team and management learn the verdict and find the published page without me writing the email by hand.

**Context.** FR-42 to FR-45 (PRD v0.27). Some readers are senior management, so the email is an executive summary: no person's days away, availability, role split, tickets or names. The link exists only after Publish, so the email starts from the Publish success message. The planner sends nothing itself.

**Acceptance criteria**

- **AC-1 Where** — **Given** I published Sprint 26 for Squad Orion, **when** the success message shows, **then** it has an Email summary button that opens a dialog inside the page; before a Publish succeeds there is no such button.
- **AC-2 Risks filled in** — **Given** the plan's Dev load is 3.2 MD over Dev net capacity, 2 people are above 100% and 4.0 MD is on no person, **when** the dialog opens, **then** it lists "Dev work is 3.2 MD over Dev capacity", "2 people are planned above their capacity" and "4.0 MD of work is not yet on a person", with no person named.
- **AC-3 Risks changed** — **Given** the dialog shows three risks, **when** I edit one, delete one and try to add two more, **then** the email holds my edited line and the kept line, I can add only one more, and no line passes 200 characters.
- **AC-4 No risks** — **Given** I delete every risk line, **when** I download or copy, **then** the email says "No open risks".
- **AC-5 To from Jira** — **Given** Orion has Ana (email in Jira), Raj (masked by Jira) and Lee (no email), **when** the dialog opens, **then** To holds Ana's address only and Raj and Lee are named under "No email from Jira"; Copy addresses copies the To line.
- **AC-6 Download .eml** — **Given** the dialog is open, **when** I click Download .eml, **then** "Sprint 26 - Squad Orion - plan summary.eml" downloads with To, the subject "Sprint plan: Sprint 26 - Squad Orion" and the body, and Outlook opens it as a new email ready to send.
- **AC-7 Copy email** — **Given** the dialog is open, **when** I click Copy email and paste into a new email in Outlook, **then** the body pastes with its layout and colours; when the browser refuses the clipboard, the dialog says so and selects the preview.
- **AC-8 What it shows** — **Given** the email is made, **when** management reads it, **then** it shows the sprint, squad and dates, the verdict badge, Net capacity, Work assigned and Remaining as on Tab 4, the risks and a View the full plan in Confluence button to the published page, and nothing about anyone's leave, training, travel or availability.
- **AC-9 Nothing saved** — **Given** I changed the risks, **when** I close the dialog and click Email summary again, **then** the risks are generated again from the plan.

**Design notes.** Email laid out with tables and inline styles, 600px wide, in the planner's colours and Tab 5's verdict colours, so Outlook shows it as designed. The dialog shows a preview of the body.

**Technical notes.** A member's address from `GET /rest/api/2/user?username={username}` (`emailAddress`); an address with no "@" or with spaces counts as hidden. The .eml is MIME with an HTML and a plain-text part and `X-Unsent: 1`. Copy uses the clipboard with HTML and plain text.

**Dependencies.** US-23, US-26.

**Out of scope.** Sending the email from the planner; storing management's addresses; offering the email anywhere other than the Publish success message.

## Prioritization

**Decision:** which stories go into the pilot release for one team, and which follow. **Recommendation:** build the 17 Must stories, including US-11 Reload, as Release 1; drag and drop (US-17) and Publish (US-23) follow in Release 2. Every score below is a first-pass judgment from the PRD, not team or vendor data; replace it at refinement.

### Which frameworks ran

ICE, MoSCoW and Weighted Scoring ran. **RICE was excluded:** reach is the same for every story (one pilot team, one SM and one PO), so it cannot separate items, and there are no effort estimates yet. It becomes useful once the vendor sizes the stories and more teams join. **Kano was excluded:** three SMs have reviewed and agreed the stories, but their feedback was not collected per feature in Kano form (how they'd feel with and without each feature), so Kano stays out. Agreed on 19 Nov 2026.

### ICE (Impact x Confidence x Ease, each 1-10)

| Rank | Story | Impact | Confidence | Ease | ICE |
| --- | --- | --- | --- | --- | --- |
| 1 | US-04 Bands and split | 9 | 9 | 8 | 648 |
| 1 | US-15 Net, assigned and remaining capacity | 9 | 9 | 8 | 648 |
| 1 | US-22 SM/PO restriction | 8 | 9 | 9 | 648 |
| 4 | US-18 Sprint verdict | 10 | 9 | 7 | 630 |
| 5 | US-07 Open plan | 8 | 9 | 8 | 576 |
| 6 | US-01 Jira connection | 9 | 9 | 7 | 567 |
| 6 | US-08 Ticket table | 9 | 9 | 7 | 567 |
| 6 | US-12 Resources | 9 | 9 | 7 | 567 |
| 9 | US-05 Week, ceremony, thresholds | 7 | 8 | 9 | 504 |
| 10 | US-02 Project key and fetch | 8 | 8 | 7 | 448 |
| 10 | US-09 Flags | 7 | 8 | 8 | 448 |
| 12 | US-20 Save the whole plan | 9 | 8 | 6 | 432 |
| 13 | US-13 Leave grid | 8 | 8 | 6 | 384 |
| 14 | US-03 Field mapping | 9 | 7 | 6 | 378 |
| 15 | US-06 Locations and calendars | 7 | 7 | 7 | 343 |
| 16 | US-21 Read-only at start | 5 | 8 | 8 | 320 |
| 17 | US-14 Sprint holidays, one-offs | 6 | 7 | 7 | 294 |
| 18 | US-16 Cards in days | 9 | 7 | 4 | 252 |
| 18 | US-19 PO overload view | 6 | 6 | 7 | 252 |
| 20 | US-11 Reload and diff | 6 | 7 | 5 | 210 |
| 20 | US-23 Publish | 7 | 6 | 5 | 210 |
| 20 | US-24 Own load on team page | 5 | 6 | 7 | 210 |
| 23 | US-17 Drag and drop | 7 | 7 | 3 | 147 |
| 24 | US-10 Multi-person pick | 4 | 4 | 6 | 96 |

The top tier (ICE 504-648) is the configuration and calculation core; the bottom tier (96-252) is interaction and sharing, held down by low Ease.

### MoSCoW (pilot release)

| Bucket | Stories | Why |
| --- | --- | --- |
| Must | US-01-09, US-11, US-12, US-13, US-15, US-16, US-18, US-20, US-22, US-25-31 | Without any of these the verdict is wrong, can't be produced, or leave data is exposed; US-25 to US-31 are the v0.11 rewrite scope |
| Should | US-14, US-17, US-21, US-23, US-32, US-33 | Make the pilot usable week to week; workarounds exist for a short time; US-32 (v0.20) makes Config and JIRA Mapping quicker to check; US-33 (v0.23) saves the SM writing the announcement email by hand |
| Could | US-10, US-19, US-24 | Useful, but no pilot goal depends on them |
| Won't (v1) | Jira write-back (next MVP), multi-sprint plans, HR leave import, roles beyond Dev/BA | PRD Out of Scope |

### Weighted Scoring (1-5 per criterion)

**These weights are equal (20% each) by default, which is itself a choice.** Change them to reflect what your organisation values; a data protection view would weight Privacy higher. Ease and Low risk score higher when a story is easier or safer.

| Story | Plan accuracy | SM time saved | Privacy | Ease | Low risk | Score |
| --- | --- | --- | --- | --- | --- | --- |
| US-04 | 5 | 4 | 3 | 5 | 5 | 4.4 |
| US-08 | 5 | 5 | 3 | 4 | 5 | 4.4 |
| US-15 | 5 | 4 | 3 | 5 | 5 | 4.4 |
| US-05 | 5 | 3 | 3 | 5 | 5 | 4.2 |
| US-09 | 5 | 4 | 3 | 4 | 5 | 4.2 |
| US-18 | 5 | 5 | 3 | 4 | 4 | 4.2 |
| US-22 | 3 | 3 | 5 | 5 | 5 | 4.2 |
| US-12 | 5 | 4 | 3 | 4 | 4 | 4.0 |
| US-01 | 4 | 4 | 3 | 4 | 4 | 3.8 |
| US-02 | 3 | 5 | 3 | 4 | 4 | 3.8 |
| US-06 | 5 | 3 | 3 | 4 | 4 | 3.8 |
| US-07 | 3 | 4 | 3 | 4 | 5 | 3.8 |
| US-14 | 4 | 3 | 3 | 4 | 4 | 3.6 |
| US-03 | 5 | 3 | 3 | 3 | 3 | 3.4 |
| US-11 | 4 | 4 | 3 | 3 | 3 | 3.4 |
| US-13 | 5 | 4 | 2 | 3 | 3 | 3.4 |
| US-19 | 3 | 3 | 3 | 4 | 4 | 3.4 |
| US-20 | 4 | 4 | 3 | 3 | 3 | 3.4 |
| US-16 | 5 | 4 | 3 | 2 | 2 | 3.2 |
| US-21 | 3 | 2 | 3 | 4 | 4 | 3.2 |
| US-24 | 2 | 3 | 3 | 4 | 4 | 3.2 |
| US-23 | 3 | 4 | 3 | 3 | 2 | 3.0 |
| US-10 | 3 | 2 | 3 | 3 | 3 | 2.8 |
| US-17 | 3 | 4 | 3 | 1 | 2 | 2.6 |

US-13 scores Privacy 2 because it is the story that handles personal leave data.

### Where the frameworks agree and diverge

| Story | ICE rank | Weighted rank | MoSCoW | PRD | Agreement |
| --- | --- | --- | --- | --- | --- |
| US-04, US-15, US-18 | 1-4 | 1-4 | Must | P0 | Strong |
| US-22 | 1 | 4 | Must | P0 | Strong |
| US-01, US-07, US-08, US-12 | 5-6 | 1-9 | Must | P0 | Strong |
| US-02, US-05, US-09 | 9-10 | 4-9 | Must | P0 | Strong |
| US-03 Field mapping | 14 | 14 | Must | P0 | Divergent |
| US-16 Cards in days | 18 | 19 | Must | P0 | Divergent |
| US-17 Drag and drop | 23 | 24 | Should | P0 | Divergent |
| US-11 Reload | 20 | 14 | Must (promoted) | P0 | Divergent |
| US-23 Publish | 20 | 22 | Should | P1 | Partial |
| US-06, US-13, US-20 | 12-15 | 9-14 | Must | P0 | Partial |
| US-14, US-21 | 16-17 | 13-19 | Should | P0 | Strong |
| US-10, US-19, US-24 | 18-24 | 14-23 | Could | P0-P2 | Strong |

- **US-03 and US-16 rank low only because of Ease.** Both are enablers: nothing loads without field mapping, and the calendar is what makes overload visible. Scoring frameworks under-value enablers; they stay Must.
- **US-17 is the real disagreement.** The PRD calls drag and drop P0; both frameworks put it last, because it is the hardest story (exact-length cards, snapping, pushing, keyboard access). The pilot can run without it if the SM fixes assignments in Jira and reloads.
- **That makes US-11 Reload more important than its scores say.** Without drag and drop, Reload is the SM's only way to act on the verdict, so it moved from Should to Must (agreed 19 Nov 2026).

### Sensitivity

- **If the vendor sizes drag and drop as moderate** (Ease 3 to 7), US-17 scores 343, around rank 15: still below the Musts, but cheap enough to pull into Release 1.
- **If Privacy is weighted 40%**, US-22 becomes the clear first item and US-13 falls to the bottom third. The cut line doesn't move, because both stay Must.
- **If Jira confirms multi-user fields are common** (US-10 Impact 7, Confidence 8), US-10 scores 336 and becomes a Should. If they are single-user pickers, it becomes Won't.

### v0.7 additions (7 Dec 2026)

US-25 to US-31 come from the rewrite agreed with Shripathi on 7 Dec 2026 and enter as Must: the rewrite changes how a plan is scoped (team, release, backlog), so the Release 1 verdict depends on them. First-pass ICE, on the same scale as above:

| Story | Impact | Confidence | Ease | ICE |
| --- | --- | --- | --- | --- |
| US-25 Release | 8 | 9 | 8 | 576 |
| US-27 Board mapping | 8 | 9 | 8 | 576 |
| US-29 Highlights | 7 | 8 | 8 | 448 |
| US-26 Team members | 9 | 8 | 6 | 432 |
| US-28 Backlog | 8 | 8 | 6 | 384 |
| US-31 Set in the plan | 8 | 7 | 6 | 336 |
| US-30 Sprint-backlog drag | 8 | 7 | 4 | 224 |

US-30 scores low on Ease for the same reason as US-17 (drag and drop with keyboard access). Unlike US-17 it stays Must: the Scrum Masters asked for it as the way to shape scope, and Jira write-back is not there to replace it.

### Recommended release cut

| Release | Stories | Goal |
| --- | --- | --- |
| Release 1, pilot sprint 1 | US-01-09, US-11, US-12, US-13, US-15, US-16, US-18, US-20, US-22, US-25-31 | A correct verdict for the chosen team, sprint and release, with scope shaped in the tool |
| Release 2, pilot sprint 2-3 | US-14, US-17, US-21, US-23 | Rebalance in the tool, share with the team, keep the record |
| Later | US-19, US-24, US-10 (only if multi-user fields are used) | PO and team convenience |

**Next step:** at the next vendor refinement, size all 31 stories in story points, replace the Ease scores with those sizes and rerun ICE. Confirm with the Jira admin whether Contributor and Backup Assignee are multi-user pickers.

### Limitations

- **The scores are one person's judgment.** Impact and Confidence come from reading the PRD, not from SMs; Ease is a guess until the vendor sizes the stories.
- **ICE and Weighted Scoring favour small, self-contained stories** and under-rate enablers whose value appears only through other stories (US-03, US-16).
- **Privacy is scored per story,** but the real exposure comes from how stories combine (leave in Tab 3, the snapshot in US-23). Review it across stories, not one at a time.
- **No framework here measures adoption,** the PRD goal "SMs stop using their spreadsheet". A Kano run with pilot SMs would show which stories they treat as must-haves.
