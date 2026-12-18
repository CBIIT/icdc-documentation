# 📖 ICDC Glossary

Plain meanings for the terms and acronyms used across this repository, in standup, and in Jira. CTDC keeps a matching glossary in `CBIIT/ctdc-documentation → GLOSSARY.md`; the shared CRDC terms are defined the same way in both.

---

## Programs and organizations

| Term | Plain meaning |
|---|---|
| **BACS** | Bioinformatics and Computational Science Directorate at FNL, where the ICDC TPM sits |
| **C3DC** | Childhood Cancer Clinical Data Commons, a CRDC commons ICDC is building interoperability with |
| **CBIIT** | NCI's Center for Biomedical Informatics and Information Technology; federal leadership for ICDC |
| **COP** | NCI's Comparative Oncology Program, the source of most ICDC studies |
| **Comparative oncology** | Studying cancers that occur naturally in dogs to advance human cancer research |
| **COTC** | Comparative Oncology Trials Consortium; its trials (for example COTC021, COTC022) are ICDC studies |
| **CRDC** | Cancer Research Data Commons: NCI's family of data commons (ICDC, CTDC, and others) and the shared services they use |
| **CTDC** | Clinical and Translational Data Commons, ICDC's sister project |
| **ESI** | Essential Software Inc, the subcontractor that builds the ICDC application |
| **FNL** | Frederick National Laboratory for Cancer Research, the prime contractor |
| **ICDC** | Integrated Canine Data Commons: this project |
| **Human Relevance** | The ICDC feature that relates canine diseases to their human counterparts |

## Data submission and loading

| Term | Plain meaning |
|---|---|
| **CRDC Submission Portal** (Data Hub) | The CRDC website where submitters upload and validate study data |
| **Data Concierge** | The team member who guides a study submission from request to release |
| **Data release** | New or updated study data reaching the site. Separate from a software release |
| **Data Retriever** | The Python batch job that fetches IDC and TCIA data and writes it to OpenSearch for the Studies page |
| **Data Submission Review** | ICDC's pre-load check: the submission's loading files are loaded locally and reviewed in the Dev frontend before the real load |
| **DCF** | Data Commons Framework team, which registers file records in IndexD |
| **DHDM** | The Data Hub Jira board that tracks data model change reviews and each submission |
| **GUID** | The unique ID every data file gets; IndexD uses it to find the file |
| **IDC / TCIA** | Imaging Data Commons and The Cancer Imaging Archive: external imaging resources linked from ICDC studies |
| **Neo4j** | ICDC's graph database for study metadata |
| **OpenSearch** | The search engine behind the site's pages, counts, and filters; each tier has its own |
| **Prefect** | The workflow tool that runs ICDC's data loading pipeline (replacing Jenkins) |
| **Release Package** | What the Submission Portal produces when a submission is released: the metadata loading files and the file manifest |

## Data model

| Term | Plain meaning |
|---|---|
| **caDSR** | NCI's registry of standard data definitions |
| **CDE** | Common Data Element: one standard definition from caDSR, often with its allowed values |
| **CDE Request Workbook** | The spreadsheet that records every term in a model change and its status |
| **DMN** | Data Model Navigator: the page that displays the data model |
| **MDB** | Metamodel Database: stores every commons' model and value lists |
| **MDF** | Model Description Format: the YAML layout the model is written in (`icdc-model-tool`) |
| **Node / property** | A type of record (such as `case` or `sample`) and one field on a node |
| **PV** | Permissible Value: one allowed answer for a property |
| **SI team** | Semantic Infrastructure: the NCI team that maintains caDSR |
| **STS** | Simple Terminology Service: the API that answers questions from MDB |

## Files and analysis

| Term | Plain meaning |
|---|---|
| **CGC** | Cancer Genomics Cloud (Seven Bridges): where researchers can analyze ICDC files without downloading them. My Files exports a manifest there |
| **IndexD** | The CRDC file registry: maps a GUID to where the file is stored |
| **JBrowse** | The genome browser being added to ICDC for viewing sequencing data |
| **My Files** | The ICDC cart, where users collect files to download or export |
| **Open access** | Every ICDC file can be downloaded without signing in |

## Software delivery

| Term | Plain meaning |
|---|---|
| **Beta / RC / Gamma** | Build stages: beta builds land on Dev and QA, the release candidate (RC) goes to Stage, the gamma build is the public release |
| **Bento** | The framework the ICDC frontend and backend are built on |
| **Final Design QA** | The designer's check of a release on the QA tier before it goes to Stage |
| **Fix Version** | The Jira field that ties a ticket to the release it shipped in |
| **Hot fix** | An urgent release outside the monthly schedule |
| **Katalon** | The automated testing tool QA uses |
| **SDET** | Software Development Engineer in Test: QA who writes automated tests, not features |
| **ServiceNow** | NCI's request system; upper-tier changes (Stage, Prod) need a ServiceNow request |
| **Tiers** | Dev, QA, Stage, Prod: every change moves through them in that order |
| **Wave of work** | A group of related tickets worked in parallel, each still with its own pull request |

## Security

| Term | Plain meaning |
|---|---|
| **Disposition** | A formal decision by NCI Security that a scan finding is a false positive or an accepted risk |
| **Invicti** | The scanner NCI Security runs against ICDC each month |
| **ISSO** | Information System Security Officer, NCI Security's contact for ICDC |
| **SLA** | The number of days NCI allows to fix a finding, set by severity and whether the site is public |
| **Twistlock** | The container image scanner whose findings are also triaged in `#icdc-security` |

## Team and Jira

| Term | Plain meaning |
|---|---|
| **Card line** | The first line of an epic description, shown on the Federal Leadership Kanban board |
| **Developer field** | The Jira field (`customfield_23650`) naming who did the work; read it instead of Assignee |
| **Epic Link** | The Jira field (`customfield_12350`) that puts a ticket under an epic |
| **Spike** | A research task whose deliverable is a written assessment, not code |
| **Standing sprint** | `ICDC Data Related`: where data operations tickets wait until the TPM schedules them |
| **TPM** | Technical Project Manager |
