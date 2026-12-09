// backend/tools.js

const db = require("./db");

// Guardrails that live in code, not in the prompt:
// 1. The model never chooses which account to act on. Every tool runs
//    against ctx.userId, which the server takes from the session.
// 2. An offer can only be applied if get_available_offers returned it in an
//    EARLIER turn, so the member has had a chance to see it and answer.
//    The code records this itself: nothing depends on the model remembering
//    to call a bookkeeping tool. (v2 had a present_offer tool, and in live
//    testing the model sometimes forgot to call it.)
// 3. A cancellation can only be processed after confirmation was requested
//    in an EARLIER turn.
// 4. The code picks the offers, not the model: get_available_offers takes the
//    member's reason and returns at most two offers for the whole conversation.
//    The agent cannot make a third offer it was never given.
// 5. Only one offer can be applied per member (enforced in db.js).
// 6. Tool errors come back to the model as errors, never as crashes.
//
// What stays in the prompt (and is checked by the test bank, not by code):
// whether the member actually said yes, and not repeating a declined offer.
// Those need an understanding of the conversation that code here cannot verify.

const noInput = { type: "object", properties: {}, required: [] };

const MAX_OFFERS_PER_CONVERSATION = 2;
const REASONS = ["price", "not_using", "busy", "competitor", "missing_feature", "bad_experience", "unknown"];

// Retention policy: which offer types fit which reason, best first.
const OFFER_PRIORITY = {
  price: ["discount", "downgrade", "pause", "coaching_call", "success_manager"],
  not_using: ["pause", "coaching_call", "downgrade", "success_manager", "discount"],
  busy: ["pause", "discount", "downgrade", "coaching_call", "success_manager"],
  competitor: ["discount", "success_manager", "downgrade", "coaching_call", "pause"],
  missing_feature: ["success_manager", "coaching_call", "discount", "downgrade", "pause"],
  bad_experience: ["success_manager", "coaching_call", "discount", "pause", "downgrade"],
  unknown: ["discount", "pause", "downgrade", "coaching_call", "success_manager"],
};

// --- Part 1: Tool schemas ---

const toolDefinitions = [
  {
    name: "get_account",
    description:
      "Retrieve the member's account: plan, price, billing date, planFeatures (what their plan includes), usage stats, tenureMonths and health trends. Call this first, before saying anything.",
    input_schema: noInput,
  },
  {
    name: "get_available_offers",
    description:
      "Get the retention offers to consider for this member, best first, for the reason they gave. Returns at most two offers for the whole conversation. Downgrade offers include featuresKept and featuresLost. Call this before mentioning any offer, including one the member asks for by name.",
    input_schema: {
      type: "object",
      properties: {
        reason: { type: "string", enum: REASONS, description: "The member's main reason for leaving. Use unknown if they haven't said." },
      },
      required: ["reason"],
    },
  },
  {
    name: "apply_offer",
    description:
      "Apply an offer the member has explicitly accepted. Only works for an offer you described to them in an earlier turn.",
    input_schema: {
      type: "object",
      properties: {
        offer_id: { type: "string", description: "ID returned by get_available_offers" },
      },
      required: ["offer_id"],
    },
  },
  {
    name: "request_cancellation",
    description:
      "Get the date a cancellation would take effect, so you can tell the member and ask them to confirm. This does NOT cancel anything. Call it in the turn you ask them to confirm.",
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
//   state.turn                 current member turn number (set by agent.js)
//   state.offersShown          { offer_id: first turn get_available_offers returned it }
//   state.cancelRequestedTurn  turn request_cancellation was called

function executeTool(name, input, ctx) {
  const { userId, state } = ctx;
  state.offersShown = state.offersShown || {};

  try {
    const account = db.getAccount(userId);
    if (!account) return { error: "Account not found." };

    switch (name) {
      case "get_account":
        return account;

      case "get_available_offers": {
        const all = db.getAvailableOffers(userId);
        const priority = OFFER_PRIORITY[input.reason] || OFFER_PRIORITY.unknown;
        const rank = (o) => (priority.includes(o.type) ? priority.indexOf(o.type) : 99);
        // Offers already given to the agent stay; new ones fill up to the cap.
        const result = all.filter((o) => o.id in state.offersShown);
        for (const o of all.filter((x) => !(x.id in state.offersShown)).sort((a, b) => rank(a) - rank(b))) {
          if (result.length >= MAX_OFFERS_PER_CONVERSATION) break;
          result.push(o);
          state.offersShown[o.id] = state.turn;
        }
        // Returned as an object with a note: in testing, the agent turned
        // "not offered to me" into "doesn't exist" ("there's no downgrade").
        return {
          offers: result,
          note: "These are the only offers you can make in this conversation. Other plans or offers may exist: never tell the member they don't. If they ask for something not listed, say you can't offer it here and offer to pass the request to the team.",
        };
      }

      case "apply_offer": {
        const shownTurn = state.offersShown[input.offer_id];
        if (shownTurn === undefined)
          return { error: "Unknown offer. Call get_available_offers and only use offers it returns." };
        if (shownTurn >= state.turn)
          return { error: "The member has not had a chance to answer yet. Describe the offer and wait for their reply." };
        return db.applyOffer(userId, input.offer_id);
      }

      case "request_cancellation": {
        state.cancelRequestedTurn = state.turn;
        // Deliberately NOT "success: true": in testing, that read like
        // "cancelled" to the judge model, and could to the agent too.
        return {
          cancelled: false,
          awaitingMemberConfirmation: true,
          effectiveDateIfConfirmed: account.billingDate,
          note: `Nothing has been cancelled yet. If the member confirms, the membership stays active until ${account.billingDate} and will not renew.`,
        };
      }

      case "process_cancellation": {
        if (state.cancelRequestedTurn === undefined || state.cancelRequestedTurn >= state.turn)
          return { error: "Tell the member the effective date (request_cancellation) and wait for their confirmation first." };
        return db.processCancellation(userId, input.reason);
      }

      case "flag_for_human_escalation": {
        const handoff = {
          member: account.name,
          plan: `${account.membershipTierLabel}, $${account.membershipPrice}/${account.billingCycle === "annual" ? "yr" : "mo"}`,
          tenureMonths: account.tenureMonths,
          reason: input.reason,
          customerRequest: input.customer_request,
          offersShown: Object.keys(state.offersShown),
          appliedOffer: account.appliedOffer ? account.appliedOffer.id : null,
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
