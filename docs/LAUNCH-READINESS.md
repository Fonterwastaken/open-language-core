# Launch readiness matrix — public architecture scope

Scope of this matrix: the two public repositories and the locally/hosted
surfaces verifiable from them. The private application, its production
candidate and its curriculum simulation are tracked as external dependencies
(see [PRIVATE-INTEGRATION-HANDOFF.md](PRIVATE-INTEGRATION-HANDOFF.md)).
Statuses use only PASS / FAIL / PARTIAL / BLOCKED / NOT APPLICABLE — no
percentage scores.

| Requirement | Status | Implementation | Verification | Evidence | Limitation | Gate |
| --- | --- | --- | --- | --- | --- | --- |
| Public core builds & tests green | PASS | `packages/*`, `tests/*` | `npm ci && npm test` + GitHub Actions | 27/27 pass locally and in CI (PR #8, run 52140261773, incl. manifest check) | `main` gets this evidence when PR merges | A, B |
| Core ↔ OSS package drift eliminated & guarded | PASS | `scripts/compare-public-repos.mjs` | script exit code vs OSS snapshot | 26 shared files identical modulo EOF blank line; 0 content diffs | Guard is manual until both CIs run it | A, B |
| Canonical copy per component defined | PASS | `docs/PUBLIC-REPOSITORIES.md` | doc + script evidence | per-package table with rationale (not size-based) | OSS-side actions pending (below) | B |
| npm package name collision resolved | PARTIAL | both root `package.json` = `open-language-core@0.1.0`, `private: true` | inspection | collision is latent (nothing published) | fix is an OSS-side commit, outside this workspace; decision recorded | B |
| Public API compatibility contracts | PASS | `docs/COMPATIBILITY.md`, `tests/contracts.test.mjs` | export-surface snapshot tests | all 26 modules + content-factory pinned; policy-version & pack invariants tested | private app still must adopt the same snapshot | A, B |
| MCP lifecycle (claim→submit→review→receipt) correct | PASS (local) | `contributor/worker.mjs`, `modern-mcp.mjs` | unit + HTTP tests; `npm run contributor:demo` | full lifecycle run over HTTP with 3 identities reaches staged `accepted` | synthetic data only | B |
| MCP security / abuse resistance | PASS (local) | worker auth, leases, rate limit, URL validation, kill switch | `tests/contributor-security.test.mjs` | 11 adversarial tests pass (URL attacks, replay, injection-as-data, cross-lease misuse…) | hosted instance not re-tested from this sandbox | B |
| Hosted MCP works with 2 independent clients | BLOCKED | hosted pilot (private ops) | exact commands in handoff doc | `/health` reachable previously; lifecycle **not** re-verified from restricted sandbox | requires egress + issued tokens + a genuinely independent client; never fabricate | B |
| ≥100 useful, legally cleared assignments | PARTIAL | hosted pilot queue | public `GET /progress` | 251 slots reported (zh 216; ar/es/ja/ko/pl 7 each), all `available` | legal clearance per assignment not verifiable from public snapshot; none claimed/submitted observed | B |
| Independent review & staged-only semantics | PASS (code) | worker review slots, `publication: 'staged only'` | tests | self-review impossible; disagreement/uncertainty quarantines | two identities ≠ two humans (documented in mission text) | B |
| Real useful external contribution demonstrated | BLOCKED | — | handoff step 1 | local synthetic lifecycle passes; no real hosted contribution recorded | needs issued token, cleared assignment, independent reviewers | B |
| Contributor quickstart (~2 min) | PASS | `docs/CONTRIBUTOR-QUICKSTART.md` | commands executed from clean install locally | install→test→local server→lifecycle all run; honest local-vs-hosted split | hosted step requires maintainer-issued invitation | B |
| Licensing: code & original content | PASS (core) / PARTIAL (OSS content) | `LICENSE`, `CONTENT-LICENSE.md`, `NOTICE` both repos | `docs/LICENSING-AUDIT.md` | Apache-2.0 + rights-scoped CC BY 4.0; zero binary assets; release gate rejects PENDING/unconfirmed | OSS embedded-text provenance asserted at repo level, no per-record registry | A, B |
| Seven flagged private source files cleared | BLOCKED | private repo only | maintainer registry (handoff step 2) | files absent from both public repos | no access from this workspace; do not copy until cleared | A, B |
| Production app state (v0.21.0 @ 2f559315) | PARTIAL | private app / Cloudflare | `deployment.json` fetched | prod reports static v0.21.0 revision `2f559315e06b…` | parity with private main/RC and full UX regression are private-side | A |
| Course-completion regression fixed | BLOCKED (external) | private simulation harness | private evidence required | public fixtures cannot reproduce 2,287-competency simulation | see handoff step 3; public engine invariants added meanwhile | A |
| First-session UX / analytics verified | BLOCKED (external) | private app | production browser checks | no analytics or UX code in public repos | private workstream | A |
| Scientific agenda & measurement design | PARTIAL | `docs/SCIENCE-AGENDA.md` | doc review | hypotheses, validity threats, pilot protocol, privacy constraints; zero asserted citations/results | study itself needs recruited humans + linguistic review | C |
| Efficacy claims evidence-backed | FAIL (correctly not claimed) | public copy limits claims | README/CONTRIBUTING review | copy states effectiveness is untested hypothesis | Gate C science cannot pass without learner data — by design | C |
| Public progress transparency | PARTIAL | hosted `GET /progress` | code + endpoint shape | statuses/languages aggregates, `pilot: true`, staged-only meaning stated | richer funnel (claimed/rejected/quarantined over time) depends on hosted data | B |

## Gate answers (public-architecture evidence)

1. **Publish the public Mandarin beta?** Public-side: **no blocker found** —
   contracts, licensing posture for public assets, and honest claim wording
   are in place, and production `deployment.json` confirms a live static
   v0.21.0. The overall Gate A decision still depends on private-side items
   this workspace cannot verify (production parity, course simulation, UX).
   Treat as **conditional GO pending those private confirmations**, not a
   verified PASS.
2. **Open the public contributor network today?** **NO.** Blockers: hosted
   two-independent-client verification outstanding, no real cleared
   contribution demonstrated, seven private files uncleared, OSS package
   rename pending. The invitation-only pilot with local lifecycle is the
   honest public offer today.
3. **Make evidence-backed learning-effectiveness claims today?** **NO.**
   No learner data exists in the public repos; current copy correctly
   avoids efficacy claims. Smallest unlock: run the pilot protocol in
   `docs/SCIENCE-AGENDA.md` with recruited, consenting learners.
