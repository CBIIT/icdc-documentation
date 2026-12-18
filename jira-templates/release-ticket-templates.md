# 🎟️ Release Ticket Templates

> **Use this component for the Jira artifacts that recur with every ICDC software release: the standing release epic (one per federal fiscal year), and the Deployment Package task and Stage and Production deployment tasks (one of each per release).** ICDC releases monthly so that fixes for the monthly NCI Invicti scan findings reach Production on a predictable schedule. This file is the canonical spec. The TPM creates each release's tickets from it; there are no Jira clone-source tickets. For DevOps work that is not a release promotion (upgrades, environment variables, infrastructure changes), use the DevOps Task template (`devops-task-template.md`).
>
> Canonical ICDC examples: **ICDC-4290** (standing epic, FY27), **ICDC-4296** (October 2026 Deployment Package), **ICDC-4291** (October 2026 Stage deployment), **ICDC-4292** (October 2026 Production deployment). CTDC's equivalent, kept in lockstep, is `CBIIT/ctdc-documentation/jira-templates/release-ticket-templates.md`.

**Why this component**

A release deployment is not a finding and not a DevOps change. One release can carry fixes from several monthly scan epics plus feature work, so it cannot live inside any one scan epic without tangling that epic's closure. It needs its own record that answers three questions an auditor or the TPM will ask: what shipped, when did it reach each tier, and under which ServiceNow change.

The Deployment Package task answers "what shipped" before anything moves. It pins the exact version of every microservice in the release, so DevOps deploys a known package to Stage and the same package to Production. It blocks both deployment tasks: a deployment cannot start until the package it deploys is defined.

Stage and Production get separate tasks because they are separate events: each has its own ServiceNow ticket, its own scheduled date, and its own outcome. Separate tasks let Stage close when Stage is done and make a Production delay visible on its own ticket.

**Dates live on the Release Dashboard, never in the tickets.** Deployment dates move, and a date copied into a ticket goes stale silently. Release tickets carry no Due Date and no date in their body; the Release Dashboard is the one place a deployment date is set and changed.

**Who fills what**

The release tickets are created by the TPM with their structure and links in place. Each remaining piece has one owner, and the tickets do not duplicate data that lives elsewhere.

| Item | Owner | Where it lives |
|---|---|---|
| Ticket structure, Release Dashboard link, issue links | TPM | Each release ticket (at creation) |
| Release Fix Version (`ICDC <Month YYYY> Software Release`, `ICDC <Month YYYY> Hot Fix`) | TPM creates it; developers apply it | Their own story, bug, and finding tickets, never the release tickets |
| Microservice versions and Deployment Package Number | Tech lead, through the Deployment Package task | The Release Dashboard, never the tickets |
| Service Now Cloud One Ticket Link | DevOps engineer | Each deployment task's Tracking table |
| Deployment dates | TPM | The Release Dashboard, never the tickets |

**Where the Release Dashboards live**

One Excel Release Dashboard per monthly release, named `ICDC Monthly Release <Month YYYY>.xlsx`, in a folder per calendar year under `ICDC Software Development / ICDC Software Releases / Release Dashboards` on the NCI-CBIIT-FNL-ICDC SharePoint site. 2026: [ICDC 2026 Monthly Releases](https://nih.sharepoint.com/:f:/r/sites/NCI-CBIIT-FNL-ICDC/Shared%20Documents/ICDC%20Software%20Development/ICDC%20Software%20Releases/Release%20Dashboards/ICDC%202026%20Monthly%20Releases?d=wb9dd60b8b88746d384b6c3388dcdab9d&csf=1&web=1&e=oC8VBM).

---

## Standing release epic

One per federal fiscal year (October through September), so the epic stays small enough to scan and closes cleanly at year end.

* *Summary*: `ICDC Monthly Releases - FY<YY>`
* *Type*: Epic
* *Assignee*: DevOps Lead or TPM, as the TPM directs
* *Labels*: `release`, `deployment`, `devops`

**Card line first.** Line 1 of the body is the card line: one plain sentence, 140 characters or fewer, no markup, emoji, or ticket keys, followed by one blank line and then the 🎯 heading. It is what the Federal Leadership epic Kanban board shows on the card, the same rule as the lean epic template.

Body (Jira wiki markup). The Release Dashboards link points to the current calendar year's folder; update it in January.

```
Tracks every ICDC monthly software release in federal FY<YY>, from Deployment Package through Production.

h3. 🎯 *Purpose*
Tracks the monthly ICDC production release cycle for federal FY<YY> (October <YYYY> through September <YYYY+1>). The Deployment Package, Stage, and Production tasks for each release live under this epic.

h3. 📅 *Cadence*
* *Scheduled release*: one per month, timed so the Prod deployment lands before the next monthly Invicti Prod scan.
* *Hot fix release*: an out-of-band release with its own deployment tasks when a security finding's SLA due date falls before the next scheduled release.

h3. 📦 *Release Scope*
Each release's contents are its one Jira Fix Version (ICDC <Month YYYY> Software Release or ICDC <Month YYYY> Hot Fix), applied by developers on their own tickets. This epic holds only the release tasks.

h3. 🗂️ *Release Dashboards*
* *Location*: [ICDC <YYYY> Monthly Releases|<year folder URL>]

h3. ✅ *Closure*
Closes after the September <YYYY+1> release is deployed to Prod.
```

---

## Deployment Package task

One per release, created first; it blocks both deployment tasks.

**Fields**

* *Summary*: `Identify the <Month YYYY> monthly release Deployment Package`. Hot fix release: `Identify the <Month YYYY> hot fix release Deployment Package`.
* *Type*: Task
* *Epic Link*: the current fiscal year's standing epic, set with a follow-up `PUT /rest/api/2/issue/<KEY>` on `customfield_12350`.
* *Assignee*: Tech Lead, Ambar Rana (`ranaab`).
* *Developer* (`customfield_23650`): `[{"name": "ranaab"}]`.
* *Labels*: `release`, `deployment`
* *Fix Version*: leave empty.
* *Due Date*: leave empty. Schedule this work so it finishes before the Stage deployment date on the Release Dashboard, leaving time to file the Stage ServiceNow request.
* *Issue links*: "blocks" the Stage task and "blocks" the Production task.

**Body**: three sections (🎯 Task Summary · 🚦 Workflow · ✅ Definition of Done), Jira wiki markup:

```
h3. 🎯 *Task Summary*
Identify the version of every microservice shipping in the <Month YYYY> monthly release and record them, with the Deployment Package Number, on the Release Dashboard, so DevOps deploys one known package to Stage and the same package to Production.

* *Release Dashboard*: [ICDC Monthly Release <Month YYYY>|<Release Dashboard URL>]

h3. 🚦 *Workflow*
# Confirm every ticket in the release's Fix Version is closed or has been moved to the next release's Fix Version.
# Record the version of every microservice in the release (Frontend, Backend, File Service, Interop, Data Retriever) on the Release Dashboard, as pinned in the package's versions.yaml.
# Record the Deployment Package Number on the Release Dashboard.

h3. ✅ *Definition of Done*
* *Versions*: the version of every microservice in the release is recorded on the Release Dashboard.
* *Fix Version*: every ticket in the release's Fix Version is closed or moved to the next release.
* *Deployment Package*: the Deployment Package Number is recorded on the Release Dashboard.
```

Keep the microservice list in Workflow step 2 current: add or remove a service here when the services in `versions.yaml` change.

---

## Stage / Production deployment tasks

Two tasks per release, identical except the environment word (**Stage** / **Production**) and two Production-only phrases that pin Production to the package already verified in Stage (marked below).

**Fields**

* *Summary*: `Deploy <Month YYYY> monthly release to ICDC <Stage | Production>`. Hot fix release: `Deploy <Month YYYY> hot fix release to ICDC <Stage | Production>`.
* *Type*: Task
* *Epic Link*: the current fiscal year's standing epic, set with a follow-up `PUT /rest/api/2/issue/<KEY>` on `customfield_12350`.
* *Assignee*: DevOps Lead, Charles Ngu (`nguca`).
* *Developer* (`customfield_23650`): `[{"name": "nguca"}]`. The field rejects a bare username string.
* *Labels*: `release`, `deployment`, `devops`
* *Fix Version*: leave empty. Fix Versions belong to the work being shipped, not to the tasks that ship it.
* *Due Date*: leave empty. The deployment date for each tier is set on the Release Dashboard. When setting it there, the Production date must fall no later than the earliest SLA due date of any security finding shipping in the release, and before the next scheduled Prod Invicti scan; if either condition cannot be met, raise it with the TPM before the date is set.
* *Issue links*: both tasks are "blocked by" the Deployment Package task and "relate to" the Invicti scan epic(s) whose findings the release remediates, and the Stage task "blocks" the Production task. Never cite ticket keys in the body.

**Body**: four sections (🎯 Deployment Summary · 🚦 Workflow · 📋 Tracking · ✅ Definition of Done), Jira wiki markup. There is no handoff step or Handoff bullet: the handoff is the ticket's status change in Jira.

```
h3. 🎯 *Deployment Summary*
File an NCI ServiceNow ticket so the CloudOne team reserves the date and time to deploy the <Month YYYY> monthly release to the ICDC <Stage | Production> environment.

* *Release Dashboard*: [ICDC Monthly Release <Month YYYY>|<Release Dashboard URL>]

h3. 🚦 *Workflow*
# File the NCI ServiceNow ticket at https://service.cancer.gov/ncisp and add the TPM ({{kuffelgr}}) as a watcher.
# Create an all-day Outlook calendar invite for the scheduled deployment day (exact time added later) and add the TPM, BE Lead, FE Lead, and CloudOne Engineer.
# Send the Outlook invite to the assigned CloudOne member and the TPM.
# Deploy the Deployment Package [Production only: verified in Stage] to <Stage | Production> on the scheduled date and confirm {{/version}} returns the version recorded in the Release Dashboard.
# Fill in the Tracking table as information becomes available.

h3. 📋 *Tracking*
||Service Now Cloud One Ticket Link||Assignee||Notes about Deployment||
| |(CloudOne point of contact)|(nuances or issues encountered)|

h3. ✅ *Definition of Done*
* *ServiceNow*: the Service Now Cloud One ticket is linked in Tracking and closed by CloudOne as successful.
* *Deployment Package*: the package deployed matches the Deployment Package Number on the Release Dashboard [Production only: and is the same package verified in Stage].
* *Deployment*: the Deployment Package is deployed to <Stage | Production> in the scheduled window.
* *Verification*: {{/version}} on <Stage | Production> returns the version recorded in the Release Dashboard, and the application loads and returns data.
* *Release Dashboard*: the <Stage | Production> deployment date is recorded.
```

---

## House style

`h3.` section headers, emoji-prefixed, with bold titles; `#` numbered lists; italic-label `* *Label*: content` bullets; Jira wiki tables (`||header||` header row, `|cell|` body rows); `{{ }}` for monospace. Bodies are written directly in **Jira wiki markup**: Jira is written through the REST API v2 from a signed-in `tracker.nci.nih.gov` tab in Claude in Chrome, and nothing on that path converts Markdown, so Markdown renders as literal `###`, `[text](url)`, and backticks. Push with the two-step create-then-update pattern, escape literal curly braces as `\{` and `\}`, then confirm the render in the Jira UI: the API echo is not a reliable preview. Colons, not em dashes.

---

## Creating each month's tasks

1. Create the release's Jira Fix Version (`ICDC <Month YYYY> Software Release`, or `ICDC <Month YYYY> Hot Fix` for a hot fix release) with no dates, if it does not exist yet.
2. Create the Deployment Package task, then the Stage and Production tasks, each with a placeholder body; then `PUT /rest/api/2/issue/<KEY>` each with the body above and labels. Leave Due Date empty.
3. Set the epic link (`customfield_12350`) and Developer (`customfield_23650`) on each and confirm both with `GET /rest/api/2/issue/<KEY>`.
4. Swap `<Month YYYY>` and `<Stage | Production>` in the summary and body, resolve the two `[Production only: ...]` phrases (keep the words on Production, delete them on Stage), and paste the month's Release Dashboard link. The Release Dashboard must always be linked; a release task without one is incomplete.
5. Link the Deployment Package task "Blocks" the Stage task and "Blocks" the Production task; link both deployment tasks to each Invicti scan epic the release remediates ("Related To"); and link Stage "Blocks" Production.
6. Open all three tickets in the Jira UI and confirm they render.

At the start of each fiscal year, create the new standing epic before the October tasks. In January, create the new calendar-year dashboards folder and update the epic's Release Dashboards link.

---

## Changelog

* *v1.10 (2026-12-18)*: Assignees are given as Jira usernames, not email addresses, which this Jira instance does not accept as usernames.
* *v1.9 (2026-12-18)*: House style no longer cites the retired mcp-atlassian connector; Jira is written through the REST API v2 from Claude in Chrome, which also does not convert Markdown. No change to the templates themselves.
* *v1.8 (2026-11-30)*: Fix Version names gain `Software Release` (`ICDC <Month YYYY> Software Release`) and patch releases are renamed hot fix releases (`ICDC <Month YYYY> Hot Fix`, tag `-hotfix`), matching CTDC; a hot fix always increments the patch number.
* *v1.7 (2026-11-24)*: One release-level Fix Version per release (`ICDC <Month YYYY>`, `ICDC <Month YYYY> Patch`) replaces per-microservice Fix Versions: ownership table, epic Release Scope, Deployment Package Workflow and Definition of Done, and a new first creation step (create the Fix Version, no dates). Microservice versions are recorded from the package's `versions.yaml`. CTDC changed in lockstep (v8.3).
* *v1.6 (2026-11-02)*: Standing release epic gains a card line (line 1 of the body), matching CTDC.
* *v1.5 (2026-10-22)*: Dates live on the Release Dashboard only: release tickets carry no Due Date and no date in their body, because deployment dates change and a copied date goes stale. The Invicti SLA rule for the Production date now applies to the date set on the Release Dashboard. Ownership table row renamed to "Deployment dates". CTDC changed in lockstep (v7).
* *v1.4 (2026-10-22)*: Added the **Deployment Package task**: the Tech Lead identifies every microservice version and records the Deployment Package Number on the Release Dashboard; it blocks both deployment tasks. Canonical ICDC-4296 (October 2026). Ownership table and creation steps updated to match. Stated that tickets are created from this spec, not cloned. CTDC changed in lockstep (v6), and also dropped its Jira clone-source tickets so both projects use the same create-from-spec model.
* *v1.3 (2026-10-22)*: Adopted the wording already in use on ICDC-4291 and ICDC-4292: "monthly release" in the Deployment Summary; "Deployment Package" replaces "the build" in Workflow step 4 and the Definition of Done; new *Deployment Package* Definition of Done bullet tying the deployed package to the Deployment Package Number on the Release Dashboard, with Production also requiring the same package verified in Stage. Removed the *Handoff* Definition of Done bullet and the "notify the TPM" clause from Workflow step 4: the handoff is the ticket's status change in Jira. CTDC updated in lockstep (v4).
* *v1.2 (2026-10-20)*: Added ✅ Definition of Done as the fourth deployment-task section (matching CTDC v3). Recorded where Release Dashboards live (one folder per calendar year). Epic assignee left to the TPM's direction.
* *v1.1 (2026-10-20)*: Split the single combined task into separate Stage and Production tasks to match CTDC; Stage blocks Production. Tracking table first column renamed to "Service Now Cloud One Ticket Link" (matching CTDC v3). Canonical ICDC-4291 (Stage) and ICDC-4292 (Production).
* *v1 (2026-10-20)*: Ported from CTDC's Release Ticket Templates (v2, 2026-10-07). ICDC differences: standing epic is per fiscal year rather than permanent; Release Dashboard link and scan epic link required; ownership table (developers own Fix Versions, DevOps owns ServiceNow links, tech lead owns the package number in the Release Dashboard); Due Date rule tied to the Invicti SLA; version check in the Workflow; no Final Design QA epic (ICDC has not adopted one). Canonical ICDC-4290.
