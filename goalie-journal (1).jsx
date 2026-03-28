import { useState, useEffect, useRef, createContext, useContext } from "react";

const COLORS_DARK = {
  bg: "#0a0c10",
  surface: "#111318",
  card: "#161a22",
  border: "#1e2530",
  accent: "#00d4ff",
  accentGlow: "rgba(0,212,255,0.15)",
  gold: "#f5c842",
  red: "#ff4757",
  green: "#2ed573",
  purple: "#a855f7",
  text: "#e8eaf0",
  muted: "#6b7280",
  dimmed: "#3d4452",
};

const COLORS_LIGHT = {
  bg:         "#f0f4f8",
  surface:    "#e2e8f0",
  card:       "#ffffff",
  border:     "#cbd5e1",
  accent:     "#0099cc",
  accentGlow: "rgba(0,153,204,0.12)",
  gold:       "#b8860b",
  red:        "#dc2626",
  green:      "#16a34a",
  purple:     "#7c3aed",
  text:       "#0f172a",
  muted:      "#64748b",
  dimmed:     "#94a3b8",
};

const ThemeContext = createContext(COLORS_DARK);
const useColors = () => useContext(ThemeContext);

const QUOTES = [
  { text: "The more you sweat in practice, the less you bleed in battle.", author: "Patrick Roy" },
  { text: "A good goalie has a short memory for bad goals and a long memory for good saves.", author: "Martin Brodeur" },
  { text: "Champions aren't made in gyms. Champions are made from something they have deep inside them.", author: "Muhammad Ali" },
  { text: "The mind is the athlete; the body is simply the means it uses.", author: "Gabrielle Reece" },
  { text: "You have to expect things of yourself before you can do them.", author: "Michael Jordan" },
  { text: "It's not the will to win that matters — everyone has that. It's the will to prepare to win that matters.", author: "Bear Bryant" },
  { text: "Pain is temporary. Quitting lasts forever.", author: "Lance Armstrong" },
  { text: "The only way to prove you are a good sport is to lose.", author: "Ernie Banks" },
  { text: "Do not let what you cannot do interfere with what you can do.", author: "John Wooden" },
  { text: "Hard work beats talent when talent doesn't work hard.", author: "Tim Notke" },
  { text: "Success is no accident. It is hard work, perseverance, learning, and sacrifice.", author: "Pelé" },
  { text: "The difference between ordinary and extraordinary is that little extra.", author: "Jimmy Johnson" },
];

const EMOTIONS = [
  { label: "Fired Up", icon: "🔥", color: "#ff6b35" },
  { label: "Focused", icon: "🎯", color: "#00d4ff" },
  { label: "Calm", icon: "🧘", color: "#2ed573" },
  { label: "Nervous", icon: "😬", color: "#f5c842" },
  { label: "Tired", icon: "😴", color: "#a855f7" },
  { label: "Confident", icon: "💪", color: "#00d4ff" },
  { label: "Anxious", icon: "😰", color: "#ff4757" },
  { label: "Grateful", icon: "🙏", color: "#f5c842" },
  { label: "Frustrated", icon: "😤", color: "#ff4757" },
  { label: "Happy", icon: "😄", color: "#2ed573" },
];

const HABITS = [
  { id: "hydration", label: "Hydration (8+ glasses)", icon: "💧" },
  { id: "sleep", label: "8hrs Sleep", icon: "😴" },
  { id: "stretching", label: "Stretching / Mobility", icon: "🧘" },
  { id: "nutrition", label: "Clean Nutrition", icon: "🥗" },
  { id: "mentalwork", label: "Mental Visualization", icon: "🧠" },
  { id: "video", label: "Video Study", icon: "🎬" },
  { id: "recovery", label: "Recovery Protocol", icon: "❄️" },
  { id: "journaling", label: "Journaling Done", icon: "📓" },
];

const SAVE_KEYS = {
  entries: "goalie_journal_entries",
  streak: "goalie_streak",
  lastDate: "goalie_last_date",
};

const today = () => new Date().toISOString().split("T")[0];
const formatDate = (d) =>
  new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

// ─── Storage helpers ───────────────────────────────────────────────
const load = (key, fallback) => {
  try {
    const v = window.storage ? null : localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch { return fallback; }
};
const save = (key, val) => {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
};

// ─── Sub-components ───────────────────────────────────────────────

function Pill({ children, active, color, onClick }) {
  const COLORS = useColors();
  return (
    <button
      onClick={onClick}
      style={{
        padding: "6px 14px",
        borderRadius: 20,
        border: `1.5px solid ${active ? (color || COLORS.accent) : COLORS.border}`,
        background: active ? (color ? color + "22" : COLORS.accentGlow) : "transparent",
        color: active ? (color || COLORS.accent) : COLORS.muted,
        fontSize: 13,
        fontFamily: "inherit",
        cursor: "pointer",
        transition: "all 0.2s",
        fontWeight: active ? 600 : 400,
      }}
    >
      {children}
    </button>
  );
}

function StarRating({ value, onChange, label }) {
  const COLORS = useColors();
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ color: COLORS.muted, fontSize: 12, marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>{label}</div>
      <div style={{ display: "flex", gap: 6 }}>
        {[1, 2, 3, 4, 5].map((s) => (
          <button
            key={s}
            onClick={() => onChange(s)}
            style={{
              background: "none", border: "none", cursor: "pointer", padding: 2,
              fontSize: 24,
              filter: s <= value ? "none" : "grayscale(1) opacity(0.3)",
              transform: s <= value ? "scale(1.1)" : "scale(1)",
              transition: "all 0.15s",
            }}
          >⭐</button>
        ))}
      </div>
    </div>
  );
}

function Textarea({ label, value, onChange, placeholder, rows = 4 }) {
  const COLORS = useColors();
  return (
    <div style={{ marginBottom: 18 }}>
      {label && <div style={{ color: COLORS.muted, fontSize: 12, marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>{label}</div>}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        style={{
          width: "100%", boxSizing: "border-box",
          background: COLORS.bg, border: `1.5px solid ${COLORS.border}`,
          borderRadius: 10, padding: "12px 14px",
          color: COLORS.text, fontSize: 14, fontFamily: "inherit",
          resize: "vertical", outline: "none", lineHeight: 1.6,
          transition: "border-color 0.2s",
        }}
        onFocus={(e) => e.target.style.borderColor = COLORS.accent}
        onBlur={(e) => e.target.style.borderColor = COLORS.border}
      />
    </div>
  );
}

function NumberInput({ label, value, onChange, min = 0, max = 100, unit = "" }) {
  const COLORS = useColors();
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ color: COLORS.muted, fontSize: 12, marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button onClick={() => onChange(Math.max(min, value - 1))}
          style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${COLORS.border}`, background: COLORS.surface, color: COLORS.text, fontSize: 18, cursor: "pointer" }}>−</button>
        <span style={{ fontSize: 22, fontWeight: 700, color: COLORS.accent, minWidth: 48, textAlign: "center" }}>{value}{unit}</span>
        <button onClick={() => onChange(Math.min(max, value + 1))}
          style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${COLORS.border}`, background: COLORS.surface, color: COLORS.text, fontSize: 18, cursor: "pointer" }}>+</button>
      </div>
    </div>
  );
}

function Section({ title, icon, children, accent }) {
  const COLORS = useColors();
  return (
    <div style={{
      background: COLORS.card, borderRadius: 16,
      border: `1px solid ${COLORS.border}`,
      marginBottom: 16, overflow: "hidden",
    }}>
      <div style={{
        padding: "14px 18px",
        borderBottom: `1px solid ${COLORS.border}`,
        display: "flex", alignItems: "center", gap: 10,
        background: accent ? accent + "11" : "transparent",
      }}>
        <span style={{ fontSize: 20 }}>{icon}</span>
        <span style={{ fontWeight: 700, fontSize: 15, color: accent || COLORS.text, letterSpacing: 0.5 }}>{title}</span>
      </div>
      <div style={{ padding: "18px" }}>{children}</div>
    </div>
  );
}

// ─── Tabs ──────────────────────────────────────────────────────────

function QuoteCard({ quote }) {
  const COLORS = useColors();
  return (
    <div style={{
      background: `linear-gradient(135deg, ${COLORS.gold}18, ${COLORS.card})`,
      border: `1px solid ${COLORS.gold}44`,
      borderRadius: 16, padding: "20px 22px", marginBottom: 20,
    }}>
      <div style={{ fontSize: 32, color: COLORS.gold, lineHeight: 1, marginBottom: 8 }}>"</div>
      <div style={{ fontSize: 15, color: COLORS.text, lineHeight: 1.7, fontStyle: "italic", marginBottom: 12 }}>{quote.text}</div>
      <div style={{ fontSize: 12, color: COLORS.gold, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5 }}>— {quote.author}</div>
    </div>
  );
}

function HomeTab({ entry, setEntry, streak }) {
  const COLORS = useColors();
  const quote = QUOTES[new Date().getDay() % QUOTES.length];
  const toggleHabit = (id) => {
    const h = { ...(entry.habits || {}) };
    h[id] = !h[id];
    setEntry({ ...entry, habits: h });
  };
  const totalHabits = HABITS.filter(h => entry.habits?.[h.id]).length;

  return (
    <div>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontSize: 13, color: COLORS.muted, marginBottom: 4, textTransform: "uppercase", letterSpacing: 2 }}>{formatDate(today())}</div>
        <div style={{ fontSize: 28, fontWeight: 900, color: COLORS.text, fontFamily: "'Bebas Neue', cursive", letterSpacing: 2 }}>GOALIE JOURNAL</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 12 }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 24, fontWeight: 900, color: COLORS.accent }}>{streak}</div>
            <div style={{ fontSize: 11, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 1 }}>Day Streak 🔥</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 24, fontWeight: 900, color: COLORS.gold }}>{totalHabits}/{HABITS.length}</div>
            <div style={{ fontSize: 11, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 1 }}>Habits Today</div>
          </div>
        </div>
      </div>

      <QuoteCard quote={quote} />

      {/* Emotional Check-in */}
      <Section title="Emotional Check-In" icon="💭" accent={COLORS.purple}>
        <div style={{ color: COLORS.muted, fontSize: 13, marginBottom: 12 }}>How are you feeling right now?</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
          {EMOTIONS.map((e) => (
            <button key={e.label} onClick={() => setEntry({ ...entry, emotion: e.label })}
              style={{
                padding: "8px 12px", borderRadius: 12,
                border: `1.5px solid ${entry.emotion === e.label ? e.color : COLORS.border}`,
                background: entry.emotion === e.label ? e.color + "22" : "transparent",
                color: entry.emotion === e.label ? e.color : COLORS.muted,
                fontSize: 13, cursor: "pointer", fontFamily: "inherit",
                transition: "all 0.2s",
              }}>
              {e.icon} {e.label}
            </button>
          ))}
        </div>
        <div style={{ marginBottom: 12 }}>
          <div style={{ color: COLORS.muted, fontSize: 12, marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>Energy Level</div>
          <input type="range" min={1} max={10} value={entry.energy || 5}
            onChange={(e) => setEntry({ ...entry, energy: +e.target.value })}
            style={{ width: "100%", accentColor: COLORS.accent }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: COLORS.muted, marginTop: 2 }}>
            <span>Low 1</span><span style={{ color: COLORS.accent, fontWeight: 700 }}>Energy: {entry.energy || 5}</span><span>10 High</span>
          </div>
        </div>
        <Textarea label="What's on your mind?" value={entry.mindNote || ""} onChange={(v) => setEntry({ ...entry, mindNote: v })}
          placeholder="Dump it here — feelings, worries, excitement, anything..." rows={3} />
      </Section>

      {/* Habits */}
      <Section title="Daily Habits" icon="✅" accent={COLORS.green}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {HABITS.map((h) => {
            const done = entry.habits?.[h.id];
            return (
              <button key={h.id} onClick={() => toggleHabit(h.id)}
                style={{
                  padding: "12px 10px", borderRadius: 12, border: `1.5px solid ${done ? COLORS.green : COLORS.border}`,
                  background: done ? COLORS.green + "18" : COLORS.surface,
                  color: done ? COLORS.green : COLORS.muted,
                  display: "flex", alignItems: "center", gap: 8,
                  cursor: "pointer", fontFamily: "inherit", fontSize: 12, textAlign: "left",
                  fontWeight: done ? 700 : 400, transition: "all 0.2s",
                }}>
                <span style={{ fontSize: 18 }}>{h.icon}</span>
                <span>{h.label}</span>
                {done && <span style={{ marginLeft: "auto" }}>✓</span>}
              </button>
            );
          })}
        </div>
      </Section>

      {/* Gratitude */}
      <Section title="Gratitude" icon="🙏" accent={COLORS.gold}>
        <div style={{ color: COLORS.muted, fontSize: 13, marginBottom: 14 }}>3 things you're grateful for today:</div>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div style={{ width: 24, height: 24, borderRadius: "50%", background: COLORS.gold + "22", border: `1px solid ${COLORS.gold}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: COLORS.gold, fontWeight: 700, flexShrink: 0 }}>{i + 1}</div>
            <input value={(entry.gratitude || ["", "", ""])[i]}
              onChange={(e) => {
                const g = [...(entry.gratitude || ["", "", ""])];
                g[i] = e.target.value;
                setEntry({ ...entry, gratitude: g });
              }}
              placeholder={["I'm grateful for...", "Today I appreciate...", "Something good..."][i]}
              style={{
                flex: 1, background: COLORS.bg, border: `1.5px solid ${COLORS.border}`,
                borderRadius: 10, padding: "10px 12px", color: COLORS.text, fontSize: 14,
                fontFamily: "inherit", outline: "none",
              }}
              onFocus={(e) => e.target.style.borderColor = COLORS.gold}
              onBlur={(e) => e.target.style.borderColor = COLORS.border}
            />
          </div>
        ))}
      </Section>

      {/* Intention */}
      <Section title="Today's Intention" icon="🎯" accent={COLORS.accent}>
        <Textarea label="Set your intention for today" value={entry.intention || ""} onChange={(v) => setEntry({ ...entry, intention: v })}
          placeholder="Today I will focus on... My goal is..." rows={3} />
      </Section>
    </div>
  );
}

function GameDayTab({ entry, setEntry }) {
  const COLORS = useColors();
  const g = entry.game || {};
  const update = (k, v) => setEntry({ ...entry, game: { ...g, [k]: v } });

  return (
    <div>
      <div style={{
        background: `linear-gradient(135deg, ${COLORS.red}22, ${COLORS.card})`,
        border: `1px solid ${COLORS.red}44`, borderRadius: 16, padding: 18, marginBottom: 20,
        textAlign: "center",
      }}>
        <div style={{ fontSize: 36 }}>🥅</div>
        <div style={{ fontSize: 22, fontWeight: 900, color: COLORS.red, fontFamily: "'Bebas Neue', cursive", letterSpacing: 2 }}>GAME DAY REVIEW</div>
        <div style={{ fontSize: 13, color: COLORS.muted }}>Analyze, learn, and grow</div>
      </div>

      {/* Game Info */}
      <Section title="Game Details" icon="📋">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
          {[
            { label: "Opponent", key: "opponent" },
            { label: "Score (e.g. 3-2 W)", key: "score" },
            { label: "Location", key: "location" },
            { label: "Period / Overtime?", key: "overtime" },
          ].map(({ label, key }) => (
            <div key={key}>
              <div style={{ color: COLORS.muted, fontSize: 11, marginBottom: 5, textTransform: "uppercase", letterSpacing: 1 }}>{label}</div>
              <input value={g[key] || ""} onChange={(e) => update(key, e.target.value)}
                style={{
                  width: "100%", boxSizing: "border-box", background: COLORS.bg,
                  border: `1.5px solid ${COLORS.border}`, borderRadius: 10, padding: "10px 12px",
                  color: COLORS.text, fontSize: 14, fontFamily: "inherit", outline: "none",
                }}
                onFocus={(e) => e.target.style.borderColor = COLORS.accent}
                onBlur={(e) => e.target.style.borderColor = COLORS.border}
              />
            </div>
          ))}
        </div>
      </Section>

      {/* Stats */}
      <Section title="Performance Stats" icon="📊" accent={COLORS.accent}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 8 }}>
          <NumberInput label="Shots Faced" value={g.shots || 0} onChange={(v) => update("shots", v)} max={80} />
          <NumberInput label="Goals Against" value={g.goals || 0} onChange={(v) => update("goals", v)} max={20} />
        </div>
        <div style={{
          background: COLORS.accentGlow, border: `1px solid ${COLORS.accent}44`,
          borderRadius: 12, padding: "14px 18px", textAlign: "center", marginBottom: 16,
        }}>
          <div style={{ fontSize: 12, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>Save %</div>
          <div style={{ fontSize: 36, fontWeight: 900, color: COLORS.accent }}>
            {g.shots > 0 ? (((g.shots - g.goals) / g.shots) * 100).toFixed(1) : "—"}%
          </div>
          <div style={{ fontSize: 12, color: COLORS.muted }}>
            {g.shots > 0 ? `${g.shots - (g.goals || 0)} saves / ${g.shots} shots` : "Enter shots to calculate"}
          </div>
        </div>
        <StarRating label="Overall Performance" value={g.rating || 0} onChange={(v) => update("rating", v)} />
        <StarRating label="Mental Composure" value={g.mental || 0} onChange={(v) => update("mental", v)} />
        <StarRating label="Communication" value={g.communication || 0} onChange={(v) => update("communication", v)} />
      </Section>

      {/* Review Sections */}
      <Section title="What Went Well" icon="✅" accent={COLORS.green}>
        <Textarea value={g.wentWell || ""} onChange={(v) => update("wentWell", v)}
          placeholder="Describe your best saves, positioning, reads, communication..." rows={4} />
      </Section>

      <Section title="Areas to Improve" icon="⚡" accent={COLORS.red}>
        <Textarea value={g.improve || ""} onChange={(v) => update("improve", v)}
          placeholder="Goals against breakdown, positioning errors, reads I missed..." rows={4} />
      </Section>

      <Section title="Key Moments" icon="🎬" accent={COLORS.gold}>
        <Textarea label="Biggest Save" value={g.bigSave || ""} onChange={(v) => update("bigSave", v)}
          placeholder="Describe your best moment..." rows={2} />
        <Textarea label="Toughest Goal Against" value={g.toughGoal || ""} onChange={(v) => update("toughGoal", v)}
          placeholder="What happened? What could you have done differently?" rows={2} />
      </Section>

      <Section title="Pre/Post Game Mindset" icon="🧠" accent={COLORS.purple}>
        <Textarea label="Pre-Game Mindset" value={g.preMindset || ""} onChange={(v) => update("preMindset", v)}
          placeholder="How were you feeling before the game? Nerves? Confidence?" rows={2} />
        <Textarea label="Post-Game Reflection" value={g.postMindset || ""} onChange={(v) => update("postMindset", v)}
          placeholder="How do you feel now? What will you take into practice?" rows={2} />
      </Section>

      <Section title="Action Items" icon="📝">
        <Textarea label="What will you work on next practice?" value={g.actionItems || ""} onChange={(v) => update("actionItems", v)}
          placeholder="Specific drills, focus areas, things to discuss with coach..." rows={3} />
      </Section>
    </div>
  );
}

function PracticeTab({ entry, setEntry }) {
  const COLORS = useColors();
  const p = entry.practice || {};
  const update = (k, v) => setEntry({ ...entry, practice: { ...p, [k]: v } });
  const toggleFocus = (f) => {
    const current = p.focusAreas || [];
    const next = current.includes(f) ? current.filter(x => x !== f) : [...current, f];
    update("focusAreas", next);
  };
  const FOCUS_AREAS = ["Butterfly", "Positioning", "Stick Handling", "Blocker/Glove", "Angles", "Rebound Control", "Post Integration", "Communication", "Skating", "Screen Handling", "Mental Focus", "Breakaways"];

  return (
    <div>
      <div style={{
        background: `linear-gradient(135deg, ${COLORS.accent}22, ${COLORS.card})`,
        border: `1px solid ${COLORS.accent}44`, borderRadius: 16, padding: 18, marginBottom: 20,
        textAlign: "center",
      }}>
        <div style={{ fontSize: 36 }}>🏒</div>
        <div style={{ fontSize: 22, fontWeight: 900, color: COLORS.accent, fontFamily: "'Bebas Neue', cursive", letterSpacing: 2 }}>PRACTICE JOURNAL</div>
        <div style={{ fontSize: 13, color: COLORS.muted }}>Track every rep. Own your development.</div>
      </div>

      <Section title="Session Info" icon="📋">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
          <div>
            <div style={{ color: COLORS.muted, fontSize: 11, marginBottom: 5, textTransform: "uppercase", letterSpacing: 1 }}>Session Type</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {["Team", "Goalie", "Off-Ice", "Film", "Weights"].map(t => (
                <Pill key={t} active={p.type === t} onClick={() => update("type", t)}>{t}</Pill>
              ))}
            </div>
          </div>
          <NumberInput label="Duration (min)" value={p.duration || 60} onChange={(v) => update("duration", v)} max={180} unit="m" />
        </div>
      </Section>

      <Section title="Focus Areas Today" icon="🎯" accent={COLORS.accent}>
        <div style={{ flexWrap: "wrap", display: "flex", gap: 8 }}>
          {FOCUS_AREAS.map(f => (
            <Pill key={f} active={(p.focusAreas || []).includes(f)} onClick={() => toggleFocus(f)}>{f}</Pill>
          ))}
        </div>
      </Section>

      <Section title="Drill Log" icon="📝">
        <Textarea label="Drills Completed" value={p.drills || ""} onChange={(v) => update("drills", v)}
          placeholder="List the drills you worked on, reps, and coaches' feedback..." rows={5} />
      </Section>

      <Section title="Technical Tracking" icon="⚙️" accent={COLORS.gold}>
        <StarRating label="Butterfly Technique" value={p.butterfly || 0} onChange={(v) => update("butterfly", v)} />
        <StarRating label="Angles & Positioning" value={p.angles || 0} onChange={(v) => update("angles", v)} />
        <StarRating label="Footwork / Skating" value={p.footwork || 0} onChange={(v) => update("footwork", v)} />
        <StarRating label="Glove / Blocker" value={p.hands || 0} onChange={(v) => update("hands", v)} />
        <StarRating label="Overall Effort" value={p.effort || 0} onChange={(v) => update("effort", v)} />
      </Section>

      <Section title="Wins & Breakthroughs" icon="🏆" accent={COLORS.green}>
        <Textarea value={p.wins || ""} onChange={(v) => update("wins", v)}
          placeholder="What clicked today? What are you proud of?" rows={3} />
      </Section>

      <Section title="Struggles & Next Steps" icon="🔧">
        <Textarea value={p.struggles || ""} onChange={(v) => update("struggles", v)}
          placeholder="What was hard? What do you need to drill more?" rows={3} />
      </Section>

      <Section title="Coach Feedback" icon="🗣️" accent={COLORS.purple}>
        <Textarea value={p.coachFeedback || ""} onChange={(v) => update("coachFeedback", v)}
          placeholder="What did your coach say? Key corrections? Praise?" rows={3} />
      </Section>

      <Section title="Mental Game Notes" icon="🧠">
        <Textarea value={p.mental || ""} onChange={(v) => update("mental", v)}
          placeholder="How was your focus? Did you battle mentally? Visualize?" rows={3} />
      </Section>
    </div>
  );
}

function VideoTab({ entry, setEntry }) {
  const COLORS = useColors();
  const v = entry.video || {};
  const update = (k, val) => setEntry({ ...entry, video: { ...v, [k]: val } });
  const addNote = () => {
    const notes = [...(v.notes || []), { text: "", timestamp: "" }];
    update("notes", notes);
  };
  const updateNote = (i, field, val) => {
    const notes = [...(v.notes || [])];
    notes[i] = { ...notes[i], [field]: val };
    update("notes", notes);
  };
  const removeNote = (i) => {
    const notes = [...(v.notes || [])];
    notes.splice(i, 1);
    update("notes", notes);
  };

  return (
    <div>
      <div style={{
        background: `linear-gradient(135deg, ${COLORS.purple}22, ${COLORS.card})`,
        border: `1px solid ${COLORS.purple}44`, borderRadius: 16, padding: 18, marginBottom: 20,
        textAlign: "center",
      }}>
        <div style={{ fontSize: 36 }}>🎬</div>
        <div style={{ fontSize: 22, fontWeight: 900, color: COLORS.purple, fontFamily: "'Bebas Neue', cursive", letterSpacing: 2 }}>VIDEO & COACHING</div>
        <div style={{ fontSize: 13, color: COLORS.muted }}>Study film. Apply lessons. Repeat.</div>
      </div>

      <Section title="Video Session Log" icon="📹" accent={COLORS.purple}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
          <div>
            <div style={{ color: COLORS.muted, fontSize: 11, marginBottom: 5, textTransform: "uppercase", letterSpacing: 1 }}>Session Type</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {["Self Review", "Opponent Film", "Pro Study", "Coach Review", "Drill Rewind"].map(t => (
                <Pill key={t} active={v.type === t} color={COLORS.purple} onClick={() => update("type", t)}>{t}</Pill>
              ))}
            </div>
          </div>
          <NumberInput label="Minutes Watched" value={v.duration || 0} onChange={(val) => update("duration", val)} max={180} unit="m" />
        </div>
        <Textarea label="Video / Clip Reference" value={v.source || ""} onChange={(val) => update("source", val)}
          placeholder="e.g. 'Friday's game vs Eagles — 2nd period goals'" rows={2} />
      </Section>

      <Section title="Coaching Notes" icon="📝" accent={COLORS.purple}>
        <div style={{ color: COLORS.muted, fontSize: 13, marginBottom: 12 }}>Add timestamped notes from film or coaching sessions:</div>
        {(v.notes || []).map((note, i) => (
          <div key={i} style={{ background: COLORS.surface, borderRadius: 12, padding: 14, marginBottom: 10, border: `1px solid ${COLORS.border}` }}>
            <div style={{ display: "flex", gap: 10, marginBottom: 8 }}>
              <input value={note.timestamp} onChange={(e) => updateNote(i, "timestamp", e.target.value)}
                placeholder="Timestamp / clip #"
                style={{ width: 120, background: COLORS.bg, border: `1.5px solid ${COLORS.border}`, borderRadius: 8, padding: "8px 10px", color: COLORS.accent, fontFamily: "inherit", fontSize: 13, outline: "none" }} />
              <button onClick={() => removeNote(i)}
                style={{ marginLeft: "auto", background: "none", border: "none", color: COLORS.red, cursor: "pointer", fontSize: 18 }}>✕</button>
            </div>
            <textarea value={note.text} onChange={(e) => updateNote(i, "text", e.target.value)}
              placeholder="What did you see? What's the teaching point?"
              rows={3}
              style={{ width: "100%", boxSizing: "border-box", background: COLORS.bg, border: `1.5px solid ${COLORS.border}`, borderRadius: 8, padding: "10px 12px", color: COLORS.text, fontSize: 13, fontFamily: "inherit", resize: "vertical", outline: "none" }} />
          </div>
        ))}
        <button onClick={addNote}
          style={{
            width: "100%", padding: "12px", borderRadius: 12, border: `1.5px dashed ${COLORS.purple}`,
            background: COLORS.purple + "11", color: COLORS.purple, fontFamily: "inherit",
            fontSize: 14, cursor: "pointer", fontWeight: 600,
          }}>+ Add Note</button>
      </Section>

      <Section title="Key Takeaways" icon="💡" accent={COLORS.gold}>
        <Textarea label="What will you apply next practice/game?" value={v.takeaways || ""} onChange={(val) => update("takeaways", val)}
          placeholder="Top 3 things you learned from this film session..." rows={4} />
      </Section>

      <Section title="Goalie Study — Pro Comparison" icon="🌟">
        <Textarea label="Pro Goalie Studied" value={v.proGoalie || ""} onChange={(val) => update("proGoalie", val)}
          placeholder="Which pro did you study? (e.g. Carey Price — butterfly angles)" rows={2} />
        <Textarea label="What you're trying to steal from their game" value={v.proNotes || ""} onChange={(val) => update("proNotes", val)}
          placeholder="Specific techniques, habits, or mindset traits you want to adopt..." rows={3} />
      </Section>
    </div>
  );
}

function HistoryTab({ allEntries }) {
  const COLORS = useColors();
  const [selected, setSelected] = useState(null);
  const dates = Object.keys(allEntries).sort((a, b) => b.localeCompare(a));

  const e = selected ? allEntries[selected] : null;

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 14, color: COLORS.muted, marginBottom: 12 }}>Journal History ({dates.length} entries)</div>
        {dates.length === 0 && <div style={{ color: COLORS.dimmed, textAlign: "center", padding: 40 }}>No entries yet — start journaling today! 📓</div>}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {dates.map(d => {
            const en = allEntries[d];
            const habitsCount = Object.values(en.habits || {}).filter(Boolean).length;
            return (
              <button key={d} onClick={() => setSelected(selected === d ? null : d)}
                style={{
                  background: selected === d ? COLORS.accentGlow : COLORS.card,
                  border: `1.5px solid ${selected === d ? COLORS.accent : COLORS.border}`,
                  borderRadius: 12, padding: "14px 16px", cursor: "pointer",
                  textAlign: "left", fontFamily: "inherit",
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                }}>
                <div>
                  <div style={{ color: COLORS.text, fontWeight: 700, fontSize: 14 }}>{formatDate(d)}</div>
                  <div style={{ color: COLORS.muted, fontSize: 12, marginTop: 3 }}>
                    {en.emotion ? `${en.emotion} · ` : ""}{habitsCount}/{HABITS.length} habits
                    {en.game?.score ? ` · Game: ${en.game.score}` : ""}
                    {en.practice?.type ? ` · Practice` : ""}
                  </div>
                </div>
                <span style={{ color: COLORS.accent, fontSize: 18 }}>{selected === d ? "▲" : "▼"}</span>
              </button>
            );
          })}
        </div>
      </div>

      {e && selected && (
        <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 16, padding: 18, marginTop: 8 }}>
          <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.accent, marginBottom: 16 }}>{formatDate(selected)}</div>
          {e.emotion && <div style={{ marginBottom: 12 }}><span style={{ color: COLORS.muted, fontSize: 12 }}>FEELING: </span><span style={{ color: COLORS.text }}>{e.emotion} · Energy {e.energy}/10</span></div>}
          {e.gratitude?.some(g => g) && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ color: COLORS.muted, fontSize: 12, marginBottom: 6, textTransform: "uppercase" }}>Gratitude</div>
              {e.gratitude.filter(g => g).map((g, i) => <div key={i} style={{ color: COLORS.text, fontSize: 13, padding: "4px 0" }}>• {g}</div>)}
            </div>
          )}
          {e.intention && <div style={{ marginBottom: 12 }}><div style={{ color: COLORS.muted, fontSize: 12, marginBottom: 4, textTransform: "uppercase" }}>Intention</div><div style={{ color: COLORS.text, fontSize: 13 }}>{e.intention}</div></div>}
          {e.game?.score && (
            <div style={{ marginBottom: 12, padding: 14, background: COLORS.red + "11", borderRadius: 10 }}>
              <div style={{ color: COLORS.red, fontWeight: 700, marginBottom: 6 }}>🥅 Game vs {e.game.opponent} — {e.game.score}</div>
              {e.game.shots > 0 && <div style={{ color: COLORS.text, fontSize: 13 }}>Save %: {(((e.game.shots - (e.game.goals || 0)) / e.game.shots) * 100).toFixed(1)}% ({e.game.shots} shots)</div>}
              {e.game.wentWell && <div style={{ color: COLORS.muted, fontSize: 12, marginTop: 6 }}>{e.game.wentWell.substring(0, 120)}...</div>}
            </div>
          )}
          {e.practice?.type && (
            <div style={{ marginBottom: 12, padding: 14, background: COLORS.accent + "11", borderRadius: 10 }}>
              <div style={{ color: COLORS.accent, fontWeight: 700, marginBottom: 4 }}>🏒 {e.practice.type} Practice · {e.practice.duration}min</div>
              {e.practice.wins && <div style={{ color: COLORS.muted, fontSize: 12 }}>{e.practice.wins.substring(0, 120)}...</div>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────

export default function GoalieJournal() {
  const [tab, setTab] = useState("home");
  const [allEntries, setAllEntries] = useState(() => load(SAVES, {}));
  const [streak, setStreak] = useState(0);
  const [saved, setSaved] = useState(false);
  const saveTimer = useRef(null);

  const [isDark, setIsDark] = useState(() => {
    try { return localStorage.getItem("goalie_theme") !== "light"; }
    catch { return true; }
  });
  const COLORS = isDark ? COLORS_DARK : COLORS_LIGHT;
  const toggleTheme = () => {
    setIsDark(d => {
      const next = !d;
      try { localStorage.setItem("goalie_theme", next ? "dark" : "light"); } catch {}
      return next;
    });
  };

  const SAVES = "goalie_all_entries";

  const todayKey = today();
  const entry = allEntries[todayKey] || {};
  const setEntry = (e) => {
    const next = { ...allEntries, [todayKey]: e };
    setAllEntries(next);
    // auto-save debounce
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      save(SAVES, next);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }, 800);
  };

  // Calculate streak
  useEffect(() => {
    const loaded = load("goalie_all_entries", {});
    setAllEntries(loaded);
    let s = 0;
    let d = new Date();
    while (true) {
      const k = d.toISOString().split("T")[0];
      if (loaded[k]) { s++; d.setDate(d.getDate() - 1); }
      else break;
    }
    setStreak(s);
  }, []);

  const TABS = [
    { id: "home", icon: "🏠", label: "Today" },
    { id: "game", icon: "🥅", label: "Game" },
    { id: "practice", icon: "🏒", label: "Practice" },
    { id: "video", icon: "🎬", label: "Film" },
    { id: "history", icon: "📓", label: "History" },
  ];

  return (
    <ThemeContext.Provider value={COLORS}>
    <div style={{
      background: COLORS.bg, minHeight: "100vh", fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      color: COLORS.text, maxWidth: 480, margin: "0 auto", position: "relative",
      paddingBottom: 90,
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;600;700;800&display=swap" rel="stylesheet" />

      {/* Top bar */}
      <div style={{
        position: "sticky", top: 0, zIndex: 10,
        background: COLORS.bg + "ee", backdropFilter: "blur(12px)",
        borderBottom: `1px solid ${COLORS.border}`,
        padding: "12px 16px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: COLORS.accent + "22", border: `1.5px solid ${COLORS.accent}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🥅</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, color: COLORS.text, letterSpacing: 0.5 }}>GOALIE JOURNAL</div>
            <div style={{ fontSize: 10, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 1 }}>Daily Performance App</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {saved && <div style={{ fontSize: 11, color: COLORS.green, fontWeight: 600 }}>✓ Saved</div>}
          <div style={{ fontSize: 11, color: COLORS.muted }}>🔥 {streak} day{streak !== 1 ? "s" : ""}</div>
          <button
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            style={{
              background: "none",
              border: `1.5px solid ${COLORS.border}`,
              borderRadius: 20,
              padding: "5px 10px",
              cursor: "pointer",
              fontSize: 16,
              color: COLORS.muted,
              transition: "all 0.2s",
            }}
          >{isDark ? "☀️" : "🌙"}</button>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "20px 16px 0" }}>
        {tab === "home" && <HomeTab entry={entry} setEntry={setEntry} streak={streak} />}
        {tab === "game" && <GameDayTab entry={entry} setEntry={setEntry} />}
        {tab === "practice" && <PracticeTab entry={entry} setEntry={setEntry} />}
        {tab === "video" && <VideoTab entry={entry} setEntry={setEntry} />}
        {tab === "history" && <HistoryTab allEntries={allEntries} />}
      </div>

      {/* Bottom Nav */}
      <div style={{
        position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
        width: "100%", maxWidth: 480,
        background: COLORS.surface + "f5", backdropFilter: "blur(16px)",
        borderTop: `1px solid ${COLORS.border}`,
        display: "flex", padding: "8px 0 12px",
      }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{
              flex: 1, display: "flex", flexDirection: "column", alignItems: "center",
              gap: 3, border: "none", background: "none", cursor: "pointer",
              padding: "6px 4px",
            }}>
            <div style={{
              width: 40, height: 28, borderRadius: 10,
              background: tab === t.id ? COLORS.accentGlow : "transparent",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18, transition: "all 0.2s",
            }}>{t.icon}</div>
            <span style={{
              fontSize: 10, fontWeight: tab === t.id ? 700 : 400,
              color: tab === t.id ? COLORS.accent : COLORS.muted,
              textTransform: "uppercase", letterSpacing: 0.5,
            }}>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
    </ThemeContext.Provider>
  );
}
