import React, { useState, useEffect } from "react";
import { Image as ImageIcon, Film, CreditCard } from "lucide-react";
import { useAuth } from "./AuthContext.jsx";
import getApiUrl from "./utils/api.js";

export default function QuotaBadge({ onBuyClick }) {
  const { user } = useAuth();
  const [limits, setLimits] = useState({ freeImages: 3, freeVideos: 1 });

  useEffect(() => {
    fetch(getApiUrl("api/payment/settings"))
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d) setLimits(d); })
      .catch(() => {});
  }, []);

  if (!user) return null;
  const imgTotal = Math.max(0, limits.freeImages - user.imagesUsed) + (user.imageCredits || 0);
  const vidTotal = Math.max(0, limits.freeVideos - user.videosUsed) + (user.videoCredits || 0);

  return (
    <div className="quota-badge glass-panel">
      <span className="quota-item" title="Image generations remaining"><ImageIcon size={13} />{imgTotal} img</span>
      <span className="quota-sep">·</span>
      <span className="quota-item" title="Video generations remaining"><Film size={13} />{vidTotal} vid</span>
      <button className="quota-buy-btn" onClick={onBuyClick} title="Buy more credits"><CreditCard size={13} />Buy</button>
    </div>
  );
}
