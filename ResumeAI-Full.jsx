import { useState, useEffect, useRef } from "react";

/* ─── THEME ─────────────────────────────────────────────── */
const T = {
  bg: "#060608",
  surface: "#0e0e12",
  border: "#1e1e28",
  gold: "#f5c842",
  goldDim: "#a8882a",
  text: "#e8e8f0",
  muted: "#5a5a72",
  success: "#3ecf8e",
  danger: "#ff5f5f",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Epilogue:wght@400;500;600&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${T.bg}; color: ${T.text}; font-family: 'Epilogue', sans-serif; }
  ::-webkit-scrollbar { width: 6px; } 
  ::-webkit-scrollbar-track { background: ${T.bg}; }
  ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 3px; }
  textarea, input { font-family: 'Epilogue', sans-serif; }
  textarea:focus, input:focus { outline: none; border-color: ${T.gold} !important; }

  @keyframes fadeUp   { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:none; } }
  @keyframes fadeIn   { from { opacity:0; } to { opacity:1; } }
  @keyframes spin     { to { transform: rotate(360deg); } }
  @keyframes pulse    { 0%,100% { opacity:1; } 50% { opacity:.5; } }
  @keyframes shimmer  { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }
  @keyframes floatUp  { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
  @keyframes starPop  { 0% { transform: scale(0) rotate(-20deg); opacity:0; } 80% { transform: scale(1.2) rotate(5deg); } 100% { transform: scale(1) rotate(0); opacity:1; } }

  .fadeUp  { animation: fadeUp  0.6s ease both; }
  .fadeIn  { animation: fadeIn  0.5s ease both; }
  .float   { animation: floatUp 4s ease-in-out infinite; }

  .gold-btn {
    background: ${T.gold};
    color: #111;
    border: none;
    border-radius: 8px;
    padding: 0.85rem 2rem;
    font-family: 'Epilogue', sans-serif;
    font-weight: 700;
    font-size: 1rem;
    cursor: pointer;
    transition: transform 0.15s, box-shadow 0.15s, background 0.2s;
    letter-spacing: 0.02em;
  }
  .gold-btn:hover  { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(245,200,66,0.3); }
  .gold-btn:active { transform: translateY(0); }
  .gold-btn:disabled { background: #333; color: #666; cursor: not-allowed; transform: none; box-shadow: none; }

  .ghost-btn {
    background: transparent;
    color: ${T.muted};
    border: 1px solid ${T.border};
    border-radius: 8px;
    padding: 0.75rem 1.5rem;
    font-family: 'Epilogue', sans-serif;
    font-weight: 500;
    font-size: 0.9rem;
    cursor: pointer;
    transition: border-color 0.2s, color 0.2s;
  }
  .ghost-btn:hover { border-color: ${T.muted}; color: ${T.text}; }

  .card {
    background: ${T.surface};
    border: 1px solid ${T.border};
    border-radius: 16px;
    padding: 2rem;
  }

  .input-field {
    width: 100%;
    background: ${T.bg};
    border: 1px solid ${T.border};
    border-radius: 8px;
    color: ${T.text};
    font-size: 0.92rem;
    padding: 0.75rem 1rem;
    margin-top: 6px;
    margin-bottom: 1.1rem;
    transition: border-color 0.2s;
  }
  .input-field::placeholder { color: ${T.muted}; }

  .tag {
    display: inline-block;
    background: rgba(245,200,66,0.1);
    color: ${T.gold};
    border: 1px solid rgba(245,200,66,0.25);
    border-radius: 100px;
    padding: 0.25rem 0.9rem;
    font-size: 0.75rem;
    font-family: 'DM Mono', monospace;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
`;

/* ─── HELPERS ────────────────────────────────────────────── */
function Label({ children }) {
  return <label style={{ color: T.muted, fontSize: "0.78rem", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'DM Mono', monospace" }}>{children}</label>;
}

function Field({ label, value, onChange, placeholder, multi }) {
  return (
    <div>
      <Label>{label}</Label>
      {multi
        ? <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="input-field" style={{ resize: "vertical", minHeight: 100 }} />
        : <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="input-field" />}
    </div>
  );
}

function Mono({ children, style }) {
  return <span style={{ fontFamily: "'DM Mono', monospace", ...style }}>{children}</span>;
}

/* ─── NOISE BACKGROUND ───────────────────────────────────── */
function NoiseBg() {
  return (
    <svg style={{ position: "fixed", inset: 0, width: "100%", height: "100%", opacity: 0.03, pointerEvents: "none", zIndex: 0 }}>
      <filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" /></filter>
      <rect width="100%" height="100%" filter="url(#n)" />
    </svg>
  );
}

/* ─── STEP INDICATOR ─────────────────────────────────────── */
function Steps({ current }) {
  const steps = ["Landing", "Pricing", "Payment", "Builder", "Result"];
  const visible = ["Pricing", "Payment", "Builder", "Result"];
  const visIdx = visible.indexOf(steps[current]);
  if (current < 1) return null;
  return (
    <div style={{ display: "flex", gap: 0, maxWidth: 480, margin: "0 auto 2rem" }}>
      {visible.map((s, i) => {
        const done = i < visIdx;
        const active = i === visIdx;
        return (
          <div key={s} style={{ flex: 1, textAlign: "center" }}>
            <div style={{ height: 3, background: done || active ? T.gold : T.border, marginBottom: 6, transition: "background 0.4s" }} />
            <span style={{ fontSize: "0.68rem", color: done || active ? T.gold : T.muted, fontFamily: "'DM Mono', monospace", letterSpacing: "0.08em", textTransform: "uppercase" }}>{s}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   PAGE 0 — LANDING
══════════════════════════════════════════════════════════ */
function Landing({ onCTA }) {
  const features = [
    { icon: "⚡", title: "30-Second Resume", desc: "AI writes a tailored, ATS-optimized resume before you finish your coffee." },
    { icon: "✉️", title: "Cover Letter Magic", desc: "Personalized cover letters that don't sound like a robot wrote them. (We promise.)" },
    { icon: "🎯", title: "Job-Specific Tailoring", desc: "Paste the job description — we match your skills to exactly what they want." },
    { icon: "📄", title: "Copy & Use Instantly", desc: "No account needed. No fluff. Get your docs and go apply." },
  ];

  const stats = [
    { num: "12,400+", label: "Resumes Generated" },
    { num: "87%", label: "Interview Rate" },
    { num: "< 60s", label: "Average Time" },
  ];

  const testimonials = [
    { name: "Aisha M.", role: "Software Engineer", text: "Got 3 interview calls within a week. This thing is SCARY good.", stars: 5 },
    { name: "Kofi A.", role: "Marketing Lead", text: "I've been rewriting my resume for months. This nailed it in 40 seconds.", stars: 5 },
    { name: "Priya S.", role: "Recent Graduate", text: "The cover letter sounded like ME, not a template. Landed my dream job!", stars: 5 },
  ];

  return (
    <div style={{ position: "relative", minHeight: "100vh" }}>
      {/* Hero glow */}
      <div style={{ position: "absolute", top: -100, left: "50%", transform: "translateX(-50%)", width: 600, height: 600, background: "radial-gradient(circle, rgba(245,200,66,0.08) 0%, transparent 70%)", pointerEvents: "none" }} />

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 1.5rem" }}>

        {/* NAV */}
        <nav style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.5rem 0", borderBottom: `1px solid ${T.border}` }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", fontWeight: 900, color: T.text }}>
            Resume<span style={{ color: T.gold }}>.</span>AI
          </div>
          <button className="gold-btn" style={{ padding: "0.6rem 1.4rem", fontSize: "0.88rem" }} onClick={onCTA}>
            Get Started →
          </button>
        </nav>

        {/* HERO */}
        <div style={{ textAlign: "center", padding: "5rem 0 3rem", position: "relative" }}>
          <div className="tag fadeUp" style={{ marginBottom: "1.5rem", animationDelay: "0.1s" }}>✦ Powered by Claude AI</div>
          <h1 className="fadeUp" style={{
            fontFamily: "'Playfair Display', serif", fontWeight: 900,
            fontSize: "clamp(2.8rem, 7vw, 5rem)", lineHeight: 1.08,
            color: T.text, marginBottom: "1.5rem", animationDelay: "0.2s"
          }}>
            Your Dream Job<br />
            <span style={{ color: T.gold }}>Starts With One Click</span>
          </h1>
          <p className="fadeUp" style={{ color: T.muted, fontSize: "1.15rem", maxWidth: 520, margin: "0 auto 2.5rem", lineHeight: 1.7, animationDelay: "0.3s" }}>
            AI-generated resumes and cover letters tailored to any job in under 60 seconds. No templates. No fluff. Just results.
          </p>
          <div className="fadeUp" style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap", animationDelay: "0.4s" }}>
            <button className="gold-btn" style={{ fontSize: "1.05rem", padding: "1rem 2.5rem", background: T.success }} onClick={onCTA}>
              Try Free — No Card Needed ✦
            </button>
            <button className="ghost-btn" style={{ fontSize: "1.05rem", padding: "1rem 2rem" }} onClick={onCTA}>
              See Pricing →
            </button>
          </div>
          <p className="fadeUp" style={{ color: T.muted, fontSize: "0.8rem", marginTop: "1rem", animationDelay: "0.5s" }}>
            Free plan available · Upgrade anytime · No subscription required
          </p>
        </div>

        {/* STATS */}
        <div className="fadeUp card" style={{ display: "flex", justifyContent: "space-around", flexWrap: "wrap", gap: "1rem", marginBottom: "4rem", animationDelay: "0.5s" }}>
          {stats.map(s => (
            <div key={s.label} style={{ textAlign: "center", padding: "0.5rem 1rem" }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, color: T.gold }}>{s.num}</div>
              <div style={{ color: T.muted, fontSize: "0.82rem", marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* FEATURES */}
        <div style={{ marginBottom: "5rem" }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", textAlign: "center", marginBottom: "2.5rem" }}>
            Everything you need to <span style={{ color: T.gold }}>get hired</span>
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.2rem" }}>
            {features.map((f, i) => (
              <div key={f.title} className="card fadeUp" style={{ animationDelay: `${0.1 * i}s` }}>
                <div style={{ fontSize: "1.8rem", marginBottom: "0.8rem" }}>{f.icon}</div>
                <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.5rem" }}>{f.title}</h3>
                <p style={{ color: T.muted, fontSize: "0.85rem", lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* HOW IT WORKS */}
        <div style={{ marginBottom: "5rem", textAlign: "center" }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", marginBottom: "2.5rem" }}>How it works</h2>
          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "center", flexWrap: "wrap", alignItems: "center" }}>
            {["Try for free", "Fill your details", "Paste job post", "Get your docs ✦"].map((s, i) => (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10, padding: "0.9rem 1.3rem", fontSize: "0.88rem", fontWeight: 500 }}>
                  <span style={{ color: T.gold, fontFamily: "'DM Mono', monospace", marginRight: 8 }}>0{i + 1}</span>{s}
                </div>
                {i < 3 && <span style={{ color: T.border, fontSize: "1.2rem" }}>→</span>}
              </div>
            ))}
          </div>
        </div>

        {/* TESTIMONIALS */}
        <div style={{ marginBottom: "5rem" }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", textAlign: "center", marginBottom: "2.5rem" }}>
            People are <span style={{ color: T.gold }}>getting hired</span>
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.2rem" }}>
            {testimonials.map((t, i) => (
              <div key={t.name} className="card fadeUp" style={{ animationDelay: `${0.15 * i}s` }}>
                <div style={{ color: T.gold, fontSize: "1rem", marginBottom: "0.8rem", animation: `starPop 0.4s ease ${0.2 * i}s both` }}>
                  {"★".repeat(t.stars)}
                </div>
                <p style={{ color: T.text, fontSize: "0.9rem", lineHeight: 1.6, marginBottom: "1rem" }}>"{t.text}"</p>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "0.88rem" }}>{t.name}</div>
                  <div style={{ color: T.muted, fontSize: "0.78rem" }}>{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FINAL CTA */}
        <div style={{ textAlign: "center", padding: "3rem 0 4rem", borderTop: `1px solid ${T.border}` }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "2.2rem", marginBottom: "1rem" }}>
            Ready to land that job?
          </h2>
          <p style={{ color: T.muted, marginBottom: "2rem" }}>Start free — no card needed. Upgrade to Pro when you're ready.</p>
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <button className="gold-btn" style={{ fontSize: "1.1rem", padding: "1.1rem 3rem", background: T.success }} onClick={onCTA}>
              Try Free Now →
            </button>
            <button className="ghost-btn" style={{ fontSize: "1rem", padding: "1rem 2rem" }} onClick={onCTA}>
              View Paid Plans
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   PAGE 1 — PRICING
══════════════════════════════════════════════════════════ */
function Pricing({ onPick, onBack }) {
  const plans = [
    {
      id: "free",
      name: "Free Trial",
      price: "FREE",
      period: "no card needed",
      free: true,
      features: ["1 Resume", "1 Cover Letter", "AI Tailoring", "Copy & Download"],
      locked: ["No LinkedIn Summary", "No Priority Generation"],
      highlight: false,
      cta: "Try for Free →"
    },
    {
      id: "basic",
      name: "Single Use",
      price: "$5",
      period: "one-time",
      features: ["1 Resume", "1 Cover Letter", "AI Tailoring", "Instant Download"],
      highlight: false,
      cta: "Get Started"
    },
    {
      id: "pro",
      name: "Pro — Best Value",
      price: "$12",
      period: "one-time",
      features: ["5 Resumes", "5 Cover Letters", "AI Tailoring", "Priority Generation", "LinkedIn Summary Bonus"],
      highlight: true,
      cta: "Go Pro ✦"
    },
    {
      id: "unlimited",
      name: "Unlimited",
      price: "$25",
      period: "/ month",
      features: ["Unlimited Resumes", "Unlimited Cover Letters", "AI Tailoring", "Priority Generation", "LinkedIn Summary", "Email Support"],
      highlight: false,
      cta: "Go Unlimited"
    }
  ];

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "2rem 1.5rem" }}>
      <button className="ghost-btn" style={{ marginBottom: "1.5rem", fontSize: "0.82rem" }} onClick={onBack}>← Back</button>
      <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
        <div className="tag" style={{ marginBottom: "1rem" }}>Simple Pricing</div>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "2.2rem", marginBottom: "0.7rem" }}>
          Start <span style={{ color: T.gold }}>free</span>, upgrade when ready
        </h2>
        <p style={{ color: T.muted }}>Try it with no card. Upgrade anytime for more power.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.2rem" }}>
        {plans.map(p => (
          <div
            key={p.id}
            className="card"
            style={{
              border: p.highlight ? `2px solid ${T.gold}` : p.free ? `2px solid ${T.success}` : `1px solid ${T.border}`,
              position: "relative", transition: "transform 0.2s", cursor: "pointer",
              background: p.free ? "rgba(62,207,142,0.04)" : T.surface,
            }}
            onMouseEnter={e => e.currentTarget.style.transform = "translateY(-4px)"}
            onMouseLeave={e => e.currentTarget.style.transform = "none"}
          >
            {p.highlight && (
              <div style={{ position: "absolute", top: -13, left: "50%", transform: "translateX(-50%)", background: T.gold, color: "#111", borderRadius: 100, padding: "0.2rem 1rem", fontSize: "0.72rem", fontWeight: 700, whiteSpace: "nowrap" }}>
                MOST POPULAR
              </div>
            )}
            {p.free && (
              <div style={{ position: "absolute", top: -13, left: "50%", transform: "translateX(-50%)", background: T.success, color: "#111", borderRadius: 100, padding: "0.2rem 1rem", fontSize: "0.72rem", fontWeight: 700, whiteSpace: "nowrap" }}>
                NO CARD NEEDED
              </div>
            )}
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.75rem", color: p.free ? T.success : T.muted, textTransform: "uppercase", marginBottom: "0.5rem" }}>{p.name}</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: p.free ? "2rem" : "2.5rem", fontWeight: 700, color: p.free ? T.success : p.highlight ? T.gold : T.text }}>{p.price}</div>
            <div style={{ color: T.muted, fontSize: "0.8rem", marginBottom: "1.5rem" }}>{p.period}</div>
            <ul style={{ listStyle: "none", marginBottom: p.locked ? "0.8rem" : "1.5rem" }}>
              {p.features.map(f => (
                <li key={f} style={{ display: "flex", alignItems: "center", gap: "0.6rem", color: T.text, fontSize: "0.87rem", marginBottom: "0.6rem" }}>
                  <span style={{ color: T.success, fontSize: "0.9rem" }}>✓</span>{f}
                </li>
              ))}
            </ul>
            {p.locked && (
              <ul style={{ listStyle: "none", marginBottom: "1.5rem" }}>
                {p.locked.map(f => (
                  <li key={f} style={{ display: "flex", alignItems: "center", gap: "0.6rem", color: T.muted, fontSize: "0.82rem", marginBottom: "0.5rem" }}>
                    <span style={{ fontSize: "0.9rem" }}>🔒</span>{f}
                  </li>
                ))}
              </ul>
            )}
            <button
              style={{
                width: "100%",
                background: p.free ? T.success : p.highlight ? T.gold : "transparent",
                color: p.free || p.highlight ? "#111" : T.muted,
                border: p.free || p.highlight ? "none" : `1px solid ${T.border}`,
                borderRadius: 8, padding: "0.75rem 1rem",
                fontFamily: "'Epilogue', sans-serif", fontWeight: 700, fontSize: "0.9rem",
                cursor: "pointer", transition: "opacity 0.2s",
              }}
              onMouseEnter={e => e.currentTarget.style.opacity = "0.85"}
              onMouseLeave={e => e.currentTarget.style.opacity = "1"}
              onClick={() => onPick(p)}
            >
              {p.cta}
            </button>
          </div>
        ))}
      </div>

      <p style={{ textAlign: "center", color: T.muted, fontSize: "0.78rem", marginTop: "1.5rem" }}>
        🔒 Free plan needs no card · Secure payments · 100% satisfaction or money back
      </p>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   PAGE 2 — PAYMENT (STRIPE + PAYSTACK)
══════════════════════════════════════════════════════════ */

// ── Stripe Card Form ───────────────────────────────────────
function StripeForm({ plan, onSuccess, onBack }) {
  const [card, setCard] = useState({ name: "", number: "", expiry: "", cvv: "" });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const uc = k => v => setCard(p => ({ ...p, [k]: v }));

  const fmtCard   = v => v.replace(/\D/g,"").slice(0,16).replace(/(.{4})/g,"$1 ").trim();
  const fmtExpiry = v => v.replace(/\D/g,"").slice(0,4).replace(/^(.{2})(.+)/,"$1/$2");

  /* ── LIVE STRIPE INTEGRATION ────────────────────────────────
     To go live:
     1. npm install @stripe/stripe-js @stripe/react-stripe-js
     2. Replace STRIPE_PUBLIC_KEY with your real key from stripe.com/dashboard
     3. On your server, create a PaymentIntent and return client_secret
     4. Use <Elements> + <CardElement> from @stripe/react-stripe-js
     5. Call stripe.confirmCardPayment(clientSecret) on submit
     ──────────────────────────────────────────────────────────── */
  const STRIPE_PUBLIC_KEY = "pk_test_YOUR_KEY_HERE"; // 🔑 Replace with your Stripe key

  function pay() {
    if (!card.name || card.number.replace(/\s/g,"").length < 16 || !card.expiry || card.cvv.length < 3) {
      setErr("Please fill in all card details correctly."); return;
    }
    setErr(""); setLoading(true);
    // DEMO: simulate success. Replace with real Stripe confirmCardPayment() call.
    setTimeout(() => { setLoading(false); onSuccess("stripe"); }, 2400);
  }

  return (
    <div className="fadeIn">
      <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"1.2rem" }}>
        <span style={{ color: T.success }}>🔒</span>
        <span style={{ fontSize:"0.82rem", color: T.muted }}>Powered by Stripe · 256-bit SSL</span>
        <span style={{ marginLeft:"auto", fontSize:"1.1rem" }}>💳</span>
      </div>

      {err && <div style={{ background:"rgba(255,95,95,0.1)", border:`1px solid ${T.danger}`, borderRadius:8, padding:"0.7rem 1rem", color:T.danger, fontSize:"0.85rem", marginBottom:"1rem" }}>{err}</div>}

      <Field label="Cardholder Name" value={card.name} onChange={uc("name")} placeholder="Jane Doe" />
      <div>
        <Label>Card Number</Label>
        <input className="input-field" value={card.number} onChange={e => uc("number")(fmtCard(e.target.value))} placeholder="1234 5678 9012 3456" maxLength={19} />
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1rem" }}>
        <div>
          <Label>Expiry</Label>
          <input className="input-field" value={card.expiry} onChange={e => uc("expiry")(fmtExpiry(e.target.value))} placeholder="MM/YY" maxLength={5} />
        </div>
        <div>
          <Label>CVV</Label>
          <input className="input-field" value={card.cvv} onChange={e => uc("cvv")(e.target.value.replace(/\D/g,"").slice(0,4))} placeholder="•••" type="password" maxLength={4} />
        </div>
      </div>

      <button className="gold-btn" style={{ width:"100%", marginTop:"0.5rem" }} onClick={pay} disabled={loading}>
        {loading
          ? <span style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:"0.5rem" }}>
              <span style={{ width:16, height:16, border:"2px solid #111", borderTop:"2px solid transparent", borderRadius:"50%", animation:"spin 0.8s linear infinite", display:"inline-block" }} />
              Processing…
            </span>
          : `Pay ${plan.price} with Stripe`}
      </button>

      <div style={{ background:"rgba(245,200,66,0.06)", border:`1px solid rgba(245,200,66,0.15)`, borderRadius:8, padding:"0.7rem 1rem", marginTop:"1rem", fontSize:"0.78rem", color:T.muted }}>
        🔑 <strong style={{ color:T.gold }}>Go Live:</strong> Replace <code style={{ color:T.gold }}>STRIPE_PUBLIC_KEY</code> with your key from <strong>stripe.com/dashboard</strong>. Supports cards worldwide.
      </div>
    </div>
  );
}

// ── Paystack Form ──────────────────────────────────────────
function PaystackForm({ plan, onSuccess, onBack }) {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  /* ── LIVE PAYSTACK INTEGRATION ──────────────────────────────
     To go live:
     1. npm install react-paystack  (or use the inline script below)
     2. Replace PAYSTACK_PUBLIC_KEY with your key from paystack.com/dashboard
     3. Call the Paystack popup with the config below
     4. onSuccess callback fires when payment is verified
     ──────────────────────────────────────────────────────────── */
  const PAYSTACK_PUBLIC_KEY = "pk_test_YOUR_PAYSTACK_KEY_HERE"; // 🔑 Replace with your Paystack key

  // Price map — Paystack uses kobo (NGN) or smallest currency unit
  const priceMap = { "$5": 7500, "$12": 18000, "$25": 37500 }; // in NGN kobo (× 100)
  const amountKobo = priceMap[plan.price] || 7500;

  function pay() {
    if (!email || !email.includes("@")) { setErr("Please enter a valid email address."); return; }
    setErr(""); setLoading(true);

    // DEMO: simulate success. Replace block below with real Paystack call:
    /*
    const handler = PaystackPop.setup({
      key: PAYSTACK_PUBLIC_KEY,
      email: email,
      amount: amountKobo,
      currency: "NGN",
      ref: `resumeai_${Date.now()}`,
      onClose: () => { setLoading(false); },
      callback: (response) => { setLoading(false); onSuccess("paystack"); }
    });
    handler.openIframe();
    */
    setTimeout(() => { setLoading(false); onSuccess("paystack"); }, 2400);
  }

  return (
    <div className="fadeIn">
      <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"1.2rem" }}>
        <span style={{ color: T.success }}>🔒</span>
        <span style={{ fontSize:"0.82rem", color: T.muted }}>Powered by Paystack · Bank-grade Security</span>
        <span style={{ marginLeft:"auto", fontSize:"1.1rem" }}>🏦</span>
      </div>

      {err && <div style={{ background:"rgba(255,95,95,0.1)", border:`1px solid ${T.danger}`, borderRadius:8, padding:"0.7rem 1rem", color:T.danger, fontSize:"0.85rem", marginBottom:"1rem" }}>{err}</div>}

      <div style={{ background:"rgba(62,207,142,0.06)", border:`1px solid rgba(62,207,142,0.2)`, borderRadius:8, padding:"0.75rem 1rem", marginBottom:"1.2rem", fontSize:"0.83rem", color:T.muted }}>
        ✅ Accepts <strong style={{ color:T.text }}>Cards, Bank Transfer, USSD, Mobile Money</strong> — perfect for Nigeria, Ghana, Kenya & more.
      </div>

      <Field label="Email Address *" value={email} onChange={setEmail} placeholder="jane@email.com" />
      <Field label="Phone Number (optional)" value={phone} onChange={setPhone} placeholder="+234 800 000 0000" />

      <div style={{ background:T.bg, border:`1px solid ${T.border}`, borderRadius:8, padding:"1rem", marginBottom:"1.2rem", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <span style={{ color:T.muted, fontSize:"0.85rem" }}>Amount</span>
        <div style={{ textAlign:"right" }}>
          <div style={{ fontFamily:"'Playfair Display', serif", fontSize:"1.4rem", color:T.gold, fontWeight:700 }}>{plan.price}</div>
          <div style={{ color:T.muted, fontSize:"0.72rem" }}>≈ ₦{(amountKobo/100).toLocaleString()} NGN</div>
        </div>
      </div>

      <button className="gold-btn" style={{ width:"100%", marginTop:"0.2rem" }} onClick={pay} disabled={loading}>
        {loading
          ? <span style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:"0.5rem" }}>
              <span style={{ width:16, height:16, border:"2px solid #111", borderTop:"2px solid transparent", borderRadius:"50%", animation:"spin 0.8s linear infinite", display:"inline-block" }} />
              Opening Paystack…
            </span>
          : `Pay ${plan.price} with Paystack`}
      </button>

      <div style={{ background:"rgba(245,200,66,0.06)", border:`1px solid rgba(245,200,66,0.15)`, borderRadius:8, padding:"0.7rem 1rem", marginTop:"1rem", fontSize:"0.78rem", color:T.muted }}>
        🔑 <strong style={{ color:T.gold }}>Go Live:</strong> Replace <code style={{ color:T.gold }}>PAYSTACK_PUBLIC_KEY</code> with your key from <strong>paystack.com/dashboard</strong>. Free to sign up.
      </div>
    </div>
  );
}

// ── Main Payment Page ──────────────────────────────────────
function Payment({ plan, onSuccess, onBack }) {
  const [method, setMethod] = useState(null); // null | "stripe" | "paystack"

  const methods = [
    {
      id: "stripe",
      label: "Stripe",
      sub: "Cards worldwide (Visa, Mastercard, Amex)",
      emoji: "💳",
      badge: "Global",
      badgeColor: "#5469d4",
    },
    {
      id: "paystack",
      label: "Paystack",
      sub: "Cards, Bank Transfer, USSD, Mobile Money",
      emoji: "🏦",
      badge: "Africa-friendly",
      badgeColor: "#3ecf8e",
    },
  ];

  return (
    <div style={{ maxWidth: 500, margin: "0 auto", padding: "2rem 1.5rem" }}>
      <button className="ghost-btn" style={{ marginBottom:"1.5rem", fontSize:"0.82rem" }} onClick={method ? () => setMethod(null) : onBack}>
        ← {method ? "Change Payment Method" : "Back"}
      </button>

      <div style={{ textAlign:"center", marginBottom:"2rem" }}>
        <div className="tag" style={{ marginBottom:"0.8rem" }}>Secure Checkout</div>
        <h2 style={{ fontFamily:"'Playfair Display', serif", fontSize:"1.8rem" }}>Complete Payment</h2>
      </div>

      {/* Order Summary */}
      <div className="card" style={{ marginBottom:"1.5rem", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div>
          <div style={{ fontWeight:600 }}>{plan.name}</div>
          <div style={{ color:T.muted, fontSize:"0.82rem" }}>{plan.features[0]} + {plan.features[1]}</div>
        </div>
        <div style={{ fontFamily:"'Playfair Display', serif", fontSize:"1.6rem", color:T.gold, fontWeight:700 }}>{plan.price}</div>
      </div>

      {/* Method picker */}
      {!method && (
        <div className="fadeIn">
          <p style={{ color:T.muted, fontSize:"0.85rem", marginBottom:"1rem", textAlign:"center" }}>Choose your preferred payment method:</p>
          <div style={{ display:"flex", flexDirection:"column", gap:"0.9rem" }}>
            {methods.map(m => (
              <button
                key={m.id}
                onClick={() => setMethod(m.id)}
                style={{
                  background:T.surface, border:`1px solid ${T.border}`, borderRadius:12,
                  padding:"1.1rem 1.4rem", cursor:"pointer", display:"flex", alignItems:"center",
                  gap:"1rem", textAlign:"left", transition:"border-color 0.2s, transform 0.15s",
                  color:T.text, width:"100%"
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = T.gold; e.currentTarget.style.transform = "translateY(-2px)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.transform = "none"; }}
              >
                <span style={{ fontSize:"2rem" }}>{m.emoji}</span>
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"0.2rem" }}>
                    <span style={{ fontWeight:700, fontSize:"1rem" }}>{m.label}</span>
                    <span style={{ background:m.badgeColor, color:"#fff", borderRadius:100, padding:"0.1rem 0.6rem", fontSize:"0.65rem", fontWeight:700, letterSpacing:"0.05em" }}>{m.badge}</span>
                  </div>
                  <div style={{ color:T.muted, fontSize:"0.8rem" }}>{m.sub}</div>
                </div>
                <span style={{ color:T.muted, fontSize:"1.1rem" }}>→</span>
              </button>
            ))}
          </div>
          <p style={{ textAlign:"center", color:T.muted, fontSize:"0.75rem", marginTop:"1.2rem" }}>
            🔒 Both providers are PCI-DSS compliant · Your data is safe
          </p>
        </div>
      )}

      {/* Forms */}
      {method && (
        <div className="card">
          {method === "stripe"   && <StripeForm   plan={plan} onSuccess={onSuccess} onBack={() => setMethod(null)} />}
          {method === "paystack" && <PaystackForm plan={plan} onSuccess={onSuccess} onBack={() => setMethod(null)} />}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   PAGE 3 — BUILDER
══════════════════════════════════════════════════════════ */
const EMPTY_INFO = { name: "", email: "", phone: "", skills: "", experience: "", education: "" };
const EMPTY_JOB  = { title: "", company: "", description: "" };

function Builder({ onDone, isFree }) {
  const [tab, setTab] = useState(0); // 0=info, 1=job
  const [info, setInfo] = useState(EMPTY_INFO);
  const [job, setJob]   = useState(EMPTY_JOB);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const ui = k => v => setInfo(p => ({ ...p, [k]: v }));
  const uj = k => v => setJob(p => ({ ...p, [k]: v }));

  const infoOk = info.name && info.skills && info.experience;
  const jobOk  = job.title && job.company;

  async function generate() {
    setLoading(true); setErr("");
    try {
      const prompt = `You are an elite resume and cover letter writer. Generate professional documents for this candidate.

CANDIDATE:
Name: ${info.name}
Email: ${info.email || "not provided"}
Phone: ${info.phone || "not provided"}
Skills: ${info.skills}
Experience: ${info.experience}
Education: ${info.education || "not provided"}

TARGET JOB:
Title: ${job.title}
Company: ${job.company}
Job Description: ${job.description || "not provided"}

Return ONLY a valid JSON object with exactly these two keys (no markdown, no preamble):
{
  "resume": "full resume text here with proper sections",
  "cover_letter": "full cover letter here, warm and specific to the company"
}

Resume: ATS-friendly, clean sections (Summary, Skills, Experience, Education). 
Cover Letter: Conversational, compelling, 3 paragraphs, address to ${job.company}.`;

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }]
        })
      });
      const data = await res.json();
      const raw = data.content.map(b => b.text || "").join("").trim().replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(raw);
      onDone(parsed.resume, parsed.cover_letter, info.name);
    } catch (e) {
      setErr("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  if (loading) return (
    <div style={{ maxWidth: 480, margin: "0 auto", padding: "4rem 1.5rem", textAlign: "center" }}>
      <div style={{ width: 56, height: 56, border: `3px solid ${T.border}`, borderTop: `3px solid ${T.gold}`, borderRadius: "50%", margin: "0 auto 1.5rem", animation: "spin 0.9s linear infinite" }} />
      <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", marginBottom: "0.5rem" }}>Crafting your documents…</h3>
      <p style={{ color: T.muted, fontSize: "0.9rem" }}>Our AI is tailoring everything to {job.company}. Hang tight!</p>
    </div>
  );

  return (
    <div style={{ maxWidth: 580, margin: "0 auto", padding: "2rem 1.5rem" }}>
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <div className="tag" style={{ marginBottom: "0.8rem", background: isFree ? "rgba(62,207,142,0.1)" : undefined, color: isFree ? T.success : undefined, borderColor: isFree ? "rgba(62,207,142,0.3)" : undefined }}>
          {isFree ? "🎁 Free Trial" : "✦ Payment Successful"}
        </div>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.9rem" }}>Let's build your resume</h2>
        <p style={{ color: T.muted, fontSize: "0.9rem", marginTop: "0.4rem" }}>Fill in both tabs, then hit Generate.</p>
      </div>

      {err && <div style={{ background: "rgba(255,95,95,0.08)", border: `1px solid ${T.danger}`, borderRadius: 8, padding: "0.8rem 1rem", color: T.danger, fontSize: "0.85rem", marginBottom: "1rem" }}>{err}</div>}

      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: `1px solid ${T.border}`, marginBottom: "1.5rem" }}>
        {["👤 Your Info", "💼 Job Details"].map((t, i) => (
          <button key={t} onClick={() => setTab(i)} style={{
            background: "transparent", border: "none", color: tab === i ? T.gold : T.muted,
            fontFamily: "'Epilogue', sans-serif", fontWeight: 600, fontSize: "0.88rem",
            padding: "0.7rem 1.2rem", cursor: "pointer", borderBottom: tab === i ? `2px solid ${T.gold}` : "2px solid transparent",
            marginBottom: -1, transition: "color 0.2s"
          }}>{t}</button>
        ))}
      </div>

      <div className="card">
        {tab === 0 && (
          <div className="fadeIn">
            <Field label="Full Name *" value={info.name} onChange={ui("name")} placeholder="Jane Doe" />
            <Field label="Email" value={info.email} onChange={ui("email")} placeholder="jane@email.com" />
            <Field label="Phone" value={info.phone} onChange={ui("phone")} placeholder="+1 555 000 0000" />
            <Field label="Your Skills *" value={info.skills} onChange={ui("skills")} placeholder="React, Node.js, Figma, Leadership, Communication…" multi />
            <Field label="Work Experience *" value={info.experience} onChange={ui("experience")} placeholder="3 yrs as Frontend Dev at Acme — built dashboard used by 50k users, led team of 4…" multi />
            <Field label="Education" value={info.education} onChange={ui("education")} placeholder="BSc Computer Science, MIT, 2022" multi />
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button className="gold-btn" disabled={!infoOk} onClick={() => setTab(1)}>Next: Job Details →</button>
            </div>
          </div>
        )}
        {tab === 1 && (
          <div className="fadeIn">
            <Field label="Job Title *" value={job.title} onChange={uj("title")} placeholder="Senior UX Designer" />
            <Field label="Company Name *" value={job.company} onChange={uj("company")} placeholder="Apple" />
            <Field label="Job Description (paste full post for best results)" value={job.description} onChange={uj("description")} placeholder="We are looking for a talented…" multi />
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <button className="ghost-btn" onClick={() => setTab(0)}>← Back</button>
              <button className="gold-btn" disabled={!jobOk} onClick={generate}>✦ Generate Now</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   PAGE 4 — RESULT
══════════════════════════════════════════════════════════ */
function Result({ resume, cover, name, isFree, onReset, onUpgrade }) {
  const [copied, setCopied] = useState({});

  function copy(key, text) {
    navigator.clipboard.writeText(text);
    setCopied(p => ({ ...p, [key]: true }));
    setTimeout(() => setCopied(p => ({ ...p, [key]: false })), 2000);
  }

  function download(filename, text) {
    const blob = new Blob([text], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
  }

  const docs = [
    { key: "resume", label: "📄 Resume", icon: "📄", content: resume, filename: `${name.replace(/ /g, "_")}_Resume.txt` },
    { key: "cover",  label: "✉️ Cover Letter", icon: "✉️", content: cover, filename: `${name.replace(/ /g, "_")}_CoverLetter.txt` },
  ];

  return (
    <div style={{ maxWidth: 680, margin: "0 auto", padding: "2rem 1.5rem" }}>
      {/* Upsell banner for free users */}
      {isFree && (
        <div style={{ background: "linear-gradient(135deg, rgba(245,200,66,0.08), rgba(245,200,66,0.03))", border: `1px solid rgba(245,200,66,0.3)`, borderRadius: 12, padding: "1.2rem 1.5rem", marginBottom: "1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <div style={{ fontWeight: 700, color: T.gold, marginBottom: "0.3rem" }}>✦ You used your free generation!</div>
            <div style={{ color: T.muted, fontSize: "0.83rem" }}>Upgrade to Pro for 5 resumes + LinkedIn Summary + Priority Generation.</div>
          </div>
          <button className="gold-btn" style={{ padding: "0.65rem 1.4rem", fontSize: "0.88rem", whiteSpace: "nowrap" }} onClick={onUpgrade}>
            Upgrade to Pro →
          </button>
        </div>
      )}

      {/* Success banner */}
      <div style={{ background: "rgba(62,207,142,0.08)", border: `1px solid rgba(62,207,142,0.3)`, borderRadius: 12, padding: "1rem 1.5rem", display: "flex", alignItems: "center", gap: "0.8rem", marginBottom: "2rem" }}>
        <span style={{ fontSize: "1.5rem", animation: "starPop 0.5s ease" }}>🎉</span>
        <div>
          <div style={{ fontWeight: 600, color: T.success }}>Your documents are ready, {name.split(" ")[0]}!</div>
          <div style={{ color: T.muted, fontSize: "0.83rem" }}>Copy or download — then paste into Google Docs or Word to format.</div>
        </div>
      </div>

      {docs.map(d => (
        <div key={d.key} className="card" style={{ marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
            <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem" }}>{d.label}</span>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button className="ghost-btn" style={{ fontSize: "0.78rem", padding: "0.4rem 0.9rem" }} onClick={() => copy(d.key, d.content)}>
                {copied[d.key] ? "✓ Copied!" : "Copy"}
              </button>
              <button className="ghost-btn" style={{ fontSize: "0.78rem", padding: "0.4rem 0.9rem" }} onClick={() => download(d.filename, d.content)}>
                ↓ Download
              </button>
            </div>
          </div>
          <pre style={{
            background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8,
            padding: "1.2rem", color: "#c8c8d8", fontFamily: "'DM Mono', monospace",
            fontSize: "0.8rem", whiteSpace: "pre-wrap", lineHeight: 1.75,
            maxHeight: 280, overflowY: "auto"
          }}>{d.content}</pre>
        </div>
      ))}

      {/* Tips */}
      <div className="card" style={{ marginBottom: "1.5rem", background: "rgba(245,200,66,0.04)", borderColor: "rgba(245,200,66,0.15)" }}>
        <div style={{ color: T.gold, fontWeight: 600, marginBottom: "0.6rem", fontSize: "0.9rem" }}>✦ Pro Tips</div>
        {[
          "Paste your resume into Google Docs → File → Download → PDF for a polished file.",
          "Customize the cover letter opening with a personal detail about the company.",
          "Apply within 24 hours — your momentum is hot right now!",
        ].map(t => <p key={t} style={{ color: T.muted, fontSize: "0.83rem", lineHeight: 1.6, marginBottom: "0.4rem" }}>• {t}</p>)}
      </div>

      <div style={{ textAlign: "center" }}>
        <button className="ghost-btn" onClick={onReset}>← Build Another Resume</button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   ROOT APP
══════════════════════════════════════════════════════════ */
export default function App() {
  const [page, setPage] = useState(0);  // 0=landing 1=pricing 2=payment 3=builder 4=result
  const [plan, setPlan] = useState(null);
  const [resume, setResume] = useState("");
  const [cover, setCover]   = useState("");
  const [name, setName]     = useState("");

  function handlePick(p) {
    setPlan(p);
    if (p.free) setPage(3);   // skip payment for free plan
    else setPage(2);
  }

  function handleDone(r, c, n) { setResume(r); setCover(c); setName(n); setPage(4); }
  function reset() { setPage(0); setResume(""); setCover(""); setName(""); setPlan(null); }

  return (
    <>
      <style>{css}</style>
      <NoiseBg />
      <div style={{ position: "relative", zIndex: 1, minHeight: "100vh" }}>
        {/* Top bar (pages 1-4) */}
        {page > 0 && (
          <div style={{ borderBottom: `1px solid ${T.border}`, padding: "1rem 1.5rem", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", fontWeight: 900 }}>
              Resume<span style={{ color: T.gold }}>.</span>AI
            </div>
          </div>
        )}

        <div style={{ padding: page === 0 ? 0 : "2rem 0" }}>
          <Steps current={page} />
          {page === 0 && <Landing onCTA={() => setPage(1)} />}
          {page === 1 && <Pricing onPick={handlePick} onBack={() => setPage(0)} />}
          {page === 2 && <Payment plan={plan} onSuccess={() => setPage(3)} onBack={() => setPage(1)} />}
          {page === 3 && <Builder onDone={handleDone} isFree={plan?.free} />}
          {page === 4 && <Result resume={resume} cover={cover} name={name} isFree={plan?.free} onReset={reset} onUpgrade={() => setPage(1)} />}
        </div>
      </div>
    </>
  );
}
