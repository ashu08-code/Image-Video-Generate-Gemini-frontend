import React, { useState, useEffect } from "react";
import {
  Sparkles, Upload, Video as VideoIcon, Download,
  X, RefreshCw, AlertCircle, Film, Home,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import PaymentModal from "./PaymentModal.jsx";
import QuotaBadge from "./QuotaBadge.jsx";
import UserMenu from "./UserMenu.jsx";
import getApiUrl from "./utils/api.js";

export default function VideoGenerator({ onBuyClick, onSuggestionClick }) {
  const { token, updateUser, user } = useAuth();
  const location = useLocation();

  const [file,         setFile]         = useState(null);
  const [filePreview,  setFilePreview]  = useState(null);
  const [prompt,       setPrompt]       = useState("");
  const [loading,      setLoading]      = useState(false);
  const [result,       setResult]       = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [dragActive,   setDragActive]   = useState(false);
  const [payModal,     setPayModal]     = useState(false);
  const [limits,       setLimits]       = useState({ freeImages: 3, freeVideos: 1 });

  // Calculate remaining quota
  const remainingVideos = user ? Math.max(0, limits.freeVideos - user.videosUsed) + (user.videoCredits || 0) : 0;
  const canGenerate = remainingVideos > 0;

  useEffect(() => {
    // Fetch limits
    fetch(getApiUrl("api/payment/settings")).then(r => r.ok ? r.json() : null).then(d => { if (d) setLimits(d); }).catch(() => {});
  }, []);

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
    if (!file)          { setErrorMessage("Please upload a base photo."); return; }
    
    // Check quota on frontend
    if (!canGenerate) {
      setPayModal(true);
      setErrorMessage("Video quota exhausted. Please purchase more credits.");
      return;
    }
    
    setLoading(true); setResult(null);
    const formData = new FormData();
    formData.append("prompt", prompt);
    formData.append("image",  file);
    try {
      const res  = await fetch(getApiUrl("api/generate-video"), {
        method:  "POST",
        headers: { Authorization: `Bearer ${token}` },
        body:    formData,
      });
      const data = await res.json();
      if (res.status === 402) { 
        setPayModal(true); 
        setErrorMessage(data.error || "Video quota exhausted. Please purchase more credits.");
        return; 
      }
      if (!res.ok) throw new Error(data.error || "Video generation failed.");
      setResult(data.record);
      if (data.user) updateUser(data.user);
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  const downloadVideo = (url, filename = "generatekro-video.mp4") => {
    const a = document.createElement("a"); a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };

  return (
    <div className="app-container">
      {errorMessage && <div className="status-toast"><AlertCircle size={20} /><span>{errorMessage}</span></div>}
      {payModal && <PaymentModal defaultPack="video_pack" onClose={() => setPayModal(false)} />}

      <header>
        <div className="brand-section">
          <h1 className="brand-title"><Sparkles className="spinner" size={28} style={{ color: "#8b5cf6" }} />GenerateKro</h1>
          <span className="brand-subtitle">Image to Video AI Studio</span>
        </div>
        <div className="header-actions">
          <nav className="nav-links">
            <Link to="/studio"     className={`nav-link ${location.pathname === "/studio"      ? "active" : ""}`}><Home  size={16} />Image Generator</Link>
            <Link to="/video"      className={`nav-link ${location.pathname === "/video"      ? "active" : ""}`}><VideoIcon size={16} />Video Generator</Link>
            <Link to="/long-video" className={`nav-link ${location.pathname === "/long-video" ? "active" : ""}`}><Film  size={16} />Long Video</Link>
          </nav>
          <QuotaBadge onBuyClick={onBuyClick || (() => setPayModal(true))} />
          <UserMenu onBuyClick={onBuyClick || (() => setPayModal(true))} onSuggestionClick={onSuggestionClick} />
        </div>
      </header>

      <div className="workspace-grid">
        <section className="control-panel glass-panel">
          <h2 className="section-title"><Film size={20} style={{ color: "#8b5cf6" }} /> Video Studio Controls</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group upload-container">
              <label className="form-label">Base Image for Video</label>
              {!filePreview ? (
                <div className={`dropzone ${dragActive ? "active" : ""}`} onDragEnter={handleDrag} onDragOver={handleDrag} onDragLeave={handleDrag} onDrop={handleDrop} onClick={() => document.getElementById("vg-file-upload").click()}>
                  <input id="vg-file-upload" type="file" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])} accept="image/*" />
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
            <div className="form-group">
              <label className="form-label">Video Motion Instructions</label>
              <textarea className="text-input" placeholder="e.g. 'Make the person walk slowly towards the camera with a gentle smile…'" value={prompt} onChange={(e) => setPrompt(e.target.value)} maxLength={5000} />
            </div>
            <button type="submit" className="generate-btn" disabled={loading || !canGenerate}>
              {loading ? <><RefreshCw className="spinner" size={20} />Generating Video…</> : !canGenerate ? <>⚠️ Quota Exhausted - Buy Credits</> : <><VideoIcon size={20} />Generate Video</>}
            </button>
            {!canGenerate && (
              <div style={{ marginTop: "0.75rem", padding: "0.75rem", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: "10px", fontSize: "0.85rem", color: "#ef4444", textAlign: "center" }}>
                🚫 You've used all your video credits. <button onClick={() => setPayModal(true)} style={{ background: "none", border: "none", color: "var(--accent-purple)", textDecoration: "underline", cursor: "pointer", fontWeight: 600 }}>Buy more credits</button> to continue.
              </div>
            )}
          </form>
        </section>

        <section className="preview-studio glass-panel">
          {!loading && !result && (
            <div className="studio-placeholder">
              <VideoIcon className="sparkle-icon-large" />
              <div>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 600, marginBottom: "0.25rem" }}>GenerateKro Video Output</h3>
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", maxWidth: "320px", margin: "0 auto" }}>Upload an image and describe the desired motion.</p>
              </div>
            </div>
          )}
          {loading && <div className="loading-skeleton"><div className="skeleton-media" /><div className="skeleton-text" /><div className="skeleton-text short" /></div>}
          {!loading && result && (
            <div className="result-container">
              <div className="comparison-layout split">
                <div className="media-card">
                  <span className="media-tag">Original Image</span>
                  <div className="image-frame"><img src={result.originalImage} alt="Original" /></div>
                </div>
                <div className="media-card">
                  <span className="media-tag">Generated Video</span>
                  <div className="image-frame" style={{ border: "1px solid rgba(139,92,246,0.3)", boxShadow: "0 0 25px rgba(139,92,246,0.15)" }}>
                    <video controls autoPlay loop style={{ width: "100%", height: "100%", objectFit: "contain" }}>
                      <source src={result.generatedVideo} type="video/mp4" />
                    </video>
                  </div>
                </div>
              </div>
              <div className="refined-prompt-box">
                <h4><Sparkles size={14} /> AI Video Prompt Enhancement</h4>
                <p>{result.refinedPrompt}</p>
              </div>
              <div className="result-actions">
                <button type="button" className="action-btn" onClick={() => downloadVideo(result.generatedVideo, `generatekro-video-${Date.now()}.mp4`)}>
                  <Download size={18} />Download Video
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
