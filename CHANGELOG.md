# Changelog

History of this repository's templates, workflows, and structure. Current rules live in the files themselves; this page keeps the record of how they got there.

## 2026-12-23: Lockstep with CTDC and stale reference fixes

- `data-loading-task-template.md` v3 and `general-task-template.md` v1.6: added Direct-load corrections, ported from CTDC (DO-LOAD v11, General Task v1.6) and adapted because ICDC loads each tier separately. The Data Operations SOP points to it.
- Data modeling templates: all 24 `[ICDC-VERIFY]` placeholders resolved, from `icdc-model-tool` (`data-model-owners/`) and `crdc-datahub-models`. The TPM confirmed the ICDC Internal CDE Curation Teams channel and Slack `#data-modeling`.
- `jira-templates/README.md`: added the missing Release Ticket Templates row; data loading is Prefect in every tier, not Jenkins.
- Old paths corrected in `jira-templates/README.md`, `workflows/release-notes-template.md`, and `claude/SKILL.md`.

## 2026-12-18: Who creates tickets

- Only Gina Kuffel (TPM) and Philip Musk (Data Concierge) create ICDC Jira tickets; everyone else asks one of them. (Corrected the same day: the first version named Stephanie Singleton, who works on CTDC, not ICDC.) Stated in `ONBOARDING.md` (house rules and roles) and at the top of `jira-templates/README.md`.

## 2026-12-18: Data pipeline architecture

- Added `architecture/data-pipeline.md`: the ICDC AWS accounts and security boundary, buckets, Prefect deployments and work pools, the graph database and OpenSearch in each tier, how a study reaches Prod, what is changing, and open questions for engineering. Verified against `CBIIT/ctos-dataops-pipelines`, the deployment configuration, and Jira. Matching page in the CTDC repository.

## 2026-12-18: Onboarding guide and glossary

- Added `ONBOARDING.md`: a first-week guide for new team members (what to read by role, access to request, who does what, Slack channels, cadence, house rules), and `GLOSSARY.md`: plain meanings for ICDC and CRDC terms. Both linked from the README; CTDC has matching pages.
- `workflows/team-conventions.md`: the Jira Quirks section pointed at the retired Atlassian MCP and the folder section still described the pre-reorganization `claude/` layout. Both now point to the current sources (`claude/SKILL.md` Section 3 and the README).
- `workflows/invicti-monthly-scan-sop.md`: Step 4 uses REST API wording and the `sla-due` label instead of the retired MCP call and the missing `duedate` field. No process change.
- `claude/SKILL.md` Section 3: assign by Jira username (`{"assignee": {"name": "ranaab"}}`), not email address; an email address is not a username on this Jira instance. `release-ticket-templates.md` v1.10 lists assignee usernames to match.

## 2026-12-18: Template lockstep fixes

- `design-task-template.md` v3: Date Design Started and Date Design Completed removed from the Figma File section, matching CTDC v5. Both Figma links filled in now triggers Ready for Review.
- `user-story-template.md` v3.3: a spike or research task points to the General Task template instead of "a free-form Task", matching CTDC.
- `release-ticket-templates.md` v1.9: the house style no longer cites the retired mcp-atlassian connector. Same fix in CTDC's copy.
- `jira-templates/README.md`: canonical examples filled in for the Data Submission Review Task (ICDC-4197) and the Data Model Update Task (ICDC-4219); the Data Modeling for Study Submission template has no ICDC ticket yet. The Data Submission Review row now says the task is a child of the study's Data Submission Epic (the parent user story was retired 2026-10-13).

## 2026-12-18: Repository reorganization (matches `CBIIT/ctdc-documentation`)

- Moved everything except `SKILL.md` out of `claude/` into top-level folders, the same layout as `CBIIT/ctdc-documentation`: `jira-templates/`, `workflows/`, `architecture/`, `epic-summaries/`, `decisions/`, `tools/`, and `archive/`.
- Moved the Sprint Review deck generator to `tools/sprint-review-deck/`; kept Sprint 53 as the worked example (`config.example.json`, `tickets.example.json`) and removed the Sprint 50 to 52 working files, which remain in git history.
- Archived the retired Data Submission User Story template and the retired Atlassian MCP reference.
- Removed `claude/SKILL_DRAFT_DO_NOT_USE.md` (created by accident) and the `study-submission-sop.md` redirect stub.
- Updated the seven closed Data Submission epics (ICDC-4267 to ICDC-4273) whose descriptions linked to the Data Operations SOP at its old path.
- Updated references to `CBIIT/ctdc-documentation` paths, which moved the same day.
- Moved the template chronology from `jira-templates/README.md` into this file.
- Removed em dashes and section signs; added folder READMEs, `CONTRIBUTING.md`, `.gitignore`, and a link check that runs on every pull request.

### Path map

| Old path | New path |
|---|---|
| `claude/templates/*.md` | `jira-templates/*.md` |
| `claude/templates/release-notes-template.md` | `workflows/release-notes-template.md` |
| `claude/templates/data-submission-user-story-template.md` | `archive/data-submission-user-story-template.md` |
| `claude/templates/sprint-review-deck/` | `tools/sprint-review-deck/` |
| `claude/conventions/data-operations-study-submission-sop.md` | `workflows/data-operations-study-submission-sop.md` |
| `claude/conventions/software-release-playbook.md` | `workflows/software-release-playbook.md` |
| `claude/conventions/workflow.md` | `workflows/team-conventions.md` |
| `claude/conventions/slack-communication.md` | `workflows/slack-communication.md` |
| `claude/conventions/study-submission-sop.md` | removed (pointed to the Data Operations SOP) |
| `claude/sops/invicti-monthly-scan-sop.md` | `workflows/invicti-monthly-scan-sop.md` |
| `claude/architecture/file-download-and-auth-stack.md`, `domain-context.md` | `architecture/` |
| `claude/architecture/jira-atlassian-mcp-legacy.md` | `archive/jira-atlassian-mcp-legacy.md` |
| `claude/epics/` | `epic-summaries/` |
| `claude/decisions/` | `decisions/` |
| `claude/SKILL.md` | unchanged |

## Template chronology (moved from `jira-templates/README.md`)

| Date | Event |
|---|---|
| 2026-05-27 | Initial port from CTDC: README, IndexD Registration Task v1-DRAFT, Data Loading Task v1-DRAFT committed |
| 2026-05-28 | Templates revised against first real ICDC tickets (ICDC-4175 / ICDC-4176) + `icdc-dataloader`: Neo4j confirmed (not Memgraph), hybrid Dev-local / Jenkins pipeline, User Story load type, `Relates` (not `Blocks`), reduced five-row artifacts table, most `[ICDC-VERIFY]` items resolved |
| 2026-07-30 | Data Loading Task revised (PR against `main`): slimmed to 4-section shape, corrected loader script name `DataLoader.py` → `loader.py`, added the Dev-local `loader.py` command block (`--dataset`, dry-run then load), named ICDC-4176 canonical. Same fixes applied to the live tickets ICDC-4174 / ICDC-4176. |
| 2026-07-30 | Ported the **Data Submission User Story** template from CTDC v2 (the parent-of-the-family), filled with ICDC info; owned by Philip Musk (ICDC Data Concierge); child tasks link via `Relates`; DHDM dropped, dbGaP `NA` for open-access. Committed directly to `main`. |
| 2026-07-30 | Added the **Data Submission Review Task** template: an ICDC-original pre-load quality gate (local Neo4j + OpenSearch review of the Portal's loading TSVs, viewed via the Dev frontend, before the Data Loading Task). Task owned by Philip Musk (Data Concierge). Committed directly to `main`. |
| 2026-07-30 | Ported both **data-modeling** templates from CTDC (Data Modeling for Study Submission (submission-driven, 6 sections) and Data Model Update Task (internally-driven, 5 sections)) encoding the driver-based split. DM Fed Lead = Heather Creasy; internal owner = Philip Musk; internal CDE workbook linked. |
| 2026-07-30 | Promoted ICDC-4193 (Data Indexing: COTC021 v.3) to the IndexD Registration Task template's canonical example (replacing the placeholder ICDC-4175); folded the four ticket refinements + CTDS→DCF rename into the template. |
| 2026-09-04 | Added the software-development lane's **User Story** (ported from CTDC Section 7a, slimmed 7→5 sections) and **Design Task** (ported from CTDC v2, slimmed 7→6 sections) templates; canonical ICDC-4244 and ICDC-4242 (ICDC↔C3DC interoperability prototype under the Human Relevance epic ICDC-3882). CTDC Section 7a slimmed to the same 5-section shape in lockstep. Committed directly to `main`. |
| 2026-09-15 | Added the security lane: **Invicti Scan Remediation Epic** and **Invicti Finding Task** templates (both ICDC-original), plus the **Monthly Invicti Security Scan Remediation SOP** at `workflows/invicti-monthly-scan-sop.md`. Motivated by NCI Security moving ICDC to a monthly Invicti cadence (September 2026 Prod and Stage reports). Encodes the NCI remediation SLA (Critical 15/30, High 30/60, Medium 60/90, Low 180 days, public/internal), the finding-not-scan tracking rule, and the false-positive / accepted-risk disposition path. Committed directly to `main`. |
| 2026-10-09 | Template sync with CTDC: every template moved to Jira wiki authoring (`h3. 🎯 *Title*` headers; Universal patterns rewritten); em dashes removed; IndexD v5 dropped the 📝 Notes section (4 sections, matching CTDC v8, which adopted ICDC's one-row-per-submission table); design task v2 and user story v2 note that CTDC now has the identical shape. |
| 2026-10-13 | Added `general-task-template.md` (4 sections) for tasks no other template covers; identical in CTDC. Data model update template: communication channel is the ICDC Internal CDE Curation Teams channel (internal data modeling with the SI team). |
| 2026-10-13 | User story Story Summary removed (it restated the User Story; the Jira Summary field is the title): user stories are 4 sections. |
| 2026-10-13 | User story Scope replaced by 🚫 Out of Scope: In Scope only restated the Acceptance Criteria; Out of Scope records deliberate exclusions. Epic Scope and design task Design Scope are unchanged. |
| 2026-10-13 | User stories, tasks, and epics carry no Performance & Quality section or quality-bar item: the bar is a team-wide standard QA checks. User story Testing Requirements is unit tests only; integration and manual test cases are QA's. |
| 2026-10-13 | Epics: `epic-templates.md` rewritten to the lean shape (v2.1), matching CTDC Section 7b; section 4 is the Definition of Done (Acceptance Criteria belong to user stories); epics close with status only, no resolution; `7e-4-products.md` removed. |
| 2026-10-13 | Ported CTDC's **DevOps Task** template (7l v1) as `devops-task-template.md`, same 7 sections, with an ICDC specifics block; first tickets built on it are the four upper-tier Prefect tasks in the Jenkins to Prefect migration (canonical ICDC-4274). Committed directly to `main`. |
| 2026-10-13 | Ported CTDC's **Data Submission Epic** (DO-EPIC v1.1) as `data-submission-epic-template.md`: one epic per study submission, children through the Epic Link. Retired the Data Submission user story template (never used live). Child task templates (review, IndexD, loading, submission modeling) now name the submission epic as their parent instead of the catch-all ICDC Data epic plus a `Relates` link to a story; internally driven model updates go to ICDC Internal Data Modeling. Committed directly to `main`. |
| 2026-10-22 | Data Loading Task v2, realigned with CTDC DO-LOAD v10: loading moved to Prefect for every tier (local Dev run, `loader.py` command block and Jenkins lower/upper-tier steps removed); Submission & Artifacts is one row per submission so a load spanning several Release Packages lists each beside its Submission ID (the semicolon-in-one-cell table dropped the late Deep WGS submission on ICDC-4195); Load Summary has no counts and Expected Counts is not adopted (counts are in the Release Packages); Pre-load phase removed; title convention, required Developer field, no-handoff rule and DHDM `Relates` link and standing `ICDC Data Related` sprint (id 6645) rule added; Prefect run links go in a comment. Data-loading references in SKILL.md, the study submission SOP, `architecture/domain-context.md`, the epic and review-task templates, and the differences-from-CTDC table updated to Prefect. |
| 2026-10-22 | IndexD Registration Task v6, realigned with CTDC DO-INDEX v9: DCF named throughout; standing `ICDC Data Related` sprint (id 6645); `Relates` to each submission's DHDM tracker; explicit no-ticket-keys rule; close trigger no longer clears the paired load (they run in parallel); spot-check pass requires a non-empty `acl` and failures surface on the Data Submission Epic; study record link is \"when one exists\"; changelog moved to the bottom. |
| 2026-10-22 | IndexD Registration Task v8 (lockstep with CTDC DO-INDEX v11): CRDC Submission ID column restored after Submission, so the table matches the Data Loading Task's IDs row for row. |
| 2026-10-22 | IndexD Registration Task v7 (lockstep with CTDC DO-INDEX v10): table slimmed to Submission, Release Package, Sample GUID. CRDC Submission ID, Index? and Intake batch dropped; metadata-only submissions no longer get a row (they stay on the Data Loading Task). |
| 2026-11-02 | User story v3.2: 🧪 Testing Requirements removed; user stories are 3 sections (User Story · Acceptance Criteria · Out of Scope). QA designs and owns all testing from the Acceptance Criteria; unit test coverage is a team-wide engineering standard. Matches CTDC Section 7a v4.2. |
| 2026-11-02 | Jira mechanics: the Atlassian MCP and its Docker container are retired; every template workflow now names Jira REST API v2 calls made from a signed-in Claude in Chrome tab, and live-UI verification uses Claude in Chrome instead of Playwright. Assignee is left empty at creation unless the TPM names an owner (User Story v3.1, General Task v1.5), matching CTDC. CTDC moved its user story and epic templates out of its SKILL.md into standalone files that mirror these. |
| 2026-11-03 | Added `bug-template.md` (5 sections, `h3.` emoji headings), replacing the plain-label Bug Format in `SKILL.md` section 8, so bugs match every other ticket type. Identical template committed to CTDC the same day. Canonical ICDC-4312. Committed directly to `main`. |
| 2026-11-23 | IndexD Registration Task v8.2: spot-check is at least one GUID per indexed submission; testing more is at the Data Concierge's discretion. Data Submission Epic Definition of Done wording aligned. |
| 2026-11-30 | Release naming: Fix Versions are `ICDC <Month YYYY> Software Release` and `ICDC <Month YYYY> Hot Fix` (patch releases renamed hot fix releases, tags end `-hotfix`), matching CTDC: Release Ticket Templates v1.8, Release Notes Template v2.2, Software Release Playbook v3.2. |
| Pending | ICDC SKILL.md update encoding the loading/modeling + submission-vs-internal decision tree |
| Pending | Ambar Rana review of all four data templates; `[ICDC-VERIFY]` callouts resolved; templates promoted from v1-DRAFT to v1 canonical |
