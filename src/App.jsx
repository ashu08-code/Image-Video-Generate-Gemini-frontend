import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from "react-router-dom";
import {
  Sparkles, Upload, Image as ImageIcon, Download, Trash2, X,
  RefreshCw, AlertCircle, History, ArrowRight, Video, Home, Film,
  LogOut, User, CreditCard, ChevronDown, MessageSquare,
} from "lucide-react";
import VideoGenerator from "./VideoGenerator.jsx";
import LongVideoGenerator from "./LongVideoGenerator.jsx";
import AuthPage from "./AuthPage.jsx";
import PaymentModal from "./PaymentModal.jsx";
import AdminPage from "./AdminPage.jsx";
import HomePage from "./HomePage.jsx";
import SuggestionForm from "./SuggestionForm.jsx";
import { AuthProvider, useAuth } from "./AuthContext.jsx";
import getApiUrl from "./utils/api.js";

// ─── Quota Badge ──────────────────────────────────────────────────────────────
function QuotaBadge({ onBuyClick }) {
  const { user } = useAuth();
  const [limits, setLimits] = useState({ freeImages: 3, freeVideos: 1 });

  useEffect(() => {
    fetch(getApiUrl("api/payment/settings")).then(r => r.ok ? r.json() : null).then(d => { if (d) setLimits(d); }).catch(() => {});
  }, []);

  if (!user) return null;
  const imgTotal = Math.max(0, limits.freeImages - user.imagesUsed) + (user.imageCredits || 0);
  const vidTotal = Math.max(0, limits.freeVideos - user.videosUsed) + (user.videoCredits || 0);

  return (
    <div className="quota-badge glass-panel">
      <span className="quota-item" title="Image generations remaining">
        <ImageIcon size={13} />
        {imgTotal} img
      </span>
      <span className="quota-sep">·</span>
      <span className="quota-item" title="Video generations remaining">
        <Film size={13} />
        {vidTotal} vid
      </span>
      <button className="quota-buy-btn" onClick={onBuyClick} title="Buy more credits">
        <CreditCard size={13} />
        Buy
      </button>
    </div>
  );
}

// ─── User Menu ────────────────────────────────────────────────────────────────
function UserMenu({ onBuyClick, onSuggestionClick }) {
  const { user, logout } = useAuth();
  const [open, setOpen]  = useState(false);
  if (!user) return null;

  return (
    <div className="user-menu-wrap">
      <button className="user-menu-trigger glass-panel" onClick={() => setOpen((v) => !v)}>
        {user.avatar
          ? <img src={user.avatar} alt={user.name} className="user-avatar" />
          : <div className="user-avatar-placeholder">{user.name[0].toUpperCase()}</div>
        }
        <span className="user-name-short">{user.name.split(" ")[0]}</span>
        <ChevronDown size={14} />
      </button>
      {open && (
        <>
          <div className="user-menu-backdrop" onClick={() => setOpen(false)} />
          <div className="user-menu-dropdown glass-panel">
            <div className="user-menu-info">
              <div className="user-menu-name">{user.name}</div>
              <div className="user-menu-email">{user.email}</div>
            </div>
            <div className="user-menu-credits">
              <span><ImageIcon size={12} /> {user.imageCredits} image credits</span>
              <span><Film size={12} /> {user.videoCredits} video credits</span>
            </div>
            <button className="user-menu-item" onClick={() => { setOpen(false); onSuggestionClick(); }}>
              <MessageSquare size={14} /> Suggestion/Query
            </button>
            <button className="user-menu-item" onClick={() => { setOpen(false); onBuyClick(); }}>
              <CreditCard size={14} /> Buy Credits
            </button>
            <button className="user-menu-item danger" onClick={() => { setOpen(false); logout(); }}>
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Shared Nav Header ────────────────────────────────────────────────────────
function AppHeader({ subtitle, modelTag, onBuyClick, onSuggestionClick }) {
  const location = useLocation();
  return (
    <header>
      <div className="brand-section">
        <h1 className="brand-title">
          <Sparkles className="spinner" size={28} style={{ color: "#8b5cf6" }} />
          GenerateKro
        </h1>
        <span className="brand-subtitle">{subtitle}</span>
      </div>
      <div className="header-actions">
        <nav className="nav-links">
          <Link to="/studio"     className={`nav-link ${location.pathname === "/studio"       ? "active" : ""}`}><Home  size={16} />Image Generator</Link>
          <Link to="/video"      className={`nav-link ${location.pathname === "/video"       ? "active" : ""}`}><Video size={16} />Video Generator</Link>
          <Link to="/long-video" className={`nav-link ${location.pathname === "/long-video"  ? "active" : ""}`}><Film  size={16} />Long Video</Link>
        </nav>
        <QuotaBadge onBuyClick={onBuyClick} />
        <UserMenu onBuyClick={onBuyClick} onSuggestionClick={onSuggestionClick} />
        {modelTag && (
          <span className="mode-tag glass-panel" style={{ padding: "0.5rem 1rem", fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#10b981", display: "inline-block" }} />
            {modelTag}
          </span>
        )}
      </div>
    </header>
  );
}

// ─── Image Generator ──────────────────────────────────────────────────────────
function ImageGenerator({ onBuyClick, onSuggestionClick }) {
  const { token, updateUser, user } = useAuth();
  const [mode,         setMode]         = useState("edit");
  const [prompt,       setPrompt]       = useState("");
  const [file,         setFile]         = useState(null);
  const [filePreview,  setFilePreview]  = useState(null);
  const [loading,      setLoading]      = useState(false);
  const [result,       setResult]       = useState(null);
  const [history,      setHistory]      = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [dragActive,   setDragActive]   = useState(false);
  const [payModal,     setPayModal]     = useState(null);
  const [limits,       setLimits]       = useState({ freeImages: 3, freeVideos: 1 });

  // Calculate remaining quota
  const remainingImages = user ? Math.max(0, limits.freeImages - user.imagesUsed) + (user.imageCredits || 0) : 0;
  const canGenerate = remainingImages > 0;

  const fetchHistory = async () => {
    try {
      const res = await fetch(getApiUrl("api/history"), { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setHistory(await res.json());
    } catch (err) { console.error(err); }
  };

  useEffect(() => { 
    fetchHistory(); 
    // Fetch limits
    fetch(getApiUrl("api/payment/settings")).then(r => r.ok ? r.json() : null).then(d => { if (d) setLimits(d); }).catch(() => {});
  }, []); // eslint-disable-line
  useEffect(() => {
    if (errorMessage) { const t = setTimeout(() => setErrorMessage(""), 6000); return () => clearTimeout(t); }
  }, [errorMessage]);

  const handleFile = (f) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) { setErrorMessage("Please upload an image file."); return; }
    setFile(f);
    const reader = new FileReader();
    reader.onloadend = () => setFilePreview(reader.result);
    reader.readAsDataURL(f);
  };

  const handleDrag = (e) => {
    e.preventDefault(); e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  };
  const handleDrop = (e) => {
    e.preventDefault(); e.stopPropagation(); setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) { setErrorMessage("Please enter a prompt."); return; }
    if (mode === "edit" && !file) { setErrorMessage("Please upload a base photo."); return; }
    
    // Check quota on frontend
    if (!canGenerate) {
      setPayModal("image_pack");
      setErrorMessage("Image quota exhausted. Please purchase more credits.");
      return;
    }
    
    setLoading(true); setResult(null);
    const formData = new FormData();
    formData.append("prompt", prompt);
    if (mode === "edit" && file) formData.append("image", file);
    try {
      const res  = await fetch(getApiUrl("api/generate"), {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (res.status === 402) { 
        setPayModal("image_pack"); 
        setErrorMessage(data.error || "Image quota exhausted. Please purchase more credits.");
        return; 
      }
      if (!res.ok) throw new Error(data.error || "Generation failed.");
      setResult(data.record);
      if (data.user) updateUser(data.user);
      fetchHistory();
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm("Clear entire history?")) return;
    const res = await fetch(getApiUrl("api/history"), { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) { setHistory([]); setResult(null); }
  };

  const handleDeleteSingle = async (imageId) => {
    if (!window.confirm("Delete this image?")) return;
    try {
      const res = await fetch(getApiUrl(`api/history/${imageId}`), { 
        method: "DELETE", 
        headers: { Authorization: `Bearer ${token}` } 
      });
      if (res.ok) {
        setHistory(prev => prev.filter(item => item._id !== imageId));
        if (result?._id === imageId) setResult(null);
      }
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const downloadImage = (url, filename = "generatekro-generation.jpg") => {
    fetch(url)
      .then(response => response.blob())
      .then(blob => {
        const blobUrl = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(blobUrl);
      })
      .catch(err => console.error("Download failed:", err));
  };

  return (
    <div className="app-container">
      {errorMessage && <div className="status-toast"><AlertCircle size={20} /><span>{errorMessage}</span></div>}
      {payModal && <PaymentModal defaultPack={payModal} onClose={() => setPayModal(null)} />}

      <AppHeader subtitle="Fashion Portrait AI Studio" modelTag="Active Model: Imagen 4" onBuyClick={onBuyClick || (() => setPayModal("image_pack"))} onSuggestionClick={onSuggestionClick} />

      <div className="workspace-grid">
        <section className="control-panel glass-panel">
          <h2 className="section-title"><ImageIcon size={20} style={{ color: "#8b5cf6" }} /> Studio Controls</h2>
          <div className="mode-selector">
            <button type="button" className={`mode-btn ${mode === "edit"     ? "active" : ""}`} onClick={() => { setMode("edit");     setResult(null); }}>Image Edit</button>
            <button type="button" className={`mode-btn ${mode === "generate" ? "active" : ""}`} onClick={() => { setMode("generate"); setResult(null); }}>Text to Image</button>
          </div>
          <form onSubmit={handleSubmit}>
            {mode === "edit" && (
              <div className="form-group upload-container">
                <label className="form-label">Base Model / Portrait Photo</label>
                {!filePreview ? (
                  <div className={`dropzone ${dragActive ? "active" : ""}`} onDragEnter={handleDrag} onDragOver={handleDrag} onDragLeave={handleDrag} onDrop={handleDrop} onClick={() => document.getElementById("file-upload").click()}>
                    <input id="file-upload" type="file" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])} accept="image/*" />
                    <Upload className="upload-icon" size={32} />
                    <div><p>Drag and drop or click to upload</p><span>PNG, JPG, JPEG (max 10MB)</span></div>
                  </div>
                ) : (
                  <div className="uploaded-preview-card">
                    <img src={filePreview} alt="preview" />
                    <button type="button" className="remove-upload-btn" onClick={() => { setFile(null); setFilePreview(null); }}><X size={16} /></button>
                  </div>
                )}
              </div>
            )}
            <div className="form-group">
              <label className="form-label">{mode === "edit" ? "Modification Instructions" : "Model & Scene Description"}</label>
              <textarea className="text-input" placeholder={mode === "edit" ? "e.g. 'Change her dress to a sleek black leather jacket…'" : "e.g. 'Elegant female model, studio lighting, 85mm lens…'"} value={prompt} onChange={(e) => setPrompt(e.target.value)} maxLength={5000} />
            </div>
            <button type="submit" className="generate-btn" disabled={loading || !canGenerate}>
              {loading ? <><RefreshCw className="spinner" size={20} />Processing…</> : !canGenerate ? <>⚠️ Quota Exhausted - Buy Credits</> : <><Sparkles size={20} />{mode === "edit" ? "Render Modifications" : "Generate Model"}</>}
            </button>
            {!canGenerate && (
              <div style={{ marginTop: "0.75rem", padding: "0.75rem", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: "10px", fontSize: "0.85rem", color: "#ef4444", textAlign: "center" }}>
                🚫 You've used all your image credits. <button onClick={() => setPayModal("image_pack")} style={{ background: "none", border: "none", color: "var(--accent-purple)", textDecoration: "underline", cursor: "pointer", fontWeight: 600 }}>Buy more credits</button> to continue.
              </div>
            )}
          </form>
        </section>

        <section className="preview-studio glass-panel">
          {!loading && !result && (
            <div className="studio-placeholder">
              <Sparkles className="sparkle-icon-large" />
              <div>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 600, marginBottom: "0.25rem" }}>GenerateKro Render Output</h3>
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", maxWidth: "320px", margin: "0 auto" }}>Configure your studio controls and render your premium fashion images.</p>
              </div>
            </div>
          )}
          {loading && <div className="loading-skeleton"><div className="skeleton-media" /><div className="skeleton-text" /><div className="skeleton-text short" /></div>}
          {!loading && result && (
            <div className="result-container">
              <div className={`comparison-layout ${result.originalImage ? "split" : ""}`}>
                {result.originalImage && (
                  <div className="media-card">
                    <span className="media-tag">Original</span>
                    <div className="image-frame"><img src={result.originalImage} alt="Original" /></div>
                  </div>
                )}
                <div className="media-card">
                  <span className="media-tag">{result.originalImage ? "GenerateKro Output" : "Generated"}</span>
                  <div className="image-frame" style={{ border: "1px solid rgba(139,92,246,0.3)", boxShadow: "0 0 25px rgba(139,92,246,0.15)" }}>
                    <img src={result.generatedImage} alt="Generated" />
                  </div>
                </div>
              </div>
              <div className="refined-prompt-box">
                <h4><Sparkles size={14} /> AI Studio Prompt Enhancement</h4>
                <p>{result.refinedPrompt}</p>
              </div>
              <div className="result-actions">
                <button type="button" className="action-btn" onClick={() => downloadImage(result.generatedImage, `generatekro-${Date.now()}.jpg`)}>
                  <Download size={18} />Download Image
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <section className="history-section">
        <div className="history-header">
          <h2 className="section-title" style={{ marginBottom: 0 }}><History size={22} style={{ color: "#8b5cf6" }} /> Production Archive</h2>
          {history.length > 0 && <button className="clear-btn" onClick={handleClearHistory}><Trash2 size={15} />Clear Archive</button>}
        </div>
        {history.length === 0 ? (
          <div className="history-empty">
            <ImageIcon size={36} style={{ color: "rgba(255,255,255,0.1)", marginBottom: "0.5rem" }} />
            <h4 style={{ fontSize: "1rem", fontWeight: 500 }}>Archive is Empty</h4>
            <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", maxWidth: "260px" }}>Your generated images will appear here.</p>
          </div>
        ) : (
          <div className="history-grid">
            {history.map((record) => (
              <div key={record._id} className="history-card glass-panel">
                <div className="history-image">
                  <img src={record.generatedImage} alt="History" />
                  <div className="history-actions">
                    <button className="history-icon-btn" onClick={() => { setResult(record); setPrompt(record.prompt); if (record.originalImage) { setMode("edit"); setFilePreview(record.originalImage); setFile(null); } else { setMode("generate"); setFile(null); setFilePreview(null); } }} title="Load"><ArrowRight size={15} /></button>
                    <button className="history-icon-btn" onClick={() => downloadImage(record.generatedImage, `generatekro-${record._id}.jpg`)} title="Download"><Download size={15} /></button>
                    <button className="history-icon-btn delete" onClick={() => handleDeleteSingle(record._id)} title="Delete"><Trash2 size={15} /></button>
                  </div>
                </div>
                <div className="history-details">
                  <p className="history-prompt" title={record.prompt}><strong>Instruction:</strong> {record.prompt}</p>
                  <div className="history-meta">
                    <span>{record.originalImage ? "Edited Photo" : "Text to Image"}</span>
                    <span>{new Date(record.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

// ─── Protected wrapper ────────────────────────────────────────────────────────
const ADMIN_EMAIL_CLIENT = import.meta.env.VITE_ADMIN_EMAIL || "admin@generatekro.ai";

function ProtectedApp() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [payModal, setPayModal] = useState(null);
  const [showSuggestion, setShowSuggestion] = useState(false);

  // Admin route — only accessible with admin JWT token
  if (location.pathname === "/admin") return <AdminPage />;

  if (loading) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Sparkles size={32} style={{ color: "#8b5cf6", animation: "spin 1s linear infinite" }} />
    </div>
  );

  // Public home page (when not logged in)
  if (location.pathname === "/" && !user) return <HomePage />;
  if (location.pathname === "/auth" && !user) return <AuthPage />;

  // If not logged in, redirect to auth for studio routes
  if (!user && (location.pathname === "/studio" || location.pathname === "/video" || location.pathname === "/long-video")) {
    return <AuthPage />;
  }

  return (
    <>
      {showSuggestion && (
        <SuggestionForm onClose={() => setShowSuggestion(false)} />
      )}
      {payModal && (
        <PaymentModal 
          type={payModal} 
          onClose={() => setPayModal(null)} 
          onSuccess={() => setPayModal(null)}
        />
      )}
      <Routes>
        <Route path="/"           element={<ImageGenerator onBuyClick={() => setPayModal("image")} onSuggestionClick={() => setShowSuggestion(true)} />} />
        <Route path="/auth"       element={<AuthPage />} />
        <Route path="/studio"     element={<ImageGenerator onBuyClick={() => setPayModal("image")} onSuggestionClick={() => setShowSuggestion(true)} />} />
        <Route path="/video"      element={<VideoGenerator onBuyClick={() => setPayModal("video")} onSuggestionClick={() => setShowSuggestion(true)} />} />
        <Route path="/long-video" element={<LongVideoGenerator onBuyClick={() => setPayModal("video")} onSuggestionClick={() => setShowSuggestion(true)} />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <ProtectedApp />
      </Router>
    </AuthProvider>
  );
}
