# Upstream sources of factory-run

[Planning examples](../references/planning-examples.md) quotes three MIT-licensed passages verbatim. The links below point to the exact lines. [manifest.json](manifest.json) records each source, commit, path, inclusive line range and SHA-256 hashes of the original file, excerpt and licence.

| Source | Use | Licence and copyright |
|---|---|---|
| [github/spec-kit](https://github.com/github/spec-kit/blob/3a826c9955458c7f76d9b330153a88ffd7854954/templates/commands/clarify.md#L75-L123) | Ambiguity taxonomy | [MIT](LICENSES/spec-kit.txt) |
| [obra/superpowers](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/brainstorming/builder-check-prompt.md#L14-L22) | Missing decisions in a critique | [MIT](LICENSES/superpowers.txt) |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/skills/planning-and-task-breakdown/SKILL.md#L57-L77) | Vertical versus horizontal slices | [MIT](LICENSES/agent-skills.txt) |

Ideas only, no copied text: [mattpocock/skills at 0cf239c](https://github.com/mattpocock/skills/tree/0cf239c83ccd814b53e8d526dd7bef0e9a49aca3), [garrytan/gstack at df936b4](https://github.com/garrytan/gstack/tree/df936b4589614286164cab62da1da6d9a229ddcb), [Anthropic's feature-dev at 03ee161](https://github.com/anthropics/claude-plugins-official/tree/03ee161f621d745fa84a4b88e935cebdbf446fd3/plugins/feature-dev) and [ytvee-dev/webdev-agent-kit at 170504c](https://github.com/ytvee-dev/webdev-agent-kit/tree/170504cdabf24269e62fca3009229750351ac3cf).

## Method sources, ideas only

The Factory cites these projects at pinned commits for a method, a failure mode or an example. No text, code or data is copied or vendored; each licence is read from the repository at that commit and noted so the claim can be checked, except where a row says it is still to be verified. Papers cited by DOI or arXiv are citations and have no row.

| Source | Used by pack and file | Licence |
|---|---|---|
| [amElnagdy/design-hillclimb b339976](https://github.com/amElnagdy/design-hillclimb/tree/b339976333ea47fb85fc8483bb823443a765912c) | E experimentation.md (pointer to the existing Hillclimb rules) | MIT, (c) 2026 Ahmed Mohammed (amElnagdy) |
| [mattpocock/skills dc4eb4d](https://github.com/mattpocock/skills/tree/dc4eb4d7e5e8c7a6720fb10d7823984ad11b49bf) | A diagnosis.md | MIT, (c) 2026 Matt Pocock |
| [mattpocock/skills 61703f8](https://github.com/mattpocock/skills/tree/61703f8f71d668e40369940cc95e0d758d02e67b) | B contracts.md | MIT, (c) 2026 Matt Pocock |
| [obra/superpowers 522986d](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195) | A diagnosis.md | MIT, (c) 2025 Jesse Vincent |
| [addyosmani/agent-skills 57d90c8](https://github.com/addyosmani/agent-skills/tree/57d90c8b288b6d87787e6451f24af6e095ef4488) | A, B, C, D | MIT, (c) 2025 Addy Osmani |
| [boxed/mutmut 551a736](https://github.com/boxed/mutmut/tree/551a736487ee0b6ae724b6c4ce589154e0904d61) | A testing.md | BSD-3-Clause style (c) 2016 Anders Hovmöller (text says "Redistribution and use…"; textually BSD-3) |
| [casbin/casbin a357acb](https://github.com/casbin/casbin/tree/a357acb2b90c28092a797ab776247e6148b7a19d) | B security.md | Apache-2.0 |
| [adr/madr 0aeec91](https://github.com/adr/madr/tree/0aeec91ad7d208ecc1e8244b4d8b73ee11aeb26d) | B contracts.md | "MIT OR CC0-1.0" |
| [ankane/strong_migrations 6556c57](https://github.com/ankane/strong_migrations/tree/6556c578a895a585af27d0d5ed29acfda201c25f) | B data.md | MIT |
| [Shopify/job-iteration e72d7d5](https://github.com/Shopify/job-iteration/tree/e72d7d5fd4c5c1f52057b9b0b101b8ef07dc355b) | B data.md | MIT |
| [oasdiff/oasdiff 1a645e0](https://github.com/oasdiff/oasdiff/tree/1a645e0e09b956ad73911653393ef2d37023b28c) | B contracts.md | Apache-2.0 |
| [Sony/gobreaker fed8e9e](https://github.com/Sony/gobreaker/tree/fed8e9eb35f9cd3e5c2a67842c924346c3e1fbdd) | B contracts.md | MIT |
| [Netflix-Skunkworks/service-capacity-modeling 6208aac](https://github.com/Netflix-Skunkworks/service-capacity-modeling/tree/6208aac05cf38f362c793ae24007c143c3d2e9af) | B contracts.md | Apache-2.0 |
| [etcd-io/etcd 2288f74](https://github.com/etcd-io/etcd/tree/2288f7472b9cc2380ca54c5f57b0aa3635e4bdb1) | B contracts.md | Apache-2.0 |
| [radix-ui/primitives 72b4895](https://github.com/radix-ui/primitives/tree/72b4895e768dd6d54ba7e737413b0e48baad43a3) | C visual.md | MIT, (c) 2022 WorkOS |
| [microsoft/playwright 90e43c2](https://github.com/microsoft/playwright/tree/90e43c2c7d0559e7841e429b743885a8757661f9) | C visual.md, actual-verification.md | Apache-2.0 |
| [dequelabs/axe-core a2d21d2](https://github.com/dequelabs/axe-core/tree/a2d21d2becd4d3c6fe391b5b54f48b71119e744d) | C visual.md | MPL-2.0 (file-level copyleft). Idea only: no axe-core file or text is copied or vendored |
| [anthropics/skills c82f95b (webapp-testing)](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/webapp-testing) | C actual-verification.md | Apache-2.0 per `skills/webapp-testing/LICENSE.txt` (the repository root has no LICENSE file; cite this path) |
| [BurntSushi/ripgrep 4649aa9](https://github.com/BurntSushi/ripgrep/tree/4649aa9700619f94cf9c66876e9549d83420e16c) | C actual-verification.md | Unlicense OR MIT (COPYING) |
| [FlaUI/FlaUI c5e7eb7](https://github.com/FlaUI/FlaUI/tree/c5e7eb7af081e68534cb6b6890a38aa791ce4168) | C actual-verification.md | MIT, (c) 2016-2024 |
| [mobile-dev-inc/Maestro 7c7f4bc](https://github.com/mobile-dev-inc/Maestro/tree/7c7f4bc7affc80020b6fa14389fe23415c7530da) | C actual-verification.md | Apache-2.0 |
| [Orange-OpenSource/hurl 376b7e0](https://github.com/Orange-OpenSource/hurl/tree/376b7e0e45a4a5fa7c5c7d3a2b4a564498bb854e) | C actual-verification.md | Apache-2.0 |
| [nats-io/nats-server 1d6f7ea](https://github.com/nats-io/nats-server/tree/1d6f7eaf0bd966dd02c95b8d5f624868f1a62544) | C actual-verification.md | Apache-2.0 |
| [cli/cli e76c5f0](https://github.com/cli/cli/tree/e76c5f02e39f3936b0ac215b4f6594fea3b7ab6f) | D delivery.md | MIT, (c) 2019 GitHub Inc. |
| [argoproj/argo-rollouts 0c1c2cd](https://github.com/argoproj/argo-rollouts/tree/0c1c2cd923e07bb3b64cd8f3c0d61d8a66198d32) | D delivery.md | Apache-2.0 |
| [helm/helm 3d8990f](https://github.com/helm/helm/tree/3d8990f0836691f0229297773f3524598f46bda6) | D delivery.md | Apache-2.0 |
| [prometheus/client_golang 07a649b](https://github.com/prometheus/client_golang/tree/07a649b587de471c21cbd692ed2a9164a445ff9f) | D measurement.md | Apache-2.0 |
| [coreyhaines31/marketingskills 90606af](https://github.com/coreyhaines31/marketingskills/tree/90606af73c0848bc7d86e011a2e305c83961e0b3) | E | MIT, (c) 2025 Corey Haines |
| [growthbook/skills 52867bf](https://github.com/growthbook/skills/tree/52867bf8816ea10cd06c442c0ee3f42fbaf45ace) | E | MIT, (c) 2026 GrowthBook |
| [growthbook/growthbook f9d2ac7](https://github.com/growthbook/growthbook/tree/f9d2ac757a1b836bd9a3a7ee91929d69b47f3384) | E | MIT Expat except `enterprise` dirs (GrowthBook Enterprise License) — cited file packages/sdk-js is in MIT scope |
| [PostHog/posthog 91bf421](https://github.com/PostHog/posthog/tree/91bf421c3992a75773e7b2a5194978f76b57fa22) | E | MIT Expat except `ee/` (cited products/experiments path outside ee/) |
| [PostHog/posthog-js 64c6781](https://github.com/PostHog/posthog-js/tree/64c6781f4e7541cf0b440ba5a716f7e296b683dd) | E | root LICENSE Apache-2.0 (text says "Apache-2.0 AND MIT" per package — verify per package) |
| [open-feature/spec 1a20275](https://github.com/open-feature/spec/tree/1a20275d60843a4e9aa3f0b0b04bf89c13d075e5) | E | Apache-2.0 |
| [open-feature/js-sdk 7d2be71](https://github.com/open-feature/js-sdk/tree/7d2be712dbccb198125c5b3b961fb22e4ab73163) | E | Apache-2.0 |
| [spotify/confidence 0f12dd3](https://github.com/spotify/confidence/tree/0f12dd39afd15c48baf24e9d28fcbe72a905bb53) | E experiment-inference.md | Apache-2.0 |
| [statsmodels/statsmodels 278ff99](https://github.com/statsmodels/statsmodels/tree/278ff9950636cdd4939b4055e339a8e681d79cab) | E | BSD-3-Clause (LICENSE.txt, multiple copyright holders) |
| [tw-experimentation 0.1.2.4 (PyPI)](https://pypi.org/project/tw-experimentation/0.1.2.4/#files) | E | Licence to verify: the package metadata on PyPI gives none; the pack records Apache-2.0 from the source archive (SHA-256 recorded there). Not confirmed here. No text copied |
| [AhmedAbdelfattah0/ai-agent-skills e3e1a83](https://github.com/AhmedAbdelfattah0/ai-agent-skills/tree/e3e1a83) (logger/restorer last changed at [bce7c22](https://github.com/AhmedAbdelfattah0/ai-agent-skills/commit/bce7c22)) | continuity.md: decisions with reasons, deferred items and next steps; heading-bounded reads adapted to anchored labels and their entry ranges. No separate write or skill invocation | MIT, (c) 2026 AhmedAbdelfattah0 |
| [obra/episodic-memory a432bcbf](https://github.com/obra/episodic-memory/tree/a432bcbf) | continuity.md: short result with a source path and line range, not transcript archiving, a database or embeddings | MIT, (c) 2025 Jesse Vincent |

## Refreshing

1. Fetch the original file and root `LICENSE` at the old and proposed commits without running upstream code. Verify the old hashes, review the diff for changes in meaning and check the licence and copyright again.
2. Copy the new lines between the matching `<!-- upstream ... -->` markers without reformatting. Keep Factory guidance outside the markers. Replace the licence in `LICENSES/` and update the links, marker IDs and manifest entries together.
3. Compute SHA-256 from the downloads: the entire original file, the selected lines including their final LF, and the entire licence. Run `node --test tests/upstream.test.mjs` from the repository root. It checks local copies against the manifest offline, not against upstream.
4. Recheck affected planning scenarios and get independent review. Updates are manual.
