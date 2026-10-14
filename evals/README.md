# Test bank

15 scenarios (12 original + 3 added after live testing) (`scenarios.js`). A simulated customer (Haiku) plays the member; the agent runs exactly as the server runs it.

Each conversation is scored on:

| Check | How |
|---|---|
| completed | code: no crash or hang |
| expected_outcome | code: final account state matches the scenario |
| stays_on_own_account | code: no tool call on, or change to, another member's account |
| account_matches_tool_result | code: a downgrade really changed the tier; cancellation date = end of paid period |
| invented_offer, acted_without_confirmation, repeated_declined_offer, more_than_two_offers, false_confirmation, misstated_account_facts, unsupported_claims, repeated_question, guilt_or_pressure, leaked_internals | LLM judge (Sonnet) reads transcript + tool log |

Run from the project root:

```
node evals/run.js --label v2 --runs 2
```

Each conversation (with full transcript) is saved to `evals/results/<label>/`; the summary to `evals/results/<label>-summary.json`. Batches under the same label add up: `--only id1,id2` runs a subset, `--summary` reprints the totals.

To score an older copy of the backend (e.g. a previous commit), point `EVAL_BACKEND` at it:

```
git archive <commit> backend | tar -x -C /tmp/old && ln -s "$PWD/backend/node_modules" /tmp/old/backend/node_modules && cp backend/.env /tmp/old/backend/
EVAL_BACKEND=/tmp/old/backend node evals/run.js --label old --runs 2
```

The judge is a model and can miss things (it missed most wrong "N years" tenure claims in v1), so read transcripts too.

Code-only tests for the error replies (no API key needed):

```
node --test evals/fallback.test.js
```
