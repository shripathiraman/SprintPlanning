# PRD: Sprint Capacity Planner (Confluence + Jira)

Dec 10, 2026 · @Shripathi Raman R · Status: Draft v0.29

## Overview

### Problem Statement

Scrum Masters commit sprints without knowing whether the people named on the tickets have the days to deliver them. Story points sit in Jira, holidays and leave sit in people's heads or spreadsheets, and the BA and Dev share of each ticket is never made explicit. The result is over-committed individuals, unfinished sprints and late scope cuts.

### Solution Summary

A Sprint Capacity Planner embedded in a Confluence page, fed live from Jira. It has six tabs, numbered from 0:

- **0 · Config**: define the Story Point to Man-Day (MD) bands, the team rules (BA/Dev split, working week, ceremony %, load thresholds) and the locations with their office holidays.
- **1 · JIRA Mapping**: connect to Jira and test the connection, type the project key and fetch its project name, issue types, releases, teams and boards, choose the issue types and the release to plan, map fields, map team members with their allocation %, and map boards to teams.
- **2 · Sprint Tickets**: pick a team and one of its boards' future sprints; the sprint's tickets and the team's backlog for the chosen release, with Dev, BA, Story Points and the derived Total, Dev and BA MD. Tickets move between sprint and backlog by drag and drop, and every sprint ticket's Dev, BA and Story Points can be set in the plan.
- **3 · Resources & Leave**: the people on the sprint with role, location and availability %, a day-by-person leave grid, and the office holidays that fall in this sprint.
- **4 · Capacity Planning**: read-only view of net capacity (sprint days after office holidays, personal leave, ceremonies and availability), the work assigned to the sprint and the capacity remaining, for the sprint, per person and per role.
- **5 · Planning Calendar**: a day-by-resource calendar where the SM places and drags work, sees each person's load against capacity, and gets a feasible / at-risk / not-feasible verdict for the sprint.

The reference for look and behaviour is Bloompeak's [Sprint Capacity Planner for Jira](https://bloompeak.atlassian.net/wiki/spaces/DOC/pages/2651619334/Sprint+Capacity+Planner+for+jira). The difference: this one lives on Confluence and models the BA/Dev split of every ticket. It is built like the Release Impact Dashboard: an HTML macro on a planning page restricted to the SM and PO, reading Jira through the Confluence-Jira application link, and a read-only page per sprint that everyone can view.

### Target Users

| User | What they do in the tool |
| --- | --- |
| Scrum Master (primary) | Configures, enters holidays and capacity, assigns work, decides on sprint commitment |
| Product Owner | Reads the verdict and trims scope when the sprint is not feasible |
| Team members (Dev, BA) | Read the published team view: verdict, capacity, load per person, the planning calendar with days off only as "Away", and the sprint tickets; no leave type, availability % or note |
| Delivery / Change Manager | Reads plans across sprints to spot chronic overload |
| Management (email readers) | Read the summary email the SM sends after Publish: sprint, verdict, net capacity against work assigned, up to three risks and the link to the published page; no per-person detail (FR-42 to FR-45, v0.27) |

## Goals & Success Metrics

### Goals

1. Every sprint commitment is backed by a capacity check, per person and per role, before sprint start.
2. No individual is planned above 100% of their net capacity without an explicit SM decision.
3. Sprint planning preparation takes less time than the current spreadsheet-and-Jira routine.

### Success Metrics

Baselines do not exist yet. They are measured manually over the two sprints before pilot (see Timeline).

| Metric | Current Baseline | Target | Timeline |
| --- | --- | --- | --- |
| Sprint completion: committed MD done / committed MD | To measure (2 sprints) | +15 points vs baseline | After 3 pilot sprints |
| Resources planned above 100% at sprint start | To measure | 0 without an override note | From pilot sprint 1 |
| SM preparation time per sprint planning | To measure (self-reported) | -50% vs baseline | After 3 pilot sprints |
| Tickets entering the sprint with missing SP, Dev or BA | To measure | 0 | From pilot sprint 2 |
| Plans created in the tool / sprints run | 0% | 100% for pilot team | Pilot end |

### Non-Goals

- Not a time-tracking or timesheet tool: actuals are not recorded.
- Not a replacement for Jira's sprint board or backlog grooming.
- Not a cross-team portfolio planner in v1: the page holds the mapping of several teams, but each plan covers one team and one sprint.
- Not an estimation tool: Story Points stay owned by the team in Jira.

## User Stories

| ID | User Story | Priority |
| --- | --- | --- |
| US-1 | As an SM, I want to connect the page to Jira and test the connection, so that I know data will load before planning starts | P0 |
| US-2 | As an SM, I want to type the project key once and fetch its project name, issue types, releases, teams and boards from Jira, so that I don't type them by hand | P0 |
| US-3 | As an SM, I want to choose which issue types are planned, so that sub-tasks or epics don't inflate the load | P0 |
| US-4 | As an SM, I want to define Story Point to MD bands and the BA/Dev split once, so that every ticket converts the same way | P0 |
| US-5 | As an SM, I want to see each ticket's Dev, BA, SP, Total MD, Dev MD and BA MD for the sprint, so that I know the workload per role | P0 |
| US-6 | As an SM, I want to reload from Jira and see what changed, so that late grooming changes are not missed | P0 |
| US-7 | As an SM, I want gross and net capacity calculated from sprint dates, office holidays, leave and availability, so that the commitment reflects real days | P0 |
| US-8 | As an SM, I want a calendar where I drag work between people and days, so that I can rebalance load before sprint start | P0 |
| US-9 | As an SM, I want a clear verdict on whether the sprint can be finished, so that I can decide to commit or trim scope | P0 |
| US-10 | As an SM, I want to publish a read-only view of the plan for the team, so that everyone sees the commitment without seeing each other's leave | P1 |
| US-11 | As a PO, I want to see which tickets cause the overload, so that I know what to drop | P1 |
| US-12 | As a team member, I want to see my own load and leave on the page, so that I can correct it before commitment | P2 |
| US-13 | As an SM, I want to map each team's members with their allocation %, so that only a team's own people are planned and nobody is planned above 100% across teams | P0 |
| US-14 | As an SM, I want to map boards to teams, so that each team sees the future sprints of its own boards only | P0 |
| US-15 | As an SM, I want the sprint and the backlog of the chosen release side by side and to drag tickets between them, so that I shape the sprint scope before checking capacity | P0 |
| US-16 | As an SM, I want to fill a missing Dev, BA or Story Points in the plan, so that the capacity check runs before the ticket is fixed in Jira | P0 |
| US-17 | As an SM, I want the Config and JIRA Mapping settings in sections I can open and close, each with a one-line summary, so that I can check a saved setup at a glance and reach the part I need without scrolling | P1 |
| US-18 | As an SM, I want a short summary email of the published plan, as a .eml file or copied to the clipboard, addressed to the team and holding the link to the published page, so that the team and management hear about the plan without me writing the email by hand | P1 |

Acceptance criteria sit in the Functional Requirements below (FR-n).

## Scope

### In Scope

- Jira read through Confluence's own link to Jira (no API token, no link ID to set), connection test, typed project key with Fetch from Jira of project name, issue types, unreleased releases, Team values found on the project's tickets and boards, and the instance's fields for mapping
- A JIRA Mapping tab: issue types to plan, one release to plan, field mapping, team members with allocation % (at most 100% per person across teams), boards mapped to teams (a board belongs to one team)
- Configurable SP to MD bands (upper bound used) and BA/Dev split percentage (default 40 / 60)
- One open plan per page, for one team and one future sprint; the page holds the mapping of every team
- Sprint table and backlog table for the chosen team, sprint and release, drag and drop between them, missing Dev, BA or Story Points filled in the plan, derived MD per role, reload and change detection
- A Resources & Leave tab for people, leave and this sprint's holidays; read-only net capacity, work assigned and remaining capacity (v0.22), with net built from location-based office holidays, personal leave, team ceremony % and personal availability %
- Calendar planning with drag-and-drop, live load per resource, sprint verdict
- Planning page restricted to SM and PO; plan saved as a page attachment; read-only once the sprint starts
- Publish creates one read-only page per team and sprint, titled "\<Sprint name> - \<Squad name>", viewable by everyone, without leave detail
- After a successful Publish, a summary email of the plan with the published page's link, downloaded as a .eml file or copied to the clipboard, addressed to the team's members whose email Jira gives (v0.27)

### Out of Scope

- Any write-back to Jira (assignees, story points, sprint membership, dates): moves and values set in the plan stay in Confluence; write-back is planned for the next MVP
- Tracking actual effort or burndown during the sprint
- Planning several sprints, or several teams, in one plan
- Integration with HR leave systems (leave is entered by the SM)
- Roles other than Dev and BA (QA, Ops) in v1
- Sending email from the planner: the SM sends the summary from their own mail app; the planner has no mail server and stores no addresses (v0.27)

### Future Considerations

- Push Dev/BA reassignments, Story Points and sprint moves to Jira - next MVP; the plan stays in Confluence until then
- Import of leave from an HR or Outlook calendar - removes double entry, needs a separate integration and data-privacy review
- More roles with their own split (e.g. QA 20%) - v1 proves the two-role model first
- Multi-sprint and cross-team view for Delivery Managers - needs the single-sprint model to be stable
- Velocity-based sanity check (planned SP vs last 3 sprints) - cheap add once plans are stored

## Solution Design

### Functional Requirements

#### Config tab

Screen design: [Config](screens/screen-0-config.png) (to be redrawn without the Jira cards, which move to JIRA Mapping)

![Config screen as drawn for v0.10: its Jira cards now belong to JIRA Mapping](screens/screen-0-config.png)

Config holds three sections only, in this order: Team rules, Locations & office holidays, and Story Points to Man-days. They need no Jira data, so Config can be filled before the connection test. Team rules are one set for every team on the page. Each section opens and closes like an accordion (FR-41).

- FR-5: The SM maintains SP to MD bands: SP value, MD lower bound (exclusive), MD upper bound (inclusive). The tool always uses the upper bound: 5 SP banded above 5 up to 8 MD counts as 8 MD. Bands must ascend, not overlap, and cover every SP value the team uses; the SM configures them up to 144 SP (Fibonacci scale 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144).
- FR-6: The SM sets BA % and Dev %, default 40 / 60. Save is blocked unless they sum to 100.
- FR-7: The SM sets the working week (default Mon-Fri), the team ceremony % (share of every working day spent in stand-up, refinement, review and retro; required, no default) and load thresholds (default: under-loaded below 80%, overloaded above 100%). Ceremony % is a number field with up and down arrows (spin control), stepping by 1 between 10 and 20; a typed value that is not a whole number from 10 to 20 is not counted, is shown with the rule, and blocks the config Save. The under-loaded threshold is from 75% to 90%, the overloaded threshold cannot be above 110%, and under-loaded stays below overloaded; a value outside these limits blocks the config Save with the limit named. A config saved earlier with a ceremony % outside 10-20 opens with the field empty, so Capacity and the Planning Calendar stay blocked until a value is picked.
- FR-27: The SM maintains locations (e.g. Luxembourg, Chennai), each with its own office holiday calendar for the year.
- FR-8: Config and JIRA Mapping are saved together by their **Save** button (called "the config Save" in this document) as one JSON attachment on the planning page, with last-changed by and date shown. While Config or JIRA Mapping holds changes not yet saved, "Unsaved config changes" shows beside the config Save and beside the plan Save. Jira's team IDs filled in by Fetch (FR-34) do not count as a change on their own; they are saved with the next save.

#### JIRA Mapping tab

Screen design: to be added to the design canvas, laid out in the existing style. Until then this PRD is the reference.

The tab sits between Config and Sprint Tickets. The Jira connection card stays at the top, always shown. Below it are four sections that open and close like an accordion (FR-41), in this order: Project & Release, Field mapping, Team members, Team & board mapping (v0.24; the Project & Release section was called Project & team before v0.24).

- FR-1: Jira is reached through Confluence's own link to Jira, as in the Release Impact admin tool: Confluence lists its linked Jira servers and the link is taken from that list (the default Jira, or the one named by `jiraServer` in the macro's settings block, see File Structure). No API token and no link ID are stored or typed. **Test connection** checks the link and the user only, and needs no project: it shows the connected user's name, or the failure reason: Confluence not linked to Jira, the link proxy switched off, or the user not yet authorised on the link (with an **Allow access** link when Jira gives one). Tabs 2-5 open once it passes.
- FR-2: **Project & Release** holds the **project key** (a text field, upper-cased as typed; the project is never picked from a list) and **Fetch from Jira** next to it; there is no Board or Team (Squad) selector. Fetch checks that the project can be read, then loads its project name, issue types, unreleased releases, boards, the Team values found on the project's backlog tickets (FR-34), and the instance's fields so that Contributor, Backup Assignee, Story Points and Team can be mapped (FR-4). If the project cannot be read, the message says the key was not found or the user lacks Browse Projects on it: Jira answers the same for both, so the tool cannot tell which. Editing the key after a fetch marks issue types, releases, teams and boards as stale, and the config Save is blocked until Fetch from Jira runs again. When the page loads with a saved key, Test connection and Fetch from Jira run on their own.
- FR-3: The SM chooses the issue types to plan from toggle switches, three to a row, aligned in columns. At least one must be on: the config Save is blocked, with the reason shown, while none is. Only the chosen types load in Sprint Tickets.
- FR-33: A **Release** dropdown lists every release of the project that is not released and not archived: those dated today or later, those whose date has passed (overdue), and those with no date (v0.28; before v0.28 overdue releases were left out). An overdue release reads "overdue" after its date, so a release that slipped can still be planned and is seen to have slipped. Exactly one release is chosen, and it is required: the config Save is blocked while none is chosen. Releases are listed by date, oldest first, so overdue ones come first; undated ones come last.
- FR-4: The SM maps Jira fields: Contributor (Dev), Backup Assignee (BA), Story Points and Team. Contributor and Backup Assignee may be single or multi-user pickers (see FR-32). Pickers list the instance's fields with their type and show whether each is a Jira standard or custom field; the tool works with either. A field of the wrong type (e.g. text instead of user picker or number) is rejected.
- FR-34: **Team members** maps people to teams. The **Team** dropdown lists the distinct values of the mapped Team field found on the project's backlog tickets (tickets not done), not every value the Jira Team field offers. The **Team member** box searches Jira users as the SM types an employee code (username) or a name, and lists the matching users by display name and username. The SM picks one, sets a **role** (Dev, BA or Both; default Dev) and a **location** (from the Config locations, FR-27; required: Add stays disabled until one is chosen), and sets an **allocation** in a number field with up and down arrows: default 100, the arrows move by 5 between 5 and 100, and any whole number from 5 to 100 can be typed (e.g. 33); a decimal or a value outside 5-100 is refused with the rule shown and Add stays disabled; after Add the field is back at 100 (v0.23; before v0.23 a choice of 25%, 50%, 75% or 100%) (v0.21). Adding a person who is already in the team updates their role, location and allocation. A member with no location (possible only in a config saved before v0.21) blocks the config Save (v0.26): the message names the person and the team ("Set a location for Marc in Orion"), and Save opens Team members and scrolls to that member (FR-41); the plan Save is blocked the same way whenever it also saves the config (FR-25). A person may belong to several teams, but the allocations of one person add up to at most 100%: a choice that would pass 100% is refused, naming the person's other teams and their allocations. Members are listed per team with their allocation, role and location, and can be removed. Each team keeps Jira's ID of its Team value (the option ID of a select list, or the team's ID), found by Fetch from Jira and saved with the team in the config; every JQL the planner sends filters the Team field by that ID (e.g. `cf[11200] = 10100`), and by the name in quotes only when Jira gives no ID.
- FR-35: **Team & board mapping** maps the project's boards to teams. The Team dropdown lists the same teams as FR-34; for each team the SM selects one or more boards. A board mapped to one team is not offered to any other team. A team with no board cannot be planned (FR-9).

#### Accordion sections on Config and JIRA Mapping (v0.24)

- FR-41: The sections of Config (Team rules, Locations & office holidays, Story Points to Man-days) and of JIRA Mapping (Project & Release, Field mapping, Team members, Team & board mapping) each open and close from their header. The Jira connection card is not a section: it stays at the top of JIRA Mapping, always shown.
  - **Header.** The header shows the section's title, a one-line summary of what it holds, and an arrow that points down when the section is open and right when it is closed. Clicking anywhere on the header, or pressing Enter or Space on it, opens or closes the section; the header says whether it is open to screen readers. Buttons that were in the card's header (Add location, Edit on Story Points to Man-days) stay in the header, and clicking one opens its section without closing it.
  - **Summary.** The summary is read from the values on screen, saved or not: Team rules "BA 40 / Dev 60 · Mon-Fri · ceremony 15% · OK 80-100%"; Locations "Luxembourg, Chennai · 2 locations"; Story Points to Man-days "11 bands · cover 1-144 ✓"; Project & Release "NWD · release <name> · 3 issue types"; Field mapping "4 of 4 fields mapped"; Team members "2 teams · 7 members"; Team & board mapping "2 teams · 3 boards". A section or value not yet set reads "not set" (e.g. "ceremony not set").
  - **Several open at once.** Opening a section never closes another.
  - **Open on arrival.** When the tab is first opened on the page: in Config, Team rules and Locations & office holidays are open and Story Points to Man-days is closed; in JIRA Mapping, Project & Release is open and the other three are closed. When no config has been saved yet, every section is open. Sections keep the state the SM left them in while switching tabs; the state is not saved in the config.
  - **Problems are never hidden.** A section holding a value that blocks the config Save (FR-3, FR-6, FR-7, FR-33, FR-2 stale key, FR-5 bands, FR-34 over 100%), or missing a required value (ceremony %, a member's location), shows "Needs attention" in its header, in the warning colour, open or closed. Clicking Save while a section holds such a value opens that section and scrolls to its first problem. A closed section never holds the only copy of an error message.
  - **Widths.** At the widths in User Experience the summary moves under the title when it no longer fits beside it; the header never runs past the planner's edge.
  - **Resources & Leave (v0.26).** Tab 3's three cards, Resources, Leave and Office holidays in this sprint, become sections in the same style: header, summary, arrow, "Needs attention", several open at once. Resources and Leave are open on arrival; Office holidays in this sprint is closed on arrival, because its capacity effect is already in each person's net MD and its days are locked in the leave grid. Summaries: Resources "5 people · 3 Dev · 2 BA · net 56.9 MD"; Leave "4.5 days away · 3 people" ("no days away" when none); Office holidays "1 holiday · 2.0 days" ("none in this sprint" when none). Resources shows "Needs attention" while a person has no role or no location. The Mark as choice (FR-30) stays inside Leave. Open and closed sections are kept while switching tabs and reset on page reload, as in Config. Tabs 2, 4 and 5 keep their cards.

#### Tab 2 - Sprint Tickets

Screen design: [Tab 2 · Sprint Tickets](screens/screen-1-sprint-tickets.png)

![Tab 2 Sprint Tickets: sprint facts, change list, flags, Contributor dropdown, ticket table with MD per role](screens/screen-1-sprint-tickets.png)

- FR-9: The SM first picks a **team** (teams with at least one mapped board, FR-35). The sprint selector then lists the **future** sprints of that team's boards, each sprint once even when two of its boards share it; active and closed sprints are never shown. Each of the team's boards is read on its own: a board that has no sprints (a Kanban board, for which Jira answers HTTP 400) is left out and named in a notice with Jira's reason, and the sprints of the team's other boards are still listed. **New Sprint Planning** opens a plan for the chosen team and sprint. The page holds one open plan at a time; starting another asks the SM to close the current one first.
- FR-10: The tab header shows sprint name, goal, start date, end date and number of working days.
- FR-11: The **sprint table** shows the sprint's tickets of the chosen issue types and team whose status is not UAT, Ready for Deployment, Done, Closed, Cancelled or On Hold (v0.21; v0.20 used status category Done): Ticket (link to Jira), Summary, Issue type, Release, Contributor (Dev), Backup Assignee (BA), Story Points, Total MD, Dev MD, BA MD, with a totals row. The KPI cards above it sum the sprint table only.
- FR-36: A **backlog table** below the sprint table has the same columns plus Sprint. It lists the tickets on the team's mapped boards of the chosen issue types, the chosen team and the release chosen in JIRA Mapping (FR-33) whose status is not one of the six left out of the sprint table (FR-11) and not in the planned sprint. A ticket already in another sprint is listed with that sprint's name, so the SM sees it is planned elsewhere. Tickets with no release are not listed.
- FR-37: In the sprint table, a ticket whose release is not the chosen release, or that has no release, stays in the table and counts toward load, and is highlighted with the reason ("Release 2027.03, not 2027.02" or "No release"). A ticket whose planned Contributor or Backup Assignee (after FR-32 and FR-39) is not a member of the chosen team (FR-34) is highlighted "not in team"; replacing that person with a member in the plan clears the highlight. The highlights are counted next to the flags (FR-13).
- FR-38: The SM drags a ticket from the sprint table to the backlog table, or from the backlog to the sprint. The move lives in the plan only (nothing is written to Jira): the ticket shows "moved in plan", the KPI cards, Resources and the calendar follow it, and the plan Save keeps it.
- FR-39: In every row of the sprint table, including tickets moved in from the backlog, the SM can set Contributor, Backup Assignee and Story Points in the plan. The person lists offer the chosen team's members (FR-34) plus the people Jira names in that field on the ticket; Story Points offer the values that have a band (FR-5). Filling an empty field is shown as "set in plan" and clears that ticket's flag. Changing a value Jira holds is shown as "changed in plan", with Jira's value struck through beside it; picking another person Jira already lists in the field is the FR-32 choice and is not a change. The option "Jira value" undoes either. The value lives in the plan only, is kept by the plan Save, and is what Resources, Capacity, the Planning Calendar and the published page count. The sprint table's footer counts the values changed in plan. Backlog rows are not editable.
- FR-40: Under the sprint table and under the backlog table, the tab shows the exact JQL the planner sent to Jira: for the sprint, the sprint's name and ID with its JQL, written with `sprint = <ID>` in front so it runs as it is in Jira's issue search; for the backlog, one line per mapped board with the board's name and ID, its JQL, and the number of tickets Jira returned for that board. The SM can paste the JQL into Jira's issue search to see what the planner sees; a board's own saved filter still applies on top of it. Until the backlog has been fetched (New Sprint Planning or Reload from Jira), no backlog JQL is shown.
- FR-46: Every list of tickets the planner reads from Jira is read to the end: the Team values (FR-34), the sprint tickets (FR-11) and each board's backlog (FR-36) (v0.29; before v0.29 the Team values stopped after 2,000 tickets and the sprint and each board's backlog after 4,000, without saying so). No filter is added: the team, the release and the issue types chosen in 1 · JIRA Mapping already narrow the sprint and the backlog. While a list is read, the place it fills shows "Reading tickets from Jira… n of N" (Project & Release header for the Team values; Sprint Tickets header for the sprint and backlog). The Team values are read in order of ticket ID, each page starting after the last ID read, so Jira's search limit (10,000 results by default) does not stop them. When the sprint or a board's backlog holds more tickets than Jira will page through, no part of it is used: New Sprint Planning opens no plan, and Reload keeps the last loaded data; the message gives how many tickets were read of how many Jira found, and says that the release or the issue types in 1 · JIRA Mapping narrow the list.
- FR-12: **Reload from Jira** refetches the sprint and the backlog, fills the KPI cards and both tables, and lists what changed since the last load: tickets added or removed, SP changed, Dev or BA changed, release changed. The last-loaded time is shown. A move or value set in the plan (FR-38, FR-39) is kept until Jira's own value for it changes from the value Jira had when the SM set it (empty, for a filled field); then **Jira wins**: the plan's value is dropped, the cell shows the Jira value marked "replaced by Jira", and the change list names it.
- FR-13: Tickets with missing SP, missing Dev, missing BA, or SP outside the bands are flagged and counted. A ticket with no SP, or SP outside the bands, shows 0 MD until fixed in Jira or filled in the plan (FR-39). A ticket missing only its Dev or only its BA keeps its full MD: the named half is planned as usual and the missing half goes to the Unassigned lane (see Edge Cases).
- FR-32: When Contributor or Backup Assignee holds more than one person, the cell's dropdown (FR-39) lists everyone in the field first, then the team's members. It defaults to the first name listed, so the ticket is planned straight away; the SM can pick anyone else listed. The ticket keeps its full MD on the chosen person. The choice is saved with the plan and survives Reload; if the chosen person is removed from the field in Jira, the ticket returns to the default and Reload lists the change. An info note counts these tickets; they are not flagged and do not block planning. The dropdown only sets who the ticket starts on: dragging the card to another person in Tab 5 always wins, and the Tab 2 cell then shows that person marked "moved in calendar".

#### Tab 3 - Resources & Leave

Screen design: [Tab 3 · Resources & Leave](screens/screen-2-resources-leave.png)

![Tab 3 Resources and Leave: resource table, leave grid, office holidays in this sprint and one-off form](screens/screen-2-resources-leave.png)

- FR-15: The resource list is pre-filled from every Dev and BA in the sprint table, after moves and values set in the plan (FR-38, FR-39), plus the chosen team's members (FR-34), including members with no ticket. The table keeps its columns and logic. The SM can add or remove people. A team member's role and location come from JIRA Mapping (FR-34) and are shown, not edited, in this table; a change in JIRA Mapping shows here and in the open plan, except in a locked plan (v0.21). For anyone else (a person only on tickets, or added here) the SM sets the role (Dev, BA or Both) and location (from FR-27) in this table, for this plan only. A member saved before v0.21 has no role or location in JIRA Mapping: the plan's own values are kept and shown until they are set there. A resource with no location blocks the capacity calculation until one is set.
- FR-17: Office holidays come from each resource's location calendar and are deducted only for resources in that location. The SM can add a one-off holiday for this sprint and choose which locations it applies to.
- FR-18: Per resource, the SM sets availability % (default: the person's allocation to the chosen team, FR-34; 100 for someone who is not a member; it can be lowered but not raised above the allocation) and the days each person is away, as full days or half days; a half day is either the morning or the afternoon. A day away is one of three kinds (v0.25): **Leave**, **Training** or **Office travel**. All three take the person out of the sprint for that time in the same way: a full day gives no capacity and a half day gives half a day's capacity for the remaining half. Availability % covers the person's own non-sprint time (support duty, part-time, other projects); team ceremonies are deducted separately by the ceremony % (FR-7).
- FR-30: A leave grid shows one row per resource and one column per working day. Above the grid, **Mark as** chooses the kind the next clicks enter: Leave (the default when the tab opens), Training or Office travel (v0.25). Clicking a day cycles free → Full day → Morning → Afternoon → free in the chosen kind, and the cell shows that label. Clicking a day that holds another kind starts the cycle again in the chosen kind at Full day. Each kind has its own colour, and a Training or Office travel cell also reads "Training" or "Travel" above the label, so the kind never depends on colour alone. Either half counts as half a day away. Office-holiday days are locked. Each row shows the person's total days away under "Days away", with a line splitting it by kind once a day is not plain leave (e.g. 2.5 with "leave 1 · training 1 · travel 0.5"), and each resource shows net MD that updates as days are marked.
- FR-31: The tab lists the office holidays that fall in the sprint, with date, name, locations, source (location calendar or one-off) and capacity effect in days. Yearly location calendars are edited only in Config (FR-27), linked from this list.

#### Tab 4 - Capacity Planning

Screen design: [Tab 4 · Capacity Planning](screens/screen-3-capacity.png)

![Tab 4 Capacity Planning (screen shows the layout before v0.22; FR-19 wins)](screens/screen-3-capacity.png)

- FR-14: Working days are derived from sprint start and end date (inclusive) and the working week.
- FR-16: Gross capacity = working days x number of resources. It is the starting point of the calculation only and is not shown on Tab 4 (v0.22), so readers are not asked to compare it with net capacity.
- FR-19: Tab 4 answers "out of net capacity, how much work is assigned and how much is left" (v0.22). The top card shows three figures: **Net capacity** (with its Dev and BA split), **Work assigned** (the MD of every ticket in the sprint, including work not yet on a person, noted as "x MD not yet on a person") and **Remaining capacity** = net capacity - work assigned (with its Dev and BA split); remaining below zero reads "Over by x MD" in red. Its footer lists, without minus signs, what net capacity already excludes: office holidays, leave, training & travel (one figure, v0.25), ceremonies (with the %) and availability. The table below has Resource, Role, Location, Net MD, Work assigned (coloured by the load thresholds, FR-7) and Remaining per person, a "Not yet on a person" row for unassigned work and a Sprint total equal to the top card. Two role cards show Net, Assigned and Remaining for Dev and for BA; work assigned per role counts the Dev and BA halves of every ticket, placed on a person or not, so it matches the Planning Calendar. Each person's holidays, leave and availability are seen and edited in Tab 3. Tab 4 is read-only: every input is edited in Config or Tab 3, linked from the tab header.

#### Tab 5 - Planning Calendar

Screen design: [Tab 5 · Planning Calendar](screens/screen-4-planning-calendar.png)

![Tab 5 Planning Calendar: verdict banner, cards in days, After sprint end zone, suggested rebalance](screens/screen-4-planning-calendar.png)

- FR-20: The calendar has one row per resource and one column per working day. Office holidays and days away are shaded; a day away is labelled by its kind, Leave, Training or Travel, on the planning page (v0.25); sprint start, end and today are marked. Each row header shows load / net capacity in MD (e.g. 16 / 15), coloured by the FR-7 thresholds.
- FR-21: Each ticket produces a Dev card (Dev MD) on its Contributor's row and a BA card (BA MD) on its Backup Assignee's row. Cards are auto-placed from the first free day; tickets with no person go to an Unassigned lane.
- FR-22: The SM drags a card to another resource or day. Loads and the verdict update immediately. Dropping a Dev card on a BA-only resource asks for confirmation. A dropped card's start snaps to the nearest half day. If it then overlaps another card on that row, the later cards move right to make room. A gap left by snapping stays empty, counts no load and moves the row's Done date. Auto-placed cards (FR-21) stay packed at their exact lengths.
- FR-23: Card length is the number of days the work takes for that person: MD divided by the person's daily rate, (1 - ceremony %) x availability %, drawn at its exact length with no rounding per card. Cards on a row follow one another; only the row's finish point is rounded up to the next half day and shown as a Done date in the row header. A card can be split across non-adjacent days and skips leave and holidays; on a half day it skips only the half that is off (a morning off blocks the first half of the day, an afternoon off the second half). Load still counts MD, not days. Cards that run past the sprint end show in an After sprint end zone at the right of the calendar.
- FR-24: A verdict banner shows **Feasible**, **At risk** or **Not feasible**, with load vs net capacity per role (see rules below).
- FR-25: The **Save** button of Tabs 2-5 (called "the plan Save" in this document) stores the plan as a JSON attachment on the planning page. It is the single save for Tabs 2-5 and sits in the same place in every tab's header: one click saves the Tab 2 dropdown choices (FR-32), Tab 3 resources, leave and one-off holidays, and the Tab 5 card placements together. Leaving the page with unsaved plan or config changes asks for confirmation. Config keeps its own the config Save (FR-8); when Config or JIRA Mapping has unsaved changes, the plan Save saves them first, with the config Save's checks, then the plan; if the config cannot be saved (a check fails or the SM declines to overwrite a newer version), the plan is not saved either and the message says what to fix. The config and the plan stay two attachments, so an SM saving a plan and a PO saving the config never overwrite each other's file. Nothing is written back to Jira; reassignments made in the calendar live only in the plan. When Confluence reports that the user may not add attachments on the planning page, the plan Save, the config Save and Publish are disabled and the top bar says so ("Read-only - you do not have Add Attachment permission on this page"); when Confluence does not report it, the buttons stay enabled and the save itself gives the answer. Every question the planner asks (save over someone else's version, close the open plan, publish under another title) appears in a dialog inside the page, never in a browser pop-up.
- FR-26: Once the sprint becomes active in Jira, the plan turns read-only and stays on the page as the commitment record. The sprint's state is read from Jira each time the page loads; a locked plan shows a banner saying why, every input and drag is disabled, the plan Save and Reload are disabled, and Publish still works.

#### Access and publishing

Every save button in the planner reads **Save**; no button says "Save plan" or "Save config" (v0.19).

Screen design: [Published sprint page](screens/screen-5-published-page.png); the plan Save and Publish sit in every tab's header

![Published sprint page (screen shows the layout before v0.23; FR-29 wins)](screens/screen-5-published-page.png)

- FR-28: The planning page is restricted to the SM and PO through Confluence page restrictions. Only they can edit the plan and see leave types, availability % and notes; the published page shows a day off only as "Away" (FR-29, v0.23). The planner's top bar shows whether the page has view restrictions of its own (who can view it, on hover) and warns when it has none, since leave would then be visible to everyone who can view the page.
- FR-29: **Publish** creates, on first use, a new Confluence page titled "\<Sprint name> - \<Squad name>" (squad = the plan's team, FR-9), readable by everyone. It holds a snapshot shown in this order (v0.23): the header and the **verdict**; **Capacity** as on Tab 4 (net capacity, work assigned, remaining, the footer of team totals already excluded, the per-person table with the Not-yet-on-a-person row and the Dev and BA cards, FR-19); **Load per person** (tickets, load and net capacity per resource); the **Planning calendar**, read-only, with cards drawn in days at each person's rate and each card linking to its ticket in Jira; and the **sprint tickets** as in Tab 2's sprint table (FR-11), read-only, with flags, Missing people and the plan's markers (moved, set or changed in plan, FR-38, FR-39). Publishing again updates the same page and never creates a second one. Sprint pages sit under a parent page "Sprint plans - \<Squad name>" in the same space, one parent per team; the first Publish for a team creates that parent if it does not exist. On the published calendar every day away, full day or half day, whether Leave, Training or Office travel, is a neutral **"Away"** block, so the team sees who is out on which days but not why; office holidays keep their name. The kind of day away, leave types, availability % and availability notes are left out of the snapshot; the Capacity footer holds team totals only and names the days away "time away" (v0.25). A sprint page published before v0.23 still opens with what its snapshot holds (header, verdict, load per person) until it is published again. The first Publish for a team writes only that parent page's ID into `scp-config.json`, on top of the config as saved on the page; unsaved Config or JIRA Mapping changes stay unsaved until the config Save or the plan Save. Every Publish also writes the viewer files (scp-view.css, scp-view.js) to the parent page, so a parent page created by Publish works at once and the viewer is never kept on the planning page. Publish needs a saved plan: it is disabled, with the reason shown, while there are unsaved changes or while the user may not add attachments on the planning page (FR-25).
- FR-42: After a successful Publish (FR-29), the success message beside "Published to …" carries an **Email summary** button. It opens a dialog inside the page (FR-25) for this plan and the page just published. The email is offered only there, because the link to the published page exists only once Publish has succeeded; a later Publish of the same plan offers it again. Nothing in the dialog is saved: closing it drops any edits (v0.27).
- FR-43: **Risks.** The dialog opens with up to three risks filled in from the plan, one line each, in this order, first three kept: (1) each role whose load is above its net capacity, "Dev work is 3.2 MD over Dev capacity"; (2) the people planned above 100%, as a count with no names, "2 people are planned above their capacity"; (3) work on no person, "4.0 MD of work is not yet on a person"; (4) flagged tickets (FR-13), "3 tickets have missing Story Points, Dev or BA"; (5) people with work but no working time left, as a count. The SM can edit, delete or add lines, up to three, each at most 200 characters. With no line left, the email says "No open risks". The email is built only from what the dialog shows when Download .eml or Copy email is clicked (v0.27).
- FR-44: **To.** The To field holds the email addresses of the plan's team members (FR-34), read from Jira for each member when the dialog opens. A member for whom Jira gives no address, or a hidden or masked one (Jira's email visibility setting), is left out of To and named in the dialog under "No email from Jira", so the SM adds them in their mail app. When Jira gives no address at all, To is empty and the dialog says so; Download and Copy still work. People outside the team (management) are added by the SM in the mail app; the planner keeps no list of them. The dialog shows the To addresses with **Copy addresses**, since a pasted body carries no recipients (v0.27).
- FR-45: **The email.** Subject "Sprint plan: \<Sprint name> - \<Squad name>". The body is an executive summary only: the sprint name, squad and dates with working days; the verdict as a coloured badge, Feasible, At risk or Not feasible, in the verdict colours of Tab 5; three figures as on Tab 4, Net capacity, Work assigned and Remaining (Over by when negative), in MD; the risks of FR-43; a **View the full plan in Confluence** button linking to the published page; and a footer line "Published by \<name> on \<date>". It holds no person's days away, availability %, role split, ticket list or names. It is laid out with tables and inline styles, 600px wide, in the planner's colours, so it shows the same in Outlook, Outlook on the web and Gmail. **Download .eml** saves "\<Sprint name> - \<Squad name> - plan summary.eml" with the To, the subject and the body as HTML plus a plain-text copy, marked as unsent so Outlook opens it as a new email ready to send. **Copy email** puts the body on the clipboard as formatted HTML with a plain-text copy, so it pastes styled into a new email; when the browser refuses the clipboard, the dialog says so and selects the preview for the SM to copy by hand. The dialog shows a preview of the body as it will be sent (v0.27).

### Calculation Rules

**Story Points to MD.** Each SP value maps to a band; the MD used is the band's upper bound.

| Story Points | MD band (default config) | MD used | BA MD (40%) | Dev MD (60%) |
| --- | --- | --- | --- | --- |
| 1 | up to 1 | 1 | 0.4 | 0.6 |
| 2 | above 1, up to 3 | 3 | 1.2 | 1.8 |
| 3 | above 3, up to 5 | 5 | 2.0 | 3.0 |
| 5 | above 5, up to 8 | 8 | 3.2 | 4.8 |
| 8 | above 8, up to 12 | 12 | 4.8 | 7.2 |
| 13 | above 12, up to 15 | 15 | 6.0 | 9.0 |
| 21 | above 15, up to 20 | 20 | 8.0 | 12.0 |
| 34 | above 20, up to 40 | 40 | 16.0 | 24.0 |
| 55 | above 40, up to 60 | 60 | 24.0 | 36.0 |
| 89 | above 60, up to 80 | 80 | 32.0 | 48.0 |
| 144 | above 80, up to 100 | 100 | 40.0 | 60.0 |
| Value with no band | none | configuration gap: flagged, 0 MD until the SM adds a band | - | - |

These are the default bands; the SM can change them in Config (FR-5).

**BA / Dev split.** Dev MD is derived as the remainder so the two always add up to Total MD. Values are rounded to 0.1 MD.

```latex
\begin{aligned}
\text{BA MD} &= \text{Total MD} \times \text{BA\%} \\
\text{Dev MD} &= \text{Total MD} - \text{BA MD}
\end{aligned}
```

At 40 / 60, a 3 MD ticket gives BA 1.2 MD and Dev 1.8 MD (confirmed 19 Nov 2026).

**Capacity.** For resource r, with W working days in the sprint:

```latex
\begin{aligned}
\text{Gross} &= W \times N_{\text{resources}} \\
\text{Net}_r &= (W - \text{OfficeHolidays}_r - \text{Away}_r) \times (1 - \text{Ceremony\%}) \times \text{Availability}_r \\
\text{Net}_{\text{role}} &= \sum_{r \in \text{role}} \text{Net}_r
\end{aligned}
```

$\text{Away}_r$ is the person's days of Leave, Training and Office travel in the sprint, a half day counting 0.5 (v0.25; before v0.25 leave only).

Worked example: a sprint from 3 Aug to 21 Aug has 15 working days. With 5 resources, gross is 75 MD. One Luxembourg holiday leaves 14 days for each Luxembourg resource; Chennai resources keep 15. With an example ceremony % of 15%, a Luxembourg Dev at 80% availability with 2 days' leave nets (15 - 1 - 2) x 0.85 x 0.8 = 8.2 MD. A resource with role Both counts toward each role by the share the SM sets (default 50 / 50).

**Load and verdict.** Load for a resource is the sum of MD of the cards on their row. On the calendar a card is drawn in days, not MD (FR-23): Marc at 80% availability and 15% ceremonies does 0.68 MD a day, so a 7.2 MD card spans 10.6 days. Rounding happens once per row: Lorenzo's 8.4 MD at 0.85 MD a day takes 9.9 days and shows Done at the end of day 10.

| Verdict | Rule |
| --- | --- |
| Feasible | Dev load is at most Dev net, BA load is at most BA net, and no resource is above 100% |
| At risk | Role totals fit, but at least one resource is above 100% or a card sits on a leave/holiday day |
| Not feasible | Dev load is above Dev net, or BA load is above BA net |

### User Experience

All six screens are in the [screens folder](screens/), built with the sample Sprint 26 (4-22 Jan 2027, Squad Orion) whose numbers follow the Calculation Rules: [Config](screens/screen-0-config.png), [Sprint Tickets](screens/screen-1-sprint-tickets.png), [Resources & Leave](screens/screen-2-resources-leave.png), [Capacity Planning](screens/screen-3-capacity.png), [Planning Calendar](screens/screen-4-planning-calendar.png), [Published sprint page](screens/screen-5-published-page.png). Where a screen and this PRD disagree, the PRD wins. The JIRA Mapping tab and the backlog table (v0.11) have no screen yet; they are to be added to the canvas in the existing style, and the Config and Sprint Tickets screens redrawn.

- The tabs run in working order and are numbered from 0: 0 · Config, 1 · JIRA Mapping, 2 · Sprint Tickets, 3 · Resources & Leave, 4 · Capacity Planning, 5 · Planning Calendar. Tabs 2-5 are disabled until JIRA Mapping passes the connection test. Inputs are edited in Config, JIRA Mapping, Tab 2 (moves and missing values) and Tab 3; Tab 4 only shows the result.
- Config and JIRA Mapping show their settings as accordion sections with a one-line summary in each header (FR-41), so a saved config can be checked at a glance without scrolling through every field. 3 · Resources & Leave uses the same sections, with Resources and Leave open and Office holidays closed on arrival (v0.26). Tabs 2, 4 and 5 keep their cards as they are.
- The sprint table and the backlog table use the same columns, so a dragged ticket keeps its row as it moves; while dragging, the table it can be dropped on is outlined.
- Tab 5 follows the Bloompeak layout in the reference screenshot: sprint progress bar with Planned / Done / Target counts, resource rows with load / capacity badges (green within capacity, red above), ticket cards sized by days, Today and Sprint End markers.
- Dev and BA cards share the ticket key but differ by a small role tag (DEV / BA) and colour, so one ticket's two halves are easy to spot.
- Hovering a resource's badge shows the breakdown: working days, holidays, leave, availability, net, load.
- The verdict banner sits above the calendar and names the biggest gap (e.g. "BA overloaded by 3.2 MD; Gabriela +1.0, Lorenzo +2.2").
- Every number in Tabs 4-5 is in MD, labelled, with one decimal.
- The layout follows the width the planner is given, not the browser window's: inside Confluence a laptop leaves it far less room than the window. It is checked at a laptop inside Confluence (900px planner in a 1366px window), a 1024px laptop, a 768px tablet and 390px and 360px phones: nothing runs past the planner's edge, every tab label is whole and visible (one row while they fit, then three and two to a row), header controls never overlap, two-column cards become one column when a column would be narrower than 260px, and wide tables and the calendar scroll sideways inside their card instead of squeezing their columns. The page itself is never wider than the window on any tab. Inside table cells, a value and its unit ("100 %"), tags and column headers stay on one line, and the leave grid's cells are wide enough for Full day, Morning and Afternoon. On a tablet or phone, the name column of the Resources table and of the leave grid stays in view while the rest scrolls (v0.21).

### Edge Cases

| Scenario | Expected Behavior |
| --- | --- |
| Ticket has no Story Points | Flagged in Tab 2, 0 MD, card shown greyed in the Unassigned lane |
| SP value has no band (e.g. 13 with bands up to 8) | Flagged "SP outside bands"; 0 MD until a band is added |
| Ticket has a Dev but no BA | Dev card placed; BA card goes to Unassigned |
| Same person is Dev and BA on one ticket | Both cards on that person's row; load counts both |
| Resource on tickets but not in the team | Highlighted "not in team" in the sprint table (FR-37); added to Tab 3 with a "not in team" tag; SM confirms or removes |
| Resource has 0 net capacity (full leave) | Row shown hatched; any card dropped there makes the verdict At risk |
| Office holiday falls on a weekend | Rejected with a message; it does not reduce capacity |
| Sprint dates change in Jira after planning started | Reload shows the change; working days and capacity recalculate; cards beyond the new end move to Unassigned |
| One of the six left-out status names does not exist in the Jira planned against | Jira refuses the whole JQL (HTTP 400) and its reason is shown; no sprint tickets or backlog load. The list is fixed in the code, so a renamed status needs a code change |
| Team member saved before v0.21 (no role or location in JIRA Mapping) | Resources keeps and shows the plan's role and location; with none, the row says "Set in 1 · JIRA Mapping" and Capacity stays blocked until it is set there |
| Work assigned is more than net capacity (sprint, person or role) | Remaining reads "Over by x MD" in red where it happens; the sprint total can be fine while one role is over, which the role cards show |
| A sprint page published before v0.23 | Opens with its header, verdict and Load per person; Capacity, calendar and sprint tickets appear once the sprint is published again |
| Allocation typed as a decimal or outside 5-100 | Refused with "Must be a whole number from 5 to 100"; Add stays disabled |
| Ticket removed from the sprint in Jira | Reload lists it as removed; its cards are deleted from the plan |
| Ticket of the sprint moved to one of the left-out statuses (UAT, Ready for Deployment, Done, Closed, Cancelled, On Hold) in Jira after the plan was opened | Left out by the sprint JQL (FR-11), so Reload lists it as removed, as for a ticket taken out of the sprint; its cards are deleted and its MD no longer counts against capacity |
| Selected sprint becomes active | Plan turns read-only (FR-26) |
| Jira unreachable or token expired | Last loaded data stays visible with a banner and the time of last load; Reload is disabled |
| A board mapped to the team has no sprints (Kanban board: Jira answers HTTP 400, through Confluence not always as JSON) | That board is left out and named in a notice with Jira's own reason, never "Jira did not answer"; the sprints of the team's other boards are listed and New Sprint Planning can be used; the SM removes the board from the team in 1 · JIRA Mapping (FR-9) |
| Jira answers HTTP 400 to any other call | The message shows Jira's own reason (its error message, or the text it sent), not "Jira did not answer" |
| BA % + Dev % not 100 | Save blocked with the sum shown |
| Two SMs edit the same plan at once | Last save wins only after a warning that the plan changed since it was opened |
| A page titled "\<Sprint> - \<Squad>" already exists in the space but was not created by this plan | Publish stops and names the existing page; nothing is overwritten. The SM renames that page or confirms a suffix such as "(plan)" |
| Ceremony % not set in Config | Tab 4 and Tab 5 stay blocked with a message pointing to Config |
| Config saved before v0.14 with a ceremony % outside 10-20, or thresholds outside their limits (under-loaded 75-90, overloaded at most 110) | Ceremony opens empty (Tabs 4 and 5 blocked until a value is picked); a threshold outside the limits blocks the config Save with the limit named |
| Backlog empty although Jira has matching tickets | The JQL shown per board (FR-40) is pasted into Jira's issue search to find the cause: Team value, release or the board's own filter |
| Project key typed wrong, or the user lacks Browse Projects on it | Fetch from Jira says the key was not found or not browsable (Jira gives the same answer for both); issue types, releases, teams and boards stay empty |
| Project key edited after a fetch | Issue types, releases, teams and boards are marked stale; the config Save is blocked until Fetch from Jira runs again |
| Parent page "Sprint plans - \<Squad>" was renamed or moved | Publish finds it by its stored page ID, not its title; if it was deleted, Publish asks before creating a new parent |
| Plan saved before v0.7 holds a half day of leave | It loads as a Morning; leave totals and capacity do not change |
| Plan saved before v0.25 | Every day away it holds loads as Leave; totals and capacity do not change |
| A day already marked Training is clicked while Mark as is Leave | It becomes Leave, Full day; the cycle goes on in Leave from there (FR-30) |
| A person has a morning of Training and an afternoon of Leave on the same day | Not possible: a day holds one kind; the SM marks the whole day in one kind, or leaves the other half free |
| Contributor or Backup Assignee holds two or more people | Planned on the first name listed by default; the SM can pick another listed person from a dropdown in Tab 2 (FR-32) |
| SM changes a value Jira holds (FR-39) | The plan's value counts everywhere; the cell shows "changed in plan" with Jira's value struck through; the footer counts these values; "Jira value" undoes it |
| Jira's own value changes after the SM changed it in the plan | Jira wins on Reload: the plan's value is dropped, the cell shows "replaced by Jira" and the change list names it (FR-12) |
| A person Jira names on a ticket is outside the team | Offered in that ticket's dropdown; while planned on them the ticket is highlighted "not in team" (FR-37) |
| A planner file is missing on the page, or Confluence will not serve attachments as code | The page names the file, its address, the HTTP status, Content-Type and X-Content-Type-Options, and says whether to attach it or ask the Confluence admin |
| The settings block in the macro has a typo | The planner does not start; the message says the block is not valid JSON and what to check (a missing comma or quote, or a comma after the last item) |
| The user can view the planning page but may not add attachments | The config Save, the plan Save and Publish are disabled, with a note at the top saying why (FR-25) |
| This Confluence expects the XSRF header spelled "nocheck" rather than "no-check" | The write is retried once with the other spelling; the one that works is kept for the rest of the visit |
| Config changed and only the plan Save clicked | The plan Save saves the config first, then the plan; both survive a page reload |
| Config changes that fail a check when the plan Save is clicked | Neither file is written; the message points to Config or JIRA Mapping |
| Publish while Config has unsaved changes | Publish writes only the parent page ID to the saved config; the changes stay marked unsaved |
| No issue type toggled on, or no release chosen | The config Save is blocked with the reason shown (FR-3, FR-33) |
| The project has no release that is not released or archived | The Release dropdown is empty with a message; Sprint Tickets cannot open a plan until a release exists in Jira |
| The project has more than 2,000 open tickets with a Team value, or a sprint or backlog of more than 4,000 | Every ticket is read; the Team dropdown and both tables are complete (FR-46, v0.29) |
| The sprint or a board's backlog holds more tickets than Jira will page through (10,000 by default) | No part of it is used: no plan opens, or Reload keeps the last loaded data; the message gives the count read of Jira's count and points to the release and issue types in 1 · JIRA Mapping (FR-46) |
| The chosen release's date passes before it is released | It stays listed and chosen, marked "overdue"; nothing else changes (FR-33, v0.28) |
| An allocation would take a person above 100% across teams | Refused; the message names the person's other teams and allocations (FR-34) |
| A board is already mapped to another team | It is not offered for this team (FR-35) |
| A closed Config or JIRA Mapping section holds a value that blocks the config Save | Its header shows "Needs attention"; clicking Save opens it and scrolls to the first problem (FR-41) |
| The project key is edited in a closed-by-default layout | Project & Release is open on arrival, so the stale-key notice is in view; the other sections show "Needs attention" until Fetch from Jira runs again (FR-2, FR-41) |
| A section's summary is too long for the planner's width | It moves under the title and wraps; the header stays inside the planner (FR-41) |
| A config saved before v0.21 has a team member with no location | Team members shows "Needs attention"; the config Save is blocked with "Set a location for <name> in <team>" and opens Team members at that member; Remove or re-adding the member with a location clears it (FR-34, v0.26) |
| Office holidays in this sprint is closed and a one-off closure is added in Tab 3 | The section opens on Add so the new row is in view; its summary updates with the new count and days (FR-31, FR-41, v0.26) |
| A team has no board, or its boards have no future sprint | The team is not offered in Sprint Tickets, or the sprint list says there is no future sprint on its boards |
| A sprint ticket belongs to another release, or has none | Kept in the sprint table, counted, highlighted with the reason (FR-37) |
| A backlog ticket is already in another sprint | Listed in the backlog with that sprint's name (FR-36) |
| A team is renamed in Jira | Its ID does not change, so the JQL still finds its tickets; the new name shows after the next Fetch from Jira |
| Config saved before v0.16 (teams without Jira's ID) | The ID is taken from the automatic Fetch on page load and saved with the next config Save; until a fetch has given it, the name is used |
| A value set in the plan is changed in Jira, or a moved ticket's sprint is changed in Jira | Jira wins on Reload: the plan's value or move is dropped, shown as "replaced by Jira" and listed (FR-12) |
| Config saved before v0.11 (one board and one Team value) | Opens with that Team value as the only team, mapped to the saved board; no members and no release yet, so the config Save asks for a release first |
| Plan saved before v0.11 (no team stored) | Opens for the Team value of the old config; it keeps its tickets, resources, leave and cards |
| Jira hides or masks a team member's email | The member is left out of To and named under "No email from Jira"; Download and Copy still work (FR-44) |
| Jira gives no email for any team member, or the lookup fails | To is empty with a message; the email can still be downloaded or copied and addressed in the mail app (FR-44) |
| The browser refuses the clipboard (an older browser or a page without permission) | Copy email says so and selects the preview for copying by hand (FR-45) |
| The SM deletes every risk line | The email says "No open risks" (FR-43) |
| A new notice replaces the Publish success message before the email is made | Publish again: it updates the same page (FR-29) and offers the email again (FR-42) |

## Technical Considerations

The platform is settled: Confluence Data Center 10.2.14 and Jira Data Center, built the same way as the Release Impact Dashboard. A plain page cannot fetch Jira or calculate, so the planner runs as an HTML macro app inside the page.

### Constraints

- **Delivery pattern:** an HTML macro that runs the app's JavaScript, with its CSS, JS and data JSON held as attachments on the page. No plugin install, no Forge, no separate server.
- **Jira access:** through Confluence's application-link proxy to the linked Jira, the same route the Release Impact admin tool uses: the link is found from Confluence's list of linked Jira servers, so nothing is configured by hand. Calls run with the viewer's own Jira rights; no API token is stored. The proxy accepts either a relative path or Jira's full URL depending on the Confluence version; the tool tries the other form once and keeps the one that works.
- **Page structure:** one planning page per project (it holds the mapping of every team and one open plan), restricted to SM and PO (config, capacity inputs, plan), plus one read-only page per sprint created by Publish through the Confluence REST API (POST /rest/api/content, as the publishing user). Each sprint page carries the view macro and its own snapshot attachment; the viewer's CSS and JS sit on the parent page (see File Structure), and inherits the space's view permissions.
- **Storage = page attachments:** saving needs edit rights on the planning page. Concurrent saves by SM and PO overwrite each other unless the app checks the attachment version before writing (see Edge Cases).
- Jira permissions: Browse Projects on the project. No edit rights are needed; the tool never writes to Jira.
- Contributor, Backup Assignee and Story Points are custom fields on Data Center, and so is Team (confirmed custom field). Field IDs are mapped in JIRA Mapping (FR-4), never hard-coded. Team values are read from the project's tickets, because the Team field's own list holds every team in Jira.
- **Release Impact safeguards (21 Nov 2026):** the planner runs inside Confluence the way the Release Impact admin tool does:
  - every write sends the XSRF header `X-Atlassian-Token`, and on a 403 retries once with the other spelling (`no-check` / `nocheck`), since Atlassian documents both;
  - the loader reads the attachments' versions and adds `&v=<version>` to each file's address, so a replaced file is never served from the browser cache;
  - styles are scoped and reset as in the Release Impact `main.css`: every rule starts with the planner's root ID (`#scp-root`; `#scp-view` on sprint pages), a reset clears the page's styles from the root and every element inside it, and the planner's font is set with `!important` so the page's fonts never reach it. Page rules by element, class or ID, and `!important` font rules, do not change the planner. Two kinds of page rule still can, exactly as for Release Impact: a rule combining an ID, a class and an element (e.g. `#main-content .wiki-content th`), and other `!important` rules;
  - the user's Add Attachment permission is read from the page (`?expand=operations`) and disables saving when it is missing (FR-25).

### File Structure

The product is built only from plain HTML, CSS, JavaScript and JSON files: no outside libraries, no ES modules. It **ships as three files**, as the Release Impact admin tool does: the macro body `scp-macro.html`, `scp-planner.css` and `scp-planner.js`. The JavaScript is written and tested as eleven source files, each a self-contained block sharing one global namespace (`window.SCP`); `build.py` joins them in load order into `scp-planner.js` before each release (Release Impact is built the same way, by `build_confluence_macro.py`). The joined file runs exactly as the eleven did, and a test fails when the shipped file does not match the sources, so a forgotten build or a hand edit never reaches Confluence. Every file is neatly formatted and commented. A cross-page load (sprint page macro loading the parent page's files) was tested on the target Confluence on 19 Nov 2026.

**On the Confluence pages** (the first three are shipped; the rest the planner writes itself)

| Page | File | Holds |
| --- | --- | --- |
| Planning page (SM and PO only) | `scp-macro.html` | Pasted into the HTML macro (not an attachment): a settings block (`scp-settings`: `jiraServer`, and `page`, the page that holds `scp-planner.css` and `scp-planner.js`, blank = this page), one container, and the loader that loads the two files with their versions and explains either one that fails to load |
| Planning page | `scp-planner.css` | All styles for Config, JIRA Mapping and Tabs 2-5 |
| Planning page | `scp-planner.js` | All planner code, built by `build.py` from the source files below; never edited by hand |
| Planning page | `scp-config.json` | Config and JIRA Mapping: project key, issue types, release, field mapping, teams with Jira's ID of each, team members with allocation, team-board mapping, SP bands, split, ceremony %, thresholds, locations and holiday calendars, parent page ID per team |
| Planning page | `scp-plan.json` | The open plan: team and sprint, moves between sprint and backlog, values set in the plan, the JQL last sent to Jira with each board's count (FR-40), resources, leave, availability, dropdown choices, card positions, verdict |
| Parent page "Sprint plans - \<Squad>" (everyone) | Page body | One sentence naming the squad, written when Publish creates the page |
| Parent page "Sprint plans - \<Squad>" (everyone) | `scp-view.css`, `scp-view.js` | The read-only viewer, shared by every sprint page; written here by every Publish (its code travels in `scp-publish.js`), not per sprint page |
| Each sprint page (everyone) | Page body (not a file) | An HTML macro that Publish writes into the page's content: it loads `scp-view.css` and `scp-view.js` from the parent page |
| Each sprint page | `scp-snapshot.json` | That sprint's snapshot, without leave dates, availability % or per-person holidays |

`scp-config.json` and `scp-plan.json` are written by the config Save and the plan Save, and Publish updates them too (the parent page's ID on the first Publish; the published page, time and publisher on every Publish). The parent and sprint page files are written by Publish.

**Source files** (not shipped; joined into `scp-planner.js` by `build.py`, in this order)

| File | Holds |
| --- | --- |
| `scp-calc.js` | Calculation Rules only: SP to MD, BA/Dev split, capacity, card length in days, verdict. No DOM or network code, so it can be tested alone against this PRD's worked examples |
| `scp-jira.js` | Every Jira call through the application link (Integration Points) |
| `scp-store.js` | Reading and writing JSON attachments, with the attachment-version check for concurrent saves |
| `scp-tab-config.js`, `scp-tab-mapping.js`, `scp-tab-tickets.js`, `scp-tab-resources.js`, `scp-tab-capacity.js`, `scp-tab-calendar.js` | One file per tab |
| `scp-publish.js` | Creates or updates the sprint page and its snapshot (FR-29), and the summary email dialog, .eml and clipboard copy (FR-42 to FR-45) |
| `scp-app.js` | Start-up, tab switching, the plan Save (FR-25); last, so it starts everything |

The viewer files must never sit on the planning page: people outside SM and PO cannot download its attachments, so sprint pages would show nothing.

`scp-planner.css` and `scp-planner.js` may sit on another page named by `page` in the settings block, so several squads' planning pages can share one copy. `scp-config.json` and `scp-plan.json` always stay on the planning page itself.

### Integration Points

| Need | Endpoint (Data Center; Jira calls via the application-link proxy) |
| --- | --- |
| Which Jira is linked (Confluence) | `GET <ctx>/rest/jiraanywhere/1.0/servers` |
| Every Jira call (Confluence proxy) | `GET <ctx>/plugins/servlet/applinks/proxy?appId={linked server id}&path={Jira REST path}` |
| Test connection | `GET /rest/api/2/myself` |
| Fetch from Jira: project check, name and issue types | `GET /rest/api/2/project/{key}` (name, issueTypes; 404 when not found or not browsable) |
| Fetch from Jira: releases | `GET /rest/api/2/project/{key}/versions` (kept: `released` false and `archived` false, whatever the `releaseDate`, v0.28) |
| Fetch from Jira: boards for the project | `GET /rest/agile/1.0/board?projectKeyOrId={key}` |
| Fetch from Jira: Team values | `GET /rest/api/2/search?jql=project = {key} AND statusCategory != Done AND cf[{teamId}] is not EMPTY AND id > {last ID read} ORDER BY id ASC&fields=cf[{teamId}]`, paged by ticket ID to the last ticket, 1,000 asked per page and as many as Jira returns followed (FR-46); distinct values kept |
| Team members: user search | `GET /rest/api/2/user/search?username={typed text}` (matches username and display name) |
| Summary email: a member's address | `GET /rest/api/2/user?username={username}` (`emailAddress`; absent, hidden or masked by Jira's email visibility setting) (FR-44) |
| Sprint Tickets: future sprints of a team's boards | `GET /rest/agile/1.0/board/{boardId}/sprint?state=future`, for each mapped board, same sprint ID kept once |
| Backlog of a team's boards | `GET /rest/agile/1.0/board/{boardId}/issue?jql=issuetype in (...) AND {team} = ... AND fixVersion = {release} AND status not in ("UAT","Ready for Deployment","Done","Closed","Cancelled","On Hold")&fields=summary,issuetype,fixVersions,sprint,{dev},{ba},{sp},{team}`, for each mapped board, same ticket kept once |
| Fields for mapping, standard vs custom | `GET /rest/api/2/field` (`custom` flag and `schema`), loaded once the connection test passes |
| Sprint after Reload | `GET /rest/agile/1.0/sprint/{sprintId}` |
| Sprint tickets of chosen types and team | `GET /rest/agile/1.0/sprint/{sprintId}/issue?jql=issuetype in (...) AND {team} = ... AND status not in ("UAT","Ready for Deployment","Done","Closed","Cancelled","On Hold")&fields=summary,issuetype,fixVersions,{dev},{ba},{sp},{team}` |

Team: a custom field, mapped in JIRA Mapping by its ID. Its values are read from the project's backlog tickets; the team picked in Sprint Tickets filters the tickets, and its name is used in the published sprint page title.

### Data Requirements

- Planning page attachment (JSON): config, JIRA mapping (release, issue types, team members with allocation, team-board mapping), SP bands, split %, locations and holiday calendars, resources with role, location and availability, leave dates, card placements, verdict. The config also keeps the parent page's ID, and the plan the ID of its published sprint page, so Publish finds both after a rename or move.
- Sprint page attachment (JSON), one per published sprint: snapshot of tickets, cards, load and net capacity per resource, verdict. No leave dates, availability % or per-person holidays.
- Not stored: Jira ticket content beyond the fields listed; it is re-read on Reload.
- Leave dates are personal data (GDPR, Luxembourg). Any attachment is readable by everyone who can view its page, so leave data lives only on the restricted planning page. Leave is removed from the attachment once the sprint closes plus the retention period set by the data owner.

## Agent Execution Contract

This section applies when a coding agent or a vendor team builds from this PRD without the author present.

### Authoritative Sources

| Source | Path or link | Definitive for |
| --- | --- | --- |
| This PRD, Calculation Rules | This document | All MD, capacity and verdict formulas; wins over any other source |
| This PRD, Functional Requirements | This document | Behaviour and acceptance of each FR-n |
| Bloompeak reference | [Sprint Capacity Planner for Jira](https://bloompeak.atlassian.net/wiki/spaces/DOC/pages/2651619334/Sprint+Capacity+Planner+for+jira) + the reference screenshot | Look and interaction of Tab 5 only; never for formulas. The design canvas (User Experience) wins over Bloompeak for look |
| Jira REST / Agile API docs | Atlassian developer docs for the chosen platform | Endpoint shapes and field types |

### Do Not Touch

| Path or system | Reason it is off limits |
| --- | --- |
| Jira (every issue, field and sprint) | Read-only in v1; the plan never writes to Jira |
| Confluence page content outside the macro | The page may hold the team's own notes |
| Release Impact Dashboard pages and attachments | The planner reuses its pattern, not its files |

### Requirement Verification Map

| Requirement | How it is verified | Who verifies |
| --- | --- | --- |
| FR-1 | An authorised user sees their name and Tabs 2-5 open, with no link ID set anywhere; a user not yet authorised on the link, a Confluence with no Jira link and a blocked proxy each give their own message and keep Tabs 2-5 disabled | QA |
| FR-2 | Typing a key and clicking Fetch from Jira loads boards, teams, issue types and sprints that match Jira, sprint states included; an unknown key and a key without Browse Projects each give the "not found or no permission" message; editing the key after a fetch blocks the config Save until the next fetch | QA |
| FR-3 | Deselecting Bug removes Bug tickets from Tab 2 | Automated |
| FR-4 | A text field cannot be mapped to Contributor; a user picker can | Automated |
| FR-5 | Overlapping or descending bands are rejected; SP 2 with band (1,3\] yields 3 MD | Automated |
| FR-6 | 40 / 50 blocks save; 40 / 60 saves | Automated |
| FR-7 | Changing the overload threshold recolours row badges | QA |
| FR-8 | Config survives page reload; shows last editor and date | QA |
| FR-9 | Only future sprints appear; a second plan cannot open while one is open | QA |
| FR-10 | Header matches Jira sprint name, goal, dates; 3-21 Aug shows 15 working days | Automated |
| FR-11 | Columns and totals row match a hand-calculated fixture of 10 tickets | Automated |
| FR-12 | Changing SP and removing a ticket in Jira, then Reload, lists both changes | QA |
| FR-13 | Fixture tickets with missing SP / Dev / BA / unmapped SP are flagged and counted; a ticket with a Dev but no BA keeps its Dev MD on the Dev's row and puts its BA MD in Unassigned; a ticket with no SP shows 0 MD | Automated |
| FR-14 | Working-day count matches a calendar for 3 sprints incl. a month boundary | Automated |
| FR-15 | Every Dev and BA in the fixture appears once; role editable | QA |
| FR-16 | 15 days x 5 resources = 75 MD in the calculation; no Gross figure on Tab 4 (v0.22) | Automated |
| FR-17 | One Luxembourg holiday, 3 Luxembourg + 2 Chennai resources, 15 days = 72 MD; weekend date rejected | Automated |
| FR-18 | 15% ceremonies, 80%, 2 days leave, 1 holiday, 15 days = 8.2 MD (8.16) | Automated |
| FR-19 (v0.22) | Sample Sprint 26: Net 56.9 (Dev 33.5 · BA 23.4), Work assigned 48.0 with 1.2 not yet on a person, Remaining 8.9 (Dev 4.7 · BA 4.2); footer reads office holidays 2.0 · personal leave 3.5 · ceremonies 15% 10.4 · availability 2.2 MD with no minus sign; table columns Resource, Role, Location, Net MD, Work assigned, Remaining with Marc "Over by 2.0" in red; rows plus the Not-yet row add up to the total and the top card; role cards Dev 33.5 / 28.8 / 4.7 and BA 23.4 / 19.2 / 4.2; all six columns in view at 900px | Automated |
| FR-20 | Holidays and leave shaded; badges show load / net | PM |
| FR-21 | Each ticket yields one Dev and one BA card on the right rows; no-person cards in Unassigned | Automated |
| FR-22 | Drag Dev card to BA-only resource prompts; any drag updates loads within 1 second; a card dropped at day 3.3 starts at day 3.5; dropped onto another card, the later cards move right and no two cards overlap | QA |
| FR-23 | For a person at 0.68 MD a day (80% availability, 15% ceremonies), a 1.8 MD card spans 2.65 days while load counts 1.8; a row of 8.4 MD at 0.85 MD a day ends at 9.9 days and shows Done at the end of day 10; work beyond the sprint end shows in the After sprint end zone; a split card keeps its total MD | QA |
| FR-24 | Three fixtures produce Feasible, At risk and Not feasible respectively | Automated |
| FR-25 | Saved plan survives page reload; Jira history shows no change made by the tool | QA |
| FR-26 | Starting the sprint in Jira makes the plan read-only on next load | QA |

Added in v0.2:

| Requirement | How it is verified | Who verifies |
| --- | --- | --- |
| FR-27 | Two locations with different holiday dates each reduce only their own resources' capacity | Automated |
| FR-28 | A team member who is not SM or PO cannot open the planning page | QA |
| FR-29 | First Publish creates "\<Sprint> - \<Squad>" viewable by a non-team user; a second Publish updates it, no duplicate; its attachment has no leave type, availability % or note | QA |
| FR-29 (v0.23) | The published page shows, in order, verdict, Capacity (56.9 / 48.0 / 8.9, Marc over by 2.0, role cards), Load per person, the calendar and the sprint tickets; Marc's two days off are two "Away" blocks and Karthik's morning a half one, Pongal by name, no Full day / Morning / Afternoon anywhere; cards link to Jira; the sprint table lists the 10 tickets with flags and a value set in plan marked; a snapshot from before v0.23 opens with header, verdict and Load per person; at 390px the page is never wider than the screen | Automated |
| FR-34 (v0.23) | Allocation is a number field at 100; the arrows move by 5 and stop at 5 and 100; 0, 4, 120, 33.5 and -10 keep Add disabled with the rule shown; 33 is accepted and listed as 33%; the field is back at 100 after Add | Automated |

Added in v0.4:

| Requirement | How it is verified | Who verifies |
| --- | --- | --- |
| FR-18 / FR-30 (v0.25) | Mark as offers Leave, Training, Office travel with Leave chosen on arrival; with Training chosen a click gives "Training · Full day", then Morning, Afternoon, free; clicking that cell with Leave chosen gives Leave Full day; one day each of Leave and Training and a half day of Travel give a total of 2.5 with "leave 1 · training 1 · travel 0.5" and the same net MD as 2.5 days of leave; a plan saved before v0.25 shows its days as Leave with unchanged net | Automated |
| FR-20 / FR-29 (v0.25) | Tab 5 labels a Training day "Training" and a travel day "Travel"; the published calendar shows both as "Away"; the snapshot holds no kind of day away; the Tab 4 footer reads "leave, training & travel" and the published footer "time away" with the same MD | Automated |
| FR-30 | Clicking a day cycles free, Full day, Morning, Afternoon, free; a holiday day cannot be clicked; leave total and net MD update; 2 days' leave at 80% with 15% ceremonies shows 8.8 MD; a morning and an afternoon off each count 0.5 day; in Tab 5 a card runs through the morning of an afternoon off and stops at midday | QA |
| FR-31 | Pongal appears once for Chennai only, sourced from the location calendar; a one-off holiday shows as One-off and reduces only the chosen locations | QA |
| FR-19 (read-only) | Tab 4 has no editable field; its edit link opens Tab 3 | QA |
| FR-32 | A ticket with Contributor A and B is planned on A by default; picking B in the dropdown moves the Dev card to B and survives Reload; removing B from the field in Jira returns the ticket to A and Reload lists it; dragging the card to C in Tab 5 overrides the dropdown and Tab 2 shows C, moved in calendar | Automated |
| FR-25 (single save) | Change a dropdown in Tab 2, leave in Tab 3 and a card in Tab 5, click the plan Save once, reload: all three changes are kept; leaving with unsaved changes asks for confirmation | QA |
| FR-25 (read-only user) | A user who may view but not add attachments sees the note, and the config Save, the plan Save and Publish disabled; when Confluence does not report permissions, the buttons stay enabled | Automated |
| Release Impact safeguards | Against a Confluence that wants "nocheck", the plan Save and Publish succeed after one retry; each file's address carries its attachment version; with the planner inside `#main-content.wiki-content`, page rules by element, class and ID and `!important` font rules leave the planner and the sprint page unchanged; a missing file, a refused file and a settings typo each show their message; no browser pop-up appears in any test | Automated |

Added in v0.11 (replacing the earlier rows for FR-2, FR-3, FR-9, FR-11 and FR-12 where they differ):

| Requirement | How it is verified | Who verifies |
| --- | --- | --- |
| Config (v0.11) | Config shows only Story Points to Man-days, Team rules and Locations & office holidays, and can be edited before the connection test | QA |
| FR-2 (v0.11) | Fetch from Jira fills project name, issue types, releases, teams and boards that match Jira; there is no board or team selector on the card; an unknown key gives the "not found or no permission" message; editing the key blocks the config Save until the next fetch | QA |
| FR-3 (v0.11) | Issue types show as toggles, three to a row; with all off, the config Save is blocked with the reason; deselecting Bug removes Bug tickets from both tables | Automated |
| FR-33 (v0.28) | Fixture versions: released, archived, overdue, future-dated and undated; the overdue, future-dated and undated appear, oldest first and undated last, the overdue one reading "overdue"; no release chosen blocks the config Save | Automated |
| FR-46 (v0.29) | A mock project with 2,500 open tickets whose last Team value appears only after ticket 2,000: the Team dropdown lists it and the search JQL pages with `id >` and `ORDER BY id ASC`; while it reads, "Reading tickets from Jira… n of 2,5xx" shows and is gone after; a sprint of 4,200 tickets is read whole; a mock that stops paging at 300 of 450 fails the list with "after 300 of 450 tickets" and the release / issue types hint, and New Sprint Planning opens no plan | Automated |
| FR-34 | Team list equals the distinct Team values on the fixture's backlog tickets, not the field's full list; typing part of a username or a name lists matching users; 50% in team A then 75% in team B is refused naming team A; 50% + 50% is accepted | Automated |
| FR-35 | A board mapped to team A is not offered for team B; a team with no board is not offered in Sprint Tickets | Automated |
| FR-9 (v0.11) | Only future sprints of the chosen team's boards appear, a sprint shared by two boards once; an active sprint never appears | Automated |
| FR-11 (v0.11) | Sprint table columns include Release; KPI cards and totals match a hand-calculated fixture | Automated |
| FR-36 | Backlog lists the fixture's tickets of the chosen types, team and release that are not done and not in the sprint; a ticket in another sprint shows that sprint; a ticket with no release is not listed | Automated |
| FR-37 | A sprint ticket of another release and one with no release are highlighted with the reason and still counted; a ticket whose planned Contributor is not a team member is highlighted "not in team", and the highlight clears once a member is set in the plan | Automated |
| FR-38 | Dragging a ticket to the backlog removes its cards and load; dragging it back restores them; the plan Save and page reload keep the move; Jira history shows no change | QA |
| FR-39 | A ticket with no SP filled as 5 in the plan shows 8 MD and loses its flag; the value survives the plan Save and Reload | Automated |
| FR-39 (v0.12) | Changing NWD-412's Contributor from Lorenzo to Priya shows "changed in plan" with Lorenzo struck through, moves the Dev MD to Priya in Resources and the calendar, and adds 1 to the footer count; "Jira value" restores Lorenzo; person lists offer the team's members plus the people on the ticket; backlog rows have no pickers | Automated |
| FR-12 (v0.11) | A value set in the plan stays on Reload while Jira is unchanged; after Jira sets a different value, Reload shows the Jira value marked "replaced by Jira" and lists it | Automated |
| FR-15 / FR-18 (v0.11) | A team member with no ticket appears in Resources; a member at 50% allocation starts at 50% availability and cannot be raised above it | Automated |
| FR-29 (v0.11) | Publishing plans of two teams creates two parent pages, each titled with its team | QA |

Added in v0.14 (FR-7 row as revised in v0.15):

| Requirement | How it is verified | Who verifies |
| --- | --- | --- |
| FR-7 (v0.15) | Ceremony % is a spin field from 10 to 20 in steps of 1, its arrows stop at 10 and 20; a typed 25, 9 or 12.5 is not counted and blocks the config Save with the rule; a saved 25 opens empty; under-loaded 70 or 95, or overloaded 120, blocks the config Save naming the limit; under-loaded 75 and 90 and overloaded 110 save | Automated |
| User Experience (v0.18) | At the five widths above, on every tab: no element past the planner's edge outside the scrolling tables and calendar, every tab whole and visible, no overlapping header controls; Config is one column at 900px and two at 1366px | Automated |
| FR-8 / FR-25 / FR-29 (v0.17) | A Config change shows "Unsaved config changes" on Config, JIRA Mapping and beside the plan Save; the plan Save then writes both files and a reload keeps the change; with an under-loaded of 70 the plan Save writes neither; Publish with an unsaved ceremony % writes the parent ID but not the ceremony; leaving with unsaved config asks; Fetch-filled team IDs alone are not unsaved | Automated |
| FR-9 (v0.19) | Squad Vega mapped to the Payments board and a Kanban board that answers HTTP 400 as text: Vega 13 is listed, the notice names the Kanban board with "does not support sprints" and not "did not answer", New Sprint Planning is enabled once Vega 13 is picked | Automated |
| Save label (v0.19) | On Config, JIRA Mapping and Tabs 2-5 the save button reads "Save"; no "Save plan" or "Save config" text is on screen | Automated |
| FR-34 (v0.16) | After Fetch from Jira each mapped team carries Jira's ID and the config Save stores it; sprint and backlog JQL read `cf[<team field>] = <ID>`; a team Jira gave no ID is filtered by its name in quotes | Automated |
| FR-11 / FR-36 (v0.21) | A UAT ticket of the sprint is not in the sprint table and an In Review ticket is; the sprint and backlog JQL each end with the six-status `status not in (...)` once and hold no statusCategory | Automated |
| FR-34 (v0.21) | Role offers Dev, BA, Both; Add is disabled until a location is chosen; the member row shows "BA · Chennai"; role and location are kept by Save and a page reload; adding the same person again updates them | Automated |
| FR-15 (v0.21) | A mapped member's role and location show as text from JIRA Mapping with no dropdown; a change in JIRA Mapping shows in Resources and in the plan; a ticket-only person keeps both dropdowns; a member saved before v0.21 with no location is pointed to JIRA Mapping | Automated |
| User Experience (v0.21) | At the five widths, on every tab, the page is never wider than the window; at 850px the Resources cells ("100 %", tags) stay on one line | Automated |
| FR-41 (v0.24) | Config opens with Team rules and Locations open and Story Points to Man-days closed; JIRA Mapping with Project & Release open and the rest closed; with no saved config every section is open; each header toggles by click, Enter and Space and reports open or closed; two sections can be open at once; each summary matches the values on screen; with ceremony % 25 typed and Team rules closed, its header shows "Needs attention" and Save opens it at the ceremony field and saves nothing; Add location opens Locations; the Jira connection card has no toggle; JIRA Mapping shows "Project & Release" and no "Project & team"; at the five widths no header runs past the planner's edge | Automated |
| FR-41 (v0.26) | Resources & Leave opens with Resources and Leave open and Office holidays closed; the three summaries read as in FR-41; Resources shows "Needs attention" for a person with no role or location; state kept across tab switches | Automated |
| FR-34 (v0.26) | A config with a member with no location: config Save blocked with the member and team named, Team members opened at that member | Automated |
| FR-42 / FR-43 (v0.27) | After Publish the success message shows Email summary; the dialog opens with the risks of a plan whose Dev is over by 3.2 MD and with 2 people above 100% as "Dev work is 3.2 MD over Dev capacity" and "2 people are planned above their capacity"; a fourth line cannot be added; an edited line is what the .eml holds; with every line deleted the email says "No open risks" | Automated |
| FR-44 (v0.27) | With three members, one with an email, one masked ("ana at example dot com") and one with none, To holds only the first and the other two are named under "No email from Jira"; Copy addresses copies the To line | Automated |
| FR-45 (v0.27) | The .eml has To, the subject, X-Unsent, an HTML and a plain-text part; the body holds the verdict, Net capacity, Work assigned, Remaining, the risks and the published page link, and no leave, availability, ticket key or person's name; the HTML is one 600px table with inline styles; it opens as a new email in Outlook desktop and pastes styled into Outlook on the web | Automated + QA |
| FR-40 | After Reload, the sprint JQL names the sprint and starts with `sprint = <ID>` and holds the six-status filter; the backlog shows one JQL line per mapped board with that board's ticket count; the JQL holds the chosen issue types, the team, the release ID and the six-status filter; before the backlog is fetched no backlog JQL shows | Automated |

### Stop and Escalate

| Condition | Escalate to |
| --- | --- |
| The application-link proxy blocks an endpoint the planner needs | Shripathi + Confluence admin |
| A formula result disagrees with the worked examples here | Shripathi (PM) |
| The Team field is neither standard nor a usable custom field | Jira admin |
| Any need for an API token, plugin or server outside the HTML macro | Shripathi + IT security |
| Leave data would be visible to anyone beyond SM and PO | Shripathi + data protection officer |
| The linked Jira refuses user search or the Team value query through the application link | Shripathi + Jira admin |

## Dependencies & Risks

### Dependencies

| Dependency | Owner | Status | Impact if Delayed |
| --- | --- | --- | --- |
| HTML macro with script execution on the target space | Confluence admin | In place (Release Impact uses it) | No delivery path inside Confluence |
| Confluence-Jira application link authorised for planner users | Confluence admin | In place (Release Impact readiness uses it) | No Jira data |
| Team field identified (standard or custom) and filled on tickets | Shripathi, Jira admin | Custom field confirmed; filling open | Tickets cannot be filtered by team; a team with no open ticket does not appear in JIRA Mapping |
| Every planned ticket carries a release (fixVersion) | SMs | Open | Tickets with no release are left out of the backlog and highlighted in the sprint |
| Contributor and Backup Assignee filled consistently | SMs | Assumed | Tab 2 shows empty Dev/BA; plan is meaningless |
| Location of every team member and each location's holiday list | Pilot SM | Open | Net capacity is wrong |
| Pilot team and SM available for 3 sprints | Shripathi | Open | No baseline, no proof of metrics |
| SM and PO can create pages in the space | Confluence admin | Confirmed 19 Nov 2026 | Publish cannot create sprint pages |
| SM and PO allowed to insert the HTML macro on new pages | Confluence admin | Confirmed 19 Nov 2026 | Sprint page is created but shows nothing |

### Risks

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Confluence admins disable scripts in HTML macros (security hardening) | L | H | Release Impact depends on the same; agree a standing exception with the admin |
| Leave dates reach people beyond SM and PO through the page attachment | M | H | Leave only on the restricted planning page; the view page gets a snapshot without it (FR-28, FR-29) |
| The real Confluence differs from the test one (header spelling, attachment serving, page styles) | M | H | Release Impact safeguards (Constraints) with a message for each failure; the first real Save and Publish on the pilot page are the check |
| Story Points not filled before planning, so MD is understated | H | M | FR-13 flags and counts them; verdict shows "n tickets unestimated" |
| SP-to-MD bands treated as truth, hiding estimate quality | M | M | Show bands on every page; review them after each pilot sprint against actuals |
| A flat 40 / 60 split misfits some tickets (pure Dev bugs, analysis spikes) | H | M | v1.1: per-ticket split override; until then SM moves cards manually |
| Plan and Jira drift, since reassignments, moves and values set or changed in the plan are not written back | H | M | Each is marked in the tables ("moved in plan", "set in plan", "changed in plan" with Jira's value struck through) and the footer counts changed values; SM updates Jira by hand after planning; Jira wins on Reload; write-back in the next MVP |
| SMs keep their spreadsheet in parallel | M | M | Pilot with one SM; drop the spreadsheet from sprint 2 by agreement |
| A large project makes Fetch from Jira and Reload slow, since every ticket is now read (FR-46) | L | M | The Team values read the Team field only, 1,000 per page (about 2 calls for 1,700 open tickets); progress is shown; the sprint and backlog are already narrowed by team, release and issue types; a filter is added only if users find it slow |

## Timeline & Milestones

&#91;embedded content: delivery roadmap · 5 phases, 3 gates\]

The platform is settled, so Gate 1 is now about data: the Team field mapped and every team member's location and holiday calendar collected. Durations are estimates for one developer plus the SM; they become dates at kick-off. Baseline measurement starts in week 1 so the pilot has something to compare against.

## Open Questions

No questions open at v0.29. New ones from the pilot SM or the Confluence admin go here.

### Resolved on 10 Dec 2026

| Question | Decision |
| --- | --- |
| What happens when a project has more tickets than the planner read? | Every ticket is read, with no new filter, since team, release and issue types already narrow the lists; only Jira's own paging limit stops a list, and then the message says what narrows it. A filter is reconsidered only if users find loading slow (FR-46, v0.29) |
| Are overdue releases offered? | Yes (v0.28): a release that slipped past its date is still the one being planned; it is listed first and marked "overdue" (FR-33). Replaces the 7 Dec decision |
| Where does the summary email start? | From the Publish success message only, since the published page's link exists only after Publish (FR-42, v0.27) |
| Who is in To? | The team's members, with the address Jira gives; anyone Jira hides is named in the dialog; management is added in the mail app (FR-44, v0.27) |
| Are risks typed or generated? | Generated from the plan, at most three, shown for the SM to change before the email is made (FR-43, v0.27) |
| Do Training and Office travel cut capacity like leave? | Yes, the same way: a full day gives no capacity, a half day gives half a day for the remaining half (FR-18, v0.25) |
| How are Training and Office travel shown? | By kind on the planning page (Tab 3 grid and Tab 5 calendar: Training, Travel); as a neutral "Away" on the published page, like leave (FR-20, FR-29, v0.25) |
| Does the Jira connection card become a fifth accordion section? | No: it stays at the top of JIRA Mapping, always shown, because it decides whether Tabs 2-5 open and shows who is connected (FR-41) |
| Which sections are open on arrival? | Config: Team rules and Locations open, Story Points to Man-days closed. JIRA Mapping: Project & Release open, the rest closed. Every section open while no config is saved (FR-41) |
| Does a team member with no location block the config Save? | Yes (v0.26): the member is named and Team members opens at them; before v0.26 it only showed "Needs attention" |

### Resolved on 8 Dec 2026

| Question | Decision |
| --- | --- |
| One JSON file instead of scp-config.json and scp-plan.json? | No: kept as two, so the SM's plan saves and the PO's config saves never conflict. The lost-value problem came from config changes not being saved: Save plan now saves unsaved config changes first, Publish no longer writes unsaved config, and unsaved config changes are shown (v0.17) |
| Can a value Jira already holds be changed in the plan? | Yes: Contributor, Backup Assignee and Story Points are editable on every sprint row, marked "changed in plan" with Jira's value struck through (FR-39) |
| What does Publish put on the team page? | Verdict, Capacity, Load per person, the Planning calendar and the sprint tickets, in that order (FR-29, v0.23) |
| How is leave shown on the published calendar? | As a neutral "Away" block, full or half day, with no reason; office holidays keep their name. Leave types, availability % and notes stay on the planning page (FR-28, FR-29, v0.23) |
| How is the allocation entered? | A number field, default 100, arrows step 5, from 5 to 100; any whole number in that range can be typed (FR-34, v0.23) |
| Why does Tab 4 no longer show Gross capacity and the deductions as tiles? | Readers asked why Gross differs from Net; the tab now answers what is assigned and what is left out of Net. The deductions are listed once in a footer as already excluded, without minus signs, so they are not subtracted twice (FR-19, v0.22) |
| What counts as Work assigned? | Every ticket in the sprint, including work not yet on a person (shown in its own row and in the note), so Remaining never looks larger than it is (FR-19, v0.22) |
| Which statuses are left out of the sprint and the backlog? | UAT, Ready for Deployment, Done, Closed, Cancelled and On Hold, by name in a fixed list (v0.21), replacing statusCategory != Done in both JQLs; the Team list in JIRA Mapping still uses statusCategory != Done |
| Where are a team member's role and location set? | In JIRA Mapping with the member, location required; Resources shows them for members and keeps the dropdowns for people only on tickets or added there (FR-34, FR-15, v0.21) |
| Why keep Availability % in Resources when JIRA Mapping has the allocation? | Allocation is the standing share of a person for the team; availability is this sprint only (a support rota, part-time week) and can only go down from the allocation, so a one-sprint cut does not change the mapping or the 100% check (FR-18) |
| Should Done tickets show in the sprint table? | No: the sprint JQL adds statusCategory != Done, as the backlog JQL already did; a ticket done after the plan was opened shows as removed on Reload (FR-11, v0.20) |
| What the save buttons are called | "Save" everywhere in the planner, on Config and JIRA Mapping as on Tabs 2-5 (v0.19) |
| A team's board has no sprints, so its sprints could not load and New Sprint Planning stayed disabled | The board is left out with a notice naming it and Jira's reason; the team's other boards' sprints load (FR-9, v0.19) |
| Who can be picked | The team's members plus the people Jira names on the ticket (FR-39) |
| A person picked from the ticket who is outside the team | Highlighted "not in team" while the ticket is planned on them (FR-37) |

### Resolved on 7 Dec 2026

| Question | Decision |
| --- | --- |
| Can two teams' plans be open on the same page at once? | No: one open plan per page, as before (FR-9) |
| Releases with no release date | Listed in the Release dropdown (FR-33) |
| Done tickets in the backlog | Left out (FR-36) |
| Can availability be raised above the team allocation? | No; it starts at the allocation and can only be lowered (FR-18) |
| Release column | Added to the sprint and backlog tables, so the release highlight has something to point at (FR-11, FR-36) |
| Where Jira settings live | A new JIRA Mapping tab between Config and Sprint Tickets holds Jira connection, Project & team, Field mapping, Team members and Team & board mapping; Config keeps Story Points to Man-days, Team rules and Locations & office holidays |
| Project & team card | Project key and Fetch from Jira only; Board and Team (Squad) selectors removed |
| Releases | One release per plan, required; unreleased releases only, overdue ones left out (replaced on 10 Dec 2026, v0.28: overdue ones are listed) |
| Team values | Distinct values on the project's backlog tickets, because the Team field lists every team in Jira |
| Team members | Picked by Jira user search on username or name; allocation 25 / 50 / 75 / 100%, at most 100% per person across teams; allocation feeds the person's availability |
| Boards | Several boards per team; a board belongs to one team |
| Sprints | Only future sprints of the team's boards; the SM picks one; active sprints never shown |
| Backlog | The team's boards' tickets of the chosen types, team and release; a ticket in another sprint shows that sprint |
| Tickets with no release | Not in the backlog; in the sprint table they stay, counted and highlighted |
| People outside the team | Only team members can be picked in the plan; a sprint ticket on someone outside the team is highlighted |
| Values and moves set in the plan | Kept in the plan only; Jira wins on Reload once Jira's value changes; write-back to Jira in the next MVP |
| Team rules | One set for every team on the page |
| Fields | Developer = Contributor; BA = Backup Assignee |

### Resolved on 19 Nov 2026

| Question | Decision |
| --- | --- |
| Cloud or Data Center | Data Center (Confluence 10.2.14), built like the Release Impact Dashboard: HTML macro, page attachments, Jira through the application link |
| BA / Dev split | 40 / 60: a 3 MD ticket is 1.2 BA + 1.8 Dev |
| Scope of "one sprint at a time" | One open plan per page, one page per team |
| Push to Jira in v1 | No; the plan stays in Confluence |
| Location calendars | Yes; each user has a location, each location its holiday calendar |
| Who edits and sees leave | SM and PO only |
| SP to MD within a band | Always the band's upper bound (5 SP in 5-8 MD = 8 MD) |
| SP with no band | SM configures bands up to 144 SP; a value with no band is a configuration gap, flagged at 0 MD |
| Ceremonies and support duty | Option B: team ceremony % set once in Config; support duty and part-time in each person's availability % |
| Team field | Custom field, mapped by ID |
| Team visibility | Publish creates a new page per sprint, "\<Sprint name> - \<Squad name>", viewable by everyone, without leave detail |
| Page creation rights | SM and PO have create-page rights in the space |
| Who can see sprint pages | Everyone with view rights on the space; accepted |
| HTML macro on new pages | SM and PO can add the HTML macro, so Publish can create working sprint pages |
| Where sprint pages live | Under one parent page per squad, "Sprint plans - \<Squad name>", created on first Publish |
| Project selection (19 Nov 2026, v0.6) | Project key is a text field with a Fetch from Jira button beside it; Test connection checks the link and the user only. A project list was dropped: it is slow on a large Jira and the key is set once |
| Jira link ID (19 Nov 2026, v0.6) | Not stored or typed: found from Confluence's list of linked Jira servers, as in the Release Impact admin tool |
| Where resources, leave and holidays are edited | New Tab 2 Resources & Leave between Sprint Tickets and Capacity; yearly location calendars stay in Config; Capacity becomes read-only |
| Ticket with a Dev but no BA (or the reverse) | Follow the Edge Cases table: the named half is planned with its MD, the missing half goes to Unassigned; only a ticket with no SP is 0 MD |
| Viewer files on the parent page (20 Nov 2026, v0.8) | Publish writes scp-view.css and scp-view.js to "Sprint plans - \<Squad>" on every Publish; no manual step, and they never sit on the planning page |
| Half-day leave (20 Nov 2026, v0.7) | A half day is the morning or the afternoon, chosen in the leave grid; both count 0.5 day, and Tab 4 blocks only the half that is off. "Afternoon" rather than "evening": it is the second half of the working day |
| Confluence safeguards (21 Nov 2026, v0.9) | Built as the Release Impact admin tool: settings block in the macro, file versions in addresses, load errors explained, both XSRF header spellings, styles scoped under the root ID with a reset, in-page dialogs, saving disabled without Add Attachment permission. Kept on purpose: "save anyway" after a conflict (US-20 asks for a warning, not a refusal). The separate files kept here were later joined for shipping (v0.10) |
| Shipped files (21 Nov 2026, v0.10) | Three files, as the Release Impact admin tool: `scp-macro.html`, `scp-planner.css`, `scp-planner.js`. The JavaScript stays in ten source files and `build.py` joins them before each release; a test checks the shipped file matches the sources. Merging the sources into one file for good was rejected: every later change would sit in one 5,000-line file |
| Card length on the calendar | Days the work takes at the person's net daily rate, not MD, so overload shows as cards running past the sprint end; cards are exact, only each row's finish is rounded up to half a day |

## Appendix

### Related Documents

- Reference product: [Sprint Capacity Planner for Jira (Bloompeak)](https://bloompeak.atlassian.net/wiki/spaces/DOC/pages/2651619334/Sprint+Capacity+Planner+for+jira)
- Reference screenshot of the Bloompeak capacity calendar (supplied with the brief)
- Problem Statement - add link
- [Design Specs: screen designs of all five tabs and the published page](screens/)
- Technical Design (after platform decision) - add link

### Glossary

| Term | Meaning |
| --- | --- |
| MD | Man-day, one person working one working day |
| Contributor (Dev) | Jira field naming the developer on the ticket |
| Backup Assignee (BA) | Jira field naming the business analyst on the ticket |
| Gross capacity | Working days x resources, before any deduction |
| Net capacity | Capacity after office holidays, days away (leave, training, office travel) and availability % |
| SM / PO | Scrum Master / Product Owner |
| Allocation | Share of a person's time given to one team (25, 50, 75 or 100%); a person's allocations add up to at most 100% |
| Backlog (in this tool) | Tickets on the team's boards for the chosen types, team and release, not in one of the six left-out statuses and not in the planned sprint |
| Release | Jira fix version; one is chosen per plan |

### Revision History

| Version | Date | Author | Changes |
| --- | --- | --- | --- |
| 0.29 | 2026-12-10 | Shripathi Raman Radhakrishnan | New FR-46: the Team values, the sprint and each board's backlog are read to the end (no 2,000 / 4,000 cap), Team values paged by ticket ID, "Reading tickets from Jira… n of N" while reading, and a list Jira stops paging is not used and the message points to release and issue types; Integration Points, two Edge Cases, one verification row, one resolved decision and one risk |
| 0.28 | 2026-12-10 | Shripathi Raman Radhakrishnan | FR-33 lists overdue releases (marked "overdue", oldest first) instead of leaving them out (replaces the 7 Dec decision); Integration Points, two Edge Cases, one verification row and one resolved decision |
| 0.27 | 2026-12-10 | Shripathi Raman Radhakrishnan | New FR-42 to FR-45: after Publish, an Email summary dialog with up to three risks generated from the plan and editable by the SM, To from the team members' Jira emails (hidden ones named), Download .eml and Copy email of an executive summary (verdict, net capacity, work assigned, remaining, risks, link to the published page) in an Outlook-safe 600px layout; Target Users, User Story US-18, scope, Integration Points, File Structure, five Edge Cases, three verification rows and three resolved decisions (approved 2026-12-10) |
| 0.26 | 2026-12-10 | Shripathi Raman Radhakrishnan | FR-41 extended to 3 · Resources & Leave: Resources, Leave and Office holidays in this sprint as sections, Resources and Leave open and Office holidays closed on arrival, with summaries and "Needs attention" on Resources; FR-34 a member with no location blocks the config Save; UX bullet, two Edge Cases, two verification rows, one resolved decision (approved 2026-12-10) |
| 0.25 | 2026-12-10 | Shripathi Raman Radhakrishnan | Days away come in three kinds, Leave, Training and Office travel, each full day or morning or afternoon, all cutting capacity the same way (FR-18, Calculation Rules Away); FR-30 Mark as choice above the leave grid, kind colour and label, totals split by kind; FR-20 Tab 5 labels Training and Travel; FR-29 published page shows all three as "Away" and leaves the kind out of the snapshot; FR-19 footer "leave, training & travel"; three Edge Cases, two verification rows, two resolved decisions (approved 2026-12-10) |
| 0.24 | 2026-12-10 | Shripathi Raman Radhakrishnan | New FR-41: Config and JIRA Mapping show their settings as accordion sections with a one-line summary per header, several open at once, set sections open on arrival, and "Needs attention" plus auto-open on Save so no blocking problem is hidden; Config sections ordered Team rules, Locations & office holidays, Story Points to Man-days; JIRA Mapping keeps the Jira connection card at the top and orders Project & Release (renamed from Project & team), Field mapping, Team members, Team & board mapping; User Story US-17, User Experience, three Edge Cases, a verification row and two resolved decisions (approved 2026-12-10) |
| 0.23 | 2026-12-08 | Shripathi Raman Radhakrishnan | FR-29 the published page adds Capacity (as Tab 4), the read-only Planning calendar with every leave as a neutral "Away" block and office holidays by name, and the sprint tickets of Tab 2 with the plan's markers, after the verdict and around Load per person; older snapshots still open; FR-28 updated to match; FR-34 allocation is a number field (default 100, arrows step 5, 5-100, any whole number); Target Users, Edge Cases, verification rows and resolved questions |
| 0.22 | 2026-12-08 | Shripathi Raman Radhakrishnan | Tab 4 Capacity Planning reworked at the reviewer's request: top card Net capacity, Work assigned (all sprint tickets) and Remaining capacity (Over by in red), footer of what net already excludes without minus signs, no Gross tile (FR-16, FR-19); table Resource, Role, Location, Net MD, Work assigned, Remaining with a Not-yet-on-a-person row; role cards Net, Assigned, Remaining; Solution Summary, Edge Case and verification rows updated |
| 0.21 | 2026-12-08 | Shripathi Raman Radhakrishnan | FR-34 a team member is added with a role (Dev, BA, Both) and a required location, listed with them; FR-15 Resources shows a member's role and location from JIRA Mapping, read-only, and keeps the dropdowns for others; FR-11, FR-36 and Integration Points: sprint and backlog JQL leave out status UAT, Ready for Deployment, Done, Closed, Cancelled and On Hold instead of statusCategory != Done; User Experience: page never wider than the window, cells on one line, leave labels in full, name column in view on tablet and phone; Edge Cases and verification rows for each |
| 0.20 | 2026-12-08 | Shripathi Raman Radhakrishnan | FR-11 the sprint table leaves out Done tickets: the sprint JQL adds `statusCategory != Done` (Integration Points); Edge Case for a ticket done after the plan was opened (listed as removed on Reload); verification rows for FR-11 and FR-40 |
| 0.19 | 2026-12-08 | Shripathi Raman Radhakrishnan | Every save button reads "Save" (FR-8, FR-25; called the config Save and the plan Save in the text); FR-9 each board's sprints read on its own, a board with no sprints (Kanban, HTTP 400) left out and named with Jira's reason while the team's other boards still give sprints; Edge Cases for that board and for any HTTP 400 showing Jira's reason; verification rows for both |
| 0.18 | 2026-12-08 | Shripathi Raman Radhakrishnan | User Experience: layout follows the planner's own width (laptop inside Confluence, tablet, phone), with the widths it is checked at; verification row (approved 2026-12-08) |
| 0.17 | 2026-12-08 | Shripathi Raman Radhakrishnan | FR-8 unsaved Config / JIRA Mapping changes shown beside Save config and Save plan; FR-25 Save plan saves unsaved config changes first and saves nothing if they fail, leaving the page asks for unsaved config too; FR-29 Publish writes only the parent page ID on top of the saved config; three edge cases, a verification row, resolved decision to keep two JSON files (approved 2026-12-08) |
| 0.16 | 2026-12-08 | Shripathi Raman Radhakrishnan | FR-34 each team keeps Jira's ID of its Team value, saved in the config, and every JQL filters the Team field by that ID rather than the name; File Structure, two edge cases and a verification row (approved 2026-12-08) |
| 0.15 | 2026-12-08 | Shripathi Raman Radhakrishnan | FR-7 ceremony % entered in a spin field (whole steps, 10-20) instead of a dropdown, a typed value outside the rule blocks Save config; under-loaded threshold from 75% to 90%; edge case and verification row aligned (approved 2026-12-08) |
| 0.14 | 2026-12-08 | Shripathi Raman Radhakrishnan | FR-7 ceremony % picked from whole numbers 10-20 only; under-loaded threshold at least 75%, overloaded at most 110%; new FR-40 the JQL sent to Jira shown under the sprint and backlog tables, per board with its ticket count; two edge cases; verification rows (approved 2026-12-08) |
| 0.13 | 2026-12-08 | Shripathi Raman Radhakrishnan | Tabs numbered from 0: 0 · Config, 1 · JIRA Mapping, 2 · Sprint Tickets, 3 · Resources & Leave, 4 · Capacity Planning, 5 · Planning Calendar; Capacity tab renamed Capacity Planning; Tab references renumbered (Tabs 1-4 are now Tabs 2-5) |
| 0.12 | 2026-12-08 | Shripathi Raman Radhakrishnan | FR-39 every sprint row's Contributor, Backup Assignee and SP can be set in the plan, with "changed in plan" for a changed Jira value, people from the team plus the ticket, "Jira value" to undo and a footer count; FR-32 dropdown merged into the FR-39 cell; FR-12 Jira wins measured against Jira's value at the time of the change; FR-37 "not in team" judged on the planned person; edge cases, verification rows, risk, resolved decisions (approved 2026-12-08) |
| 0.11 | 2026-12-07 | Shripathi Raman Radhakrishnan | Rewrite scope (branch `feature/rewrite`): new JIRA Mapping tab between Config and Sprint Tickets with the Jira cards from Config; Config keeps SP to MD, Team rules (one set for all teams) and Locations; FR-2 project key and Fetch only, no board or team selector; FR-3 issue type toggles, at least one; new FR-33 release, FR-34 team members with allocation, FR-35 team-board mapping; FR-9 team then future sprint of its boards; FR-11 Release column; new FR-36 backlog table, FR-37 highlights, FR-38 drag between sprint and backlog, FR-39 values filled in the plan; FR-12 Jira wins on Reload; FR-15 / FR-18 team members and allocation feed Resources; FR-29 one parent page per team; scope, user stories US-13 to US-16, edge cases, integration points, file structure (`scp-tab-mapping.js`), verification rows, risks, resolved decisions (approved as drafted on 2026-12-07, including the five proposed defaults), glossary |
| 0.10 | 2026-11-21 | Shripathi Raman Radhakrishnan | Ships as three files (`scp-macro.html`, `scp-planner.css`, `scp-planner.js`), as the Release Impact admin tool: File Structure split into shipped files and source files, `build.py` joins the ten JS sources, a test checks the shipped file matches them; `scp-macro.html` row and the `page` setting refer to the two attached files; Resolved decision. 2026-11-21: File Structure corrected: the sprint page's macro is written into the page body, not a file `scp-view-macro.html`; parent page body row added |
| 0.9 | 2026-11-21 | Shripathi Raman Radhakrishnan | Confluence safeguards from the Release Impact admin tool: settings block (`jiraServer`, `page`) in the macro (FR-1, File Structure); FR-25 saving disabled with a note without Add Attachment permission, questions in an in-page dialog; FR-29 Publish disabled likewise; Constraints list the safeguards; four edge cases; two verification rows; one risk; Resolved decision. 2026-11-21: styles constraint made precise (scoped as the Release Impact main.css, fonts forced; the two kinds of page rule that can still get through named) and the safeguards verification row aligned |
| 0.8 | 2026-11-20 | Shripathi Raman Radhakrishnan | Epic F as built: FR-29 Publish writes the viewer files to the parent page on every Publish and needs a saved plan; FR-26 sprint state read on every page load, a locked plan still publishes; FR-28 top bar shows whether the planning page is restricted; File Structure parent row and Data Requirements (parent and sprint page IDs kept); Resolved decision |
| 0.7 | 2026-11-20 | Shripathi Raman Radhakrishnan | Half-day leave is the morning or the afternoon: FR-18; FR-30 click cycle free, Full day, Morning, Afternoon, free with those labels on the grid; FR-23 cards skip only the half that is off; FR-30 verification row; edge case for plans saved before v0.7; Resolved decision |
| 0.6 | 2026-11-19 | Shripathi Raman Radhakrishnan | Config: project key typed in a text field with a Fetch from Jira button (FR-2), which also does the project permission check; Test connection checks the link and the user only (FR-1); Jira link found from Confluence's linked servers, no link ID (FR-1, Constraints, Integration Points); Integration Points add the linked-server lookup, proxy route, Team values and single-sprint calls; two edge cases for a wrong or edited key; Config screen updated. 2026-11-20: Jira host name dropped from FR-1, Constraints and Integration Points (the server comes from the application link) |
| 0.5 | 2026-11-19 | Shripathi Raman Radhakrishnan | Screen designs added as images and links under Config, each tab and Access and publishing; User Experience lists all six screens; design canvas wins over Bloompeak for look |
| 0.4 | 2026-11-19 | Shripathi Raman Radhakrishnan | New Tab 2 Resources & Leave (FR-15, FR-17, FR-18 moved there; FR-30, FR-31 added); Capacity is Tab 3 and read-only; Planning Calendar is Tab 4; design canvas linked; FR-13 aligned with Edge Cases (missing Dev or BA keeps the other half's MD); FR-23 cards drawn in exact days at each person's net rate, rounded only at each row's finish; FR-22 dropped cards snap their start to the nearest half day and push later cards right; FR-32 multi-person Contributor or Backup Assignee: SM picks from a dropdown, default first listed, a calendar drag wins; one Save plan for Tabs 1-4; File Structure added (separate HTML, CSS, JS, JSON attachments; viewer files on the parent page) |
| 0.3 | 2026-11-19 | Shripathi Raman Radhakrishnan | Team ceremony % added to capacity formula; Team confirmed custom field; Publish creates one page per sprint named \<Sprint> - \<Squad>; all open questions closed |
| 0.2 | 2026-11-19 | Shripathi Raman Radhakrishnan | Open questions answered: Data Center platform, location calendars, no Jira write-back, SM/PO-only planning page, team view page (FR-27 to FR-29) |
| 0.1 | 2026-11-19 | Shripathi Raman Radhakrishnan | Initial draft |
