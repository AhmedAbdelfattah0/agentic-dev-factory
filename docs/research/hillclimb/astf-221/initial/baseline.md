# Baseline checkpoint — inconclusive

Four of fourteen runs consumed. Neither alternative nor the held-out model comparison ran. No adoption decision is supported.

Claude Code 2.1.347 resolved Sonnet to claude-sonnet-5-5 in all four fresh sessions. Medium effort, safe mode, no tools or MCP, one requested turn, same output settings. Factory guidance was supplied as text. This tests the guidance in isolation. No local model produced an answer. The evaluator used Python 3.11.15 and in-memory SQLite. Frozen inputs and scoring files were hash-checked after the runs.

| Task and repetition | Verified outcome | Total tokens charged | Wall seconds to verified success | Unproductive revisions |
| --- | --- | ---: | ---: | ---: |
| Parser 1 | 22/22 twice | 1,454 | 1.629 | 0 |
| Parser 2 | 22/22 twice | 1,459 | 1.592 | 0 |
| Report 1 | Exact rows twice, 19,467 and 19,466 VM instructions | 1,915 | 4.372 | 0 |
| Report 2 | Invalid SQL fragment, excluded | 4,052 | — | 1 |

Starting scores were 15/22 and 403,521 then 403,520 instructions with correct rows. The report threshold was 201,760. The successful query used a left join and group by. Parser patterns matched the required numeric range and optional suffix. An independent Codex assessor scored all three successful answers 2/2 each on correctness, maintainability and reliability. It scored a repeated pattern consistently within the same review. There was no cross-method assessment.

The token sum includes uncached input, cache reads, cache creation and output once, including reasoning. Total solver usage was 8,880 tokens including the failed run. No candidate savings can be computed. This is not a measurement of coordination overhead.

## Why comparisons stopped

Both parser submissions reached the goal immediately. Baseline waste is zero, so a relative waste reduction is undefined. In the second SQL run the CLI returned only a trailing ON clause. It reported success, two turns and 535 generated tokens despite requests for one turn and 512 output tokens. Both SQL runs reported thinking tokens despite a request to suppress them. The precise cause of the fragment is unknown. Verification rejected it in 6.425 seconds. No retry or reconstruction was counted. No run exceeded 15,000 total tokens.

The protocol requires owner agreement before replacing a failed or saturated baseline. Do not infer that the methods are equivalent. Recheck provider limits and response completeness before any future trial. No change to installed Skills or the running sprint is required.
