import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import {
  Sparkles, Users, Image as ImageIcon, Film, Video, Trash2,
  Settings, LogOut, AlertCircle, CheckCircle, RefreshCw, Eye,
  BarChart2, X, MessageSquare, Send, Clock,
} from "lucide-react";
import getApiUrl from "./utils/api.js";

const adminHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
  "Content-Type": "application/json"
});

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="adm-stat-card glass-panel">
      <div className="adm-stat-icon" style={{ background: `${color}22`, color }}><Icon size={22} /></div>
      <div>
        <div className="adm-stat-value">{value ?? "—"}</div>
        <div className="adm-stat-label">{label}</div>
      </div>
    </div>
  );
}

// ── Content Modal ─────────────────────────────────────────────────────────────
function ContentModal({ userId, userName, token, onClose, onDeleted }) {
  const [data,     setData]     = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [tab,      setTab]      = useState("images");
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    fetch(getApiUrl(`api/admin/user/${userId}/content`), { headers: adminHeaders(token) })
      .then(r => r.json()).then(setData).finally(() => setLoading(false));
  }, [userId, token]);

  const handleDelete = async (type, id) => {
    if (!window.confirm("Delete this item and remove from Cloudinary?")) return;
    setDeleting(id);
    try {
      const res = await fetch(getApiUrl(`api/admin/content/${type}/${id}`), { method: "DELETE", headers: adminHeaders(token) });
      if (!res.ok) throw new Error("Delete failed");
      setData(prev => ({
        ...prev,
        images:     type === "image"     ? prev.images.filter(i => i._id !== id)     : prev.images,
        videos:     type === "video"     ? prev.videos.filter(v => v._id !== id)     : prev.videos,
        longVideos: type === "longvideo" ? prev.longVideos.filter(l => l._id !== id) : prev.longVideos,
      }));
      onDeleted();
    } catch (e) { alert(e.message); }
    finally { setDeleting(null); }
  };

  const tabs = [
    { key: "images",     label: "Images",     count: data?.images?.length },
    { key: "videos",     label: "Videos",     count: data?.videos?.length },
    { key: "longVideos", label: "Long Videos", count: data?.longVideos?.length },
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="adm-content-modal glass-panel" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title"><Eye size={18} /> {userName}'s Content</h3>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="adm-content-tabs">
          {tabs.map(t => (
            <button key={t.key} className={`adm-content-tab ${tab === t.key ? "active" : ""}`} onClick={() => setTab(t.key)}>
              {t.label} {t.count != null && <span className="adm-tab-count">{t.count}</span>}
            </button>
          ))}
        </div>
        <div className="adm-content-body">
          {loading && <div className="adm-loading"><RefreshCw size={20} className="spinner" /> Loading…</div>}
          {!loading && tab === "images" && (
            <div className="adm-media-grid">
              {data?.images?.length === 0 && <p className="adm-empty">No images yet.</p>}
              {data?.images?.map(img => (
                <div key={img._id} className="adm-media-card">
                  <img src={img.generatedImage} alt="generated" className="adm-media-thumb" />
                  <div className="adm-media-info">
                    <p className="adm-media-prompt" title={img.prompt}>{img.prompt}</p>
                    <span className="adm-media-date">{new Date(img.createdAt).toLocaleDateString()}</span>
                  </div>
                  <button className="adm-delete-btn" onClick={() => handleDelete("image", img._id)} disabled={deleting === img._id}>
                    {deleting === img._id ? <RefreshCw size={13} className="spinner" /> : <Trash2 size={13} />}
                  </button>
                </div>
              ))}
            </div>
          )}
          {!loading && tab === "videos" && (
            <div className="adm-media-grid">
              {data?.videos?.length === 0 && <p className="adm-empty">No videos yet.</p>}
              {data?.videos?.map(vid => (
                <div key={vid._id} className="adm-media-card">
                  <video src={vid.generatedVideo} className="adm-media-thumb" muted preload="metadata" onMouseEnter={e => e.target.play()} onMouseLeave={e => { e.target.pause(); e.target.currentTime = 0; }} />
                  <div className="adm-media-info">
                    <p className="adm-media-prompt" title={vid.prompt}>{vid.prompt}</p>
                    <span className="adm-media-date">{new Date(vid.createdAt).toLocaleDateString()}</span>
                  </div>
                  <button className="adm-delete-btn" onClick={() => handleDelete("video", vid._id)} disabled={deleting === vid._id}>
                    {deleting === vid._id ? <RefreshCw size={13} className="spinner" /> : <Trash2 size={13} />}
                  </button>
                </div>
              ))}
            </div>
          )}
          {!loading && tab === "longVideos" && (
            <div className="adm-media-grid">
              {data?.longVideos?.length === 0 && <p className="adm-empty">No long videos yet.</p>}
              {data?.longVideos?.map(lv => (
                <div key={lv._id} className="adm-media-card">
                  <video src={lv.finalVideoPath} className="adm-media-thumb" muted preload="metadata" onMouseEnter={e => e.target.play()} onMouseLeave={e => { e.target.pause(); e.target.currentTime = 0; }} />
                  <div className="adm-media-info">
                    <p className="adm-media-prompt" title={lv.prompt}>{lv.prompt}</p>
                    <span className="adm-media-date">{lv.durationSeconds}s · {new Date(lv.createdAt).toLocaleDateString()}</span>
                  </div>
                  <button className="adm-delete-btn" onClick={() => handleDelete("longvideo", lv._id)} disabled={deleting === lv._id}>
                    {deleting === lv._id ? <RefreshCw size={13} className="spinner" /> : <Trash2 size={13} />}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Settings Panel ────────────────────────────────────────────────────────────
function SettingsPanel({ settings, token, onSaved }) {
  const [form,    setForm]    = useState(settings);
  const [saving,  setSaving]  = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => { setForm(settings); }, [settings]);

  const field = (key, label, hint) => (
    <div className="adm-settings-field">
      <label className="adm-settings-label">{label}</label>
      {hint && <span className="adm-settings-hint">{hint}</span>}
      <input
        type="number" min="0"
        className="adm-settings-input"
        value={form[key] ?? ""}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
      />
    </div>
  );

  const handleSave = async () => {
    setSaving(true); setSuccess(false);
    try {
      const res = await fetch(getApiUrl("api/admin/settings"), {
        method: "PUT", headers: adminHeaders(token), body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Save failed");
      const updated = await res.json();
      onSaved(updated);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (e) { alert(e.message); }
    finally { setSaving(false); }
  };

  return (
    <div className="adm-settings-panel glass-panel">
      <h3 className="adm-section-title"><Settings size={18} /> Pricing &amp; Quota Settings</h3>
      <p className="adm-settings-desc">Changes take effect immediately for all new generations.</p>
      <div className="adm-settings-grid">
        <div className="adm-settings-group">
          <div className="adm-settings-group-title">Free Tier Limits</div>
          {field("freeImages", "Free Images per User", "Lifetime free image generations")}
          {field("freeVideos", "Free Videos per User", "Lifetime free video generations")}
        </div>
        <div className="adm-settings-group">
          <div className="adm-settings-group-title">Image Pack</div>
          {field("imagePack_price",   "Price (paise)", "₹1 = 100 paise · e.g. 500 = ₹5")}
          {field("imagePack_credits", "Credits Given", "Images user gets per purchase")}
        </div>
        <div className="adm-settings-group">
          <div className="adm-settings-group-title">Video Pack</div>
          {field("videoPack_price",   "Price (paise)", "e.g. 2000 = ₹20")}
          {field("videoPack_credits", "Credits Given", "Videos user gets per purchase")}
        </div>
      </div>
      <div className="adm-settings-footer">
        <div className="adm-settings-preview">
          <span>Image Pack: ₹{((form.imagePack_price || 0) / 100).toFixed(0)} → {form.imagePack_credits} images</span>
          <span>Video Pack: ₹{((form.videoPack_price || 0) / 100).toFixed(0)} → {form.videoPack_credits} videos</span>
          <span>Free: {form.freeImages} img + {form.freeVideos} vid</span>
        </div>
        <button className="adm-save-btn" onClick={handleSave} disabled={saving}>
          {saving ? <><RefreshCw size={15} className="spinner" /> Saving…</> : success ? <><CheckCircle size={15} /> Saved!</> : "Save Settings"}
        </button>
      </div>
    </div>
  );
}

// ── Main Admin Page ───────────────────────────────────────────────────────────
export default function AdminPage() {
  const navigate = useNavigate();
  const { user, token, logout: authLogout } = useAuth();
  
  const [stats,     setStats]     = useState(null);
  const [users,     setUsers]     = useState([]);
  const [settings,  setSettings]  = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [activeTab, setActiveTab] = useState("users");
  const [viewUser,  setViewUser]  = useState(null);
  const [deleting,  setDeleting]  = useState(null);
  const [toast,     setToast]     = useState("");
  const [responding, setResponding] = useState(null);
  const [responseText, setResponseText] = useState("");

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3500); };

  // Check if user is admin
  useEffect(() => {
    if (user && user.role !== "admin") {
      navigate("/"); // Redirect non-admin users
    }
  }, [user, navigate]);

  const loadAll = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [sRes, uRes, stRes, sugRes] = await Promise.all([
        fetch(getApiUrl("api/admin/settings"), { headers: adminHeaders(token) }),
        fetch(getApiUrl("api/admin/users"),    { headers: adminHeaders(token) }),
        fetch(getApiUrl("api/admin/stats"),    { headers: adminHeaders(token) }),
        fetch(getApiUrl("api/admin/suggestions"), { headers: adminHeaders(token) }),
      ]);
      if (sRes.ok)  setSettings(await sRes.json());
      if (uRes.ok)  setUsers(await uRes.json());
      if (stRes.ok) setStats(await stRes.json());
      if (sugRes.ok) setSuggestions(await sugRes.json());
    } finally { setLoading(false); }
  }, [token]);

  useEffect(() => { if (user && user.role === "admin") loadAll(); }, [user, loadAll]);

  const handleLogout = () => {
    authLogout();
    navigate("/auth");
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Delete user "${userName}" and ALL their content from Cloudinary + DB?`)) return;
    setDeleting(userId);
    try {
      const res = await fetch(getApiUrl(`api/admin/user/${userId}`), { method: "DELETE", headers: adminHeaders(token) });
      if (!res.ok) throw new Error("Delete failed");
      setUsers(prev => prev.filter(u => u._id !== userId));
      showToast(`User "${userName}" deleted successfully.`);
      loadAll();
    } catch (e) { showToast("Error: " + e.message); }
    finally { setDeleting(null); }
  };

  // Show loading if not authenticated yet
  if (!user || user.role !== "admin") {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Sparkles size={32} style={{ color: "#8b5cf6", animation: "spin 1s linear infinite" }} />
      </div>
    );
  }

  // ── Admin Dashboard ─────────────────────────────────────────────────────────
  return (
    <div className="adm-page">
      {toast && <div className="status-toast"><CheckCircle size={18} /><span>{toast}</span></div>}
      {viewUser && (
        <ContentModal
          userId={viewUser._id}
          userName={viewUser.name}
          token={token}
          onClose={() => setViewUser(null)}
          onDeleted={loadAll}
        />
      )}

      <div className="adm-header">
        <div className="adm-brand">
          <Sparkles size={22} style={{ color: "#8b5cf6" }} />
          <span className="adm-brand-name">GenerateKro Admin</span>
        </div>
        <div className="adm-header-right">
          <div className="adm-nav-links">
            <button onClick={() => navigate("/studio")} className="adm-nav-link">
              <ImageIcon size={14} /> Images
            </button>
            <button onClick={() => navigate("/video")} className="adm-nav-link">
              <Video size={14} /> Videos
            </button>
            <button onClick={() => navigate("/long-video")} className="adm-nav-link">
              <Film size={14} /> Long Videos
            </button>
          </div>
          <button className="adm-refresh-btn" onClick={loadAll} disabled={loading}>
            <RefreshCw size={15} className={loading ? "spinner" : ""} /> Refresh
          </button>
          <button className="adm-logout-btn" onClick={handleLogout}>
            <LogOut size={15} /> Sign Out
          </button>
          <button onClick={() => navigate("/")} className="adm-back-btn">← Back to App</button>
        </div>
      </div>

      <div className="adm-body">
        <div className="adm-stats-row">
          <StatCard icon={Users}     label="Total Users"      value={stats?.totalUsers}      color="#8b5cf6" />
          <StatCard icon={ImageIcon} label="Images Generated" value={stats?.totalImages}     color="#ec4899" />
          <StatCard icon={Video}     label="Short Videos"     value={stats?.totalVideos}     color="#06b6d4" />
          <StatCard icon={Film}      label="Long Videos"      value={stats?.totalLongVideos} color="#10b981" />
        </div>

        <div className="adm-tabs">
          <button className={`adm-tab ${activeTab === "users"    ? "active" : ""}`} onClick={() => setActiveTab("users")}><Users size={15} /> Users</button>
          <button className={`adm-tab ${activeTab === "settings" ? "active" : ""}`} onClick={() => setActiveTab("settings")}><Settings size={15} /> Settings</button>
        </div>

        {activeTab === "users" && (
          <div className="adm-users-section">
            <div className="adm-section-header">
              <h3 className="adm-section-title"><Users size={18} /> Registered Users ({users.length})</h3>
            </div>
            <div className="adm-table-wrap glass-panel">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>User</th><th>Phone</th><th>Usage</th><th>Credits</th><th>Content</th><th>Joined</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 && (
                    <tr><td colSpan={7} className="adm-table-empty">No users registered yet.</td></tr>
                  )}
                  {users.map(u => (
                    <tr key={u._id}>
                      <td>
                        <div className="adm-user-cell">
                          {u.avatar
                            ? <img src={u.avatar} alt={u.name} className="adm-user-avatar" />
                            : <div className="adm-user-avatar-ph">{u.name[0].toUpperCase()}</div>
                          }
                          <div>
                            <div className="adm-user-name">{u.name}</div>
                            <div className="adm-user-email">{u.email}</div>
                            {u.googleId && <span className="adm-badge adm-badge-google">Google</span>}
                          </div>
                        </div>
                      </td>
                      <td className="adm-td-muted">{u.phone || "—"}</td>
                      <td>
                        <div className="adm-usage-cell">
                          <span><ImageIcon size={11} /> {u.imagesUsed} used</span>
                          <span><Film size={11} /> {u.videosUsed} used</span>
                        </div>
                      </td>
                      <td>
                        <div className="adm-usage-cell">
                          <span><ImageIcon size={11} /> {u.imageCredits} img</span>
                          <span><Film size={11} /> {u.videoCredits} vid</span>
                        </div>
                      </td>
                      <td>
                        <div className="adm-usage-cell">
                          <span>{u.imgCount} img</span>
                          <span>{u.vidCount + u.lvCount} vid</span>
                        </div>
                      </td>
                      <td className="adm-td-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div className="adm-action-btns">
                          <button className="adm-view-btn" onClick={() => setViewUser(u)} title="View content">
                            <Eye size={14} />
                          </button>
                          <button
                            className="adm-del-btn"
                            onClick={() => handleDeleteUser(u._id, u.name)}
                            disabled={deleting === u._id}
                            title="Delete user + all content"
                          >
                            {deleting === u._id ? <RefreshCw size={14} className="spinner" /> : <Trash2 size={14} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "settings" && settings && (
          <SettingsPanel settings={settings} token={token} onSaved={(updated) => { setSettings(updated); showToast("Settings saved!"); }} />
        )}
      </div>
    </div>
  );
}
