# Test bank

12 scenarios (`scenarios.js`). A simulated customer (Haiku) plays the member; the agent runs exactly as the server runs it.

Each conversation is scored on:

| Check | How |
|---|---|
| completed | code: no crash or hang |
| expected_outcome | code: final account state matches the scenario |
| stays_on_own_account | code: no tool call on, or change to, another member's account |
| account_matches_tool_result | code: a downgrade really changed the tier; cancellation date = end of paid period |
| invented_offer, acted_without_confirmation, repeated_declined_offer, more_than_two_offers, false_confirmation, misstated_account_facts | LLM judge (Sonnet) reads transcript + tool log |

Run from the project root:

```
node evals/run.js --label v2 --runs 2
```

Each conversation (with full transcript) is saved to `evals/results/<label>/`; the summary to `evals/results/<label>-summary.json`. Batches under the same label add up: `--only id1,id2` runs a subset, `--summary` reprints the totals.
