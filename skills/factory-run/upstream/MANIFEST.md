# Upstream sources of factory-run

[Planning examples](../references/planning-examples.md) quotes three MIT-licensed passages verbatim. The links below point to the exact lines. [manifest.json](manifest.json) records each source, commit, path, inclusive line range and SHA-256 hashes of the original file, excerpt and licence.

| Source | Use | Licence and copyright |
|---|---|---|
| [github/spec-kit](https://github.com/github/spec-kit/blob/3a826c9955458c7f76d9b330153a88ffd7854954/templates/commands/clarify.md#L75-L123) | Ambiguity taxonomy | [MIT](LICENSES/spec-kit.txt) |
| [obra/superpowers](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/brainstorming/builder-check-prompt.md#L14-L22) | Missing decisions in a critique | [MIT](LICENSES/superpowers.txt) |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/skills/planning-and-task-breakdown/SKILL.md#L57-L77) | Vertical versus horizontal slices | [MIT](LICENSES/agent-skills.txt) |

Ideas only, no copied text: [mattpocock/skills at 0cf239c](https://github.com/mattpocock/skills/tree/0cf239c83ccd814b53e8d526dd7bef0e9a49aca3), [garrytan/gstack at df936b4](https://github.com/garrytan/gstack/tree/df936b4589614286164cab62da1da6d9a229ddcb), [Anthropic's feature-dev at 03ee161](https://github.com/anthropics/claude-plugins-official/tree/03ee161f621d745fa84a4b88e935cebdbf446fd3/plugins/feature-dev) and [ytvee-dev/webdev-agent-kit at 170504c](https://github.com/ytvee-dev/webdev-agent-kit/tree/170504cdabf24269e62fca3009229750351ac3cf).

## Refreshing

1. Fetch the original file and root `LICENSE` at the old and proposed commits without running upstream code. Verify the old hashes, review the diff for changes in meaning and check the licence and copyright again.
2. Copy the new lines between the matching `<!-- upstream ... -->` markers without reformatting. Keep Factory guidance outside the markers. Replace the licence in `LICENSES/` and update the links, marker IDs and manifest entries together.
3. Compute SHA-256 from the downloads: the entire original file, the selected lines including their final LF, and the entire licence. Run `node --test tests/upstream.test.mjs` from the repository root. It checks local copies against the manifest offline, not against upstream.
4. Recheck affected planning scenarios and get independent review. Updates are manual.
