import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { showToast } from "../utils/toast";
import { clearAllTripData } from "../utils/storage";

const TRIP_TYPES = ["Beach","Culture","Adventure","Romance","Family","Budget","Pilgrimage","Wildlife","Honeymoon","Solo"];
const WEATHER_PREFS = ["Sunny","Cold","Rainy","Snowy","Any"];
const TRANSPORT_PREFS = ["Car","Bike","Train","Bus","Flight","Mixed"];

export default function NewTripPage({ onStartTrip }) {
  const navigate = useNavigate();
  const [dest, setDest] = useState("");
  const [budget, setBudget] = useState(25000);
  const [days, setDays] = useState(5);
  const [travelers, setTravelers] = useState(2);
  const [tripType, setTripType] = useState("Culture");
  const [weather, setWeather] = useState("Any");
  const [transport, setTransport] = useState("Mixed");
  const [special, setSpecial] = useState("");

  useEffect(() => { clearAllTripData(); }, []);

  const handleGenerate = () => {
    if (!dest.trim()) { showToast("Enter a destination", "error"); return; }
    const formData = {
      destinations: [dest.trim()],
      budget,
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date(Date.now() + days * 86400000).toISOString().split("T")[0],
      adults: travelers,
      kids: 0,
      seniors: 0,
      groupType: travelers === 1 ? "solo" : travelers === 2 ? "couple" : "family",
      vibes: [tripType.toLowerCase()],
      weatherPref: weather.toLowerCase(),
      transportMode: transport.toLowerCase(),
      specialRequests: special,
      currency: "INR",
      accommodationType: "mid-range",
      pace: "moderate",
    };
    if (onStartTrip) {
      onStartTrip(formData);
    } else {
      navigate("/home", { state: { newTrip: formData } });
    }
  };

  const cs = { background: "#fff", borderRadius: 16, padding: 20, border: "1px solid #E8DCC8", marginBottom: 16 };
  const is = { width: "100%", padding: "14px 16px", borderRadius: 12, border: "1.5px solid #D4C4A8", background: "#fff", fontSize: 15, color: "#1A1208", outline: "none", boxSizing: "border-box" };

  return (
    <div style={{ minHeight: "100vh", background: "#FFF8F0", paddingTop: 70 }}>
      <div style={{ maxWidth: 600, margin: "0 auto", padding: "0 16px 100px" }}>
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, fontWeight: 700, color: "#1A1208", margin: "0 0 4px" }}>✈️ Plan New Trip</h1>
        <p style={{ color: "#8B7355", fontSize: 14, marginBottom: 24 }}>Let AI create your perfect itinerary</p>

        <div style={cs}>
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 6 }}>Destination *</label>
          <input type="text" value={dest} onChange={e => setDest(e.target.value)} placeholder="e.g. Goa, Manali, Kerala" style={is} />
        </div>

        <div style={cs}>
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 6 }}>Budget: ₹{budget.toLocaleString()}</label>
          <input type="range" min={1000} max={500000} step={1000} value={budget} onChange={e => setBudget(Number(e.target.value))} style={{ width: "100%", accentColor: "#C4531A" }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#8B7355" }}><span>₹1,000</span><span>₹5,00,000</span></div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
          <div style={cs}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 6 }}>Days: {days}</label>
            <input type="range" min={1} max={30} value={days} onChange={e => setDays(Number(e.target.value))} style={{ width: "100%", accentColor: "#C4531A" }} />
          </div>
          <div style={cs}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 6 }}>Travelers: {travelers}</label>
            <input type="range" min={1} max={20} value={travelers} onChange={e => setTravelers(Number(e.target.value))} style={{ width: "100%", accentColor: "#C4531A" }} />
          </div>
        </div>

        <div style={cs}>
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 10 }}>Trip Type</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {TRIP_TYPES.map(t => (
              <button key={t} onClick={() => setTripType(t)} style={{ padding: "8px 16px", borderRadius: 100, border: tripType === t ? "2px solid #C4531A" : "1px solid #D4C4A8", background: tripType === t ? "#C4531A15" : "#fff", color: tripType === t ? "#C4531A" : "#5C4A32", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>{t}</button>
            ))}
          </div>
        </div>

        <div style={cs}>
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 10 }}>Weather Preference</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {WEATHER_PREFS.map(w => (
              <button key={w} onClick={() => setWeather(w)} style={{ padding: "8px 16px", borderRadius: 100, border: weather === w ? "2px solid #C4531A" : "1px solid #D4C4A8", background: weather === w ? "#C4531A15" : "#fff", color: weather === w ? "#C4531A" : "#5C4A32", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>{w}</button>
            ))}
          </div>
        </div>

        <div style={cs}>
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 10 }}>Transport Preference</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {TRANSPORT_PREFS.map(t => (
              <button key={t} onClick={() => setTransport(t)} style={{ padding: "8px 16px", borderRadius: 100, border: transport === t ? "2px solid #C4531A" : "1px solid #D4C4A8", background: transport === t ? "#C4531A15" : "#fff", color: transport === t ? "#C4531A" : "#5C4A32", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>{t}</button>
            ))}
          </div>
        </div>

        <div style={cs}>
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 6 }}>Special Requirements</label>
          <textarea value={special} onChange={e => setSpecial(e.target.value)} placeholder="e.g. vegetarian food, wheelchair access, pet-friendly hotels..." rows={3} style={{ ...is, resize: "vertical" }} />
        </div>

        <button onClick={handleGenerate} style={{ width: "100%", height: 52, borderRadius: 14, background: "#C4531A", color: "#fff", fontSize: 17, fontWeight: 700, border: "none", cursor: "pointer", boxShadow: "0 4px 16px rgba(196,83,26,0.3)", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          ✨ Generate Trip
        </button>
      </div>
    </div>
  );
}
