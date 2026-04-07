import { useState, useEffect } from "react";

const EXERCISES = [
  {
    id: "tongue_tip",
    name: "Tongue Tip Press",
    reps: "10 reps × 5s hold",
    icon: "👅",
    description: "Press the tip of your tongue firmly against the spot just behind your upper front teeth (the rugae). Hold for 5 seconds with maximal force — think of it as a deadlift for your tongue tip. Release fully between reps.",
  },
  {
    id: "tongue_suction",
    name: "Tongue Suction Hold",
    reps: "10 reps × 10s hold",
    icon: "🔵",
    description: "Suck your entire tongue flat against the roof of your mouth, creating a full seal. Hold for 10 seconds. Keep teeth slightly apart and lips closed. This is the most important exercise — it trains resting tongue posture and targets the full tongue body.",
  },
  {
    id: "tongue_slide",
    name: "Tongue Slide",
    reps: "20 reps",
    icon: "↔️",
    description: "Place your tongue tip at the rugae (just behind upper front teeth). Slowly slide it back along the roof of your mouth as far as possible while maintaining contact the whole way. Slide forward again. Slow and controlled beats fast every time.",
  },
  {
    id: "soft_palate",
    name: "Soft Palate Lifts",
    reps: "20 reps",
    icon: "🔔",
    description: "Say the vowel sound 'ahhh' in a short, sharp burst while watching in a mirror. You should see your soft palate (the fleshy arch at the back of your mouth) lift upward. If you can't see it move, you're not engaging the right muscles yet.",
  },
  {
    id: "cheek_press",
    name: "Cheek Resistance Press",
    reps: "10 reps × 5s each side",
    icon: "💪",
    description: "Hook a finger inside your cheek. Press outward with your finger while pushing back with your cheek muscle. Hold for 5 seconds. Do both sides. This builds the buccinator, which contributes to overall oropharyngeal wall tension.",
  },
  {
    id: "lip_seal",
    name: "Lip Seal Hold",
    reps: "3 rounds × 30s",
    icon: "👄",
    description: "Close your lips firmly with teeth slightly apart. Hold the seal with deliberate muscle engagement — not just resting closed. 30 seconds on, 10 seconds rest for 3 rounds. Breathe through your nose the entire time. This trains the nasal breathing habit.",
  },
  {
    id: "tongue_pushdown",
    name: "Tongue Push-Down",
    reps: "10 reps × 5s hold",
    icon: "⬇️",
    description: "Stick your tongue out flat. Place a clean finger on the top surface and push down with moderate resistance while your tongue pushes up against it. Hold 5 seconds per rep. Targets tongue dorsum strength, one of the key snoring contributors.",
  },
];

const TOTAL_WEEKS = 8;
const SESSIONS_PER_WEEK = 5;
const getTodayKey = () => new Date().toISOString().split("T")[0];

const loadData = () => {
  try { return JSON.parse(localStorage.getItem("myo_tracker_v2") || "{}"); }
  catch { return {}; }
};
const saveData = (data) => {
  try { localStorage.setItem("myo_tracker_v2", JSON.stringify(data)); } catch {}
};

export default function MyoTracker() {
  const [data, setData] = useState(loadData);
  const [view, setView] = useState("today");
  const [snoringInput, setSnoringInput] = useState("");
  const [toast, setToast] = useState(null);
  const [activePopup, setActivePopup] = useState(null);

  const today = getTodayKey();
  const todayData = data[today] || { completed: [], note: "", snoring: null };

  useEffect(() => {
    if (!data.__startDate) {
      const updated = { ...data, __startDate: today };
      setData(updated); saveData(updated);
    }
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const toggleExercise = (id) => {
    const prev = todayData.completed || [];
    const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
    const updated = { ...data, [today]: { ...todayData, completed: next } };
    setData(updated); saveData(updated);
    if (!prev.includes(id) && next.length === EXERCISES.length) showToast("Session complete! 🔥");
  };

  const logSnoring = () => {
    const val = parseInt(snoringInput);
    if (isNaN(val) || val < 1 || val > 10) return;
    const updated = { ...data, [today]: { ...todayData, snoring: val } };
    setData(updated); saveData(updated);
    setSnoringInput(""); showToast("Snoring score logged ✓");
  };

  const saveNote = (note) => {
    const updated = { ...data, [today]: { ...todayData, note } };
    setData(updated); saveData(updated);
  };

  const startDate = data.__startDate || today;

  const getWeekSessions = (weekOffset) => {
    const start = new Date(startDate);
    start.setDate(start.getDate() + weekOffset * 7);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().split("T")[0];
      return { key, dayData: data[key] || null };
    });
  };

  const getCurrentWeekOffset = () => {
    const start = new Date(startDate);
    const now = new Date(today);
    return Math.floor((now - start) / (7 * 24 * 60 * 60 * 1000));
  };

  const weekOffset = getCurrentWeekOffset();
  const currentWeekDays = getWeekSessions(weekOffset);
  const completedToday = todayData.completed?.length || 0;
  const allDoneToday = completedToday === EXERCISES.length;

  const totalSessions = Object.entries(data)
    .filter(([k]) => k !== "__startDate")
    .filter(([, v]) => v?.completed?.length === EXERCISES.length).length;
  const totalGoal = TOTAL_WEEKS * SESSIONS_PER_WEEK;
  const progressPct = Math.min((totalSessions / totalGoal) * 100, 100);

  const weekSessionCount = (wo) =>
    getWeekSessions(wo).filter(({ dayData }) => dayData?.completed?.length === EXERCISES.length).length;

  const snoringHistory = Object.entries(data)
    .filter(([k, v]) => k !== "__startDate" && v?.snoring != null)
    .sort(([a], [b]) => a.localeCompare(b)).slice(-8);

  const streak = (() => {
    let s = 0; const d = new Date(today);
    while (true) {
      const k = d.toISOString().split("T")[0];
      if (data[k]?.completed?.length === EXERCISES.length) { s++; d.setDate(d.getDate() - 1); } else break;
    }
    return s;
  })();

  const popupEx = EXERCISES.find(e => e.id === activePopup);

  return (
    <div style={{ fontFamily: "'DM Mono', 'Courier New', monospace", background: "#0d0d0f", minHeight: "100vh", color: "#e8e4dc", maxWidth: 420, margin: "0 auto", position: "relative", paddingBottom: 80 }}>

      {/* Exercise Description Popup */}
      {activePopup && popupEx && (
        <div
          onClick={() => setActivePopup(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 200, display: "flex", alignItems: "flex-end", justifyContent: "center" }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: "#111114", borderRadius: "18px 18px 0 0",
              border: "1px solid #2a2a34", borderBottom: "none",
              padding: "24px 20px 40px", width: "100%", maxWidth: 420,
              animation: "slideUp 0.22s ease",
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 10, color: "#5a5a6a", letterSpacing: 2, marginBottom: 4 }}>HOW TO</div>
                <div style={{ fontSize: 17, fontWeight: 600, color: "#e8e4dc" }}>{popupEx.name}</div>
                <div style={{ fontSize: 11, color: "#3d9970", marginTop: 3 }}>{popupEx.reps}</div>
              </div>
              <span style={{ fontSize: 28, marginTop: 2 }}>{popupEx.icon}</span>
            </div>
            <div style={{ fontSize: 13, color: "#9a9a8a", lineHeight: 1.7, marginBottom: 20 }}>
              {popupEx.description}
            </div>
            <button
              onClick={() => setActivePopup(null)}
              style={{ width: "100%", padding: "14px", background: "#1e3828", border: "none", borderRadius: 10, color: "#7ec8a0", fontFamily: "inherit", fontSize: 12, letterSpacing: 2, cursor: "pointer" }}
            >
              GOT IT
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ padding: "28px 20px 16px", borderBottom: "1px solid #1e1e22", background: "linear-gradient(180deg, #111114 0%, #0d0d0f 100%)" }}>
        <div style={{ fontSize: 11, color: "#5a5a6a", letterSpacing: 3, marginBottom: 4, textTransform: "uppercase" }}>Myofunctional</div>
        <div style={{ fontSize: 22, fontWeight: 700, color: "#e8e4dc", letterSpacing: -0.5 }}>Snore Protocol</div>
        <div style={{ marginTop: 10, display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{ flex: 1, height: 4, background: "#1e1e22", borderRadius: 2, overflow: "hidden" }}>
            <div style={{ width: `${progressPct}%`, height: "100%", background: "linear-gradient(90deg, #3d9970, #7ec8a0)", borderRadius: 2, transition: "width 0.5s ease" }} />
          </div>
          <span style={{ fontSize: 11, color: "#5a5a6a", whiteSpace: "nowrap" }}>{totalSessions}/{totalGoal} sessions</span>
        </div>
      </div>

      {/* Nav */}
      <div style={{ display: "flex", borderBottom: "1px solid #1e1e22", background: "#0d0d0f" }}>
        {[["today", "TODAY"], ["weekly", "WEEKLY"], ["progress", "PROGRESS"]].map(([key, label]) => (
          <button key={key} onClick={() => setView(key)} style={{ flex: 1, padding: "13px 4px", border: "none", background: "none", fontSize: 10, letterSpacing: 2, cursor: "pointer", color: view === key ? "#7ec8a0" : "#3a3a4a", borderBottom: view === key ? "2px solid #7ec8a0" : "2px solid transparent", fontFamily: "inherit", transition: "color 0.2s" }}>{label}</button>
        ))}
      </div>

      {/* TODAY */}
      {view === "today" && (
        <div style={{ padding: "20px 16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <div>
              <div style={{ fontSize: 11, color: "#5a5a6a", letterSpacing: 2 }}>
                {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" }).toUpperCase()}
              </div>
              <div style={{ fontSize: 13, color: allDoneToday ? "#7ec8a0" : "#e8e4dc", marginTop: 2 }}>
                {completedToday}/{EXERCISES.length} exercises {allDoneToday && "✓"}
              </div>
            </div>
            <div style={{ width: 48, height: 48, borderRadius: "50%", border: `2px solid ${allDoneToday ? "#3d9970" : "#2a2a34"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 700, color: allDoneToday ? "#7ec8a0" : "#3a3a4a", background: allDoneToday ? "#0d2018" : "transparent" }}>
              {Math.round((completedToday / EXERCISES.length) * 100)}%
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {EXERCISES.map((ex) => {
              const done = todayData.completed?.includes(ex.id);
              return (
                <div key={ex.id} style={{ display: "flex", alignItems: "center", gap: 0, borderRadius: 10, border: `1px solid ${done ? "#1e3828" : "#1e1e22"}`, background: done ? "#0a1f14" : "#111114", overflow: "hidden", transition: "all 0.15s ease" }}>
                  <button
                    onClick={() => toggleExercise(ex.id)}
                    style={{ flex: 1, display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}
                  >
                    <div style={{ width: 28, height: 28, borderRadius: "50%", border: `1.5px solid ${done ? "#3d9970" : "#2a2a34"}`, display: "flex", alignItems: "center", justifyContent: "center", background: done ? "#3d9970" : "transparent", flexShrink: 0 }}>
                      {done && <span style={{ color: "#fff", fontSize: 13 }}>✓</span>}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, color: done ? "#7ec8a0" : "#c8c4bc", fontWeight: 500 }}>{ex.name}</div>
                      <div style={{ fontSize: 11, color: "#3a3a4a", marginTop: 2 }}>{ex.reps}</div>
                    </div>
                  </button>
                  {/* Info button */}
                  <button
                    onClick={() => setActivePopup(ex.id)}
                    style={{ padding: "14px 14px 14px 4px", background: "none", border: "none", cursor: "pointer", color: "#2a2a3a", fontSize: 16, lineHeight: 1, flexShrink: 0, display: "flex", alignItems: "center" }}
                  >
                    ⓘ
                  </button>
                </div>
              );
            })}
          </div>

          {/* Snoring */}
          <div style={{ marginTop: 20, padding: "16px", borderRadius: 10, border: "1px solid #1e1e22", background: "#111114" }}>
            <div style={{ fontSize: 11, color: "#5a5a6a", letterSpacing: 2, marginBottom: 10 }}>PARTNER SNORING SCORE (1–10)</div>
            {todayData.snoring != null ? (
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: "#7ec8a0" }}>{todayData.snoring}</div>
                <div style={{ fontSize: 11, color: "#3a3a4a" }}>logged today</div>
                <button onClick={() => { const u = { ...data, [today]: { ...todayData, snoring: null } }; setData(u); saveData(u); }} style={{ marginLeft: "auto", background: "none", border: "none", color: "#3a3a4a", fontSize: 11, cursor: "pointer", fontFamily: "inherit" }}>clear</button>
              </div>
            ) : (
              <div style={{ display: "flex", gap: 8 }}>
                <input type="number" min="1" max="10" value={snoringInput} onChange={e => setSnoringInput(e.target.value)} placeholder="1–10" style={{ flex: 1, background: "#0d0d0f", border: "1px solid #2a2a34", borderRadius: 8, padding: "10px 12px", color: "#e8e4dc", fontFamily: "inherit", fontSize: 14 }} />
                <button onClick={logSnoring} style={{ background: "#1e3828", border: "none", borderRadius: 8, padding: "10px 16px", color: "#7ec8a0", fontFamily: "inherit", fontSize: 12, cursor: "pointer", letterSpacing: 1 }}>LOG</button>
              </div>
            )}
          </div>

          <textarea value={todayData.note || ""} onChange={e => saveNote(e.target.value)} placeholder="Session notes..." rows={2} style={{ marginTop: 12, width: "100%", background: "#111114", border: "1px solid #1e1e22", borderRadius: 10, padding: "12px", color: "#7a7a8a", fontFamily: "inherit", fontSize: 12, resize: "none", boxSizing: "border-box" }} />
        </div>
      )}

      {/* WEEKLY */}
      {view === "weekly" && (
        <div style={{ padding: "20px 16px" }}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, color: "#5a5a6a", letterSpacing: 2 }}>CURRENT WEEK</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: "#e8e4dc", marginTop: 2 }}>Week {weekOffset + 1}<span style={{ fontSize: 13, color: "#5a5a6a", fontWeight: 400, marginLeft: 8 }}>of {TOTAL_WEEKS}</span></div>
            <div style={{ fontSize: 13, color: weekSessionCount(weekOffset) >= SESSIONS_PER_WEEK ? "#7ec8a0" : "#3a3a4a", marginTop: 4 }}>{weekSessionCount(weekOffset)}/{SESSIONS_PER_WEEK} sessions this week</div>
          </div>
          <div style={{ display: "flex", gap: 6, marginBottom: 24 }}>
            {["M","T","W","T","F","S","S"].map((d, i) => {
              const dayEntry = currentWeekDays[i];
              const isToday = dayEntry?.key === today;
              const done = dayEntry?.dayData?.completed?.length === EXERCISES.length;
              const partial = dayEntry?.dayData?.completed?.length > 0 && !done;
              return (
                <div key={i} style={{ flex: 1, textAlign: "center" }}>
                  <div style={{ fontSize: 9, color: "#3a3a4a", marginBottom: 6, letterSpacing: 1 }}>{d}</div>
                  <div style={{ height: 36, borderRadius: 6, background: done ? "#3d9970" : partial ? "#1e3828" : "#111114", border: `1px solid ${isToday ? "#7ec8a0" : done ? "#3d9970" : "#1e1e22"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12 }}>
                    {done ? "✓" : partial ? "·" : ""}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ fontSize: 11, color: "#5a5a6a", letterSpacing: 2, marginBottom: 12 }}>ALL WEEKS</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {Array.from({ length: TOTAL_WEEKS }, (_, i) => {
              const sessions = weekSessionCount(i);
              const isCurrentWeek = i === weekOffset;
              const isFuture = i > weekOffset;
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 10, border: `1px solid ${isCurrentWeek ? "#2a3a30" : "#1e1e22"}`, background: isCurrentWeek ? "#0a1410" : "#111114", opacity: isFuture ? 0.4 : 1 }}>
                  <div style={{ width: 40 }}>
                    <div style={{ fontSize: 10, color: "#5a5a6a" }}>WK</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: isCurrentWeek ? "#7ec8a0" : "#e8e4dc" }}>{i + 1}</div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", gap: 4 }}>
                      {Array.from({ length: SESSIONS_PER_WEEK }, (_, j) => (
                        <div key={j} style={{ width: 20, height: 20, borderRadius: 4, background: j < sessions ? "#3d9970" : "#1e1e22" }} />
                      ))}
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: sessions >= SESSIONS_PER_WEEK ? "#7ec8a0" : "#3a3a4a" }}>{sessions}/{SESSIONS_PER_WEEK}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PROGRESS */}
      {view === "progress" && (
        <div style={{ padding: "20px 16px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 24 }}>
            {[
              { label: "TOTAL", value: totalSessions, sub: "sessions" },
              { label: "STREAK", value: streak, sub: "days" },
              { label: "WEEK", value: weekSessionCount(weekOffset), sub: `of ${SESSIONS_PER_WEEK}` },
            ].map(({ label, value, sub }) => (
              <div key={label} style={{ padding: "16px 10px", borderRadius: 10, background: "#111114", border: "1px solid #1e1e22", textAlign: "center" }}>
                <div style={{ fontSize: 9, color: "#5a5a6a", letterSpacing: 2, marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 26, fontWeight: 700, color: "#7ec8a0" }}>{value}</div>
                <div style={{ fontSize: 9, color: "#3a3a4a" }}>{sub}</div>
              </div>
            ))}
          </div>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, color: "#5a5a6a", letterSpacing: 2, marginBottom: 14 }}>SNORING TREND</div>
            {snoringHistory.length === 0 ? (
              <div style={{ fontSize: 12, color: "#3a3a4a", padding: "20px 0" }}>No snoring scores yet. Log daily from the Today tab.</div>
            ) : (
              <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 80 }}>
                {snoringHistory.map(([key, val]) => {
                  const pct = (val.snoring / 10) * 100;
                  const color = val.snoring <= 4 ? "#3d9970" : val.snoring <= 7 ? "#d4a853" : "#c0392b";
                  return (
                    <div key={key} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                      <div style={{ fontSize: 10, color: "#5a5a6a" }}>{val.snoring}</div>
                      <div style={{ width: "100%", height: `${pct}%`, minHeight: 4, background: color, borderRadius: "3px 3px 0 0", opacity: 0.85 }} />
                      <div style={{ fontSize: 8, color: "#2a2a34" }}>{new Date(key).toLocaleDateString("en-US", { month: "numeric", day: "numeric" })}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <div>
            <div style={{ fontSize: 11, color: "#5a5a6a", letterSpacing: 2, marginBottom: 14 }}>EXERCISE COMPLETION</div>
            {EXERCISES.map(ex => {
              const count = Object.entries(data).filter(([k]) => k !== "__startDate").filter(([, v]) => v?.completed?.includes(ex.id)).length;
              const pct = totalSessions > 0 ? Math.round((count / Math.max(totalSessions, 1)) * 100) : 0;
              return (
                <div key={ex.id} style={{ marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 11, color: "#8a8a9a" }}>{ex.name}</span>
                    <span style={{ fontSize: 11, color: "#5a5a6a" }}>{count}x</span>
                  </div>
                  <div style={{ height: 3, background: "#1e1e22", borderRadius: 2 }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: "#3d9970", borderRadius: 2 }} />
                  </div>
                </div>
              );
            })}
          </div>
          <button onClick={() => { if (confirm("Reset all data? This cannot be undone.")) { localStorage.removeItem("myo_tracker_v2"); setData({}); showToast("Data cleared"); } }} style={{ marginTop: 30, width: "100%", padding: "12px", background: "none", border: "1px solid #2a1414", borderRadius: 10, color: "#4a2a2a", fontSize: 11, letterSpacing: 2, cursor: "pointer", fontFamily: "inherit" }}>
            RESET ALL DATA
          </button>
        </div>
      )}

      {toast && (
        <div style={{ position: "fixed", bottom: 90, left: "50%", transform: "translateX(-50%)", background: "#1e3828", color: "#7ec8a0", padding: "10px 20px", borderRadius: 20, fontSize: 12, letterSpacing: 1, border: "1px solid #3d9970", zIndex: 100 }}>
          {toast}
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&display=swap');
        * { -webkit-tap-highlight-color: transparent; }
        input::-webkit-outer-spin-button, input::-webkit-inner-spin-button { -webkit-appearance: none; }
        input[type=number] { -moz-appearance: textfield; }
        @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      `}</style>
    </div>
  );
}