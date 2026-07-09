import React, { useState } from "react";
import { LogOut, CreditCard, ChevronDown, Image as ImageIcon, Film } from "lucide-react";
import { useAuth } from "./AuthContext.jsx";

export default function UserMenu({ onBuyClick }) {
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
