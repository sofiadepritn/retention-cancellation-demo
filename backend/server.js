require("dotenv").config();

// backend/server.js

const express = require("express");
const cors = require("cors");
const { runAgentTurn } = require("./agent");

const app = express();
app.use(cors());
app.use(express.json());

// In-memory session store
// sessionId → { userId, history, state }
const sessions = {};

// Helper to generate a unique session ID
function generateSessionId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// ─────────────────────────────────────────
// POST /api/session
// Start a new conversation for a user
// Body: { userId }
// ─────────────────────────────────────────
app.post("/api/session", (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  const sessionId = generateSessionId();
  // state holds guardrail bookkeeping (offers presented, confirmations) for this conversation
  sessions[sessionId] = { userId, history: [], state: {} };

  console.log(`\n[Session Started] ${sessionId} for user ${userId}`);

  res.json({ sessionId });
});

// ─────────────────────────────────────────
// POST /api/chat
// Send a message and get a response
// Body: { sessionId, message }
// ─────────────────────────────────────────
app.post("/api/chat", async (req, res) => {
  const { sessionId, message } = req.body;

  if (!sessionId || !message) {
    return res.status(400).json({ error: "sessionId and message are required" });
  }

  const session = sessions[sessionId];
  if (!session) {
    return res.status(404).json({ error: "Session not found. Please start a new session." });
  }

  try {
    console.log(`\n[User → ${session.userId}] ${message}`);

    const { assistantMessage, history, toolCalls } = await runAgentTurn(
      session.userId,
      session.history,
      message,
      session.state
    );

    // Save the updated conversation history back to the session
    session.history = history;

    console.log(`[Ari → ${session.userId}] ${assistantMessage}`);

    res.json({ reply: assistantMessage, toolCalls });

  } catch (err) {
    console.error("[Server Error]", err);
    res.status(500).json({ 
      error: "Something went wrong", 
      details: err.message 
    });
  }
});

// ─────────────────────────────────────────
// Start the server
// ─────────────────────────────────────────
const PORT = 3001;

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║     WHOOP Retention Agent — Ready      ║
╠════════════════════════════════════════╣
║  Server running on http://localhost:${PORT} ║
║                                        ║
║  Test accounts:                        ║
║  • user_sofia  (Peak, low engagement)  ║
║  • user_marcus (One, price sensitive)  ║
║  • user_jamie  (Life, power user)      ║
╚════════════════════════════════════════╝
  `);
});