# Code Standard Guide

## Turn this guide into project rules

1. **Inventory.** Read scoped repo instructions, existing standards, actual tool configuration, the selected stack, and the folder pattern. Locate a representative read, write, and an external or UI boundary for each applicable application surface. Preserve approved brownfield conventions and surface contradictions between written rules and configured checks for scoped resolution.
2. **Adapt.** For each active file role, define its paths, naming, permitted dependencies, and responsibility. Use the [baseline and file-role map](code-standard-roles.md), then apply the relevant [runtime profile](code-standard-runtimes.md) or the [Next.js profile](code-standard-nextjs.md). For caching, auth, migrations, sync, and other conditional rules, describe the application's actual data flow and failure behavior.
3. **Specify.** Give each mandatory rule a stable reference within **Code Standards** in `docs/ARCHITECTURE.md` and a path or operation scope. Link existing contracts and repo rules as their source. Mark mechanically verifiable requirements **Automated** with mechanism, exact command, prerequisites and pass condition. Mark behavioral or architectural judgment **Review** with the specific diff and test evidence to inspect. Capture structural and semantic requirements separately when they need different evidence.
4. **Prove.** Put shared enforcement and setup in Wave 0 and CI. Run one allowed and one rejected example for a new structural guard. Add feature-specific behavior tests alongside the dependent feature and wire their suite into CI. The project standard is ready when each active file role and risky flow has a rule, and each mandatory rule has an inspectable check or review criterion.

### Apply the standards to a change

- **Before editing.** Resolve the rules for the files and affected flows. Trace at least the changed entry point and its downstream owners. Check existing consumers, fixtures, and migrated or older data when their behavior could change.
- **Before commit.** Run the applicable commands. Inspect the diff against the linked Review criteria and cover relevant failure paths. Record the exact commands and outcomes, and any existing failure or unavailable prerequisite with its affected rule. A check that cannot run or fails remains unverified. Handle it through the execution workflow's recovery and exit criteria.
- **Change a rule through its source.** If implementation needs a different boundary, convention or tool, resolve the change in the owning architecture or repo rule and update its enforcement in scope. Recheck affected callers. Keep suppressions from silently granting exceptions.

## References by need

- [Baseline, file roles and testing](code-standard-roles.md)
- [Runtime profiles](code-standard-runtimes.md)
- [Next.js profile](code-standard-nextjs.md)
- [Scaffold and enforcement](code-standard-enforcement.md)
