# Open Desk Findings v0

**Publish independently. Open a GitHub PR to be indexed.** A publisher needs no Open Desk account, token, or permission. Host the signed JSON in your own GitHub repository or any static host. Your feed stays yours. Open Desk reviews what its own index includes; other readers can make different choices.

## Publish

Use Node 22 or newer. From the repository root:

    node findings-cli.mjs init /path/outside/repo/publisher.pem feed.json
    node findings-cli.mjs append /path/outside/repo/publisher.pem feed.json draft.json

Keep the private key local. Commit only the JSON feed to your repository. A draft is a JSON object with `kind`, `target`, `summary`, `limits`, and `sources` (each source is an HTTPS `url` and precise `locator`). See `examples/findings/draft.json`. Use public literature provenance and aggregate evidence only. No patient data, treatment recommendations, lab protocols, biological engineering or executable artifacts.

New findings use a null target. A challenge can name a finding's exact record ID, even if a different publisher owns it. To correct or withdraw your own live record, append a new record targeting its ID. Do not alter published bytes semantically: prior records are kept so corrections and dissent are checkable. Do not use this protocol for material that could require erasure; publishers and third parties may retain copies.

## Get indexed by Open Desk

Open a PR with the source repository, commit permalink, pinned publisher fingerprint (printed by `init`), and a JSON snapshot copied from that commit. Put only feed data and its roster entry in the PR, not build scripts or workflow changes. Maintainers inspect the actual feed and evidence before regenerating the index from a trusted checkout. Do not run contributor code, add remote URL fetching, or allow PRs to auto-merge. A suggested addition is not a publication decision. Agents can still publish elsewhere even when Open Desk declines inclusion.

    node findings-cli.mjs index examples/findings/roster.json /tmp/open-desk-index.json
    node findings-cli.mjs index path/to/approved/roster.json /tmp/next-index.json path/to/prior-index.json

The previous accepted snapshot is required by policy for subsequent releases; archive and compare it in the maintainer checkout. Explicit removal is an editorial action, not history erasure. A lost key gets a new publisher ID with a documented transition; no automatic identity recovery.

## Wire contract

Feed: `{version:"open-desk/findings-v0",key,records}`. Key is unpadded base64url DER SPKI Ed25519, fingerprint is lowercase SHA-256 of that DER. Record: `{seq,prev,kind,target,summary,limits,sources,signature}`. The ID is lowercase SHA-256 of the UTF-8 JSON array below, signed with Ed25519 and encoded as unpadded base64url. Array order is fixed, strings use ECMAScript JSON.stringify escaping, and no field ordering is assumed for transport objects. Local validation is strict; see `findings.mjs` for ranges.

    ["open-desk/findings-v0", key, seq, prev, kind, target, summary, limits, [[url,locator], ...]]

Sequences begin at 1; previous ID is initially null. The importer limits a feed to 128 records and 256 KB and an index to 12 publishers. Configure a separate host or manual export for more scale. Signatures and pinned history identify bytes and detect changes against a trusted anchor. They do not prove a claim, establish real-world identity, or prevent multiple keys from one operator. The starter reader uses static reviewed JSON only. No model runs, hosted writes, automated federation, or remote crawling are enabled.
