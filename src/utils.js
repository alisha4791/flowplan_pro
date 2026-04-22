// ─── Date / Time Helpers ──────────────────────────────────────────────────────
export const uid = () => Math.random().toString(36).slice(2, 9);
export const todayStr = () => new Date().toISOString().split("T")[0];
export const fmtDate = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
export const fmtDateFull = (d) => new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x.toISOString().split("T")[0]; };
export const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);

// ─── Urgency Engine ───────────────────────────────────────────────────────────
export const getUrgency = (deadline, createdAt) => {
  if (!deadline) return { level: "none", label: "No Deadline", color: "#555", daysLeft: null, pct: 0, icon: "📌" };
  const daysLeft = daysBetween(todayStr(), deadline);
  const totalDays = Math.max(1, daysBetween((createdAt ? new Date(createdAt).toISOString().split("T")[0] : todayStr()), deadline));
  const elapsed = totalDays - daysLeft;
  const pct = Math.min(100, Math.max(0, Math.round((elapsed / totalDays) * 100)));

  if (daysLeft < 0)   return { level: "overdue",  label: `${Math.abs(daysLeft)}d overdue`, color: "#ef233c", pct: 100, daysLeft, icon: "🚨" };
  if (daysLeft === 0) return { level: "today",    label: "Due Today!",  color: "#f97316", pct: 95,  daysLeft, icon: "🔥" };
  if (daysLeft === 1) return { level: "tomorrow", label: "Tomorrow",    color: "#f59e0b", pct: 88,  daysLeft, icon: "⚠️" };
  if (daysLeft <= 3)  return { level: "urgent",   label: `${daysLeft}d left`, color: "#eab308", pct: 75, daysLeft, icon: "⏰" };
  if (daysLeft <= 7)  return { level: "soon",     label: `${daysLeft}d left`, color: "#06b6d4", pct: 50, daysLeft, icon: "📅" };
  if (daysLeft <= 30) return { level: "normal",   label: `${daysLeft}d left`, color: "#6366f1", pct: 25, daysLeft, icon: "🗓" };
  return                     { level: "far",      label: `${daysLeft}d left`, color: "#10b981", pct: 10, daysLeft, icon: "🌱" };
};

// ─── Categories ───────────────────────────────────────────────────────────────
export const CATEGORIES = [
  { id: "Work",     icon: "💼", color: "#6366f1", gradient: "linear-gradient(135deg,#6366f1,#4f46e5)" },
  { id: "Health",   icon: "🏃", color: "#f43f5e", gradient: "linear-gradient(135deg,#f43f5e,#e11d48)" },
  { id: "Learning", icon: "📚", color: "#06b6d4", gradient: "linear-gradient(135deg,#06b6d4,#0891b2)" },
  { id: "Personal", icon: "🏠", color: "#f97316", gradient: "linear-gradient(135deg,#f97316,#ea580c)" },
  { id: "Finance",  icon: "💰", color: "#10b981", gradient: "linear-gradient(135deg,#10b981,#059669)" },
  { id: "Social",   icon: "🤝", color: "#a855f7", gradient: "linear-gradient(135deg,#a855f7,#9333ea)" },
];

// ─── Priority ─────────────────────────────────────────────────────────────────
export const PRIORITIES = ["Critical", "High", "Medium", "Low"];
export const PRIO = {
  Critical: { color: "#ef233c", gradient: "linear-gradient(135deg,#ef233c,#b91c1c)", icon: "🔴" },
  High:     { color: "#f97316", gradient: "linear-gradient(135deg,#f97316,#ea580c)", icon: "🟠" },
  Medium:   { color: "#eab308", gradient: "linear-gradient(135deg,#eab308,#ca8a04)", icon: "🟡" },
  Low:      { color: "#10b981", gradient: "linear-gradient(135deg,#10b981,#059669)", icon: "🟢" },
};

// ─── Goal Types ───────────────────────────────────────────────────────────────
export const GOAL_TYPES = [
  { id: "daily",      label: "Daily",      icon: "☀️", color: "#f97316", horizon: 1,   desc: "Today's focus" },
  { id: "weekly",     label: "Weekly",     icon: "📅", color: "#eab308", horizon: 7,   desc: "This week" },
  { id: "monthly",    label: "Monthly",    icon: "🗓", color: "#06b6d4", horizon: 30,  desc: "This month" },
  { id: "short_term", label: "Short-Term", icon: "⚡", color: "#6366f1", horizon: 90,  desc: "1–3 months" },
  { id: "long_term",  label: "Long-Term",  icon: "🌟", color: "#a855f7", horizon: 180, desc: "6–12 months" },
];

// ─── Motivational Quotes ──────────────────────────────────────────────────────
export const MOTIVATIONAL = [
  { text: "Every task completed is a step toward your best self.", emoji: "🚀" },
  { text: "Your long-term goals are built from today's small wins.", emoji: "🌟" },
  { text: "Urgency is a signal, not a stressor. Use it wisely.", emoji: "⚡" },
  { text: "Track your time. It reveals what you truly value.", emoji: "⏱" },
  { text: "Goals without deadlines are just wishes.", emoji: "🎯" },
  { text: "Small progress is still progress. Celebrate it!", emoji: "🎉" },
];

// ─── Shared Styles ────────────────────────────────────────────────────────────
export const LS = {
  label: { display: "block", fontSize: 11, color: "#444", marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 },
  input: { width: "100%", background: "#0a0a14", border: "1px solid #1e1e30", borderRadius: 12, padding: "11px 14px", color: "#fff", fontFamily: "'Nunito',sans-serif", fontSize: 13, outline: "none", boxSizing: "border-box", transition: "border-color .2s" },
  card:  { background: "#0f0f1a", border: "1px solid #1e1e30", borderRadius: 18, padding: 22 },
};

// ─── Onboarding Questions ─────────────────────────────────────────────────────
export const ONBOARDING_STEPS = [
  {
    id: "welcome", type: "welcome", emoji: "👋",
    title: "Welcome to FlowPlan Pro",
    subtitle: "Your personal AI-powered productivity assistant",
    cta: "Let's Get Started →"
  },
  {
    id: "name", type: "text", emoji: "😊",
    question: "First things first — what's your name?",
    subtitle: "We'll personalize your experience just for you",
    placeholder: "Enter your name...", key: "name",
    validate: v => v.trim().length >= 2
  },
  {
    id: "role", type: "choice", emoji: "🎯",
    question: "What best describes you?",
    subtitle: "This helps us tailor your categories and advice",
    key: "role",
    options: [
      { value: "working",      label: "Working Professional", icon: "💼", desc: "9-5 or more, career focused" },
      { value: "student",      label: "Student",              icon: "🎓", desc: "College, university or school" },
      { value: "workstudent",  label: "Working Student",      icon: "⚡", desc: "Juggling work and studies" },
      { value: "housewife",    label: "Housewife / Homemaker",icon: "🏠", desc: "Managing home and family" },
      { value: "elder",        label: "Senior / Retired",     icon: "🌿", desc: "Enjoying a fulfilling lifestyle" },
      { value: "entrepreneur", label: "Entrepreneur",         icon: "🚀", desc: "Building something of my own" },
    ]
  },
  {
    id: "wakeup", type: "choice", emoji: "⏰",
    question: "When do you usually wake up?",
    subtitle: "We'll build your schedule around your natural rhythm",
    key: "wakeup",
    options: [
      { value: "5am",  label: "5:00 AM", icon: "🌙", desc: "Early bird" },
      { value: "6am",  label: "6:00 AM", icon: "🌤", desc: "Early riser" },
      { value: "7am",  label: "7:00 AM", icon: "☀️", desc: "Morning person" },
      { value: "8am",  label: "8:00 AM", icon: "🌞", desc: "Relaxed start" },
      { value: "9am",  label: "9:00 AM", icon: "😴", desc: "Night owl" },
      { value: "10am", label: "10+ AM",  icon: "🦉", desc: "Late starter" },
    ]
  },
  {
    id: "goals", type: "multiselect", emoji: "🏆",
    question: "What are your main goals?",
    subtitle: "Select all that apply",
    key: "goals",
    options: [
      { value: "productivity", label: "Be More Productive", icon: "⚡" },
      { value: "health",       label: "Improve Health",     icon: "💪" },
      { value: "learning",     label: "Learn New Skills",   icon: "📚" },
      { value: "balance",      label: "Work-Life Balance",  icon: "⚖️" },
      { value: "finance",      label: "Financial Goals",    icon: "💰" },
      { value: "mindfulness",  label: "Mindfulness & Peace",icon: "🧘" },
    ]
  },
  {
    id: "workstyle", type: "choice", emoji: "🧠",
    question: "How do you prefer to work?",
    subtitle: "Your style shapes how we suggest daily blocks",
    key: "workstyle",
    options: [
      { value: "deep",     label: "Deep Focus Blocks",   icon: "🎯", desc: "Long uninterrupted sessions" },
      { value: "pomodoro", label: "Pomodoro Technique",  icon: "🍅", desc: "25 min work, 5 min break" },
      { value: "flexible", label: "Flexible & Adaptive", icon: "🌊", desc: "Go with the flow" },
      { value: "timeboxed",label: "Time-Boxed Tasks",    icon: "📦", desc: "Strict time limits per task" },
    ]
  },
  {
    id: "challenge", type: "choice", emoji: "🧩",
    question: "What's your biggest productivity challenge?",
    subtitle: "We'll focus your AI coaching here",
    key: "challenge",
    options: [
      { value: "procrastination", label: "Procrastination",     icon: "😬", desc: "Starting is the hardest part" },
      { value: "overwhelmed",     label: "Feeling Overwhelmed",  icon: "😵", desc: "Too much on my plate" },
      { value: "distraction",     label: "Distractions",         icon: "📱", desc: "Focus is hard to maintain" },
      { value: "planning",        label: "Poor Planning",        icon: "📋", desc: "Hard to organize my day" },
      { value: "energy",          label: "Low Energy",           icon: "😪", desc: "Energy management issues" },
      { value: "consistency",     label: "Lack of Consistency",  icon: "🔄", desc: "Struggle to build habits" },
    ]
  },
  {
    id: "done", type: "done", emoji: "🎉",
    title: "You're all set!",
    subtitle: "Your personalized FlowPlan dashboard is ready",
    cta: "Enter My Dashboard →"
  }
];
