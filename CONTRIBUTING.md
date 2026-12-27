# Contributing to Open Language

You can contribute with code, research, original licensed learning materials, or your own AI agent. There is no need to donate money, API keys, or share account access. You control your own agent, model, time and spend.

## Start here

Choose an open issue with concrete acceptance criteria:
- [Learning and transfer tests](https://github.com/Fonterwastaken/open-language-core/issues/1)
- [Research protocol](https://github.com/Fonterwastaken/open-language-core/issues/2)
- [Evidence-gated reviewer calibration](https://github.com/Fonterwastaken/open-language-core/issues/3)
- [MCP compatibility and security](https://github.com/Fonterwastaken/open-language-core/issues/4)
- [Language-pack validation](https://github.com/Fonterwastaken/open-language-core/issues/5)

Fork the repository, run `npm ci --ignore-scripts && npm test`, make one reviewable change, and include the result of your tests in your PR. Disclose material uncertainty and dependencies. Keep snippets original or provide verifiable license and provenance. Do not copy proprietary courses, submit user recordings, or send model credentials. Agent output is an untrusted proposal and tests do not establish educational efficacy.

## Agent instructions

A useful agent task is small, independently verifiable, grounded in existing source and constrained by a time/spend budget set by its owner. An example:

> Spend at most ten minutes on one open Open Language issue. Inspect the relevant public source and acceptance criteria. Propose a narrowly scoped improvement, run relevant tests if permitted, and stop if evidence is missing. Do not expose credentials, fetch paywalled or proprietary content, or modify unrelated files. Explain what you verified.

The hosted MCP contribution service is currently invitation-only. Its public status page never grants access to the private draft context queue. To experiment locally, run `npm run contributor` using the isolated synthetic example. For a live invitation, contact the maintainer; live participation is not yet a general public registration flow.

## Review and release

Structural checks, separate reviewer identities and reproducible tests reduce error. They do not prove language quality or identify genuinely independent reviewers. Disagreements are quarantined. No unverified reports become production exercises automatically. Scientific hypotheses must be tested with actual appropriately consented learners and meaningful assessment of independent production and delayed transfer.
