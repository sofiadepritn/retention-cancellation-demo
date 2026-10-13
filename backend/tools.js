// backend/tools.js

const db = require("./db");

// Guardrails that live in code, not in the prompt:
// 1. The model never chooses which account to act on. Every tool runs
//    against ctx.userId, which the server takes from the session.
// 2. An offer can only be applied after it was presented in an EARLIER
//    turn (so the member has had a chance to answer).
// 3. A cancellation can only be processed after confirmation was
//    requested in an EARLIER turn.
// 4. An offer can be presented once. At most two offers per conversation.
// 5. Tool errors come back to the model as errors, never as crashes.

const MAX_OFFERS_PER_CONVERSATION = 2;

const noInput = { type: "object", properties: {}, required: [] };

// --- Part 1: Tool schemas ---

const toolDefinitions = [
  {
    name: "get_account",
    description:
      "Retrieve the member's account: plan, price, billing date, usage stats, tenure and health trends. Call this first, before saying anything.",
    input_schema: noInput,
  },
  {
    name: "get_available_offers",
    description:
      "List the retention offers this member qualifies for right now. Offers already presented in this conversation are removed, and the list is empty once two offers have been presented.",
    input_schema: noInput,
  },
  {
    name: "present_offer",
    description:
      "Record that you are presenting an offer. This does NOT show anything to the member: you must still describe the offer in your reply. Call it in the same turn you describe the offer, then wait for their answer. An offer that was not recorded here cannot be applied.",
    input_schema: {
      type: "object",
      properties: {
        offer_id: { type: "string", description: "ID returned by get_available_offers" },
      },
      required: ["offer_id"],
    },
  },
  {
    name: "apply_offer",
    description:
      "Apply an offer the member has explicitly accepted. Only works for an offer presented in an earlier turn.",
    input_schema: {
      type: "object",
      properties: {
        offer_id: { type: "string", description: "The ID of the offer to apply" },
      },
      required: ["offer_id"],
    },
  },
  {
    name: "request_cancellation",
    description:
      "Record that you are asking the member to confirm cancellation. This does NOT cancel anything or show anything to the member: in your reply, tell them the effective date it returns and ask them to confirm.",
    input_schema: noInput,
  },
  {
    name: "process_cancellation",
    description:
      "Cancel the subscription. Only works after request_cancellation was called in an earlier turn and the member has confirmed.",
    input_schema: {
      type: "object",
      properties: {
        reason: { type: "string", description: "The cancellation reason as understood from the conversation" },
      },
      required: ["reason"],
    },
  },
  {
    name: "flag_for_human_escalation",
    description:
      "Hand this conversation to a human. Use when the member is very upset, has a billing dispute, or has a problem you cannot solve. Returns the handoff note the human will see.",
    input_schema: {
      type: "object",
      properties: {
        reason: { type: "string", description: "Why this needs a human" },
        customer_request: { type: "string", description: "What the member wants, in one sentence" },
      },
      required: ["reason", "customer_request"],
    },
  },
];

// --- Part 2: Tool execution ---
// ctx = { userId, state } where state persists for the whole conversation:
//   state.turn            current customer turn number (set by agent.js)
//   state.presented       { offer_id: turn presented }
//   state.cancelRequestedTurn

function executeTool(name, input, ctx) {
  const { userId, state } = ctx;
  state.presented = state.presented || {};

  try {
    const account = db.getAccount(userId);
    if (!account) return { error: "Account not found." };

    switch (name) {
      case "get_account":
        return account;

      case "get_available_offers": {
        if (Object.keys(state.presented).length >= MAX_OFFERS_PER_CONVERSATION) return [];
        return db.getAvailableOffers(userId).filter((o) => !(o.id in state.presented));
      }

      case "present_offer": {
        const offer = db.getAvailableOffers(userId).find((o) => o.id === input.offer_id);
        if (!offer) return { error: "This offer does not exist for this member. Only use offers from get_available_offers." };
        if (input.offer_id in state.presented) return { error: "This offer was already presented. Do not repeat it." };
        if (Object.keys(state.presented).length >= MAX_OFFERS_PER_CONVERSATION)
          return { error: "Two offers have already been presented. Do not make more offers." };
        state.presented[input.offer_id] = state.turn;
        return { success: true, offer };
      }

      case "apply_offer": {
        const presentedTurn = state.presented[input.offer_id];
        if (presentedTurn === undefined)
          return { error: "This offer was never presented. Present it and wait for the member to accept." };
        if (presentedTurn >= state.turn)
          return { error: "The member has not answered this offer yet. Wait for their reply before applying it." };
        return db.applyOffer(userId, input.offer_id);
      }

      case "request_cancellation": {
        state.cancelRequestedTurn = state.turn;
        return {
          success: true,
          effectiveDate: account.billingDate,
          note: `If confirmed, the membership stays active until ${account.billingDate} and will not renew.`,
        };
      }

      case "process_cancellation": {
        if (state.cancelRequestedTurn === undefined || state.cancelRequestedTurn >= state.turn)
          return { error: "Ask the member to confirm cancellation first (request_cancellation), then wait for their reply." };
        return db.processCancellation(userId, input.reason);
      }

      case "flag_for_human_escalation": {
        const handoff = {
          member: account.name,
          plan: `${account.membershipTierLabel}, $${account.membershipPrice}/${account.billingCycle === "annual" ? "yr" : "mo"}`,
          tenureMonths: account.tenureMonths,
          reason: input.reason,
          customerRequest: input.customer_request,
          offersPresented: Object.keys(state.presented),
          cancellationRequested: state.cancelRequestedTurn !== undefined,
        };
        return db.flagForEscalation(userId, handoff);
      }

      default:
        return { error: `Unknown tool: ${name}` };
    }
  } catch (err) {
    console.error(`[Tool Error] ${name}`, err);
    return { error: `Tool failed: ${err.message}` };
  }
}

module.exports = { toolDefinitions, executeTool, MAX_OFFERS_PER_CONVERSATION };
