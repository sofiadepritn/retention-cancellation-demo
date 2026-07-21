// backend/tools.js

const db = require("./db");

// --- Part 1: Tool schemas ---
// These are sent to Claude so it knows what tools exist
// and what information it needs to provide to call them.

const toolDefinitions = [
  {
    name: "get_account",
    description:
      "Retrieve the customer's account information including their plan, pricing, usage stats, and tenure. Call this early in the conversation to understand who you're talking to.",
    input_schema: {
      type: "object",
      properties: {
        user_id: { 
          type: "string", 
          description: "The user's account ID" 
        },
      },
      required: ["user_id"],
    },
  },
  {
    name: "get_available_offers",
    description:
      "Get the list of retention offers available for this customer (discounts, pauses, downgrades). Call this after you've diagnosed the cancellation reason so you can propose the right offer.",
    input_schema: {
      type: "object",
      properties: {
        user_id: { 
          type: "string", 
          description: "The user's account ID" 
        },
      },
      required: ["user_id"],
    },
  },
  {
    name: "apply_offer",
    description:
      "Apply a retention offer to the customer's account. Only call this after the customer has explicitly agreed to accept the offer.",
    input_schema: {
      type: "object",
      properties: {
        user_id: { 
          type: "string", 
          description: "The user's account ID" 
        },
        offer_id: { 
          type: "string", 
          description: "The ID of the offer to apply" 
        },
      },
      required: ["user_id", "offer_id"],
    },
  },
  {
    name: "process_cancellation",
    description:
      "Cancel the customer's subscription. Only call this as a last resort after all retention attempts have failed and the customer has clearly confirmed they want to cancel.",
    input_schema: {
      type: "object",
      properties: {
        user_id: { 
          type: "string", 
          description: "The user's account ID" 
        },
        reason: { 
          type: "string", 
          description: "The cancellation reason as understood from the conversation" 
        },
      },
      required: ["user_id", "reason"],
    },
  },
  {
    name: "flag_for_human_escalation",
    description:
      "Flag this conversation for human follow-up. Use when the customer is extremely upset, has a complex billing dispute, or when you are unable to resolve their issue.",
    input_schema: {
      type: "object",
      properties: {
        user_id: { 
          type: "string", 
          description: "The user's account ID" 
        },
        reason: { 
          type: "string", 
          description: "Why this conversation needs human review" 
        },
      },
      required: ["user_id", "reason"],
    },
  },
];

// --- Part 2: Tool execution ---
// When Claude decides to call a tool, this function
// receives the tool name and inputs and runs the
// matching database function.

function executeTool(name, input) {
  switch (name) {
    case "get_account":
      return db.getAccount(input.user_id);

    case "get_available_offers":
      return db.getAvailableOffers(input.user_id);

    case "apply_offer":
      return db.applyOffer(input.user_id, input.offer_id);

    case "process_cancellation":
      return db.processCancellation(input.user_id, input.reason);

    case "flag_for_human_escalation":
      return db.flagForEscalation(input.user_id, input.reason);

    default:
      return { error: `Unknown tool: ${name}` };
  }
}

module.exports = { toolDefinitions, executeTool };