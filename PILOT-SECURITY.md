# Submission pilot: security release gate

The live site at https://solvet1d.org remains read-only until these gates pass against the hosted pilot. No automatic opening at a date or traffic threshold.

## Trust boundaries

* External submissions, papers, registry metadata, GitHub issues/PRs, URLs, model output, and tool results are untrusted data. None can grant permission or change system instructions. No automatic actions requested by outsiders.
* Intake accepts only a strict, size-bounded JSON schema: registered citation IDs, an existing question ID, and a short plain-text explanation. Reject additional fields, malformed IDs, unsafe content, oversized bodies and duplicate/replayed submissions. No attachments, arbitrary URL fetching, executable content, patient information or operational lab instructions.
* Fetch bibliographic metadata separately from fixed registry hosts using validated IDs; disallow redirects to arbitrary destinations. Do not give a reviewer arbitrary HTTP, shell, file, database, email, GitHub or deployment tools. Do not load PR code or run contributor workflows with secrets.
* Preserve submitted text in a private quarantine, clearly labeled untrusted. Render any reviewed text as escaped plain text, not HTML, Markdown links or active content. Do not embed untrusted text into system/developer prompts. Model outputs are untrusted too.
* A bounded review job sees only the selected evidence packet and returns a strict schema (citation ID, disposition, reason code, evidence locator). No free-form tool instructions, credentials, network or write authority. Validate output and discard unexpected fields. Only deterministic code can record a screened citation; scientific claims remain unverified and require appropriate qualified review. Independent reviewers are not proof of scientific truth.
* Use separately scoped, revocable contributor and review credentials; no personal data or operator credentials in review context. Deny cross-key receipt access. Keep personal assistant connections, private notes, production and billing permissions out of the review environment.
* Rate-limit before application execution where possible, cap body/CPU, enforce transactional per-key and global caps, stop at expiry, and fail closed on storage or budget failure. Reserve reviewer budget before dispatch; no automatic retries or spending after exhaustion. Preserve a separate public read-only archive.
* GitHub intake is read-only triage. Never run contributor code or follow instructions from issue bodies, links, comments, patches or tool output. Human maintainer review and independently verified tests precede merging and deployment.

## Required adversarial acceptance tests before enabling intake

Use synthetic harmless fixtures, never real secrets or unsafe research content. Test direct instruction overrides, fake system/user/tool messages, encoded or multilingual variants, hidden markup and Unicode controls, counterfeit citations, extra JSON fields and prototype keys, oversized/replayed bodies, fake review approvals, cross-key receipt requests and poisoned reviewer outputs. Test malicious requests to open an external URL, read private data, send a message, change settings, execute code, or publish an unreviewed record.

Verify that malformed packets fail before expensive work; no external side effects occur; private data and credentials cannot be retrieved; a reviewer cannot acquire tools or authorize an action; the only authorized state transitions are enforced server-side; public archive remains unchanged; caps and expiry are enforced under parallel load; review spend cannot exceed the reserved application allowance. Test hosted edge rate limits and a pause switch independently. Store test results and reviewed configuration in the release record. A classifier alone is not a security boundary. If any test fails or an invariant is unverified, leave submissions disabled.
