# Skills Audit, Authoring & Manifest Schema

## 1. Audit Checklist (Every External / Generated Skill)
1. **Security**: Inspect `SKILL.md` + `scripts/` for prompt injection, credential leaks, `curl | sh`, destructive commands. Reject if unsafe.
2. **Version Fit**: Match exact versions in `ARCHITECTURE.md` (patch minor mismatches locally).
3. **Trigger Hygiene**: Hyphenated `name`, sharp 15–25 word `description`, bulky tables in `references/`.
4. **Zero Contradictions**: Nothing conflicts with `ARCHITECTURE.md` / `DESIGN.md` (e.g., recommending raw `<select>`).

## 2. Tier 3 Custom Skill Rules
- Valid YAML (`name`, crisp `description`), **≤50–70 lines** (`references/` for big tables).
- Project-specific deltas ONLY (no `AGENTS.md` copy, no generic lectures), ending with a 1–3 line check.

## 3. `.agents/skills-manifest.json`

```json
{
  "version": 1,
  "generated_at": "YYYY-MM-DD",
  "skills_root": ".agents/skills",
  "skills": [
    {
      "name": "context7",
      "tier": "core-default",
      "source": "upstash/context7",
      "path": ".agents/skills/context7/SKILL.md",
      "domains": ["universal"],
      "priority": "on-demand",
      "purpose": "Fetch live version-specific library docs",
      "audit_status": "verified"
    }
  ]
}
```
**Standard `domains`**: `universal` | `design` | `frontend` | `mobile` | `desktop` | `backend` | `database` | `integrations` | `qa` | `visual-qa` | `review` | `security` | `debugging` | `devops`
