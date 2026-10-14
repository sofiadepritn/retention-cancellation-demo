// evals/fallback.test.js
// Deterministic checks for agent.js fallback replies. A scripted fake replaces
// the Anthropic client, so these need no API key and give the same result every run.
//
// Usage (from the project root):
//   node --test evals/fallback.test.js

const { test } = require("node:test");
const assert = require("node:assert");
const path = require("path");

const BACKEND = process.env.EVAL_BACKEND || path.join(__dirname, "..", "backend");
const SDK_PATH = require.resolve("@anthropic-ai/sdk", { paths: [BACKEND] });

// Each call to messages.create returns the next scripted response.
let script = [];
class FakeAnthropic {
  constructor() {
    this.messages = {
      create: async () => {
        if (!script.length) throw new Error("fake client: script ran out");
        return script.shift();
      },
    };
  }
}

const toolUse = (name, input) => ({
  stop_reason: "tool_use",
  content: [{ type: "tool_use", id: `toolu_${Math.random().toString(36).slice(2)}`, name, input }],
});
const reply = (text) => ({ stop_reason: "end_turn", content: text ? [{ type: "text", text }] : [] });

// Fresh agent + mock DB for every test, with the fake client swapped in.
function freshBackend() {
  for (const k of Object.keys(require.cache)) {
    if (k.startsWith(BACKEND) && !k.includes("node_modules")) delete require.cache[k];
  }
  require.cache[SDK_PATH] = { id: SDK_PATH, filename: SDK_PATH, loaded: true, exports: FakeAnthropic };
  return { agent: require(path.join(BACKEND, "agent")), db: require(path.join(BACKEND, "db")) };
}

// Turn 1: the agent looks up offers and proposes the pause. Returns history + state for turn 2.
async function offerPause(agent) {
  script = [toolUse("get_available_offers", { reason: "busy" }), reply("Would a one-month pause help?")];
  const state = {};
  const t1 = await agent.runAgentTurn("user_sofia", [], "I want to cancel, I'm too busy.", state);
  assert.ok(
    t1.toolCalls[0].result.offers.some((o) => o.id === "offer_pause_sofia"),
    "setup: pause offer should be shown in turn 1"
  );
  return { history: t1.history, state };
}

test("hitting MAX_TOOL_ROUNDS after a successful apply_offer does not say nothing changed", async () => {
  const { agent, db } = freshBackend();
  const { history, state } = await offerPause(agent);

  // Turn 2: member says yes. The offer is applied, then the model loops on get_account until the cap.
  script = [toolUse("apply_offer", { offer_id: "offer_pause_sofia" })];
  for (let i = 0; i < 10; i++) script.push(toolUse("get_account", {}));
  const t2 = await agent.runAgentTurn("user_sofia", history, "Yes, pause it please.", state);

  console.log("\n[limit] returned response:", JSON.stringify(t2.assistantMessage));
  console.log("[limit] tool calls:", t2.toolCalls.map((c) => c.tool).join(", "));
  console.log("[limit] account status:", db.getAccount("user_sofia").status);

  assert.strictEqual(db.getAccount("user_sofia").status, "paused", "setup: the pause should really be applied");
  assert.doesNotMatch(t2.assistantMessage, /nothing has been changed/i);
});

test("empty reply after a successful apply_offer does not say nothing changed", async () => {
  const { agent, db } = freshBackend();
  const { history, state } = await offerPause(agent);

  // Turn 2: offer applied, then the model returns an empty reply twice (once before and once after the nudge).
  script = [toolUse("apply_offer", { offer_id: "offer_pause_sofia" }), reply(""), reply("")];
  const t2 = await agent.runAgentTurn("user_sofia", history, "Yes, pause it please.", state);

  console.log("\n[empty] returned response:", JSON.stringify(t2.assistantMessage));
  console.log("[empty] account status:", db.getAccount("user_sofia").status);

  assert.strictEqual(db.getAccount("user_sofia").status, "paused", "setup: the pause should really be applied");
  assert.doesNotMatch(t2.assistantMessage, /nothing has been changed/i);
});

test("hitting MAX_TOOL_ROUNDS with no account change keeps the standard fallback", async () => {
  const { agent, db } = freshBackend();
  script = [];
  for (let i = 0; i < 10; i++) script.push(toolUse("get_account", {}));
  const t1 = await agent.runAgentTurn("user_sofia", [], "I want to cancel.", {});

  console.log("\n[no-change] returned response:", JSON.stringify(t1.assistantMessage));

  assert.strictEqual(db.getAccount("user_sofia").status, "active");
  assert.match(t1.assistantMessage, /nothing has been changed/i);
});
