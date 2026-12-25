# Identity, billing, and email

For PWA/offline update UX, email deliverability (SPF/DKIM/DMARC, bounce suppression, unsubscribe), and billing edge cases (dunning, proration, refunds, out-of-order webhooks), see [domain-edge-cases.md](domain-edge-cases.md).

| Candidate | Use when | Verify |
| --- | --- | --- |
| Better Auth | A TypeScript team wants to store auth data in its own database. | Adapter, session flows, and schema generation. |
| Clerk | Managed sign-in and organization or team lifecycle are needed. | Membership/role mapping and resource authorization. |
| Supabase Auth | Existing Supabase data needs identity integrated with row-level policies. | Token handling, policies for each actor, and privileged access. |
| Stripe / Lemon Squeezy / Polar | Global payments or subscriptions. Compare direct processing with merchant-of-record offerings. | Business eligibility, tax/refund responsibilities, and sandbox webhooks. |
| Midtrans / Xendit | Local methods such as QRIS, virtual accounts, or e-wallets serve supported markets. | Account eligibility, required payment channels, and settlement. |
| RevenueCat | The product needs app-store purchases or entitlements. | Applicable store rules, sandbox purchases, and restore. |
| Resend + React Email | Transactional delivery and code-owned templates. | Sender verification, rendering, and retries. |
| Existing identity provider via OIDC / SAML | Enterprise SSO or an existing organization account policy is required. | Callback and logout flows, tenant/role mapping, and onboarding/offboarding. |

### AI capabilities

| Candidate | Use when | Verify |
| --- | --- | --- |
| Provider SDK / Vercel AI SDK | Use a direct SDK for simple model calls or evaluate the AI SDK for TypeScript streaming, tools, or generative UI. | Provider/model, output validation, host streaming, redacted traces, budget, and timeout behavior. |
| Mastra | TypeScript AI workflows need orchestration, memory, or retrieval. | Workflow persistence, provider, and runtime. |
| LangGraph | Stateful workflows need explicit orchestration and recovery. | Checkpoint/resume, approvals where required, and workflow tests. |
| Pydantic AI | Python AI features require typed input and validated structured output. | Model/schema support and invalid-output handling. |
| MCP | The product needs a standard interface to tools or external data. | Transport, credentials, tool access, and error handling. |
