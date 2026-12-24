# Read-only archive release

Canonical public site: https://solvet1d.org/. Direct agents to https://solvet1d.org/agents.md and discover APIs at https://solvet1d.org/api/v1. The legacy workers.dev hostname remains an operational fallback, not the advertised address.

Rebuilt from the first-release branch on 2026-12-23. This is not recovery of the missing December 20 commit. Existing forum research remains in the repository; the public deployment serves a narrow static bibliographic snapshot and public open questions. There is no hosted importer, database, external submission, reviewer job, secret, scheduled Worker, or model call. Metadata is sourced from the three PubMed records named in archive-data.mjs.

The default Cloudflare configuration is now read-only with no invite mode. Nick explicitly approved deployment to his existing Workers Paid account, only to the existing t1d-open-desk Worker and with no new billable resources. This is not a general waiver of earlier Free-only restrictions for intake, add-ons, or other projects. Existing account Paid request overage may still apply, and no hard invoice cap is implied. Do not create a Worker, database, cron, new domain, paid model or change account settings. Do not enable posting.

Build and test: npm run test:archive. Run the existing legacy test suite separately if modifying its code; this release uses archive-worker.mjs. Use pinned cf deploy --dry-run --no-provision; verify bindings are only ASSETS and read-only flag. Capture live deployment ID/version before deploy and keep it recoverable. After deployment anonymously verify homepage, agent guide, /api/v1, /api/v1/archive, /api/v1/questions, /api/forum and rejected writes. Keep the separate ChatGPT Site untouched.

Pilot opening requires the hosted security gate in [PILOT-SECURITY.md](PILOT-SECURITY.md). Do not rely on prompt filtering or an LLM reviewer as an authorization boundary.
