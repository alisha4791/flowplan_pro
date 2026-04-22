import { useState, useEffect, useRef } from "react";
import { ONBOARDING_STEPS } from "../utils";

// Animated network background
function ParticlesBg() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, ctx = c.getContext("2d");
    c.width = window.innerWidth; c.height = window.innerHeight;
    const ps = Array.from({ length: 55 }, () => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      r: Math.random() * 2 + 0.5,
      vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
      alpha: Math.random() * 0.35 + 0.1,
      color: `hsl(${[250,280,320,200][Math.floor(Math.random()*4)]},80%,65%)`
    }));
    let af;
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      ps.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > c.width) p.vx *= -1;
        if (p.y < 0 || p.y > c.height) p.vy *= -1;
        ctx.globalAlpha = p.alpha; ctx.fillStyle = p.color;
        ctx.shadowColor = p.color; ctx.shadowBlur = 6;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        ps.slice(i + 1).forEach(q => {
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 120) {
            ctx.globalAlpha = (1 - d / 120) * 0.07;
            ctx.strokeStyle = p.color; ctx.lineWidth = 0.5;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        });
      });
      af = requestAnimationFrame(draw);
    };
    af = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(af);
  }, []);
  return <canvas ref={ref} style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, opacity: 0.65 }} />;
}

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [textVal, setTextVal] = useState("");
  const [multiSel, setMultiSel] = useState([]);
  const [visible, setVisible] = useState(true);
  const [animDir, setAnimDir] = useState("forward");

  const current = ONBOARDING_STEPS[step];
  const total = ONBOARDING_STEPS.length;
  const progress = (step / (total - 1)) * 100;

  const goNext = (val) => {
    const updatedAnswers = { ...answers };
    if (current.type === "text") {
      if (!textVal.trim() || textVal.trim().length < 2) return;
      updatedAnswers[current.key] = textVal.trim();
    } else if (current.type === "multiselect") {
      if (multiSel.length === 0) return;
      updatedAnswers[current.key] = multiSel;
    } else if (val !== undefined && current.key) {
      updatedAnswers[current.key] = val;
    }
    setAnswers(updatedAnswers);

    if (step === total - 1) { onComplete(updatedAnswers); return; }
    setAnimDir("forward"); setVisible(false);
    setTimeout(() => { setStep(s => s + 1); setTextVal(""); setMultiSel([]); setVisible(true); }, 240);
  };

  const goBack = () => {
    if (step === 0) return;
    setAnimDir("back"); setVisible(false);
    setTimeout(() => { setStep(s => s - 1); setVisible(true); }, 240);
  };

  const canProceed = () => {
    if (current.type === "text") return textVal.trim().length >= 2;
    if (current.type === "multiselect") return multiSel.length > 0;
    return true;
  };

  const toggleMulti = (v) =>
    setMultiSel(s => s.includes(v) ? s.filter(x => x !== v) : [...s, v]);

  const animStyle = {
    opacity: visible ? 1 : 0,
    transform: visible ? "translateY(0) scale(1)" : animDir === "forward" ? "translateY(28px) scale(.97)" : "translateY(-18px) scale(.97)",
    transition: "opacity .24s ease, transform .24s ease",
  };

  const btnPrimary = (disabled) => ({
    padding: "16px 52px", borderRadius: 18, border: "none",
    background: disabled ? "#1a1a2e" : "linear-gradient(135deg,#6366f1,#a855f7,#ec4899)",
    color: disabled ? "#333" : "#fff", fontSize: 16, fontWeight: 800,
    cursor: disabled ? "not-allowed" : "pointer", fontFamily: "'Nunito',sans-serif",
    boxShadow: disabled ? "none" : "0 0 36px #6366f144", transition: "all .2s",
  });

  return (
    <div style={{ minHeight: "100vh", background: "#06060f", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "'Nunito',sans-serif", position: "relative", overflow: "hidden" }}>
      <ParticlesBg />

      {/* Progress */}
      {step > 0 && step < total - 1 && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, height: 3, background: "#1a1a2e", zIndex: 10 }}>
          <div style={{ height: "100%", background: "linear-gradient(90deg,#6366f1,#a855f7,#ec4899)", width: `${progress}%`, transition: "width .5s ease" }} />
        </div>
      )}
      {step > 0 && step < total - 1 && (
        <div style={{ position: "fixed", top: 14, right: 20, fontSize: 11, color: "#333", zIndex: 10 }}>{step} / {total - 2}</div>
      )}
      {step > 1 && step < total - 1 && (
        <button onClick={goBack} style={{ position: "fixed", top: 10, left: 16, background: "transparent", border: "none", color: "#333", cursor: "pointer", fontSize: 24, zIndex: 10 }}>←</button>
      )}

      <div style={{ ...animStyle, width: "100%", maxWidth: 600, zIndex: 2 }}>

        {/* WELCOME */}
        {current.type === "welcome" && (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 76, marginBottom: 16, filter: "drop-shadow(0 0 28px #6366f1)" }}>{current.emoji}</div>
            <div style={{ fontSize: 11, letterSpacing: 4, color: "#6366f1", textTransform: "uppercase", fontWeight: 700, marginBottom: 12 }}>AI-POWERED</div>
            <h1 style={{ fontSize: 42, fontWeight: 900, color: "#fff", lineHeight: 1.1, marginBottom: 14, fontFamily: "'Syne',sans-serif" }}>
              Welcome to<br />
              <span style={{ background: "linear-gradient(135deg,#6366f1,#a855f7,#ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>FlowPlan Pro</span>
            </h1>
            <p style={{ fontSize: 15, color: "#444", lineHeight: 1.7, maxWidth: 400, margin: "0 auto 40px" }}>{current.subtitle}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", marginBottom: 44 }}>
              {["✨ AI Planning", "📅 Smart Timetable", "🎯 Goal Tracking", "📊 Deep Analytics", "🔥 Streak System", "⏱ Focus Timer"].map(f => (
                <span key={f} style={{ padding: "7px 16px", borderRadius: 20, background: "#1a1a2e", border: "1px solid #2a2a40", color: "#555", fontSize: 12 }}>{f}</span>
              ))}
            </div>
            <button onClick={() => goNext()} style={btnPrimary(false)}>{current.cta}</button>
            <div style={{ marginTop: 16, fontSize: 11, color: "#222" }}>Takes ~90 seconds · Fully personalized</div>
          </div>
        )}

        {/* DONE */}
        {current.type === "done" && (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 72, marginBottom: 16 }}>{current.emoji}</div>
            <h2 style={{ fontSize: 34, fontWeight: 900, color: "#fff", marginBottom: 10, fontFamily: "'Syne',sans-serif" }}>{current.title}</h2>
            <p style={{ fontSize: 14, color: "#444", marginBottom: 20 }}>Welcome aboard, <strong style={{ color: "#a78bfa" }}>{answers.name || "friend"}</strong>!</p>
            <div style={{ background: "linear-gradient(135deg,#1a1530,#0f1520)", border: "1px solid #2a2a40", borderRadius: 20, padding: 26, marginBottom: 36, textAlign: "left" }}>
              <div style={{ fontSize: 11, color: "#444", fontWeight: 700, marginBottom: 14, textTransform: "uppercase", letterSpacing: 1 }}>Your Profile Summary</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {[
                  { label: "Name",       val: answers.name,       icon: "👤" },
                  { label: "Role",       val: { working:"Working Pro", student:"Student", workstudent:"Working Student", housewife:"Housewife", elder:"Senior", entrepreneur:"Entrepreneur" }[answers.role] || answers.role, icon: "🎯" },
                  { label: "Wake Up",    val: answers.wakeup?.replace("am", " AM"), icon: "⏰" },
                  { label: "Work Style", val: { deep:"Deep Focus", pomodoro:"Pomodoro", flexible:"Flexible", timeboxed:"Time-Boxed" }[answers.workstyle] || answers.workstyle, icon: "🧠" },
                  { label: "Challenge",  val: { procrastination:"Procrastination", overwhelmed:"Overwhelmed", distraction:"Distractions", planning:"Planning", energy:"Low Energy", consistency:"Consistency" }[answers.challenge] || answers.challenge, icon: "🧩" },
                  { label: "Goals",      val: Array.isArray(answers.goals) ? `${answers.goals.length} selected` : answers.goals, icon: "🏆" },
                ].filter(item => item.val).map(item => (
                  <div key={item.label} style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 14px", background: "#0a0a14", borderRadius: 12 }}>
                    <span style={{ fontSize: 18 }}>{item.icon}</span>
                    <div>
                      <div style={{ fontSize: 10, color: "#333", textTransform: "uppercase", letterSpacing: 0.5 }}>{item.label}</div>
                      <div style={{ fontSize: 13, color: "#ccc", fontWeight: 700, marginTop: 1 }}>{item.val}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <button onClick={() => goNext()} style={btnPrimary(false)}>{current.cta}</button>
          </div>
        )}

        {/* TEXT INPUT */}
        {current.type === "text" && (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>{current.emoji}</div>
            <h2 style={{ fontSize: 28, fontWeight: 900, color: "#fff", marginBottom: 8, fontFamily: "'Syne',sans-serif" }}>{current.question}</h2>
            <p style={{ fontSize: 13, color: "#444", marginBottom: 32 }}>{current.subtitle}</p>
            <div style={{ position: "relative", maxWidth: 380, margin: "0 auto 28px" }}>
              <input autoFocus value={textVal} onChange={e => setTextVal(e.target.value)} onKeyDown={e => e.key === "Enter" && canProceed() && goNext()} placeholder={current.placeholder}
                style={{ width: "100%", background: "#141420", border: `2px solid ${textVal.trim().length >= 2 ? "#6366f1" : "#2a2a40"}`, borderRadius: 16, padding: "17px 20px", color: "#fff", fontSize: 18, fontFamily: "'Nunito',sans-serif", fontWeight: 700, outline: "none", textAlign: "center", boxSizing: "border-box", transition: "border-color .2s" }} />
              {textVal.trim().length >= 2 && <div style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", fontSize: 20 }}>✅</div>}
            </div>
            {textVal.trim().length >= 2 && <div style={{ fontSize: 14, color: "#a78bfa", marginBottom: 24 }}>Nice to meet you, <strong>{textVal.trim()}</strong>! 👋</div>}
            <button onClick={() => canProceed() && goNext()} style={btnPrimary(!canProceed())}>Continue →</button>
          </div>
        )}

        {/* SINGLE CHOICE */}
        {current.type === "choice" && (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 52, marginBottom: 14 }}>{current.emoji}</div>
            <h2 style={{ fontSize: 27, fontWeight: 900, color: "#fff", marginBottom: 8, fontFamily: "'Syne',sans-serif" }}>{current.question}</h2>
            <p style={{ fontSize: 13, color: "#444", marginBottom: 28 }}>{current.subtitle}</p>
            <div style={{ display: "grid", gridTemplateColumns: current.options.length > 4 ? "1fr 1fr 1fr" : "1fr 1fr", gap: 10, marginBottom: 24 }}>
              {current.options.map(opt => (
                <button key={opt.value} onClick={() => goNext(opt.value)}
                  style={{ padding: "17px 14px", borderRadius: 16, border: "2px solid #1e1e30", background: "#0f0f1a", cursor: "pointer", fontFamily: "'Nunito',sans-serif", textAlign: "left", transition: "all .2s", display: "flex", flexDirection: "column", gap: 4 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 24 }}>{opt.icon}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#ddd" }}>{opt.label}</span>
                  </div>
                  {opt.desc && <div style={{ fontSize: 11, color: "#333", paddingLeft: 2 }}>{opt.desc}</div>}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* MULTI SELECT */}
        {current.type === "multiselect" && (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 52, marginBottom: 14 }}>{current.emoji}</div>
            <h2 style={{ fontSize: 27, fontWeight: 900, color: "#fff", marginBottom: 8, fontFamily: "'Syne',sans-serif" }}>{current.question}</h2>
            <p style={{ fontSize: 13, color: "#444", marginBottom: 28 }}>{current.subtitle}</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 28 }}>
              {current.options.map(opt => {
                const sel = multiSel.includes(opt.value);
                return (
                  <button key={opt.value} onClick={() => toggleMulti(opt.value)}
                    style={{ padding: "18px 10px", borderRadius: 16, border: `2px solid ${sel ? "#6366f1" : "#1e1e30"}`, background: sel ? "#6366f122" : "#0f0f1a", cursor: "pointer", fontFamily: "'Nunito',sans-serif", transition: "all .2s", transform: sel ? "scale(1.04)" : "scale(1)" }}>
                    <div style={{ fontSize: 26, marginBottom: 6 }}>{opt.icon}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: sel ? "#a5b4fc" : "#555" }}>{opt.label}</div>
                    {sel && <div style={{ fontSize: 14, marginTop: 4 }}>✓</div>}
                  </button>
                );
              })}
            </div>
            <button onClick={() => canProceed() && goNext()} style={btnPrimary(!canProceed())}>
              Continue ({multiSel.length} selected) →
            </button>
          </div>
        )}

      </div>

      {/* Dots */}
      {step > 0 && step < total - 1 && (
        <div style={{ position: "fixed", bottom: 28, display: "flex", gap: 6, zIndex: 10 }}>
          {ONBOARDING_STEPS.slice(1, -1).map((_, i) => (
            <div key={i} style={{ width: i === step - 1 ? 22 : 6, height: 6, borderRadius: 3, background: i === step - 1 ? "#6366f1" : "#1e1e30", transition: "all .3s" }} />
          ))}
        </div>
      )}
    </div>
  );
}
