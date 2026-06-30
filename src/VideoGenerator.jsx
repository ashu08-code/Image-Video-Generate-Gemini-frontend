import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Upload, 
  Video as VideoIcon, 
  Download, 
  Trash2, 
  X, 
  RefreshCw, 
  AlertCircle,
  Film,
  ArrowRight
} from "lucide-react";

export default function VideoGenerator() {
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [dragActive, setDragActive] = useState(false);

  // Handle errors auto-dismiss
  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  // Handle file selection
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

  // Drag and drop handlers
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

  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setErrorMessage("Please enter a prompt or instruction.");
      return;
    }
    if (!file) {
      setErrorMessage("Please upload a base photo to modify.");
      return;
    }

    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append("prompt", prompt);
    formData.append("image", file);

    try {
      const res = await fetch("/api/generate-video", {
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
        throw new Error(data.error || "Video generation failed.");
      }

      setResult(data.record);
    } catch (err) {
      setErrorMessage(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  // Download video helper
  const downloadVideo = (base64Data, filename = "aura-video.mp4") => {
    const link = document.createElement("a");
    link.href = base64Data;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="app-container">
      {/* Toast Notification for Errors */}
      {errorMessage && (
        <div className="status-toast">
          <AlertCircle size={20} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Header */}
      <header>
        <div className="brand-section">
          <h1 className="brand-title">
            <Sparkles className="spinner" size={28} style={{ color: "#8b5cf6" }} />
            AURA
          </h1>
          <span className="brand-subtitle">Image to Video AI Studio</span>
        </div>
        <div className="header-actions">
          <span className="mode-tag glass-panel" style={{ padding: "0.5rem 1rem", fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#10b981", display: "inline-block" }}></span>
            Video Generation Mode
          </span>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="workspace-grid">
        
        {/* Left: Controls Panel */}
        <section className="control-panel glass-panel">
          <h2 className="section-title">
            <Film size={20} style={{ color: "#8b5cf6" }} /> Video Studio Controls
          </h2>

          <form onSubmit={handleSubmit}>
            {/* File Uploader */}
            <div className="form-group upload-container">
              <label className="form-label">Base Image for Video</label>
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

            {/* Prompt Instructions Input */}
            <div className="form-group">
              <label className="form-label">Video Motion Instructions</label>
              <div className="textarea-wrapper">
                <textarea
                  className="text-input"
                  placeholder="Describe the video motion: e.g. 'Make the person walk slowly towards the camera with a gentle smile, camera zooms in gradually, soft lighting changes from warm to cool tones'"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  maxLength={5000}
                />
              </div>
            </div>

            {/* Submit Button */}
            <button type="submit" className="generate-btn" disabled={loading}>
              {loading ? (
                <>
                  <RefreshCw className="spinner" size={20} />
                  Generating Video...
                </>
              ) : (
                <>
                  <VideoIcon size={20} />
                  Generate Video
                </>
              )}
            </button>
          </form>
        </section>

        {/* Right: Live Preview Studio */}
        <section className="preview-studio glass-panel">
          
          {/* Default / Idle State */}
          {!loading && !result && (
            <div className="studio-placeholder">
              <VideoIcon className="sparkle-icon-large" />
              <div>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                  AURA Video Output
                </h3>
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", maxWidth: "320px", margin: "0 auto" }}>
                  Upload an image and describe the desired motion. Your AI-generated video will appear here.
                </p>
              </div>
            </div>
          )}

          {/* Loading / Generating State */}
          {loading && (
            <div className="loading-skeleton">
              <div className="skeleton-media"></div>
              <div className="skeleton-text"></div>
              <div className="skeleton-text short"></div>
            </div>
          )}

          {/* Generated Result State */}
          {!loading && result && (
            <div className="result-container">
              <div className="comparison-layout split">
                
                {/* Original Image Frame */}
                <div className="media-card">
                  <span className="media-tag">Original Image</span>
                  <div className="image-frame">
                    <img src={result.originalImage} alt="Original uploaded file" />
                  </div>
                </div>

                {/* Generated Video Frame */}
                <div className="media-card">
                  <span className="media-tag">Generated Video</span>
                  <div className="image-frame" style={{ border: "1px solid rgba(139, 92, 246, 0.3)", boxShadow: "0 0 25px rgba(139, 92, 246, 0.15)" }}>
                    <video controls autoPlay loop style={{ width: "100%", height: "100%", objectFit: "contain" }}>
                      <source src={result.generatedVideo} type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>
                  </div>
                </div>
              </div>

              {/* Refined Prompts Info Box */}
              <div className="refined-prompt-box">
                <h4>
                  <Sparkles size={14} /> AI Video Prompt Enhancement
                </h4>
                <p>{result.refinedPrompt}</p>
              </div>

              {/* Action Buttons */}
              <div className="result-actions">
                <button
                  type="button"
                  className="action-btn"
                  onClick={() => downloadVideo(result.generatedVideo, `aura-video-${Date.now()}.mp4`)}
                >
                  <Download size={18} />
                  Download Video
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
