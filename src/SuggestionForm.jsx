import React, { useState } from "react";
import { Send, X, CheckCircle, AlertCircle } from "lucide-react";

export default function SuggestionForm({ onClose }) {
  const [type, setType] = useState("suggestion");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!subject.trim() || !message.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/auth/suggestion", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ type, subject, message }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to submit suggestion.");
      }

      setSuccess(true);
      setSubject("");
      setMessage("");

      setTimeout(() => {
        setSuccess(false);
        if (onClose) onClose();
      }, 2000);
    } catch (err) {
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="suggestion-modal-overlay">
      <div className="suggestion-modal glass-panel">
        <div className="suggestion-header">
          <h2>
            {type === "query" ? "Submit Query" : "Submit Suggestion"}
          </h2>
          <button 
            className="close-btn" 
            onClick={onClose}
            disabled={loading}
          >
            <X size={20} />
          </button>
        </div>

        {success && (
          <div className="success-message">
            <CheckCircle size={20} />
            <span>Submitted successfully!</span>
          </div>
        )}

        {error && (
          <div className="error-message">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Type</label>
            <div className="type-selector">
              <label className="type-option">
                <input
                  type="radio"
                  name="type"
                  value="suggestion"
                  checked={type === "suggestion"}
                  onChange={(e) => setType(e.target.value)}
                />
                <span>Suggestion</span>
              </label>
              <label className="type-option">
                <input
                  type="radio"
                  name="type"
                  value="query"
                  checked={type === "query"}
                  onChange={(e) => setType(e.target.value)}
                />
                <span>Query</span>
              </label>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Subject</label>
            <input
              type="text"
              className="text-input"
              placeholder="Brief subject line..."
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={100}
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Message</label>
            <textarea
              className="text-input"
              placeholder="Describe your suggestion or query in detail..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={1000}
              rows={5}
              disabled={loading}
            />
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? (
              "Submitting..."
            ) : (
              <>
                <Send size={18} />
                Submit
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
