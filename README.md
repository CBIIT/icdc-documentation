# ICDC Documentation

Documentation, Jira ticket templates, operational workflows, and AI workflow knowledge for the **Integrated Canine Data Commons (ICDC)**, part of NCI's Cancer Research Data Commons (CRDC).

## Repository Layout

| Path | What it holds |
|------|---------------|
| [`jira-templates/`](./jira-templates/) | Jira ticket templates, one file per artifact type, with the inventory and canonical tickets |
| [`workflows/`](./workflows/) | Process SOPs and runbooks: data operations for a study submission, software releases and release notes, monthly Invicti scans, team conventions, Slack communication |
| [`architecture/`](./architecture/) | Technical architecture references and the ICDC domain reference |
| [`epic-summaries/`](./epic-summaries/) | Epic and product briefings |
| [`decisions/`](./decisions/) | Dated scope, architecture, and process decisions with their rationale |
| [`tools/`](./tools/) | Scripts: the Sprint Review deck generator shared with CTDC, and the link checker |
| [`claude/`](./claude/) | `SKILL.md`, the knowledge base for the ICDC Sprint Command Center Claude project |
| [`archive/`](./archive/) | Retired templates and references, kept for history |
| [`CHANGELOG.md`](./CHANGELOG.md) | How the templates, workflows, and repository structure changed over time |
| [`CONTRIBUTING.md`](./CONTRIBUTING.md) | Naming, writing style, and review conventions |
| [`ONBOARDING.md`](./ONBOARDING.md) | First-week guide: what to read, access to request, who does what, channels, cadence |
| [`GLOSSARY.md`](./GLOSSARY.md) | Plain meanings for the terms and acronyms used across ICDC |

## Where to Start

- **New to the team?** Start at [`ONBOARDING.md`](./ONBOARDING.md); acronyms are in [`GLOSSARY.md`](./GLOSSARY.md).
- **Writing a Jira ticket?** Start at [`jira-templates/README.md`](./jira-templates/README.md).
- **Running a recurring process?** Start at [`workflows/README.md`](./workflows/README.md).
- **Supporting a study submission?** Read the [Data Operations SOP](./workflows/data-operations-study-submission-sop.md).

## Sister Repository

[`CBIIT/ctdc-documentation`](https://github.com/CBIIT/ctdc-documentation) uses the same layout for CTDC. Many templates and workflows are kept in lockstep between the two; each repository owns its own copy.

## Related Repositories

- [`bento-icdc-frontend`](https://github.com/CBIIT/bento-icdc-frontend): React frontend
- [`bento-icdc-backend`](https://github.com/CBIIT/bento-icdc-backend): Spring Boot backend
- [`icdc-dataloader`](https://github.com/CBIIT/icdc-dataloader): data ingestion pipeline
- [`icdc-model-tool`](https://github.com/CBIIT/icdc-model-tool): data model representations, build tools, and data model owner documents
- [`icdc-deployment`](https://github.com/CBIIT/icdc-deployment): deployment configurations
- [`icdc-devops`](https://github.com/CBIIT/icdc-devops): DevOps infrastructure

## Maintainers

Managed by the ICDC Technical Project Management team at the Frederick National Laboratory for Cancer Research (FNL/BACS), supporting NCI/CBIIT.
