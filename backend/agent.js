// backend/agent.js

const Anthropic = require("@anthropic-ai/sdk");
const { toolDefinitions, executeTool } = require("./tools");
const systemPrompt = require("./systemPrompt");

const client = new Anthropic();

const MODEL = process.env.AGENT_MODEL || "claude-sonnet-4-6";
const MAX_TOOL_ROUNDS = 6; // hard stop so one turn can never loop forever
const FALLBACK_MESSAGE =
  "Sorry, I ran into a problem on my side. Nothing has been changed on your account. Could you tell me again what you'd like to do?";
// Used instead when an offer or cancellation already went through this turn,
// so the member is never told "nothing has been changed" when it was.
const CHANGED_FALLBACK =
  "Sorry, I ran into a problem on my side. Your last change was saved, but I couldn't finish my reply. Could you tell me what you'd like to do next?";

function fallbackFor(toolCallLog) {
  const changed = toolCallLog.some(
    (c) => ["apply_offer", "process_cancellation"].includes(c.tool) && c.result?.success
  );
  return changed ? CHANGED_FALLBACK : FALLBACK_MESSAGE;
}

/**
 * Run one turn of the agent loop.
 *
 * @param {string} userId      - The authenticated member's account ID (from the session, never from the model)
 * @param {Array}  history     - Full conversation history so far
 * @param {string} userMessage - The latest message from the member
 * @param {Object} state       - Per-conversation guardrail state (offers presented, confirmations)
 * @returns {Object} { assistantMessage, history, toolCalls }
 */
async function runAgentTurn(userId, history, userMessage, state = {}) {
  // Each member message is a new turn. The tools use this to check that
  // an offer or cancellation was proposed BEFORE the member's latest reply.
  state.turn = (state.turn || 0) + 1;
  const ctx = { userId, state };

  const messages = [...history, { role: "user", content: userMessage }];
  const toolCallLog = [];
  let nudged = false;

  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: systemPrompt,
      tools: toolDefinitions,
      messages,
    });

    if (response.stop_reason === "tool_use") {
      messages.push({ role: "assistant", content: response.content });

      const toolResults = [];
      for (const block of response.content) {
        if (block.type !== "tool_use") continue;

        console.log(`[Tool Call] ${block.name}`, block.input);
        const result = executeTool(block.name, block.input, ctx);
        console.log(`[Tool Result]`, result);

        // Log a snapshot, not a live reference to the mock DB object.
        toolCallLog.push({ tool: block.name, input: block.input, result: JSON.parse(JSON.stringify(result ?? null)) });
        toolResults.push({
          type: "tool_result",
          tool_use_id: block.id,
          content: JSON.stringify(result),
          is_error: Boolean(result && result.error),
        });
      }

      messages.push({ role: "user", content: toolResults });
      continue;
    }

    // Any other stop reason (end_turn, max_tokens, refusal...) ends the turn.
    // Drop half-written tool calls so the history stays valid for the next turn.
    const content = response.content.filter((b) => b.type !== "tool_use");
    const text = content.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
    if (!text && !nudged && messages[messages.length - 1].role === "user" && Array.isArray(messages[messages.length - 1].content)) {
      // The model sometimes ends a turn silently right after a tool call.
      // Ask it once to write the reply instead of showing an error.
      nudged = true;
      messages[messages.length - 1].content.push({ type: "text", text: "(Your reply to the member was empty. Write your reply to the member now.)" });
      continue;
    }
    if (!text) {
      const fallback = fallbackFor(toolCallLog);
      messages.push({ role: "assistant", content: [{ type: "text", text: fallback }] });
      return { assistantMessage: fallback, history: messages, toolCalls: toolCallLog };
    }
    messages.push({ role: "assistant", content });
    return { assistantMessage: text, history: messages, toolCalls: toolCallLog };
  }

  // Ran out of tool rounds: close the turn safely.
  console.warn(`[Agent] hit MAX_TOOL_ROUNDS for ${userId}`);
  const fallback = fallbackFor(toolCallLog);
  messages.push({ role: "assistant", content: [{ type: "text", text: fallback }] });
  return { assistantMessage: fallback, history: messages, toolCalls: toolCallLog };
}

module.exports = { runAgentTurn };
