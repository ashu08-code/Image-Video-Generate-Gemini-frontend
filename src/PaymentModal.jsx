import React, { useState, useEffect } from "react";
import { X, Sparkles, Image as ImageIcon, Film, CheckCircle } from "lucide-react";
import { useAuth } from "./AuthContext.jsx";
import getApiUrl from "./utils/api.js";

const PACKS = {
  image_pack: {
    label:    "Image Pack",
    price:    "₹5",
    credits:  "40 images",
    icon:     ImageIcon,
    color:    "#8b5cf6",
    desc:     "Generate 40 more AI fashion portraits",
  },
  video_pack: {
    label:    "Video Pack",
    price:    "₹20",
    credits:  "5 videos",
    icon:     Film,
    color:    "#ec4899",
    desc:     "Generate 5 more AI videos (short or long)",
  },
};

export default function PaymentModal({ onClose, defaultPack }) {
  const { token, updateUser } = useAuth();
  const [selected, setSelected] = useState(defaultPack || "image_pack");
  const [loading,  setLoading]  = useState(false);
  const [success,  setSuccess]  = useState(false);
  const [error,    setError]    = useState("");

  // Load Razorpay script
  useEffect(() => {
    if (window.Razorpay) return;
    const s  = document.createElement("script");
    s.src    = "https://checkout.razorpay.com/v1/checkout.js";
    s.async  = true;
    document.body.appendChild(s);
  }, []);

  const handlePurchase = async () => {
    setLoading(true);
    setError("");
    try {
      // 1. Create order on backend
      const orderRes  = await fetch(getApiUrl("api/payment/create-order"), {
        method:  "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ packType: selected }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error || "Failed to create order.");

      // 2. Open Razorpay checkout
      await new Promise((resolve, reject) => {
        const rzp = new window.Razorpay({
          key:         orderData.keyId,
          amount:      orderData.amount,
          currency:    orderData.currency,
          order_id:    orderData.orderId,
          name:        "GenerateKro AI Studio",
          description: PACKS[selected].label,
          theme:       { color: "#8b5cf6" },
          handler: async (response) => {
            try {
              // 3. Verify payment on backend
              const verifyRes  = await fetch(getApiUrl("api/payment/verify"), {
                method:  "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body:    JSON.stringify({ ...response, packType: selected }),
              });
              const verifyData = await verifyRes.json();
              if (!verifyRes.ok) throw new Error(verifyData.error || "Verification failed.");

              // 4. Update local user state
              updateUser({
                imageCredits: verifyData.imageCredits,
                videoCredits: verifyData.videoCredits,
              });
              setSuccess(true);
              resolve();
            } catch (err) {
              reject(err);
            }
          },
          modal: { ondismiss: () => reject(new Error("Payment cancelled.")) },
        });
        rzp.open();
      });
    } catch (err) {
      if (err.message !== "Payment cancelled.") setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card glass-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title"><Sparkles size={18} /> Buy Credits</h3>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>

        {success ? (
          <div className="modal-success">
            <CheckCircle size={48} color="#10b981" />
            <h4>Payment Successful!</h4>
            <p>Your credits have been added. Happy creating!</p>
            <button className="generate-btn" onClick={onClose} style={{ marginTop: "1rem" }}>
              Start Generating
            </button>
          </div>
        ) : (
          <>
            <div className="modal-packs">
              {Object.entries(PACKS).map(([key, pack]) => {
                const Icon = pack.icon;
                return (
                  <div
                    key={key}
                    className={`modal-pack-card ${selected === key ? "selected" : ""}`}
                    onClick={() => setSelected(key)}
                    style={{ "--pack-color": pack.color }}
                  >
                    <div className="modal-pack-icon" style={{ background: `${pack.color}22`, color: pack.color }}>
                      <Icon size={22} />
                    </div>
                    <div className="modal-pack-info">
                      <div className="modal-pack-label">{pack.label}</div>
                      <div className="modal-pack-credits">{pack.credits}</div>
                      <div className="modal-pack-desc">{pack.desc}</div>
                    </div>
                    <div className="modal-pack-price" style={{ color: pack.color }}>{pack.price}</div>
                  </div>
                );
              })}
            </div>

            {error && <div className="auth-error" style={{ marginTop: "0.75rem" }}><X size={14} />{error}</div>}

            <button
              className="generate-btn"
              onClick={handlePurchase}
              disabled={loading}
              style={{ marginTop: "1.25rem" }}
            >
              {loading ? "Processing…" : `Pay ${PACKS[selected].price} via Razorpay`}
            </button>

            <p className="modal-secure-note">🔒 Secured by Razorpay · UPI, Cards, Net Banking accepted</p>
          </>
        )}
      </div>
    </div>
  );
}
