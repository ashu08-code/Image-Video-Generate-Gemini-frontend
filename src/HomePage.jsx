import React from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Image as ImageIcon, Video, Film, Zap, Shield, Star, ArrowRight, Check } from "lucide-react";
import { useAuth } from "./AuthContext.jsx";
import "./HomePage.css";

export default function HomePage() {
  const navigate  = useNavigate();
  const { user }  = useAuth();

  const goToStudio = () => navigate(user ? "/studio" : "/auth");

  return (
    <div className="home-page">
      {/* ── Nav ── */}
      <nav className="home-nav">
        <div className="home-nav-brand">
          <Sparkles size={22} style={{ color: "#8b5cf6" }} />
          <span>GenerateKro</span>
        </div>
        <div className="home-nav-actions">
          {user ? (
            <button className="home-nav-cta" onClick={() => navigate("/studio")}>
              Open Studio <ArrowRight size={15} />
            </button>
          ) : (
            <>
              <button className="home-nav-link" onClick={() => navigate("/auth")}>Sign In</button>
              <button className="home-nav-cta"  onClick={() => navigate("/auth")}>Get Started Free</button>
            </>
          )}
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="home-hero">
        <div className="home-hero-orb home-orb-1" />
        <div className="home-hero-orb home-orb-2" />
        <div className="home-hero-orb home-orb-3" />

        <div className="home-hero-badge">
          <Sparkles size={13} /> Powered by Imagen 4 &amp; Veo 3.1
        </div>

        <h1 className="home-hero-title">
          Create Stunning AI<br />
          <span className="home-gradient-text">Fashion &amp; Cinematic</span><br />
          Content in Seconds
        </h1>

        <p className="home-hero-sub">
          Generate ultra-realistic fashion portraits, cinematic videos, and long-form AI stories.
          No design skills needed — just describe your vision.
        </p>

        <div className="home-hero-actions">
          <button className="home-cta-primary" onClick={goToStudio}>
            <Sparkles size={18} /> Start Creating Free
          </button>
          <button className="home-cta-secondary" onClick={goToStudio}>
            See Examples <ArrowRight size={16} />
          </button>
        </div>

        <div className="home-hero-pills">
          <span className="home-pill"><Check size={12} /> 3 free images</span>
          <span className="home-pill"><Check size={12} /> 1 free video</span>
          <span className="home-pill"><Check size={12} /> No credit card</span>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="home-features">
        <div className="home-section-label">What You Can Create</div>
        <h2 className="home-section-title">Three Powerful AI Studios</h2>

        <div className="home-features-grid">
          <div className="home-feature-card glass-panel">
            <div className="home-feature-icon" style={{ background: "rgba(139,92,246,0.15)", color: "#8b5cf6" }}>
              <ImageIcon size={26} />
            </div>
            <h3>AI Image Studio</h3>
            <p>Edit existing photos or generate from scratch. Upload a portrait and transform it with text instructions — change outfits, backgrounds, lighting and more.</p>
            <div className="home-feature-tags">
              <span>Image Edit</span><span>Text to Image</span><span>Imagen 4</span>
            </div>
          </div>

          <div className="home-feature-card glass-panel home-feature-card--highlight">
            <div className="home-feature-badge">Most Popular</div>
            <div className="home-feature-icon" style={{ background: "rgba(236,72,153,0.15)", color: "#ec4899" }}>
              <Video size={26} />
            </div>
            <h3>Image to Video</h3>
            <p>Bring your photos to life. Upload any image and describe the motion — walk, gesture, expression — and watch it animate into a cinematic video clip.</p>
            <div className="home-feature-tags">
              <span>Veo 3.1</span><span>Cinematic</span><span>HD Output</span>
            </div>
          </div>

          <div className="home-feature-card glass-panel">
            <div className="home-feature-icon" style={{ background: "rgba(6,182,212,0.15)", color: "#06b6d4" }}>
              <Film size={26} />
            </div>
            <h3>Long Video Stories</h3>
            <p>Generate multi-scene cinematic stories up to 30 seconds. Add AI voice narration with neural voices — Gemini writes the script, Google TTS speaks it.</p>
            <div className="home-feature-tags">
              <span>Multi-scene</span><span>AI Voice</span><span>30 sec</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="home-steps">
        <div className="home-section-label">Simple Process</div>
        <h2 className="home-section-title">Create in 3 Steps</h2>
        <div className="home-steps-grid">
          {[
            { n: "01", icon: <Shield size={20} />, title: "Sign Up Free", desc: "Create your account in seconds. No credit card required to get started." },
            { n: "02", icon: <Zap size={20} />,    title: "Describe & Generate", desc: "Type your vision or upload a photo. Our AI transforms it instantly." },
            { n: "03", icon: <Star size={20} />,   title: "Download & Share", desc: "Get your HD image or video. Download and share anywhere you like." },
          ].map(s => (
            <div key={s.n} className="home-step-card glass-panel">
              <div className="home-step-number">{s.n}</div>
              <div className="home-step-icon">{s.icon}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Pricing ── */}
      <section className="home-pricing">
        <div className="home-section-label">Pricing</div>
        <h2 className="home-section-title">Simple &amp; Affordable</h2>
        <div className="home-pricing-grid">
          <div className="home-pricing-card glass-panel">
            <div className="home-pricing-label">Free</div>
            <div className="home-pricing-price">₹0</div>
            <ul className="home-pricing-list">
              <li><Check size={14} /> 3 AI image generations</li>
              <li><Check size={14} /> 1 video generation</li>
              <li><Check size={14} /> Full HD quality</li>
              <li><Check size={14} /> No expiry</li>
            </ul>
            <button className="home-pricing-btn-outline" onClick={goToStudio}>Get Started</button>
          </div>

          <div className="home-pricing-card glass-panel home-pricing-card--featured">
            <div className="home-pricing-featured-badge">Best Value</div>
            <div className="home-pricing-label">Image Pack</div>
            <div className="home-pricing-price">₹5 <span>/ 40 images</span></div>
            <ul className="home-pricing-list">
              <li><Check size={14} /> 40 image generations</li>
              <li><Check size={14} /> Image edit + text-to-image</li>
              <li><Check size={14} /> Imagen 4 quality</li>
              <li><Check size={14} /> Never expires</li>
            </ul>
            <button className="home-cta-primary" onClick={goToStudio}>Buy Now</button>
          </div>

          <div className="home-pricing-card glass-panel">
            <div className="home-pricing-label">Video Pack</div>
            <div className="home-pricing-price">₹20 <span>/ 5 videos</span></div>
            <ul className="home-pricing-list">
              <li><Check size={14} /> 5 video generations</li>
              <li><Check size={14} /> Short + long videos</li>
              <li><Check size={14} /> AI voice narration</li>
              <li><Check size={14} /> Never expires</li>
            </ul>
            <button className="home-pricing-btn-outline" onClick={goToStudio}>Buy Now</button>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="home-cta-banner">
        <div className="home-cta-banner-orb" />
        <Sparkles size={36} style={{ color: "#8b5cf6", marginBottom: "1rem" }} />
        <h2>Ready to Create Something Amazing?</h2>
        <p>Join thousands of creators using GenerateKro to bring their visions to life.</p>
        <button className="home-cta-primary" style={{ marginTop: "1.5rem" }} onClick={goToStudio}>
          Start for Free <ArrowRight size={16} />
        </button>
      </section>

      {/* ── Footer ── */}
      <footer className="home-footer">
        <div className="home-footer-brand">
          <Sparkles size={16} style={{ color: "#8b5cf6" }} />
          <span>GenerateKro</span>
        </div>
        <p>© 2024 GenerateKro. AI-powered creative studio.</p>
      </footer>
    </div>
  );
}
