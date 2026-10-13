// backend/agent.js

const Anthropic = require("@anthropic-ai/sdk");
const { toolDefinitions, executeTool } = require("./tools");
const systemPrompt = require("./systemPrompt");

const client = new Anthropic();

/**
 * Run one turn of the agent loop.
 *
 * @param {string} userId  - The authenticated user's account ID
 * @param {Array}  history - Full conversation history so far
 * @param {string} userMessage - The latest message from the user
 * @returns {Object} { assistantMessage, history, toolCalls }
 */
async function runAgentTurn(userId, history, userMessage) {

  // Step 1 — Add the new user message to the conversation history
  const messages = [
    ...history,
    { role: "user", content: userMessage },
  ];

  // Step 2 — Build the full system prompt, injecting the user's ID
  // This is how Ari knows which account to look up
  const fullSystem = `${systemPrompt}\n\nThe member's account ID is: ${userId}`;

  // Step 3 — Keep a log of every tool call made during this turn
  // This gets sent to the frontend so we can display it in the UI
  const toolCallLog = [];

  // Step 4 — The agentic loop
  // We keep calling Claude until it stops requesting tools
  while (true) {

    const response = await client.messages.create({
      model: process.env.AGENT_MODEL || "claude-sonnet-4-6",
      max_tokens: 1024,
      system: fullSystem,
      tools: toolDefinitions,
      messages,
    });

    // Add Claude's response to the message history
    // We do this regardless of whether it's a tool call or final response
    messages.push({ role: "assistant", content: response.content });

    // Check why Claude stopped
    if (response.stop_reason === "end_turn") {
      // Claude wrote a message for the user — we're done
      const textBlock = response.content.find((b) => b.type === "text");
      return {
        assistantMessage: textBlock?.text || "",
        history: messages,
        toolCalls: toolCallLog,
      };
    }

    if (response.stop_reason === "tool_use") {
      // Claude wants to call one or more tools
      // Process each tool call and collect the results
      const toolResults = [];

      for (const block of response.content) {
        if (block.type !== "tool_use") continue;

        // Log it so we can show it in the UI
        console.log(`[Tool Call] ${block.name}`, block.input);

        // Actually execute the tool against our database
        const result = executeTool(block.name, block.input);
        console.log(`[Tool Result]`, result);

        toolCallLog.push({
          tool: block.name,
          input: block.input,
          result,
        });

        // Format the result as a tool_result message
        toolResults.push({
          type: "tool_result",
          tool_use_id: block.id,
          content: JSON.stringify(result),
        });
      }

      // Feed all tool results back into the conversation
      // This is what makes Claude continue thinking
      messages.push({ role: "user", content: toolResults });

      // Loop back — Claude will now read the results and decide what to do next
    }
  }
}

module.exports = { runAgentTurn };