import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { 
  Sparkles, 
  Upload, 
  Image as ImageIcon, 
  Download, 
  Trash2, 
  X, 
  RefreshCw, 
  AlertCircle,
  History,
  ArrowRight,
  Video,
  Home,
  Film
} from "lucide-react";
import VideoGenerator from "./VideoGenerator.jsx";
import LongVideoGenerator from "./LongVideoGenerator.jsx";

function ImageGenerator() {
  const [mode, setMode] = useState("edit");
  const [prompt, setPrompt] = useState("");
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [dragActive, setDragActive] = useState(false);

  const fetchHistory = async () => {
    try {
      const res = await fetch("/api/history");
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.error("Error fetching history:", err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  const handleFile = (selectedFile) => {
    if (!selectedFile) return;
    if (!selectedFile.type.startsWith("image/")) {
      setErrorMessage("Please upload an image file (PNG, JPG, JPEG).");
      return;
    }
    setFile(selectedFile);
    const reader = new FileReader();
    reader.onloadend = () => {
      setFilePreview(reader.result);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    handleFile(selectedFile);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const removeFile = () => {
    setFile(null);
    setFilePreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setErrorMessage("Please enter a prompt or instruction.");
      return;
    }
    if (mode === "edit" && !file) {
      setErrorMessage("Please upload a base photo to modify.");
      return;
    }

    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append("prompt", prompt);
    if (mode === "edit" && file) {
      formData.append("image", file);
    }

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });

      let data;
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      } else {
        const text = await res.text();
        throw new Error(text || `Server returned error with status: ${res.status}`);
      }

      if (!res.ok) {
        throw new Error(data.error || "Generation failed.");
      }

      setResult(data.record);
      fetchHistory();
    } catch (err) {
      setErrorMessage(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm("Are you sure you want to clear your entire history?")) return;
    try {
      const res = await fetch("/api/history", {
        method: "DELETE",
      });
      if (res.ok) {
        setHistory([]);
        setResult(null);
      } else {
        let errMsg = "Failed to clear history.";
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const data = await res.json();
          errMsg = data.error || errMsg;
        } else {
          errMsg = await res.text() || errMsg;
        }
        throw new Error(errMsg);
      }
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  const handleSelectHistory = (record) => {
    setResult(record);
    setPrompt(record.prompt);
    if (record.originalImage) {
      setMode("edit");
      setFilePreview(record.originalImage);
      setFile(null);
    } else {
      setMode("generate");
      removeFile();
    }
  };

  const downloadImage = (base64Data, filename = "aura-generation.jpg") => {
    const link = document.createElement("a");
    link.href = base64Data;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="app-container">
      {errorMessage && (
        <div className="status-toast">
          <AlertCircle size={20} />
          <span>{errorMessage}</span>
        </div>
      )}

      <header>
        <div className="brand-section">
          <h1 className="brand-title">
            <Sparkles className="spinner" size={28} style={{ color: "#8b5cf6" }} />
            AURA
          </h1>
          <span className="brand-subtitle">Fashion Portrait AI Studio</span>
        </div>
        <div className="header-actions">
          <nav className="nav-links">
            <Link to="/" className="nav-link">
              <Home size={16} />
              Image Generator
            </Link>
            <Link to="/video" className="nav-link">
              <Video size={16} />
              Video Generator
            </Link>
            <Link to="/long-video" className="nav-link">
              <Film size={16} />
              Long Video
            </Link>
          </nav>
          <span className="mode-tag glass-panel" style={{ padding: "0.5rem 1rem", fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#10b981", display: "inline-block" }}></span>
            Active Model: Imagen 3.0
          </span>
        </div>
      </header>

      <div className="workspace-grid">
        <section className="control-panel glass-panel">
          <h2 className="section-title">
            <ImageIcon size={20} style={{ color: "#8b5cf6" }} /> Studio Controls
          </h2>

          <div className="mode-selector">
            <button
              type="button"
              className={`mode-btn ${mode === "edit" ? "active" : ""}`}
              onClick={() => {
                setMode("edit");
                setResult(null);
              }}
            >
              Image Edit
            </button>
            <button
              type="button"
              className={`mode-btn ${mode === "generate" ? "active" : ""}`}
              onClick={() => {
                setMode("generate");
                setResult(null);
              }}
            >
              Text to Image
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === "edit" && (
              <div className="form-group upload-container">
                <label className="form-label">Base Model / Portrait Photo</label>
                {!filePreview ? (
                  <div
                    className={`dropzone ${dragActive ? "active" : ""}`}
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById("file-upload").click()}
                  >
                    <input
                      id="file-upload"
                      type="file"
                      style={{ display: "none" }}
                      onChange={handleFileChange}
                      accept="image/*"
                    />
                    <Upload className="upload-icon" size={32} />
                    <div>
                      <p>Drag and drop or click to upload</p>
                      <span>Supports PNG, JPG, JPEG (max 10MB)</span>
                    </div>
                  </div>
                ) : (
                  <div className="uploaded-preview-card">
                    <img src={filePreview} alt="Base upload preview" />
                    <button type="button" className="remove-upload-btn" onClick={removeFile}>
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">
                {mode === "edit" ? "Modification Instructions" : "Model & Scene Description"}
              </label>
              <div className="textarea-wrapper">
                <textarea
                  className="text-input"
                  placeholder={
                    mode === "edit"
                      ? "Describe the changes: e.g. 'Change her dress to a sleek black leather jacket, background of a sunny high-end hotel lobby'"
                      : "Describe the fashion model: e.g. 'Elegant female model with athletic build in studio setting, high-fashion styling, soft rim lighting'"
                  }
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  maxLength={5000}
                />
              </div>
            </div>

            <button type="submit" className="generate-btn" disabled={loading}>
              {loading ? (
                <>
                  <RefreshCw className="spinner" size={20} />
                  Processing in Studio...
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  {mode === "edit" ? "Render Modifications" : "Generate Model"}
                </>
              )}
            </button>
          </form>
        </section>

        <section className="preview-studio glass-panel">
          {!loading && !result && (
            <div className="studio-placeholder">
              <Sparkles className="sparkle-icon-large" />
              <div>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                  AURA Render Output
                </h3>
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", maxWidth: "320px", margin: "0 auto" }}>
                  Configure your studio controls and render your premium fashion images. Outputs will appear here.
                </p>
              </div>
            </div>
          )}

          {loading && (
            <div className="loading-skeleton">
              <div className="skeleton-media"></div>
              <div className="skeleton-text"></div>
              <div className="skeleton-text short"></div>
            </div>
          )}

          {!loading && result && (
            <div className="result-container">
              <div className={`comparison-layout ${result.originalImage ? "split" : ""}`}>
                {result.originalImage && (
                  <div className="media-card">
                    <span className="media-tag">Original</span>
                    <div className="image-frame">
                      <img src={result.originalImage} alt="Original uploaded file" />
                    </div>
                  </div>
                )}

                <div className="media-card">
                  <span className="media-tag">{result.originalImage ? "Aura Output" : "Generated"}</span>
                  <div className="image-frame" style={{ border: "1px solid rgba(139, 92, 246, 0.3)", boxShadow: "0 0 25px rgba(139, 92, 246, 0.15)" }}>
                    <img src={result.generatedImage} alt="AI Generated Portrait" />
                  </div>
                </div>
              </div>

              <div className="refined-prompt-box">
                <h4>
                  <Sparkles size={14} /> AI Studio Prompt Enhancement
                </h4>
                <p>{result.refinedPrompt}</p>
              </div>

              <div className="result-actions">
                <button
                  type="button"
                  className="action-btn"
                  onClick={() => downloadImage(result.generatedImage, `aura-${Date.now()}.jpg`)}
                >
                  <Download size={18} />
                  Download Image
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <section className="history-section">
        <div className="history-header">
          <h2 className="section-title" style={{ marginBottom: 0 }}>
            <History size={22} style={{ color: "#8b5cf6" }} /> Production Archive
          </h2>
          {history.length > 0 && (
            <button className="clear-btn" onClick={handleClearHistory}>
              <Trash2 size={15} />
              Clear Archive
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="history-empty">
            <ImageIcon size={36} style={{ color: "rgba(255,255,255,0.1)", marginBottom: "0.5rem" }} />
            <h4 style={{ fontSize: "1rem", fontWeight: 500 }}>Archive is Empty</h4>
            <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", maxWidth: "260px" }}>
              Your generated images will be saved in the local MongoDB archive.
            </p>
          </div>
        ) : (
          <div className="history-grid">
            {history.map((record) => (
              <div key={record._id} className="history-card glass-panel">
                <div className="history-image">
                  <img src={record.generatedImage} alt="Generated History Item" />
                  <div className="history-actions">
                    <button
                      className="history-icon-btn"
                      onClick={() => handleSelectHistory(record)}
                      title="Load into Studio"
                    >
                      <ArrowRight size={15} />
                    </button>
                    <button
                      className="history-icon-btn"
                      onClick={() => downloadImage(record.generatedImage, `aura-${record._id}.jpg`)}
                      title="Download"
                    >
                      <Download size={15} />
                    </button>
                  </div>
                </div>
                <div className="history-details">
                  <p className="history-prompt" title={record.prompt}>
                    <strong>Instruction:</strong> {record.prompt}
                  </p>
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

export default function App() {
  return (
    <Router>
      <div className="app-container">
        <Routes>
          <Route path="/" element={<ImageGenerator />} />
          <Route path="/video" element={<VideoGenerator />} />
          <Route path="/long-video" element={<LongVideoGenerator />} />
        </Routes>
      </div>
    </Router>
  );
}
