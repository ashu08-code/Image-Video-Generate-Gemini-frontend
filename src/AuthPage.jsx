import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Mail, Lock, User, Phone, AlertCircle, Eye, EyeOff, Image as ImageIcon, Film, Video } from "lucide-react";
import { useAuth } from "./AuthContext.jsx";
import getApiUrl from "./utils/api.js";

export default function AuthPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [tab,      setTab]      = useState("login");
  const [name,     setName]     = useState("");
  const [phone,    setPhone]    = useState("");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPw,   setShowPw]   = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      // Use regular login/signup for all users (including admin)
      const endpoint = tab === "login" ? "api/auth/login" : "api/auth/register";
      const body     = tab === "login" ? { email, password } : { name, email, password, phone: phone || undefined };
      const res      = await fetch(getApiUrl(endpoint), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data     = await res.json();
      if (!res.ok) throw new Error(data.error || "Authentication failed.");
      
      login(data.token, data.user);
      
      // Redirect based on role
      if (data.user.role === "admin") {
        navigate("/admin"); // Admin goes to admin panel
      } else {
        navigate("/studio"); // Regular users go to studio
      }
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const switchTab = (t) => { setTab(t); setError(""); };

  return (
    <div className="auth-fullscreen">
      {/* ── Left panel — branding ── */}
      <div className="auth-left-panel">
        <div className="auth-left-content">
          <div className="auth-logo">
            <Sparkles size={36} />
            <h1>GenerateKro</h1>
          </div>
          <p className="auth-left-tagline">Fashion Portrait AI Studio</p>
          <p className="auth-left-desc">
            Generate stunning AI fashion portraits, cinematic videos, and long-form stories — powered by Imagen 4 &amp; Veo.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <div className="auth-feature-icon"><ImageIcon size={18} /></div>
              <div>
                <div className="auth-feature-title">AI Image Generation</div>
                <div className="auth-feature-sub">Imagen 4 · Ultra-realistic portraits</div>
              </div>
            </div>
            <div className="auth-feature-item">
              <div className="auth-feature-icon"><Video size={18} /></div>
              <div>
                <div className="auth-feature-title">Image to Video</div>
                <div className="auth-feature-sub">Veo 3.1 · Cinematic motion</div>
              </div>
            </div>
            <div className="auth-feature-item">
              <div className="auth-feature-icon"><Film size={18} /></div>
              <div>
                <div className="auth-feature-title">Long Video Stories</div>
                <div className="auth-feature-sub">Multi-scene · AI voice narration</div>
              </div>
            </div>
          </div>

          <div className="auth-free-pill">
            <Sparkles size={13} />
            Free: 3 images + 1 video — no card needed
          </div>
        </div>

        {/* Decorative orbs */}
        <div className="auth-orb auth-orb-tl" />
        <div className="auth-orb auth-orb-br" />
      </div>

      {/* ── Right panel — form ── */}
      <div className="auth-right-panel">
        <div className="auth-form-wrap">
          <div className="auth-form-header">
            <h2 className="auth-form-title">
              {tab === "login" ? "Welcome back" : "Create your account"}
            </h2>
            <p className="auth-form-sub">
              {tab === "login"
                ? "Sign in to continue to GenerateKro Studio"
                : "Join GenerateKro and start creating today"}
            </p>
          </div>

          {/* Tabs */}
          <div className="auth-tabs">
            <button className={`auth-tab ${tab === "login"  ? "active" : ""}`} onClick={() => switchTab("login")}>Sign In</button>
            <button className={`auth-tab ${tab === "signup" ? "active" : ""}`} onClick={() => switchTab("signup")}>Create Account</button>
          </div>

          {/* Error */}
          {error && (
            <div className="auth-error">
              <AlertCircle size={15} />{error}
            </div>
          )}

          {/* Form */}
          <form className="auth-form" onSubmit={handleSubmit}>
            {tab === "signup" && (
              <div className="auth-field">
                <User size={16} className="auth-field-icon" />
                <input type="text" placeholder="Full name" value={name} onChange={e => setName(e.target.value)} required autoComplete="name" />
              </div>
            )}

            {tab === "signup" && (
              <div className="auth-field">
                <Phone size={16} className="auth-field-icon" />
                <input type="tel" placeholder="Phone number (optional)" value={phone} onChange={e => setPhone(e.target.value)} autoComplete="tel" />
              </div>
            )}

            <div className="auth-field">
              <Mail size={16} className="auth-field-icon" />
              <input type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" />
            </div>

            <div className="auth-field">
              <Lock size={16} className="auth-field-icon" />
              <input
                type={showPw ? "text" : "password"}
                placeholder="Password (min 6 chars)"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete={tab === "login" ? "current-password" : "new-password"}
              />
              <button type="button" className="auth-pw-toggle" onClick={() => setShowPw(v => !v)}>
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? "Please wait…" : tab === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          {/* Pricing */}
          <div className="auth-pricing-row">
            <div className="auth-pricing-chip">🖼 40 images · ₹5</div>
            <div className="auth-pricing-chip">🎬 5 videos · ₹20</div>
          </div>

          {/* Admin note */}
          {tab === "login" && (
            <div className="auth-admin-note">
              {/* <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                Admin? Use admin credentials to sign in
              </span> */}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
