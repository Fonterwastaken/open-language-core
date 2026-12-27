# Public repositories: boundaries, canonical copies and synchronization

Open Language has three repositories. This document covers only the two public
ones; the private application repository is out of scope for this workspace and
is referenced only in [the integration handoff](PRIVATE-INTEGRATION-HANDOFF.md).

| Repository | Visibility | Role |
| --- | --- | --- |
| `Fonterwastaken/open-language-core` (this repo) | public | Language-pack contract, learning runtime subset, content-factory, pack SDK, contributor MCP task engine |
| `Fonterwastaken/open-language-oss` | public | Standalone engine snapshot: full learner-experience package set, Mandarin demo pack, source manifest |
| `Fonterwastaken/open-language` | private | Hosted application, full curriculum/audio, deployment. Not mirrored here. |

## Evidence (verified by tool, not by impression)

`node scripts/compare-public-repos.mjs <path-to-oss>` compares every file under
`packages/` in both repositories after normalizing CRLF and end-of-file
whitespace. Current result against the OSS snapshot:

- **26 shared source files are content-identical.** The only byte difference is
  one extra blank line at end-of-file in the OSS copies.
- **0 shared files have content drift.**
- OSS has **38 additional `learner-experience` modules** (50 files total there
  vs 12 here), including data-heavy embedded practice modules
  (`domain-dialogues.ts`, `domain-reading.ts`) and Mandarin-specific modules
  (`character-families.ts`, `handwriting.ts`, `immersion.ts`, …) plus a barrel
  `index.ts` that this repo does not ship.
- This repo uniquely contains `contributor/` (MCP task engine), `sdk/`,
  `packages/content-factory/`, contributor tests and `AUDIT.md` checksum
  manifest. The OSS repo uniquely contains `examples/mandarin-demo.json`,
  `RELEASE-SCOPE.md` and `source-manifest.json`.

| Package | Shared files | Content state | OSS-only | Core-only |
| --- | --- | --- | --- | --- |
| `language-ir` | 1 | identical | 0 | 0 |
| `learning-runtime` | 7 | identical | 0 | 0 |
| `speech-core` | 3 | identical | 0 | 0 |
| `storage` | 3 | identical | 0 | 0 |
| `learner-experience` | 12 | identical | 38 | 0 |
| `content-factory` | 0 | — | 0 | 1 (`index.mjs`) |

Because every shared file is content-identical, the shared APIs are identical
by construction: there is currently **no incompatible-API drift** between the
public repositories. The risk is future drift, not present divergence.

## Canonical-copy decision

Size was not used as the criterion. The decision rule is: the copy that is
exercised by tests and tooling in its home repository is the reference copy,
and the other copy must stay normalized-identical to it.

| Component | Reference (canonical) copy | Rationale |
| --- | --- | --- |
| `language-ir` (`validatePack`) | this repo | exercised by `sdk/pack.mjs`, `content-factory` and core tests |
| `learning-runtime` | this repo | exercised by core tests and the contributor example flow |
| `speech-core` | this repo | same shared content; kept with the runtime it feeds |
| `storage` | this repo | same shared content; core tests cover the interfaces |
| `learner-experience` (12 shared modules) | this repo | identical content; core ships these with tests |
| `learner-experience` (38 OSS-only modules) | `open-language-oss` | only copy; promotion into this repo requires the licensing review in [LICENSING-AUDIT.md](LICENSING-AUDIT.md) plus tests |
| `contributor/` MCP engine, `sdk/`, `content-factory` | this repo | only copy |
| Root `LICENSE` (Apache-2.0) | identical in both | no action |

End-of-file canonical form is **exactly one trailing newline** (the form this
repo already uses). The OSS copies currently carry one extra blank line; that
is formatting-only drift and should be trimmed on the OSS side at its next
sync. It does not affect behavior.

## Package-name collision (action required on the OSS side)

Both root `package.json` files declare `"name": "open-language-core"` and
`"version": "0.1.0"`. Both are `"private": true`, so nothing is published to a
registry today, but identical names make tarballs, logs and future publication
ambiguous.

Decision recorded here (reversible, this repo keeps its name because it
matches the repository name):

- This repo: keep `open-language-core`.
- OSS repo (maintainer action, outside this workspace): rename the root
  package to `open-language-oss` and version it independently. Until then,
  never publish either tarball under the shared name.

Relatedly, both READMEs present a "Core" title. This repo's README is titled
"Open Language"; the OSS README is titled "Open Language Core". Recommend the
OSS title becomes "Open Language Engine — OSS snapshot" at rename time so the
two entry points are distinguishable. No repository is deleted, archived or
consolidated by this document.

## Synchronization rules

1. Any change to a shared file lands in **both** repositories in the same
   release cycle, then `AUDIT.md` (here) and `source-manifest.json` (OSS) are
   regenerated.
2. Before release, run `node scripts/compare-public-repos.mjs <oss-path>` and
   require exit code `0` (no content drift).
3. Promoting an OSS-only `learner-experience` module into this repo requires:
   provenance/licence verification, a regression test, and an explicit entry
   in [COMPATIBILITY.md](COMPATIBILITY.md).
4. Root files intentionally differ (README positioning, CI, scripts taxonomies
   such as `contributor:*` here vs `demo` there). Differences outside
   `packages/` are documentation-level and reviewed per repo; they are not
   drift.

## What this does not claim

Identical shared code does not imply the hosted application (private repo,
production v0.21.0) runs this snapshot. Production parity is tracked in
[LAUNCH-READINESS.md](LAUNCH-READINESS.md) as an external dependency.
