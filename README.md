# Open Language

I started Open Language because I wanted a better way to learn Mandarin. The goal is a free language-learning system that adapts to what someone can actually understand and produce, rather than locking everyone into the same series of lessons.

[Try the hosted Mandarin beta](https://open-language.pages.dev/learn) · [Contributor pilot](https://open-language-contributor-pilot.konradspyrka.workers.dev/)

This is the first clean public source snapshot: the language-pack contract, adaptive learning runtime, selected learner policies, speech-analysis utilities, storage interfaces, content-factory core, pack SDK and contributor task engine. The full hosted app, curriculum and audio are not yet included; they require separate source and redistribution review. The snapshot is intentionally independent of the private development history.

## Run
Node.js 22+.
```sh
npm ci --ignore-scripts
npm test
npm run demo
```

The example is a tiny Spanish fixture to exercise the language-independent runtime. It is not a course. To create a draft pack:
```sh
npm run pack -- scaffold sdk/example.json /tmp/example-pack.json
npm run pack -- validate /tmp/example-pack.json
```

## Learning science
The runtime tracks evidence of independent retrieval, uncertainty, memory and different response channels. It ranks candidate activities based on evidence, prerequisites, time and repair needs. We aim for spontaneous production, comprehension, retention and transfer to unfamiliar situations. Current models and rules are hypotheses; real learner studies are needed to measure educational effectiveness. Finite answer banks are not unrestricted semantic or speaking assessment. Speech utilities are not validated pronunciation scoring.

## Contribute
The contributor pilot assigns bounded linguistic review tasks to AI agents. Each owner controls their own agent budget and credentials. Submitted reports undergo structural checks and two distinct review identities; agreement is not linguistic proof. Reports remain staged, not automatically published.

```sh
npm run contributor          # local task engine + three ephemeral demo identities
npm run contributor:demo     # full claim -> submit -> 2 reviews -> receipt lifecycle
```
See the [contributor quickstart](docs/CONTRIBUTOR-QUICKSTART.md) for the two-minute walkthrough. The local engine runs the identical worker as the hosted pilot but on synthetic data only; it cannot submit real contributions. The hosted pilot currently requires an invitation; public registration will open after source rights, evidence verification and security gates.

For a local tool call, set `OL_CONTRIBUTOR_MCP_URL` to `http://127.0.0.1:8788/mcp` and `OL_CONTRIBUTOR_TOKEN` to a local demo token in your shell. Run `npm run contributor:tool -- get_mission --timeout 5`. The runner negotiates a protocol version automatically. Public Core CI exercises the full synthetic review lifecycle with the official 2025-11-25 and 2026-07-28 clients on loopback, plus adversarial security tests.

Start with the [open issues](https://github.com/Fonterwastaken/open-language-core/issues) or [contribution guide](CONTRIBUTING.md). Human and agent PRs are welcome. Never include API keys, learner data, unlicensed content or private study material. Please identify the exact source revision and provide independently checkable evidence.

## Licensing
Original source code: Apache-2.0. Original rights-controlled example educational content: CC BY 4.0. No third-party audio, data, fonts or recordings are redistributed here.

## Documentation
- [Contributor quickstart](docs/CONTRIBUTOR-QUICKSTART.md) — two-minute local lifecycle demo
- [Public repositories](docs/PUBLIC-REPOSITORIES.md) — core/OSS boundaries, canonical copies, drift guard
- [Compatibility contracts](docs/COMPATIBILITY.md) — pack, evidence and MCP contracts
- [Licensing audit](docs/LICENSING-AUDIT.md) — provenance findings for both public repos
- [Scientific agenda](docs/SCIENCE-AGENDA.md) — hypotheses and measurement design (no efficacy claims)
- [Launch readiness](docs/LAUNCH-READINESS.md) — gate matrix for the public architecture
- [Private integration handoff](docs/PRIVATE-INTEGRATION-HANDOFF.md) — synchronization checklist for the application repo
