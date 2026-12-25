# Tech Stack Guide

## Select the baseline

1. **Extract constraints.** Read PRD/SPEC and record requirement IDs, deployment and distribution targets, team skills, budget, and existing commitments. Classify each constraint as required, preferred, or unknown. Carry unresolved assumptions with the evidence needed to resolve them. Where a choice depends on scale, define a workload and threshold from the spec or record a proposed assumption for approval.
2. **Draw the smallest end-to-end topology.** Identify the end-user surface, the source of truth for each data class, the trust boundaries, and where work must outlive a request or process. Record the existing manifests, locks, release pipeline, tests, and data contracts for brownfield work. Put the current stack on the shortlist and price any migration, including data transfer, compatibility and cutover.
3. **Shortlist complete combinations.** Start with the matching recipe and use the catalog for substitutions. Compare the simplest feasible combination with one credible alternative for each costly fork. Compare runtime + host + driver + auth or the full device + release-tool chain together. Give each added layer a requirement, including indirect dependencies brought in by the framework.
4. **Filter, then rank.** Reject a combination that fails a required constraint and record the reason. Mark unknown hard requirements pending with a proof, stage, and expected result. Rank viable options in the project's priority order using evidence such as target support, testability, delivery effort, ongoing operations and total cost, recovery and migration, and the team's ability to maintain it. Choose the simpler option when evidence and fit are otherwise comparable. If every option fails, bring the conflicting constraint and tradeoff to the interview.
5. **Propose the choice.** Show the recommended combination, its relevant alternative, decisive evidence, known downside, and any pending proof. Resolve decision-critical unknowns that can be checked before approval. If proof needs the scaffold, state the conditional assumption at the existing approval gate, schedule the earliest check, and hold dependent work if it disproves the choice.

| Decision | Evidence to collect before choosing |
| --- | --- |
| Surface and rendering | Indexable routes, offline entry, install/store requirements, browser/device/OS matrix, native integrations, accessible components. Compare static output, client rendering, and server rendering per route or surface. |
| API and topology | Who calls it, release cadence of clients, trust boundary, independent deployment and scaling needs. Use an in-process module for colocated server work, a stable protocol for independently released clients, and a separate deployment when an actual runtime or operational constraint requires it. Design mobile and public API compatibility across version skew. |
| Data and identity | Device-local vs shared authority, query shapes and integrity constraints, tenant/access model, retention, residency, backup and restore targets, provider export. Add accounts for an identity or access requirement. Treat offline sync as its own design with lifecycle and conflict tests. |
| Execution and release | Runtime APIs, DB driver and pooling, native module support, job limits, streaming, secrets, migrations, signing, preview isolation, deployment and rollback. Check the combination on the actual host/device class. |
| Cost and ownership | Estimate baseline and peak usage for storage, requests, compute, egress, builds, third-party calls, and recovery. Record the costly dimension and its expected workload. Choose the owner for provider alerts, upgrades, incidents and data export. |

**Example decision.** An inventory app requires on-device writes in airplane mode and data preservation across upgrades. An Expo + local SQLite candidate is viable if a release build runs on supported devices, a prior DB fixture upgrades without data loss, and writes survive process restart. An API-only candidate fails offline writes. If team sharing enters scope, compare local-first sync and a server-authoritative design against the same offline requirement. Specify conflict and retry behavior before selecting a provider.

## Look up only the affected choices

- [Web, mobile, and UI](stack-surfaces.md)
- [Backend, data, and database access](stack-data.md)
- [Identity, billing, and email](stack-integrations.md)
- [Quality checks and operations](stack-operations.md)
- [Desktop and CLI](stack-headless.md)
- [Starting combinations by product](stack-recipes.md)

## Record and verify

- In `docs/ARCHITECTURE.md`, record each active layer, its requirement or constraint, chosen version or compatibility range, and its verification status. Verify features and limits against official docs for the selected version and target. Use `Verified` with evidence, or `Pending` with a linked check. Mark unused layers with the reason for omission when that explains the topology.
- Record costly forks in an ADR with the shortlist, eliminated options, winning tradeoff, downstream implications and revisit condition. Include migration and recovery implications where applicable.
- Give each compatibility check an environment, prerequisites, exact command or reproducible procedure, expected result, and execution stage. Include a frozen install plus the earliest representative build, deployed preview, emulator, installer or headless smoke test that can prove the constraint. Checks needed to build the baseline belong in Wave 0. Give feature-dependent checks a named task before shipping the dependent capability.
- For every selected framework, runtime, and stateful integration, choose the matching rules, local commands, and CI checks from the [Code Standard Guide](code-standard-guide.md). Complete the baseline when every active layer is traced and each unresolved assumption has an explicit proof or decision.
