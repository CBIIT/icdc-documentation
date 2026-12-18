# 👋 Getting Started on ICDC

A first-week guide for anyone joining the ICDC team: engineers, QA, DevOps, the Data Concierge, designers, and TPMs. It points to where things are rather than repeating them, so it stays short and stays true.

---

## 1. Understand what ICDC is

Read these first, in this order:

1. [`architecture/domain-context.md`](./architecture/domain-context.md): what ICDC is, its repositories, and the three ways data moves into and out of it.
2. [`GLOSSARY.md`](./GLOSSARY.md): the acronyms and terms you will hear in standup.
3. The public site, `https://caninecommons.cancer.gov`: click through Studies, the Explore Dashboard, a Study Details page, a Case Details page, and My Files. All ICDC files are open access, so you can download one without signing in.

Then, depending on your role:

| Role | Read next |
|---|---|
| Engineer (frontend, backend) | [`workflows/team-conventions.md`](./workflows/team-conventions.md) and [`workflows/software-release-playbook.md`](./workflows/software-release-playbook.md) |
| QA | [`workflows/software-release-playbook.md`](./workflows/software-release-playbook.md) (tiers, sign-off, Final Design QA) and [`jira-templates/bug-template.md`](./jira-templates/bug-template.md) (what a bug report needs; Gina or Philip creates the ticket) |
| DevOps | [`architecture/data-pipeline.md`](./architecture/data-pipeline.md), [`jira-templates/devops-task-template.md`](./jira-templates/devops-task-template.md), [`workflows/software-release-playbook.md`](./workflows/software-release-playbook.md), and [`workflows/invicti-monthly-scan-sop.md`](./workflows/invicti-monthly-scan-sop.md) |
| Data Concierge or data engineer | [`workflows/data-operations-study-submission-sop.md`](./workflows/data-operations-study-submission-sop.md), [`architecture/data-pipeline.md`](./architecture/data-pipeline.md), and the data management templates in [`jira-templates/`](./jira-templates/) |
| Designer | [`jira-templates/design-task-template.md`](./jira-templates/design-task-template.md) and [`jira-templates/user-story-template.md`](./jira-templates/user-story-template.md) |
| TPM | [`jira-templates/README.md`](./jira-templates/README.md), [`workflows/README.md`](./workflows/README.md), and [`workflows/slack-communication.md`](./workflows/slack-communication.md) |

---

## 2. Get access

Ask your TPM how to request each one, and start in week one: some take a while to come through.

- [ ] **Jira** at `https://tracker.nci.nih.gov`, project `ICDC` (every role)
- [ ] **Slack** channels in Section 4 (every role)
- [ ] **GitHub** `CBIIT` organization, with access to the ICDC repositories (engineers, DevOps, TPMs)
- [ ] **AWS** accounts for the ICDC buckets (DevOps and data engineers)
- [ ] **CRDC Submission Portal** (the Data Concierge and data engineers)
- [ ] **Figma**, the shared ICDC workspace (designers, TPMs)

---

## 3. Know who does what

The team roster, with Jira usernames and Slack IDs, is in [`claude/SKILL.md`](./claude/SKILL.md) Section 11. Release roles (who builds, who signs off, who deploys) are in the [Software Release Playbook](./workflows/software-release-playbook.md). In short:

* *TPM (Gina Kuffel)*: runs sprints, creates and triages Jira tickets, owns releases and NCI Security communications
* *Tech lead*: technical direction, owner of most epics, triage of bugs and security findings
* *Engineers*: build features and fixes, one pull request per ticket
* *QA (SDET)*: tests every build on QA and Stage and signs off promotions
* *DevOps*: infrastructure, ServiceNow change requests, Stage and Prod deployments
* *Data Concierge (Philip Musk)*: creates Jira tickets with the TPM; guides each study submission from request to release, runs the pre-load Data Submission Review, and owns the CDE Request Workbooks
* *Designer*: Figma designs and Final Design QA

---

## 4. Know where conversations happen

| Channel | Use it for |
|---|---|
| `#icdc` | Primary announcement channel: sprint review, release demo, retro, broad team news |
| `#icdc-dev` | Engineering detail: file paths, code, ticket links, design questions |
| `#icdc-devops` | Deployments, infrastructure changes, environments |
| `#icdc-test-questions` | QA coordination and bug reporting |
| `#icdc-software-releases` | Every monthly release and hot fix: builds, tags, QA sign-off, Stage and Prod deployments |
| `#icdc-security` | Invicti and Twistlock scan intake, triage, and dispositions |
| `#icdc-monitoring` | Production monitoring alerts |
| `#icdc-crdc` | Coordination with the wider CRDC program |

The full routing guide, including when to use which channel and how to mention people, is [`workflows/slack-communication.md`](./workflows/slack-communication.md).

---

## 5. Know the rhythm

| Cadence | What happens | Where it is written down |
|---|---|---|
| Every sprint | Planning, Backlog Refinement, Sprint Review, Retro (Liked · Lacked · Learned) | [`claude/SKILL.md`](./claude/SKILL.md) Sections 7, 9, and 10 |
| Monthly | Software release, Dev → QA → Stage → Prod | [`workflows/software-release-playbook.md`](./workflows/software-release-playbook.md) |
| Monthly | Invicti security scan and remediation | [`workflows/invicti-monthly-scan-sop.md`](./workflows/invicti-monthly-scan-sop.md) |
| Per study submission | Review, modeling, indexing, and loading | [`workflows/data-operations-study-submission-sop.md`](./workflows/data-operations-study-submission-sop.md) |

---

## 6. Know the house rules

* *Every change follows Dev → QA → Stage → Prod.* Nothing skips a tier.
* *One Jira ticket, one pull request.* Group related tickets into a wave of work, never into one combined PR. See [`workflows/team-conventions.md`](./workflows/team-conventions.md).
* *Only Gina Kuffel (TPM) and Philip Musk (Data Concierge) create Jira tickets.* To get a ticket created (a bug, a task, a story), ask one of them, in the channel or directly, with what you saw or need. The templates in [`jira-templates/`](./jira-templates/) show what each ticket will contain, so you know what to include.
* *Story points are decided by the whole team* at Backlog Refinement. Tickets carry no time boxes or estimates.
* *Ticket bodies never cite other ticket keys*: Jira's links panel holds the relationships.
* *No em dashes* in tickets, docs, or messages. Use colons.
* *This repository changes through pull requests*, which run a link check. See [`CONTRIBUTING.md`](./CONTRIBUTING.md).
* *Never put a secret* (password, token, key) in Jira, Slack, or this repository. It is public.
