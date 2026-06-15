import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { showToast } from "../utils/toast";

export default function AgencyTripPreviewPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { agency, tripData, itinerary } = location.state || {};

  if (!agency) {
    return (
      <div style={{ minHeight: "100vh", background: "#FFF8F0", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
        <span style={{ fontSize: 48 }}>🏢</span>
        <p style={{ color: "#5C4A32", fontSize: 16 }}>No agency data available</p>
        <button onClick={() => navigate(-1)} style={{ padding: "10px 24px", borderRadius: 10, background: "#C4531A", color: "#fff", border: "none", fontWeight: 600, cursor: "pointer" }}>Go Back</button>
      </div>
    );
  }

  const destinations = itinerary?.route?.map(r => r.city) || agency.places_covered || [];
  const totalPerPerson = agency.price_per_person || agency.pricePerPerson || 0;
  const travelers = tripData?.travelers || (tripData?.adults || 1) + (tripData?.kids || 0) + (tripData?.seniors || 0);
  const totalCost = totalPerPerson * travelers;

  const handleContactAgency = () => {
    const name = encodeURIComponent(agency.name + " travel india");
    window.open("https://www.google.com/search?q=" + name, "_blank");
  };

  const handleBookAgency = () => {
    const name = encodeURIComponent("book trip with " + agency.name + " india");
    window.open("https://www.google.com/search?q=" + name, "_blank");
  };

  const handleShare = () => {
    const text = `Check out this trip package by ${agency.name}! ${destinations.join(" → ")} for ₹${totalPerPerson}/person`;
    if (navigator.share) {
      navigator.share({ title: "Wandr Trip", text });
    } else {
      navigator.clipboard.writeText(text);
      showToast("Trip details copied! 📋");
    }
  };

  const cardStyle = { background: "#fff", borderRadius: 16, padding: 20, border: "1px solid #E8DCC8", marginBottom: 16 };

  return (
    <div style={{ minHeight: "100vh", background: "#FFF8F0", paddingTop: 70 }}>
      <div style={{ maxWidth: 700, margin: "0 auto", padding: "0 16px 100px" }}>
        {/* Back + Share */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <button onClick={() => navigate(-1)} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 10, background: "#fff", border: "1px solid #D4C4A8", color: "#5C4A32", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
            ← Back
          </button>
          <button onClick={handleShare} style={{ padding: "8px 16px", borderRadius: 10, background: "#fff", border: "1px solid #D4C4A8", color: "#5C4A32", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
            📤 Share
          </button>
        </div>

        {/* Agency Header */}
        <div style={cardStyle}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
            <div style={{ width: 56, height: 56, borderRadius: 14, background: "#C4531A15", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 700, color: "#C4531A", fontFamily: "'Playfair Display', serif", flexShrink: 0 }}>
              {agency.name?.charAt(0) || "A"}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, color: "#1A1208", margin: 0 }}>{agency.name}</h1>
                {agency.badge && (
                  <span style={{ padding: "3px 10px", borderRadius: 100, fontSize: 11, fontWeight: 700, background: agency.badge === "Best Match" ? "#27ae6020" : agency.badge === "Budget Pick" ? "#f1c40f20" : "#C4531A20", color: agency.badge === "Best Match" ? "#27ae60" : agency.badge === "Budget Pick" ? "#b8860b" : "#C4531A" }}>
                    {agency.badge}
                  </span>
                )}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 4 }}>
                <span style={{ color: "#f39c12", fontSize: 13 }}>{"★".repeat(Math.floor(agency.rating || 4))} <span style={{ color: "#8B7355" }}>{agency.rating}</span></span>
                <span style={{ fontSize: 12, color: "#8B7355" }}>({agency.reviews || 0} reviews)</span>
              </div>
            </div>
          </div>
          {agency.why_recommended && (
            <p style={{ fontSize: 13, color: "#5C4A32", background: "#FFFDF8", padding: "10px 14px", borderRadius: 10, border: "1px solid #F0E6D6", margin: 0 }}>
              💡 {agency.why_recommended}
            </p>
          )}
        </div>

        {/* Places Covered */}
        <div style={cardStyle}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1A1208", marginBottom: 14 }}>📍 Places Covered</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {(agency.places_covered || destinations).map((place, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", borderRadius: 10, background: "#FFFDF8", border: "1px solid #F0E6D6" }}>
                <img src={`https://source.unsplash.com/60x60/?${encodeURIComponent(place + " india landmark")}`}
                  alt={place} style={{ width: 36, height: 36, borderRadius: 8, objectFit: "cover" }}
                  onError={e => { e.target.src = "https://picsum.photos/60/60"; }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: "#1A1208" }}>{place}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Day by Day Itinerary */}
        {itinerary?.route?.length > 0 && (
          <div style={cardStyle}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1A1208", marginBottom: 14 }}>📅 Day by Day Itinerary</h3>
            {itinerary.route.map((day, i) => (
              <div key={i} style={{ padding: 14, borderRadius: 12, background: i % 2 === 0 ? "#FFFDF8" : "#fff", border: "1px solid #F0E6D6", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <span style={{ width: 28, height: 28, borderRadius: 8, background: "#C4531A", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                    {day.day || i + 1}
                  </span>
                  <span style={{ fontSize: 15, fontWeight: 700, color: "#1A1208" }}>{day.city}</span>
                </div>
                {day.highlights && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                    {day.highlights.map((h, j) => (
                      <span key={j} style={{ fontSize: 11, padding: "3px 10px", borderRadius: 100, background: "#C4531A10", color: "#C4531A", fontWeight: 500 }}>{h}</span>
                    ))}
                  </div>
                )}
                {day.day_summary && <p style={{ fontSize: 13, color: "#5C4A32", lineHeight: 1.5, margin: 0 }}>{day.day_summary}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Included Services */}
        {agency.includes && (
          <div style={cardStyle}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1A1208", marginBottom: 14 }}>✅ Included Services</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {agency.includes.map((inc, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 8, background: "#FFFDF8" }}>
                  <span style={{ color: "#27ae60", fontSize: 14 }}>✓</span>
                  <span style={{ fontSize: 13, color: "#1A1208", fontWeight: 500, textTransform: "capitalize" }}>{inc}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pricing */}
        <div style={{ ...cardStyle, background: "linear-gradient(135deg, #C4531A, #A8441A)", color: "#fff", border: "none" }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14, color: "#fff" }}>💰 Pricing</h3>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 12, opacity: 0.8 }}>Per Person</div>
              <div style={{ fontSize: 28, fontWeight: 800 }}>₹{totalPerPerson.toLocaleString()}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 12, opacity: 0.8 }}>Total for {travelers} travelers</div>
              <div style={{ fontSize: 28, fontWeight: 800 }}>₹{totalCost.toLocaleString()}</div>
            </div>
          </div>
          <div style={{ fontSize: 12, opacity: 0.8, marginTop: 8 }}>{agency.duration_days || agency.duration || ""} {agency.duration_days ? "days" : ""}</div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: "grid", gap: 10 }}>
          <button onClick={handleContactAgency}
            style={{ width: "100%", padding: 16, borderRadius: 12, background: "#fff", color: "#C4531A", border: "2px solid #C4531A", fontWeight: 700, fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            📞 Contact Agency
          </button>
          <button onClick={handleBookAgency}
            style={{ width: "100%", padding: 16, borderRadius: 12, background: "#C4531A", color: "#fff", border: "none", fontWeight: 700, fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 4px 16px rgba(196,83,26,0.3)" }}>
            🎫 Book with Agency
          </button>
        </div>
      </div>
    </div>
  );
}
