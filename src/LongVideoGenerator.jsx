import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Sparkles,
  Film,
  Download,
  RefreshCw,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  CheckCircle,
  XCircle,
  Play,
  History,
  Trash2,
  Clapperboard,
  Layers,
  Mic,
  MicOff,
  Volume2,
  User,
} from "lucide-react";

// ─── Constants ────────────────────────────────────────────────────────────────

const DURATION_OPTIONS = [
  { value: 15, label: "15 sec", clips: 3 },
  { value: 20, label: "20 sec", clips: 4 },
  { value: 30, label: "30 sec", clips: 5 },
];

const VOICE_GENDERS = [
  { value: "FEMALE",  label: "Female",  desc: "Aoede — warm female voice"   },
  { value: "MALE",    label: "Male",    desc: "Charon — clear male voice"    },
  { value: "NEUTRAL", label: "Neutral", desc: "Kore — soft neutral voice"    },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatTime = (ms) => {
  if (!ms) return "—";
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${s % 60}s`;
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function CollapsibleSection({ title, icon, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="lv-collapsible">
      <button type="button" className="lv-collapsible-header" onClick={() => setOpen((o) => !o)}>
        <span className="lv-collapsible-title">{icon}{title}</span>
        {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
      </button>
      {open && <div className="lv-collapsible-body">{children}</div>}
    </div>
  );
}

function ProgressBar({ percent }) {
  return (
    <div className="lv-progress-track">
      <div className="lv-progress-fill" style={{ width: `${Math.min(100, Math.max(0, percent))}%` }} />
    </div>
  );
}

function LogConsole({ logs }) {
  const bottomRef = useRef(null);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [logs]);
  return (
    <div className="lv-log-console">
      {logs.map((log, i) => (
        <div key={i} className={`lv-log-line lv-log-${log.type}`}>
          <span className="lv-log-time">{log.time}</span>
          <span>{log.message}</span>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}

function SceneCard({ scene, index, withVoice }) {
  return (
    <div className="lv-scene-card">
      <div className="lv-scene-badge">Scene {index + 1}</div>
      <p className="lv-scene-desc">{scene.description}</p>
      {scene.camera && (
        <p className="lv-scene-meta"><strong>Camera:</strong> {scene.camera}</p>
      )}
      {scene.transition && (
        <p className="lv-scene-meta"><strong>Transition:</strong> {scene.transition}</p>
      )}
      {withVoice && scene.narrationScript && (
        <div className="lv-narration-box">
          <span className="lv-narration-label"><Volume2 size={11} /> Narration</span>
          <p className="lv-narration-text">"{scene.narrationScript}"</p>
        </div>
      )}
    </div>
  );
}

function EnhancedPromptCard({ scene, index }) {
  return (
    <div className="lv-prompt-card">
      <span className="lv-prompt-badge">Scene {index + 1}</span>
      <p className="lv-prompt-text">{scene.enhancedPrompt}</p>
    </div>
  );
}

function HistoryCard({ record, onDownload }) {
  return (
    <div className="lv-history-card glass-panel">
      <video
        className="lv-history-thumb"
        src={record.finalVideoPath}
        muted
        preload="metadata"
        onMouseEnter={(e) => e.target.play()}
        onMouseLeave={(e) => { e.target.pause(); e.target.currentTime = 0; }}
      />
      <div className="lv-history-info">
        <p className="lv-history-prompt" title={record.prompt}>{record.prompt}</p>
        <div className="lv-history-meta-row">
          <span>
            {record.durationSeconds}s · {record.clipCount} scenes
            {record.withVoice && (
              <span className="lv-voice-badge-small"><Mic size={10} /> Voice</span>
            )}
          </span>
          <span>{new Date(record.createdAt).toLocaleDateString()}</span>
        </div>
        <button
          type="button"
          className="action-btn"
          style={{ marginTop: "0.75rem" }}
          onClick={() => onDownload(record.finalVideoPath)}
        >
          <Download size={14} /> Download
        </button>
      </div>
    </div>
  );
}

// ─── Voice Toggle Card ────────────────────────────────────────────────────────

function VoiceToggleCard({ withVoice, voiceGender, onToggle, onGenderChange, disabled }) {
  return (
    <div className={`lv-voice-card ${withVoice ? "active" : ""}`}>
      {/* Toggle header */}
      <div className="lv-voice-header">
        <div className="lv-voice-header-left">
          <div className={`lv-voice-icon-wrap ${withVoice ? "on" : "off"}`}>
            {withVoice ? <Mic size={18} /> : <MicOff size={18} />}
          </div>
          <div>
            <p className="lv-voice-title">AI Voice Narration</p>
            <p className="lv-voice-subtitle">
              {withVoice
                ? "Real neural voice will narrate each scene"
                : "Video will be silent (ambient sound only)"}
            </p>
          </div>
        </div>
        {/* Toggle switch */}
        <button
          type="button"
          className={`lv-toggle ${withVoice ? "on" : "off"}`}
          onClick={() => !disabled && onToggle(!withVoice)}
          disabled={disabled}
          aria-label="Toggle voice narration"
        >
          <span className="lv-toggle-thumb" />
        </button>
      </div>

      {/* Gender selector — only visible when voice is ON */}
      {withVoice && (
        <div className="lv-voice-gender-grid">
          {VOICE_GENDERS.map((g) => (
            <label
              key={g.value}
              className={`lv-voice-gender-card ${voiceGender === g.value ? "selected" : ""}`}
            >
              <input
                type="radio"
                name="voiceGender"
                value={g.value}
                checked={voiceGender === g.value}
                onChange={() => !disabled && onGenderChange(g.value)}
                disabled={disabled}
                style={{ display: "none" }}
              />
              <User size={14} />
              <span className="lv-voice-gender-label">{g.label}</span>
              <span className="lv-voice-gender-desc">{g.desc}</span>
            </label>
          ))}
        </div>
      )}

      {/* Info note */}
      {withVoice && (
        <p className="lv-voice-note">
          <Sparkles size={11} /> Gemini writes a scene narration script · Google Neural2 TTS speaks it · FFmpeg syncs to video
        </p>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function LongVideoGenerator() {
  const [prompt, setPrompt]               = useState("");
  const [duration, setDuration]           = useState(15);
  const [withVoice, setWithVoice]         = useState(false);
  const [voiceGender, setVoiceGender]     = useState("FEMALE");
  const [status, setStatus]               = useState("idle"); // idle | running | done | error
  const [progress, setProgress]           = useState(0);
  const [currentMessage, setCurrentMessage] = useState("");
  const [logs, setLogs]                   = useState([]);
  const [scenes, setScenes]               = useState([]);
  const [finalVideo, setFinalVideo]       = useState(null);
  const [errorMsg, setErrorMsg]           = useState("");
  const [history, setHistory]             = useState([]);
  const [toast, setToast]                 = useState("");
  const videoRef = useRef(null);

  // ── History ─────────────────────────────────────────────────────────────────
  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch("/api/long-video/history");
      if (res.ok) setHistory(await res.json());
    } catch (_) {}
  }, []);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  // ── Toast auto-dismiss ───────────────────────────────────────────────────────
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  // ── Log helper ───────────────────────────────────────────────────────────────
  const addLog = useCallback((message, type = "info") => {
    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    });
    setLogs((prev) => [...prev, { message, type, time }]);
  }, []);

  // ── Submit ───────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) { setToast("Please enter a story prompt."); return; }

    setStatus("running");
    setProgress(0);
    setCurrentMessage("Starting generation…");
    setLogs([]);
    setScenes([]);
    setFinalVideo(null);
    setErrorMsg("");

    addLog(`Generation started${withVoice ? ` with ${voiceGender.toLowerCase()} voice narration` : " (silent)"}`, "info");

    try {
      const res = await fetch("/api/long-video/generate", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt:          prompt.trim(),
          durationSeconds: duration,
          withVoice,
          voiceGender,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(err.error || `Server error ${res.status}`);
      }

      // Consume SSE stream via ReadableStream (works through Vite proxy)
      const reader  = res.body.getReader();
      const decoder = new TextDecoder();
      let   buffer  = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop();

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          let event;
          try { event = JSON.parse(line.slice(6)); } catch { continue; }

          if (event.type === "progress") {
            setProgress(event.percent);
            setCurrentMessage(event.message);
            addLog(event.message, "info");
          } else if (event.type === "complete") {
            const rec = event.record;
            setScenes(rec.scenes ?? []);
            setFinalVideo({
              path:             rec.finalVideoPath,
              generationTimeMs: rec.generationTimeMs,
              durationSeconds:  rec.durationSeconds,
              withVoice:        rec.withVoice,
              voiceGender:      rec.voiceGender,
            });
            setProgress(100);
            setCurrentMessage("Done! Your video is ready.");
            addLog(
              withVoice
                ? "✓ Video with AI voice narration complete!"
                : "✓ Generation complete!",
              "success"
            );
            setStatus("done");
            fetchHistory();
          } else if (event.type === "error") {
            throw new Error(event.message);
          }
        }
      }
    } catch (err) {
      const msg = err.message || "An unexpected error occurred.";
      setErrorMsg(msg);
      addLog(`✗ Error: ${msg}`, "error");
      setStatus("error");
    }
  };

  // ── Download ──────────────────────────────────────────────────────────────────
  const handleDownload = (videoPath) => {
    const a = document.createElement("a");
    a.href     = videoPath;
    a.download = `aura-long-video-${Date.now()}.mp4`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // ── Clear History ──────────────────────────────────────────────────────────────
  const handleClearHistory = async () => {
    if (!window.confirm("Clear all long video history?")) return;
    try {
      await fetch("/api/long-video/history", { method: "DELETE" });
      setHistory([]);
    } catch (_) { setToast("Failed to clear history."); }
  };

  const isRunning = status === "running";
  const isDone    = status === "done";
  const isError   = status === "error";

  return (
    <div className="app-container">
      {/* Toast */}
      {(toast || isError) && (
        <div className="status-toast">
          <AlertCircle size={20} />
          <span>{toast || errorMsg}</span>
        </div>
      )}

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <header>
        <div className="brand-section">
          <h1 className="brand-title">
            <Sparkles className="spinner" size={28} style={{ color: "#8b5cf6" }} />
            AURA
          </h1>
          <span className="brand-subtitle">Long Video AI Studio</span>
        </div>
        <div className="header-actions">
          <span
            className="mode-tag glass-panel"
            style={{ padding: "0.5rem 1rem", fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.5rem" }}
          >
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981", display: "inline-block" }} />
            Veo 2.0 · Story Mode{withVoice ? " · Voice ON" : ""}
          </span>
        </div>
      </header>

      {/* ── Main Grid ────────────────────────────────────────────────────────── */}
      <div className="lv-layout">

        {/* LEFT — Controls ──────────────────────────────────────────────────── */}
        <div className="lv-left">

          {/* Input Card */}
          <section className="glass-panel lv-input-card">
            <h2 className="section-title">
              <Clapperboard size={20} style={{ color: "#8b5cf6" }} /> Story Prompt
            </h2>

            <form onSubmit={handleSubmit}>
              {/* Prompt textarea */}
              <div className="form-group">
                <label className="form-label">Describe your cinematic story</label>
                <textarea
                  className="text-input lv-textarea"
                  placeholder="e.g. A young astronaut wakes up on a distant planet, explores a glowing alien forest, discovers ancient ruins, and watches twin suns set on the horizon."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  disabled={isRunning}
                  maxLength={2000}
                />
                <div className="lv-char-count">{prompt.length} / 2000</div>
              </div>

              {/* Duration selector */}
              <div className="form-group">
                <label className="form-label">Target Duration</label>
                <div className="lv-duration-grid">
                  {DURATION_OPTIONS.map((opt) => (
                    <label
                      key={opt.value}
                      className={`lv-duration-card ${duration === opt.value ? "selected" : ""}`}
                    >
                      <input
                        type="radio"
                        name="duration"
                        value={opt.value}
                        checked={duration === opt.value}
                        onChange={() => setDuration(opt.value)}
                        disabled={isRunning}
                        style={{ display: "none" }}
                      />
                      <span className="lv-duration-label">{opt.label}</span>
                      <span className="lv-duration-sub">{opt.clips} clips</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Voice toggle card */}
              <div className="form-group">
                <VoiceToggleCard
                  withVoice={withVoice}
                  voiceGender={voiceGender}
                  onToggle={setWithVoice}
                  onGenderChange={setVoiceGender}
                  disabled={isRunning}
                />
              </div>

              {/* Generate button */}
              <button type="submit" className="generate-btn" disabled={isRunning}>
                {isRunning ? (
                  <><RefreshCw className="spinner" size={20} /> Generating…</>
                ) : (
                  <>
                    {withVoice ? <Mic size={20} /> : <Film size={20} />}
                    Generate {withVoice ? "Video + Voice" : "Long Video"}
                  </>
                )}
              </button>

              {isRunning && (
                <button
                  type="button"
                  className="lv-cancel-btn"
                  onClick={() => { setStatus("idle"); addLog("Cancelled by user.", "warn"); }}
                >
                  Cancel
                </button>
              )}
            </form>
          </section>

          {/* Status Card */}
          {status !== "idle" && (
            <section className="glass-panel lv-status-card">
              <div className="lv-status-header">
                <h2 className="section-title" style={{ marginBottom: 0 }}>
                  {isRunning && <RefreshCw size={18} className="spinner" style={{ color: "#8b5cf6" }} />}
                  {isDone    && <CheckCircle size={18} style={{ color: "#10b981" }} />}
                  {isError   && <XCircle size={18} style={{ color: "#ef4444" }} />}
                  &nbsp;Generation Status
                </h2>
                <span className="lv-pct-badge">{progress}%</span>
              </div>

              <ProgressBar percent={progress} />
              <p className="lv-status-message">{currentMessage}</p>

              {isRunning && (
                <div className="lv-eta">
                  <Clock size={13} />
                  {withVoice
                    ? "Generating voice + video per scene (~2–4 min each)"
                    : "Veo clips take ~2–3 min each · please wait"}
                </div>
              )}

              <CollapsibleSection
                title="Generation Log"
                icon={<Layers size={14} style={{ color: "#8b5cf6" }} />}
                defaultOpen
              >
                <LogConsole logs={logs} />
              </CollapsibleSection>
            </section>
          )}
        </div>

        {/* RIGHT — Output ───────────────────────────────────────────────────── */}
        <div className="lv-right">

          {/* Idle placeholder */}
          {status === "idle" && (
            <section className="glass-panel lv-output-placeholder">
              <Film className="sparkle-icon-large" />
              <div>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                  AURA Long Video Output
                </h3>
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", maxWidth: 340, margin: "0 auto" }}>
                  Enter a prompt, pick a duration, optionally enable AI voice narration, then generate your full cinematic video.
                </p>
              </div>
            </section>
          )}

          {/* Generating animation */}
          {isRunning && (
            <section className="glass-panel lv-output-placeholder">
              <div className="lv-generating-animation">
                <div className="lv-gen-bar" style={{ animationDelay: "0s" }} />
                <div className="lv-gen-bar" style={{ animationDelay: "0.2s" }} />
                <div className="lv-gen-bar" style={{ animationDelay: "0.4s" }} />
                <div className="lv-gen-bar" style={{ animationDelay: "0.6s" }} />
              </div>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginTop: "1.5rem" }}>
                {currentMessage || "Generating your video…"}
              </p>
              {withVoice && (
                <div className="lv-voice-running-badge">
                  <Mic size={13} /> Voice narration enabled
                </div>
              )}
            </section>
          )}

          {/* Final result */}
          {isDone && finalVideo && (
            <section className="glass-panel lv-result-card">
              {/* Voice badge */}
              {finalVideo.withVoice && (
                <div className="lv-voice-result-badge">
                  <Volume2 size={14} />
                  {finalVideo.voiceGender?.charAt(0) + finalVideo.voiceGender?.slice(1).toLowerCase()} Neural2 Voice · Real AI Narration
                </div>
              )}

              {/* Video player */}
              <div className="lv-video-wrapper">
                <video
                  ref={videoRef}
                  className="lv-video-player"
                  src={finalVideo.path}
                  controls
                  autoPlay
                />
              </div>

              {/* Meta strip */}
              <div className="lv-result-meta">
                <span><Film size={13} /> {finalVideo.durationSeconds}s · {scenes.length} scenes</span>
                <span><Clock size={13} /> Generated in {formatTime(finalVideo.generationTimeMs)}</span>
                {finalVideo.withVoice && (
                  <span><Mic size={13} /> AI Voice Narration</span>
                )}
              </div>

              {/* Action buttons */}
              <div className="result-actions">
                <button
                  type="button"
                  className="action-btn"
                  onClick={() => handleDownload(finalVideo.path)}
                >
                  <Download size={17} /> Download MP4
                </button>
                <button
                  type="button"
                  className="action-btn"
                  style={{ opacity: 0.45, cursor: "not-allowed" }}
                  disabled
                  title="Share — coming soon"
                >
                  <Play size={17} /> Share (soon)
                </button>
              </div>

              {/* Collapsible: Generated Story (with narration if voice) */}
              {scenes.length > 0 && (
                <CollapsibleSection
                  title={finalVideo.withVoice ? "Story & Narration Scripts" : "Generated Story"}
                  icon={<Sparkles size={14} style={{ color: "#8b5cf6" }} />}
                >
                  <div className="lv-scenes-list">
                    {scenes.map((s, i) => (
                      <SceneCard key={i} scene={s} index={i} withVoice={finalVideo.withVoice} />
                    ))}
                  </div>
                </CollapsibleSection>
              )}

              {/* Collapsible: Enhanced Scene Prompts */}
              {scenes.length > 0 && (
                <CollapsibleSection
                  title="Scene Prompts (sent to Veo)"
                  icon={<Layers size={14} style={{ color: "#8b5cf6" }} />}
                >
                  <div className="lv-scenes-list">
                    {scenes.map((s, i) => (
                      <EnhancedPromptCard key={i} scene={s} index={i} />
                    ))}
                  </div>
                </CollapsibleSection>
              )}
            </section>
          )}

          {/* Error state */}
          {isError && (
            <section className="glass-panel lv-output-placeholder lv-error-state">
              <XCircle size={48} style={{ color: "#ef4444", opacity: 0.7 }} />
              <p style={{ color: "#ef4444", fontWeight: 600 }}>Generation Failed</p>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", maxWidth: 340 }}>
                {errorMsg}
              </p>
              <button
                type="button"
                className="generate-btn"
                style={{ marginTop: "1.5rem", maxWidth: 200 }}
                onClick={() => setStatus("idle")}
              >
                Try Again
              </button>
            </section>
          )}
        </div>
      </div>

      {/* ── History ──────────────────────────────────────────────────────────── */}
      <section className="history-section">
        <div className="history-header">
          <h2 className="section-title" style={{ marginBottom: 0 }}>
            <History size={22} style={{ color: "#8b5cf6" }} /> Long Video Archive
          </h2>
          {history.length > 0 && (
            <button className="clear-btn" onClick={handleClearHistory}>
              <Trash2 size={15} /> Clear Archive
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="history-empty">
            <Film size={36} style={{ color: "rgba(255,255,255,0.1)", marginBottom: "0.5rem" }} />
            <h4 style={{ fontSize: "1rem", fontWeight: 500 }}>No videos yet</h4>
            <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", maxWidth: 260 }}>
              Generated long videos will appear here for re-download.
            </p>
          </div>
        ) : (
          <div className="lv-history-grid">
            {history.map((rec) => (
              <HistoryCard key={rec._id} record={rec} onDownload={handleDownload} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
