# 🛠️ ICDC Data Pipeline Architecture

Where ICDC data lives and how it moves: the AWS accounts and buckets, the Prefect flows that load and index it, and the databases each tier reads. It is the map behind the Data Operations SOP ([`../workflows/data-operations-study-submission-sop.md`](../workflows/data-operations-study-submission-sop.md)) and the data management templates ([`../jira-templates/`](../jira-templates/)). CTDC has a matching page in `CBIIT/ctdc-documentation → architecture/data-pipeline.md`.

> **Status (verified 2026-12-18).** Jenkins was retired at the end of August 2026 and the ICDC data pipelines now run on Prefect (ICDC-4254). Dev and QA run on the shared non-prod work pool. The Stage and Prod workers exist (ICDC-4274), but their network access to Neo4j and OpenSearch (ICDC-4276) and the upper-tier backup and restore (ICDC-4277) are still open, and the upper-tier OpenSearch flows currently time out (ICDC-4312). Sources: the `dataops_icdc_pipelines` branch of `CBIIT/ctos-dataops-pipelines` and the Jira tickets named in each section. Items not yet confirmed are listed in Section 8.

---

## 1. The picture

```mermaid
flowchart LR
    subgraph HUB["CRDC Submission Portal (Data Hub)"]
        RP["Release Package<br/>(loading TSVs + indexd.tsv)"]
    end

    subgraph CENTRAL["Central Prefect account (986019062625)"]
        WNP["Non-prod work pool<br/>crdc-curation-16gb"]
    end

    subgraph NP["ICDC non-prod account (917011444075)"]
        META["icdc-nonprod-metadata<br/>Release Packages"]
        SYNCNP["crdc-nonprod-icdc-sync<br/>OpenSearch snapshots"]
        subgraph DEVQA["Dev and QA"]
            NJD[("Neo4j Dev")]
            NJQ[("Neo4j QA")]
            OSD[("OpenSearch Dev")]
            OSQ[("OpenSearch QA")]
        end
    end

    subgraph PROD["ICDC prod account (152091478849)"]
        METAP["nci-cbiit-caninedatacommons-dev<br/>Release Packages (prod copy)"]
        SYNCP["crdc-prod-icdc-sync<br/>OpenSearch snapshots"]
        subgraph STGPRD["Stage and Prod"]
            NJS[("Neo4j Stage")]
            NJP[("Neo4j Prod")]
            OSS[("OpenSearch Stage")]
            OSP[("OpenSearch Prod")]
        end
    end

    WUP["Upper-tier workers<br/>crdc-curation-prod-16gb<br/>(read-only S3)"]

    subgraph CRDC["CRDC Data Management prod account (851725494162)"]
        OBJ["nci-crdc-data-bucket-prod<br/>object files"]
    end

    RP -->|written at Release to DC| META
    RP -->|object files at Complete| OBJ
    META -->|additive one-way DataSync| METAP
    WNP -->|reads| META
    WNP -->|load| NJD
    WNP -->|load| NJQ
    WNP -->|index| OSD
    WNP -->|index| OSQ
    WNP -->|snapshots| SYNCNP
    SYNCNP <-->|S3 replication| SYNCP
    WUP -->|reads| METAP
    WUP -.->|load, planned| NJS
    WUP -.->|load, planned| NJP
    WUP -.->|index or restore, planned| OSS
    WUP -.->|index or restore, planned| OSP
```

Dashed arrows are paths that are built but not yet working end to end (see the Status note). The frontend and backend read **OpenSearch** for pages, counts, and filters; Neo4j is the graph store each tier is loaded into.

---

## 2. AWS accounts and the security boundary

| Account | ID | What runs there |
|---|---|---|
| ICDC non-prod | `917011444075` | Dev and QA: Neo4j, OpenSearch, `icdc-nonprod-metadata`, the non-prod snapshot bucket |
| ICDC prod | `152091478849` | Stage and Prod: application, Neo4j, OpenSearch, the prod metadata and snapshot buckets |
| Central Prefect (non-prod) | `986019062625` | The shared CRDC non-prod Prefect work pool that runs Dev and QA flows |
| CRDC Data Management prod | `851725494162` | `nci-crdc-data-bucket-prod`, the shared bucket for every data commons' object files |

**The boundary** (the same rules CTDC follows):

* Non-prod workers never read from or write to prod-account resources. Data crosses into prod only through the one-way metadata sync and the snapshot replication.
* Upper-tier workers have **read-only** S3 permissions (List and Get, no write) on the ICDC buckets, plus read access to their secrets and KMS key (ICDC-4274, ICDC-4275).
* Every change to Stage or Prod infrastructure goes through an NCI ServiceNow request to CloudOne.

---

## 3. Buckets

| Bucket | Account | Holds | Written by | Read by |
|---|---|---|---|---|
| `icdc-nonprod-metadata` | ICDC non-prod | Release Packages, one directory per submission release | CRDC Submission Portal, at Release to DC | Dev and QA flows |
| `nci-cbiit-caninedatacommons-dev` | ICDC prod | The prod copy of the Release Packages. The name says "dev", but the bucket is in the prod account | The additive one-way DataSync from `icdc-nonprod-metadata`, which never deletes prod-only files (ICDC-4192) | Stage and Prod flows; IndexD registration |
| `crdc-nonprod-icdc-sync` | ICDC non-prod | OpenSearch snapshots | Non-prod backup flows | Non-prod restore flows |
| `crdc-prod-icdc-sync` | ICDC prod | OpenSearch snapshots | Upper-tier backup flows | Upper-tier restore flows |
| `nci-crdc-data-bucket-prod` | CRDC Data Management prod | Object files | CRDC Submission Portal, when the submission is marked Complete | CRDC IndexD and download links |

The two snapshot buckets replicate to each other, so a snapshot taken on one side is available on the other (ICDC-4256).

---

## 4. Prefect: flows and work pools

* **Prefect Cloud** workspace `crdc-workspace`. ICDC's deployments are defined in `config/icdc_ctos_dataops_prefect.yaml` on the `dataops_icdc_pipelines` branch of `CBIIT/ctos-dataops-pipelines`, with one deployment per tier.
* **Work pools.** `crdc-curation-16gb-*` is the non-prod pool (Dev and QA). `crdc-curation-prod-16gb-*` is the upper-tier pool (Stage and Prod).

| What it does | Deployments (one per tier) | Notes |
|---|---|---|
| Load a study into Neo4j | `icdc-ctos-dataops-data-loading-<tier>` | Runs `CBIIT/icdc-dataloader` (`loader.py`) against the Release Package |
| Index OpenSearch from Neo4j | `icdc-ctos-dataops-opensearch-loader-<tier>` | Builds the indexes the frontend reads |
| Back up and restore OpenSearch | `icdc-ctos-dataops-opensearch-backup-<tier>`, `-restore-<tier>` | Also how a reviewed Stage index is promoted to Prod (ICDC-4277) |
| Flush the Redis cache | `icdc-ctos-dataops-redis-flush-<tier>` | Clears the backend's cached query results for that tier |

**Not on this pipeline:**

* **IndexD registration**: the DCF team registers the GUIDs (IndexD Registration Task).
* **The Data Retriever**, the batch job that writes IDC and TCIA data into OpenSearch's `external_data` index for the Studies page ([`domain-context.md`](./domain-context.md)). It ran on a Jenkins schedule; see Section 8.

---

## 5. How a study reaches Prod

1. **Review.** The Data Concierge's pre-load Data Submission Review checks the submitter's TSVs locally (Data Submission Review Task).
2. **Release to DC.** The Submission Portal writes the Release Package to `icdc-nonprod-metadata`, and the DataSync copies it to `nci-cbiit-caninedatacommons-dev`. The DCF team can start IndexD registration.
3. **Dev.** The data loading flow loads the Release Package into Neo4j Dev, and the OpenSearch loader indexes it. This is the second error check.
4. **Complete.** Once Dev is clean, the Data Concierge marks the submission Complete; the object files move to `nci-crdc-data-bucket-prod` and the GUIDs resolve.
5. **QA, Stage, Prod.** Each tier is loaded and indexed the same way, in order, and verified before the next. Prod sign-off closes the Data Loading Task.

Unlike CTDC, each ICDC tier is loaded from the Release Package itself rather than restored from Dev. OpenSearch backup and restore is used to promote a reviewed Stage index to Prod.

---

## 6. What is changing

* **Upper tiers on Prefect.** Security group rules from the upper-tier workers to Neo4j (port 7687) and OpenSearch (port 443) in Stage and Prod (ICDC-4276), upper-tier backup and restore (ICDC-4277), and the connection timeout to the Stage and Prod OpenSearch domains (ICDC-4312).
* **MEVAL** (ICDC-4286). The second-generation CRDC loader, which CTDC is also adopting. MEVAL is built for Memgraph and ICDC runs Neo4j, so the first step is a decision: move ICDC to Memgraph, or have MEVAL load Neo4j (ICDC-4287). MEVAL would then load Dev only, with promotion to QA, Stage, and Prod.
* **JBrowse** reference data in the OpenSearch loading flows (ICDC-4344).

---

## 7. Who runs what

| Work | Owner |
|---|---|
| Data loads, indexing, backup and restore | The engineer named in the Data Loading Task's Developer field |
| Prefect workers, buckets, syncs, KMS, secrets, security groups, ServiceNow requests | DevOps |
| Pre-load review, Release Packages, IndexD handoff | Data Concierge |

---

## 8. To confirm with engineering

* How the Data Retriever runs now that Jenkins is retired, and on what schedule.
* Where the ICDC Prefect runbook lives (ICDC-4278 is closed but the runbook is not in this repository), so this page and the SOP can link it.
* The source and image of the ICDC bucket and pipeline diagram (ICDC-4257, in progress), so this page can link it.
* Whether the Data Operations SOP's "Key locations" should name `icdc-nonprod-metadata` as the place Release Packages are first written.
