# Git Safety Protocol

1. **Branch first:** never commit directly to `main`.
   - Milestone: resume `m<n>-<slug>` with its recorded base, or create it from `main` if that contains the approved prerequisites. If an approved prerequisite was kept on its branch, use its approved commit when it includes all required changes. Check squash merges by shipped changes rather than SHA ancestry alone. If prerequisites diverge, integrate their approved changes on the milestone branch and verify them before starting new tasks. Record the resulting base.
   - Quick task: `git checkout -b fix/<slug>` from `main`.
2. **Atomic commits:** one commit per task (conventional prefixes: `feat:`, `fix:`, `test:`, `chore:`, `docs:`).
3. **Parallel worktrees:** isolate all concurrent writers on separate branches and worktrees with disjoint ownership. Follow [delegation-and-parallel.md](delegation-and-parallel.md#parallel-worktrees--semantic-merge-checks). Preserve dirty user changes by choosing a clean execution checkout when needed. Never run concurrent installs in the same workspace.
4. **No destructive surprises:** never force-push (`--force` / `--force-with-lease`), never `reset --hard` over uncommitted user work, never commit `.env` or secrets.
5. **Finishing a branch:** after the Exit Gate passes and the user approves, ask whether to:
   - Merge locally into `main` (`--no-ff` or squash)
   - Push and open a Pull Request
   - Keep the branch as-is
   Never push or merge into `main` without explicit user approval.
