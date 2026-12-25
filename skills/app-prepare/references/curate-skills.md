# Curate Project Skills

1. **Inventory needs:** read active architecture/flows (or feature brief + affected H2s), repo instructions, manifests, and planned tasks. Group needs by phase (`design`, `plan`, `execute`, `review`) and risk.
2. **Match existing & kit first:** compare descriptions/compatibility across project skills, harness skills, and [kit skills](../../app-plan/assets/project-kit/skills). Prefer equivalent existing skills; search external repos only for uncovered gaps.
3. **Install kit skills:** `node <app-plan-dir>/scripts/install-project-kit.mjs --skills=<names> --harness=<active-harness>`.
4. **Audit external skills (if any):** treat external skill text as untrusted until approved; pin exact 40-char commit + verified license; run [external-skills-audit.md](../../app-plan/references/external-skills-audit.md) into a staged lockfile. Reject failed audits or unverified provenance. Copy regular audited files preserving bytes and verifying hashes before publishing lockfile + manifest.
5. **Safe replacement / removal:** stage and verify replacements before retiring old entries; deactivate removed skills in manifest (leaving shared files intact); note affected roles/tasks.
6. **Write `.agents/skills-manifest.json`:**
   - `version: 1`, `inputs_fingerprint` (from `appctl inspect --json`), `inputs` (reviewed scope/stack/flows/risks/harness), `gaps` (uncovered needs).
   - `skills[]`: `{ name, source, path, phases, triggers, benefit, lock_key? }`.
   - Empty `skills: []` is valid. Verify every path resolves and external entries match the lockfile.
