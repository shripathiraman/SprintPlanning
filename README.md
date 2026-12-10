# Sprint Capacity Planner (Confluence + Jira)

An interactive Sprint Capacity Planner designed to run as an HTML macro inside Confluence, integrating with Jira to help squads plan sprint capacity, track leave, and balance workload.

## Features

- **0 · Config**: Configure squad name, sprint length, working days, locations, public holidays, and role capacity defaults.
- **1 · JIRA Mapping**: Connect to your Jira board and map Jira fields (story points, assignee, sprint, status, etc.).
- **2 · Sprint Tickets**: Pull tickets from Jira for the active or upcoming sprint and review story points and assignees.
- **3 · Resources & Leave**: Assign team members to locations, adjust capacity percentages, and record planned leave or holidays.
- **4 · Capacity Planning**: Compare available squad capacity against committed story points and balance workload.
- **5 · Planning Calendar**: View the day-by-day sprint calendar, team availability, and publish or export the sprint plan.
- **In-App User Guide**: Click the `?` help icon in the top-right corner of the planner at any time to open the User Guide modal.

## Repository Structure

```text
├── app/
│   ├── build.py              # Bundles the JS source files into scp-planner.js
│   ├── scp-macro.html        # HTML macro body pasted into the Confluence page
│   ├── scp-planner.css       # Stylesheet attached to the Confluence page
│   ├── scp-planner.js        # Generated bundle (do not edit directly)
│   ├── scp-*.js              # Modular JavaScript source files
│   └── tests/                # Unit and UI test suites
├── ship/                     # Deployment/shipping artifacts
├── screens/                  # Reference screenshots
└── dummy/                    # Local dummy/mock environment files
```

## Development & Build

The JavaScript sources in `app/` are kept modular for editing and testing, and bundled into `app/scp-planner.js` using `app/build.py`.

1. Edit the modular source files in `app/` (never edit `app/scp-planner.js` directly).
2. Rebuild `app/scp-planner.js`:
   ```bash
   python app/build.py
   ```
3. Verify the bundle is up to date:
   ```bash
   python app/build.py --check
   ```

## Deploying to Confluence

1. Attach `app/scp-planner.css` and the built `app/scp-planner.js` to your Confluence planning page.
2. Paste the contents of `app/scp-macro.html` into an HTML macro on the page.
3. Update the `scp-settings` JSON block at the top of `scp-macro.html` if you need to specify a custom `jiraServer` or `page` ID.
