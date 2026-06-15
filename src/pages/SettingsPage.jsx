import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { showToast } from "../utils/toast";

export default function SettingsPage() {
  const navigate = useNavigate();
  const [currency, setCurrency] = useState(localStorage.getItem("wandr_currency") || "INR");
  const [homeCity, setHomeCity] = useState(localStorage.getItem("wandr_home_city") || "");
  const [transportPref, setTransportPref] = useState(localStorage.getItem("wandr_transport_pref") || "mixed");
  const [darkMode, setDarkMode] = useState(localStorage.getItem("voyageur_dark_mode") === "true");
  const [language, setLanguage] = useState(localStorage.getItem("wandr_language") || "English");

  const save = (key, val) => localStorage.setItem(key, val);

  const clearCache = () => {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("wandr_") && !k.startsWith("wandr_saved_")) keys.push(k);
    }
    keys.forEach(k => localStorage.removeItem(k));
    showToast("Cache cleared! 🧹");
  };

  const shareApp = () => {
    const text = "Check out Wandr — AI-powered travel planner for India! Plan your dream trip in seconds. 🌍✈️";
    if (navigator.share) navigator.share({ title: "Wandr", text });
    else { navigator.clipboard.writeText(text); showToast("Copied to clipboard! 📋"); }
  };

  const cs = { background: "#fff", borderRadius: 16, padding: 20, border: "1px solid #E8DCC8", marginBottom: 16 };
  const is = { width: "100%", padding: "12px 14px", borderRadius: 10, border: "1.5px solid #D4C4A8", background: "#fff", fontSize: 14, color: "#1A1208", outline: "none", boxSizing: "border-box" };

  return (
    <div style={{ minHeight: "100vh", background: "#FFF8F0", paddingTop: 70 }}>
      <div style={{ maxWidth: 600, margin: "0 auto", padding: "0 16px 100px" }}>
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, fontWeight: 700, color: "#1A1208", margin: "0 0 24px" }}>⚙️ Settings</h1>

        <div style={cs}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: "#1A1208", marginBottom: 14 }}>🌍 Preferences</h3>

          <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 6 }}>Currency</label>
          <select value={currency} onChange={e => { setCurrency(e.target.value); save("wandr_currency", e.target.value); showToast("Currency updated"); }} style={{ ...is, marginBottom: 14 }}>
            {["INR","USD","EUR","GBP","AED"].map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 6 }}>Home City</label>
          <input type="text" value={homeCity} onChange={e => { setHomeCity(e.target.value); save("wandr_home_city", e.target.value); }} placeholder="Your home city" style={{ ...is, marginBottom: 14 }} />

          <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 6 }}>Default Transport</label>
          <select value={transportPref} onChange={e => { setTransportPref(e.target.value); save("wandr_transport_pref", e.target.value); showToast("Transport updated"); }} style={{ ...is, marginBottom: 14 }}>
            {["mixed","car","bike","train","bus","flight"].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
          </select>

          <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 6 }}>Language</label>
          <select value={language} onChange={e => { setLanguage(e.target.value); save("wandr_language", e.target.value); showToast("Language updated"); }} style={is}>
            {["English","Hindi","Tamil","Telugu"].map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>

        <div style={cs}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: "#1A1208", marginBottom: 14 }}>🎨 Appearance</h3>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 14, color: "#5C4A32", fontWeight: 600 }}>Dark Mode</span>
            <button onClick={() => { const n = !darkMode; setDarkMode(n); save("voyageur_dark_mode", n); document.body.classList.toggle("light-mode", !n); showToast(n ? "Dark mode on 🌙" : "Light mode on ☀️"); }}
              style={{ width: 52, height: 28, borderRadius: 14, background: darkMode ? "#C4531A" : "#D4C4A8", border: "none", cursor: "pointer", position: "relative", transition: "all 0.3s" }}>
              <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#fff", position: "absolute", top: 3, left: darkMode ? 27 : 3, transition: "all 0.3s" }} />
            </button>
          </div>
        </div>

        <div style={cs}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: "#1A1208", marginBottom: 14 }}>🛠️ Data</h3>
          <button onClick={clearCache} style={{ width: "100%", padding: 14, borderRadius: 12, background: "#FFFDF8", border: "1px solid #D4C4A8", color: "#5C4A32", fontWeight: 600, fontSize: 14, cursor: "pointer", marginBottom: 10, textAlign: "left" }}>🧹 Clear Cache</button>
          <button onClick={() => showToast("Thanks for rating! ⭐")} style={{ width: "100%", padding: 14, borderRadius: 12, background: "#FFFDF8", border: "1px solid #D4C4A8", color: "#5C4A32", fontWeight: 600, fontSize: 14, cursor: "pointer", marginBottom: 10, textAlign: "left" }}>⭐ Rate App</button>
          <button onClick={shareApp} style={{ width: "100%", padding: 14, borderRadius: 12, background: "#FFFDF8", border: "1px solid #D4C4A8", color: "#5C4A32", fontWeight: 600, fontSize: 14, cursor: "pointer", textAlign: "left" }}>📤 Share App</button>
        </div>

        <div style={cs}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: "#1A1208", marginBottom: 14 }}>ℹ️ About</h3>
          <div style={{ fontSize: 13, color: "#5C4A32", lineHeight: 2 }}>
            <div>Version: 2.0.0</div>
            <a href="https://wandr.app/privacy" target="_blank" rel="noopener noreferrer" style={{ color: "#C4531A", textDecoration: "none", fontWeight: 600 }}>Privacy Policy</a><br/>
            <a href="mailto:support@wandr.app" style={{ color: "#C4531A", textDecoration: "none", fontWeight: 600 }}>Contact Support</a>
          </div>
        </div>
      </div>
    </div>
  );
}
