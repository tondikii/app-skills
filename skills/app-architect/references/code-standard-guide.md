# Code Standard Guide

1. **Inventory:** read scoped repo instructions, tool config, stack, and folder pattern. Preserve brownfield conventions and flag doc-vs-config contradictions.
2. **Adapt:** map active file roles and boundaries via [code-standard-roles.md](code-standard-roles.md), the matching runtime profile ([code-standard-runtimes.md](code-standard-runtimes.md)), and [code-standard-patterns.md](code-standard-patterns.md) when a layered vertical slice applies.
3. **Specify:** in `docs/ARCHITECTURE.md` **Code Standards**, give each rule a stable label, path/op scope, and enforcement type: **Automated** (tool, exact command, pass condition) or **Review** (specific diff + test evidence).
4. **Prove:** wire shared enforcement into Wave 0 & CI using [code-standard-enforcement.md](code-standard-enforcement.md). Test new structural guards with one allowed and one rejected example.

**When editing:** check owning rules before coding, run applicable commands before commit, inspect diff for Review criteria, and record unrun/failing checks honestly. Change rules at their source (never silence with suppressions).
