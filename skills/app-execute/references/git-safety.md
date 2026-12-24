# Git Safety Protocol

1. **Branch first:** never commit directly to `main`.
   - Milestone: `git checkout -b m<n>-<slug>` from `main`.
   - Quick task: `git checkout -b fix/<slug>` from `main`.
2. **Atomic commits:** one commit per task (conventional prefixes: `feat:`, `fix:`, `test:`, `chore:`, `docs:`).
3. **Parallel worktrees (optional):** when running two independent writers in parallel, use separate git worktrees on disjoint files; never run concurrent installs in the same workspace.
4. **No destructive surprises:** never force-push (`--force` / `--force-with-lease`), never `reset --hard` over uncommitted user work, never commit `.env` or secrets.
5. **Finishing a branch:** after the Exit Gate passes and the user approves, ask whether to:
   - Merge locally into `main` (`--no-ff` or squash)
   - Push and open a Pull Request
   - Keep the branch as-is
   Never push or merge into `main` without explicit user approval.
