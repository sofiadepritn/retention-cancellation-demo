import { useState, useRef, useEffect } from "react";

const API = "http://localhost:3001/api";

// ── Whoop color palette ──────────────────────────────
const C = {
  bg:         "#1A2B31",
  surface:    "#1E3238",
  card:       "#243840",
  cardHover:  "#2A404A",
  border:     "#2E4550",
  recovery:   "#32D74B",
  sleep:      "#5B9BD5",
  strain:     "#29C5F6",
  text:       "#FFFFFF",
  textDim:    "#8A9EA5",
  textMuted:  "#4A6572",
  green:      "#32D74B",
};

// ── Member profiles ──────────────────────────────────
const MEMBERS = [
  {
    id: "user_sofia", name: "Sofia Pearson", initials: "SP",
    plan: "Peak", price: "$239/yr", tenure: 2, device: "5.0",
    battery: 72, wear: 8,
    recovery: 50, sleep: 78, strain: 10.4,
    recoveryTrend: "stable", sleepTrend: "improving",
    dayStreak: 5, goal: "Sleep",
    insight: "Your sleep trend is improving. Focus on recovery today — your body needs rest to consolidate those gains.",
    insightCount: 2,
  },
  {
    id: "user_marcus", name: "Marcus Riley", initials: "MR",
    plan: "One", price: "$199/yr", tenure: 3, device: "5.0",
    battery: 55, wear: 20,
    recovery: 62, sleep: 65, strain: 14.2,
    recoveryTrend: "improving", sleepTrend: "stable",
    dayStreak: 12, goal: "Performance",
    insight: "Your recovery is trending up. Take advantage of your green recovery by meeting your Strain target of 15.5.",
    insightCount: 3,
  },
  {
    id: "user_jamie", name: "Jamie Okafor", initials: "JO",
    plan: "Life", price: "$359/yr", tenure: 27, device: "MG",
    battery: 88, wear: 23,
    recovery: 81, sleep: 85, strain: 16.1,
    recoveryTrend: "improving", sleepTrend: "improving",
    dayStreak: 94, goal: "Longevity",
    insight: "Optimal performance window. Your 94-day streak and strong recovery signal your body is primed for high output.",
    insightCount: 4,
  },
];

// ── Score ring component ─────────────────────────────
function Ring({ value, max = 100, color, size = 110, stroke = 9, label, unit = "%" }) {
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const fill = Math.min(value / max, 1) * circ;
  const displayValue = Number.isInteger(value) ? value : value.toFixed(1);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
            strokeDasharray={`${fill} ${circ}`} strokeLinecap="round"
            style={{ transition: "stroke-dasharray 0.8s cubic-bezier(0.4,0,0.2,1)", filter: `drop-shadow(0 0 6px ${color}66)` }}
          />
        </svg>
        <div style={{
          position: "absolute", inset: 0, display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center", gap: 0,
        }}>
          <div style={{ fontSize: 26, fontWeight: 800, color: C.text, fontFamily: "'Barlow Condensed', sans-serif", lineHeight: 1, letterSpacing: "-0.5px" }}>
            {displayValue}{unit !== "" && <span style={{ fontSize: 14, fontWeight: 600, color: C.textDim }}>%</span>}
          </div>
        </div>
      </div>
      <div style={{ fontSize: 10, fontWeight: 700, color: C.textDim, textTransform: "uppercase", letterSpacing: "0.14em" }}>
        {label}
      </div>
    </div>
  );
}

// ── Battery icon ─────────────────────────────────────
function BatteryIcon({ pct }) {
  const color = pct > 50 ? C.green : pct > 20 ? "#FFD60A" : "#FF453A";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
      <span style={{ fontSize: 12, color: C.textDim, fontWeight: 600 }}>{pct}%</span>
      <div style={{ position: "relative", width: 24, height: 13 }}>
        <div style={{ width: 21, height: 13, border: `1.5px solid ${C.textDim}`, borderRadius: 3, overflow: "hidden", position: "relative" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${pct}%`, background: color, borderRadius: 1, transition: "width 0.5s" }} />
        </div>
        <div style={{ position: "absolute", right: -3, top: "50%", transform: "translateY(-50%)", width: 2.5, height: 6, background: C.textDim, borderRadius: "0 1px 1px 0" }} />
        <div style={{ position: "absolute", top: 2, right: 0, width: 4, height: 4, borderRadius: "50%", background: color, boxShadow: `0 0 4px ${color}` }} />
      </div>
    </div>
  );
}

// ── Tool call badge ──────────────────────────────────
function ToolBadge({ toolCalls }) {
  const [open, setOpen] = useState(false);
  if (!toolCalls?.length) return null;
  return (
    <div style={{ marginTop: 6 }}>
      <button onClick={() => setOpen(o => !o)} style={{
        fontSize: 9, fontFamily: "monospace", background: "transparent",
        border: `1px solid ${C.border}`, borderRadius: 4,
        color: C.textMuted, padding: "2px 8px", cursor: "pointer",
        letterSpacing: "0.08em", textTransform: "uppercase",
      }}>
        ⚙ {toolCalls.length} tool call{toolCalls.length > 1 ? "s" : ""}
      </button>
      {open && (
        <div style={{ marginTop: 6, background: "#0F1E24", border: `1px solid ${C.border}`, borderRadius: 8, padding: 12, fontSize: 10, fontFamily: "monospace", maxWidth: 340 }}>
          {toolCalls.map((tc, i) => (
            <div key={i} style={{ marginBottom: i < toolCalls.length - 1 ? 10 : 0, paddingBottom: i < toolCalls.length - 1 ? 10 : 0, borderBottom: i < toolCalls.length - 1 ? `1px solid ${C.border}` : "none" }}>
              <div style={{ color: tc.result?.error ? "#FF6B6B" : C.recovery, marginBottom: 3, fontWeight: 700 }}>
                {tc.tool}{tc.result?.error ? "  ·  BLOCKED" : ""}
              </div>
              <div style={{ color: C.textMuted, marginBottom: 2 }}>IN → {JSON.stringify(tc.input)}</div>
              {/* Full output (v2 cut it at 120 characters, hiding e.g. the new tier after a downgrade) */}
              <pre style={{ color: tc.result?.error ? "#FF6B6B" : C.strain, margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-word", maxHeight: 220, overflowY: "auto", fontFamily: "monospace", fontSize: 10 }}>
                OUT → {JSON.stringify(tc.result, null, 2)}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Chat message ─────────────────────────────────────
function Message({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div style={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start", gap: 8 }}>
      {!isUser && (
        <div style={{ width: 28, height: 28, borderRadius: "50%", background: C.recovery, color: "#000", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 900, flexShrink: 0, marginTop: 2, fontFamily: "'Barlow Condensed', sans-serif" }}>
          ARI
        </div>
      )}
      <div style={{ maxWidth: "74%", display: "flex", flexDirection: "column", gap: 4 }}>
        {!isUser && (
          <div style={{ fontSize: 9, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", paddingLeft: 2 }}>
            Ari · Retention
          </div>
        )}
        <div style={{
          padding: "10px 14px", fontSize: 13, lineHeight: 1.65, whiteSpace: "pre-wrap",
          background: isUser ? "#1A3D52" : C.card,
          border: `1px solid ${isUser ? "#2A5470" : C.border}`,
          borderRadius: 12,
          borderTopRightRadius: isUser ? 4 : 12,
          borderTopLeftRadius: isUser ? 12 : 4,
          color: C.text,
        }}>
          {msg.content}
        </div>
        {!isUser && <ToolBadge toolCalls={msg.toolCalls} />}
      </div>
    </div>
  );
}

// ── Member picker modal ──────────────────────────────
function MemberPicker({ current, onSelect, onClose }) {
  return (
    <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 50, display: "flex", alignItems: "flex-end" }} onClick={onClose}>
      <div style={{ width: "100%", background: C.surface, borderRadius: "20px 20px 0 0", padding: 20 }} onClick={e => e.stopPropagation()}>
        <div style={{ width: 40, height: 4, background: C.border, borderRadius: 2, margin: "0 auto 20px" }} />
        <div style={{ fontSize: 11, color: C.textDim, textTransform: "uppercase", letterSpacing: "0.12em", fontWeight: 700, marginBottom: 14 }}>Switch Profile</div>
        {MEMBERS.map(m => (
          <div key={m.id} onClick={() => { onSelect(m); onClose(); }} style={{
            display: "flex", alignItems: "center", gap: 14, padding: "12px 0",
            borderBottom: `1px solid ${C.border}`, cursor: "pointer",
          }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: current.id === m.id ? C.recovery : C.card, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: current.id === m.id ? "#000" : C.textDim, fontFamily: "'Barlow Condensed', sans-serif" }}>
              {m.initials}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: C.text }}>{m.name}</div>
              <div style={{ fontSize: 11, color: C.textDim }}>{m.plan} · {m.tenure} months</div>
            </div>
            {current.id === m.id && <div style={{ marginLeft: "auto", width: 8, height: 8, borderRadius: "50%", background: C.recovery }} />}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main app ─────────────────────────────────────────
export default function App() {
  const [member, setMember]           = useState(MEMBERS[0]);
  const [tab, setTab]                 = useState("chat");
  const [showPicker, setShowPicker]   = useState(false);
  const [sessionId, setSessionId]     = useState(null);
  const [messages, setMessages]       = useState([]);
  const [input, setInput]             = useState("");
  const [loading, setLoading]         = useState(false);
  const [chatStarted, setChatStarted] = useState(false);
  const bottomRef = useRef(null);
  const initRef   = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Auto-start chat on initial load (ref guard prevents Strict Mode double-fire)
  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    openChat();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reset chat when member changes
  function switchMember(m) {
    setMember(m);
    setTab("home");
    setSessionId(null);
    setMessages([]);
    setChatStarted(false);
    setInput("");
  }

  // Start a chat session
  async function openChat() {
    setTab("chat");
    if (chatStarted) return;
    setChatStarted(true);
    setLoading(true);

    const s = await fetch(`${API}/session`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: member.id }),
    }).then(r => r.json());

    const chat = await fetch(`${API}/chat`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: s.sessionId, message: "Hi, I want to cancel my membership" }),
    }).then(r => r.json());

    setSessionId(s.sessionId);
    setMessages([
      { role: "user", content: "Hi, I want to cancel my membership" },
      { role: "ari", content: chat.reply, toolCalls: chat.toolCalls },
    ]);
    setLoading(false);
  }

  async function send() {
    if (!input.trim() || !sessionId || loading) return;
    const text = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: text }]);
    setLoading(true);

    const chat = await fetch(`${API}/chat`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, message: text }),
    }).then(r => r.json());

    setMessages(prev => [...prev, { role: "ari", content: chat.reply, toolCalls: chat.toolCalls }]);
    setLoading(false);
  }

  const navItems = [
    { id: "home",      icon: "⌂",  label: "Home" },
    { id: "plan",      icon: "◎",  label: "Plan" },
    { id: "community", icon: "⬡",  label: "Community" },
    { id: "chat",      icon: "💬", label: "Chat",  action: openChat },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800;900&family=Barlow:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: ${C.bg}; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 2px; }
        textarea:focus { outline: none; }
        @keyframes pulse { 0%,100%{opacity:.3} 50%{opacity:1} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes slideUp { from{transform:translateY(100%)} to{transform:translateY(0)} }
      `}</style>

      <div style={{ width: "100vw", height: "100vh", background: C.bg, display: "flex", justifyContent: "center", alignItems: "center", fontFamily: "'Barlow', sans-serif" }}>

        {/* Phone frame */}
        <div style={{ width: 390, height: 844, background: C.bg, borderRadius: 44, overflow: "hidden", position: "relative", boxShadow: "0 40px 120px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.06)", display: "flex", flexDirection: "column" }}>

          {/* Status bar */}
          <div style={{ height: 44, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", flexShrink: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: C.text }}>9:41</div>
            <div style={{ width: 120, height: 30, background: "#000", borderRadius: 20, position: "absolute", left: "50%", transform: "translateX(-50%)" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ fontSize: 11, color: C.text }}>●●●</div>
            </div>
          </div>

          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 20px 12px", flexShrink: 0 }}>
            {/* Profile icon */}
            <button onClick={() => setShowPicker(true)} style={{ width: 38, height: 38, borderRadius: "50%", background: C.card, border: `2px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: C.text, fontSize: 11, fontWeight: 800, fontFamily: "'Barlow Condensed', sans-serif" }}>
              {member.initials}
            </button>

            {/* TODAY nav */}
            <div style={{ display: "flex", alignItems: "center", gap: 0, background: C.card, borderRadius: 20, padding: "6px 4px", border: `1px solid ${C.border}` }}>
              <button style={{ width: 28, height: 28, background: "transparent", border: "none", color: C.textDim, fontSize: 14, cursor: "pointer" }}>‹</button>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.text, letterSpacing: "0.1em", textTransform: "uppercase", padding: "0 10px" }}>TODAY</div>
              <button style={{ width: 28, height: 28, background: "transparent", border: "none", color: C.textDim, fontSize: 14, cursor: "pointer" }}>›</button>
            </div>

            {/* Battery + device */}
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <BatteryIcon pct={member.battery} />
              <div style={{ position: "relative" }}>
                <div style={{ fontSize: 22, color: C.textDim }}>⌚</div>
                <div style={{ position: "absolute", top: 0, right: 0, width: 6, height: 6, borderRadius: "50%", background: C.recovery, border: `1px solid ${C.bg}` }} />
              </div>
            </div>
          </div>

          {/* Main content area */}
          <div style={{ flex: 1, overflowY: tab === "chat" ? "hidden" : "auto", display: "flex", flexDirection: "column" }}>

            {/* ── HOME TAB ── */}
            {tab === "home" && (
              <div style={{ flex: 1, animation: "fadeUp 0.4s ease" }}>
                {/* WHOOP wordmark */}
                <div style={{ textAlign: "center", padding: "8px 0 20px" }}>
                  <div style={{ fontSize: 20, fontWeight: 900, color: C.text, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.2em" }}>
                    WHOOP
                  </div>
                </div>

                {/* Three score rings */}
                <div style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-start", padding: "0 16px 24px" }}>
                  <Ring value={member.sleep}     max={100} color={C.sleep}    label="Sleep"    size={108} stroke={9} />
                  <Ring value={member.recovery}  max={100} color={C.recovery} label="Recovery" size={120} stroke={10} />
                  <Ring value={member.strain}    max={21}  color={C.strain}   label="Strain"   size={108} stroke={9} unit="" />
                </div>

                {/* Insight card */}
                <div style={{ margin: "0 16px 16px", background: C.card, borderRadius: 16, padding: "16px 16px", border: `1px solid ${C.border}`, display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 6 }}>
                      {member.recovery >= 67 ? "Optimal Performance" : member.recovery >= 34 ? "Moderate Recovery" : "Focus on Recovery"}
                    </div>
                    <div style={{ fontSize: 12, color: C.textDim, lineHeight: 1.6 }}>{member.insight}</div>
                  </div>
                  <div style={{ background: C.surface, borderRadius: 10, padding: "6px 10px", textAlign: "center", flexShrink: 0 }}>
                    <div style={{ fontSize: 16, color: C.text }}>✓</div>
                    <div style={{ fontSize: 11, color: C.textDim, fontWeight: 700 }}>{member.insightCount}</div>
                  </div>
                </div>

                {/* My Day section */}
                <div style={{ padding: "0 16px" }}>
                  <div style={{ fontSize: 20, fontWeight: 800, color: C.text, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.04em", marginBottom: 12 }}>
                    My Day
                  </div>

                  {/* Daily outlook card */}
                  <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
                    <div style={{ width: 52, height: 52, background: C.surface, borderRadius: 14, border: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <div style={{ fontSize: 22, color: C.recovery, fontWeight: 900, fontFamily: "'Barlow Condensed', sans-serif" }}>W</div>
                    </div>
                    <div style={{ flex: 1, background: C.card, borderRadius: 14, padding: "0 14px", border: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: C.text }}>Your Daily Outlook</div>
                      <div style={{ color: C.textDim, fontSize: 16 }}>›</div>
                    </div>
                  </div>

                  {/* Stats row */}
                  <div style={{ background: C.card, borderRadius: 14, padding: 14, border: `1px solid ${C.border}`, marginBottom: 10 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: C.textDim, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 12 }}>
                      Today's Activities
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      {[
                        { label: "Streak", value: `${member.dayStreak}d`, color: "#FF9F0A" },
                        { label: "Wear", value: `${member.wear}h`, color: C.sleep },
                        { label: "Goal", value: member.goal, color: C.recovery },
                      ].map(s => (
                        <div key={s.label} style={{ textAlign: "center" }}>
                          <div style={{ fontSize: 18, fontWeight: 800, color: s.color, fontFamily: "'Barlow Condensed', sans-serif" }}>{s.value}</div>
                          <div style={{ fontSize: 9, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", marginTop: 2 }}>{s.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Membership card */}
                  <div style={{ background: C.card, borderRadius: 14, padding: "12px 14px", border: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                    <div>
                      <div style={{ fontSize: 10, color: C.textDim, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 3 }}>Membership</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{member.plan} · {member.price}</div>
                    </div>
                    <div style={{ background: `${C.recovery}18`, border: `1px solid ${C.recovery}44`, borderRadius: 8, padding: "4px 10px" }}>
                      <div style={{ fontSize: 10, color: C.recovery, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>{member.tenure}mo</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── PLAN TAB ── */}
            {tab === "plan" && (
              <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 8, animation: "fadeUp 0.4s ease" }}>
                <div style={{ fontSize: 40, color: C.textMuted }}>◎</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: C.textDim }}>Plan</div>
                <div style={{ fontSize: 12, color: C.textMuted }}>Coming soon</div>
              </div>
            )}

            {/* ── COMMUNITY TAB ── */}
            {tab === "community" && (
              <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 8, animation: "fadeUp 0.4s ease" }}>
                <div style={{ fontSize: 40, color: C.textMuted }}>⬡</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: C.textDim }}>Community</div>
                <div style={{ fontSize: 12, color: C.textMuted }}>Coming soon</div>
              </div>
            )}

            {/* ── CHAT TAB ── */}
            {tab === "chat" && (
              <div style={{ flex: 1, display: "flex", flexDirection: "column", animation: "slideUp 0.35s ease", overflow: "hidden" }}>
                {/* Chat header */}
                <div style={{ padding: "10px 16px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
                  <div style={{ width: 32, height: 32, borderRadius: "50%", background: C.recovery, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 900, color: "#000", fontFamily: "'Barlow Condensed', sans-serif" }}>ARI</div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: C.text }}>Ari · Retention Specialist</div>
                    <div style={{ fontSize: 10, color: C.textDim }}>{member.name} · {member.plan}</div>
                  </div>
                  <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 5 }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.recovery, animation: "pulse 2s infinite" }} />
                    <div style={{ fontSize: 9, color: C.textDim, textTransform: "uppercase", letterSpacing: "0.1em" }}>Live</div>
                  </div>
                </div>

                {/* Messages */}
                <div style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: 16 }}>
                  {messages.length === 0 && loading && (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", flex: 1, color: C.textMuted, fontSize: 12 }}>
                      Connecting to Ari...
                    </div>
                  )}
                  {messages.map((msg, i) => (
                    <div key={i} style={{ animation: "fadeUp 0.3s ease" }}>
                      <Message msg={msg} />
                    </div>
                  ))}
                  {loading && messages.length > 0 && (
                    <div style={{ display: "flex", gap: 8 }}>
                      <div style={{ width: 28, height: 28, borderRadius: "50%", background: C.recovery, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 900, color: "#000", fontFamily: "'Barlow Condensed', sans-serif", flexShrink: 0 }}>ARI</div>
                      <div style={{ padding: "10px 14px", background: C.card, border: `1px solid ${C.border}`, borderRadius: "4px 12px 12px 12px", display: "flex", gap: 5, alignItems: "center" }}>
                        {[0,1,2].map(i => (
                          <div key={i} style={{ width: 5, height: 5, borderRadius: "50%", background: C.textMuted, animation: `pulse 1.2s infinite ${i*0.2}s` }} />
                        ))}
                      </div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* Input */}
                <div style={{ padding: "10px 12px 12px", borderTop: `1px solid ${C.border}`, display: "flex", gap: 8, flexShrink: 0 }}>
                  <textarea rows={1} value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }}}
                    placeholder="Message Ari..." disabled={loading}
                    style={{ flex: 1, background: C.card, border: `1px solid ${C.border}`, borderRadius: 20, padding: "9px 14px", color: C.text, fontSize: 13, resize: "none", fontFamily: "'Barlow', sans-serif", lineHeight: 1.4 }}
                  />
                  <button onClick={send} disabled={loading || !input.trim()} style={{ width: 36, height: 36, borderRadius: "50%", border: "none", background: input.trim() && !loading ? C.recovery : C.card, color: input.trim() && !loading ? "#000" : C.textMuted, fontSize: 16, cursor: input.trim() && !loading ? "pointer" : "not-allowed", transition: "all 0.15s", fontWeight: 700, flexShrink: 0, alignSelf: "flex-end" }}>
                    ↑
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── Bottom nav ── */}
          <div style={{ height: 80, background: C.surface, borderTop: `1px solid ${C.border}`, display: "flex", alignItems: "flex-start", paddingTop: 8, flexShrink: 0 }}>
            {navItems.map(item => (
              <button key={item.id} onClick={() => item.action ? item.action() : setTab(item.id)} style={{
                flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                background: "transparent", border: "none", cursor: "pointer", padding: "6px 0",
              }}>
                <div style={{ fontSize: item.id === "chat" ? 20 : 18, color: tab === item.id ? C.recovery : C.textMuted, transition: "color 0.15s" }}>
                  {item.icon}
                </div>
                <div style={{ fontSize: 9, fontWeight: 700, color: tab === item.id ? C.recovery : C.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", transition: "color 0.15s" }}>
                  {item.label}
                </div>
                {tab === item.id && (
                  <div style={{ width: 4, height: 4, borderRadius: "50%", background: C.recovery }} />
                )}
              </button>
            ))}
          </div>

        </div>

        {/* Member picker overlay */}
        {showPicker && (
          <div style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", justifyContent: "center", alignItems: "flex-end" }}>
            <div style={{ width: 390, position: "relative" }}>
              <MemberPicker current={member} onSelect={switchMember} onClose={() => setShowPicker(false)} />
            </div>
          </div>
        )}
      </div>
    </>
  );
}