import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { callClaude } from "../utils/api";
import { showToast } from "../utils/toast";

const TRANSPORT_PROMPT = "You are a transport expert for India. Analyze the given trip and return ONLY a raw JSON object with transport feasibility and smart route suggestions. No markdown, no backticks, just JSON. Start with { and end with }. Pure JSON only.";

export default function TransportSmartPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { tripData, itinerary } = location.state || {};
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [selRoute, setSelRoute] = useState(null);
  const [msg, setMsg] = useState("Analyzing...");

  const route = itinerary?.route || [];
  const cities = route.map(r => r.city).filter(Boolean);
  const totalKm = itinerary?.trip_summary?.total_distance_km || route.reduce((a, r) => a + (r.transport_from_prev?.distance_km || 0), 0);
  const travelers = itinerary?.trip_summary?.travelers || (tripData?.adults || 1) + (tripData?.kids || 0);
  const budget = itinerary?.trip_summary?.total_budget || tripData?.budget || 50000;
  const tripType = itinerary?.trip_summary?.trip_type || "general";

  useEffect(() => {
    const m = ["Analyzing...", "Checking trains...", "Comparing buses...", "Evaluating flights...", "Finding best routes...", "Almost ready..."];
    let i = 0;
    const iv = setInterval(() => { i = (i + 1) % m.length; setMsg(m[i]); }, 2000);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => { if (cities.length > 0) fetchData(); else setLoading(false); }, []);

  const fetchData = async () => {
    try {
      const r = await callClaude(TRANSPORT_PROMPT, `Analyze transport for: Cities: ${cities.join(" → ")}. Distance: ${totalKm}km. Travelers: ${travelers}. Budget: INR ${budget}. Type: ${tripType}. Return JSON with feasibility (car,bike,train,bus,flight), smart_routes (4 routes with legs), overall_recommendation, cost_comparison.`);
      setData(r);
    } catch (e) { showToast("Transport analysis failed", "error"); }
    setLoading(false);
  };

  if (!itinerary || !cities.length) return <NoData navigate={navigate} />;
  if (loading) return <Loading msg={msg} />;

  const f = data?.feasibility || {};
  const sr = data?.smart_routes || [];
  const rec = data?.overall_recommendation || {};
  const cc = data?.cost_comparison || {};
  const icons = { car: "🚗", bike: "🏍️", train: "🚂", bus: "🚌", flight: "✈️" };
  const dc = { Easy: "#27ae60", Moderate: "#f39c12", Hard: "#e74c3c" };
  const cs = { background: "#fff", borderRadius: 16, padding: 20, border: "1px solid #E8DCC8", marginBottom: 16 };

  return (
    <div style={{ minHeight: "100vh", background: "#FFF8F0", paddingTop: 70 }}>
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "0 16px 100px" }}>
        <button onClick={() => navigate(-1)} style={{ padding: "8px 14px", borderRadius: 10, background: "#fff", border: "1px solid #D4C4A8", color: "#5C4A32", fontWeight: 600, fontSize: 13, cursor: "pointer", marginBottom: 12 }}>← Back</button>
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, fontWeight: 700, color: "#1A1208", margin: "0 0 4px" }}>🚆 Smart Transport Planner</h1>
        <p style={{ color: "#8B7355", fontSize: 14, marginBottom: 24 }}>{cities.join(" → ")} • {totalKm} km</p>

        <h2 style={{ fontSize: 18, fontWeight: 700, color: "#1A1208", marginBottom: 12 }}>🔍 Feasibility</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
          {Object.entries(f).map(([m, info]) => (
            <div key={m} onClick={() => setExpanded(expanded === m ? null : m)} style={{ ...cs, marginBottom: 0, cursor: "pointer" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <span style={{ fontSize: 28 }}>{icons[m] || "🚀"}</span>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#1A1208", textTransform: "capitalize" }}>{m}</div>
                  <div style={{ display: "flex", gap: 6, marginTop: 2 }}>
                    <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 100, background: info.possible ? "#27ae6020" : "#e74c3c20", color: info.possible ? "#27ae60" : "#e74c3c", fontWeight: 700 }}>{info.possible ? "✓ Possible" : "✗ Not Recommended"}</span>
                    {info.difficulty && <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 100, background: (dc[info.difficulty] || "#888") + "20", color: dc[info.difficulty] || "#888", fontWeight: 700 }}>{info.difficulty}</span>}
                  </div>
                </div>
              </div>
              <p style={{ fontSize: 12, color: "#5C4A32", margin: 0 }}>{expanded === m ? info.reason : info.reason?.slice(0, 80) + "..."}</p>
              {expanded === m && info.best_for && <div style={{ marginTop: 10, padding: "8px 12px", borderRadius: 8, background: "#FFFDF8" }}><div style={{ fontSize: 11, color: "#27ae60" }}>✅ Best for: {info.best_for}</div>{info.not_recommended_if && <div style={{ fontSize: 11, color: "#e74c3c" }}>⚠️ Avoid if: {info.not_recommended_if}</div>}</div>}
            </div>
          ))}
        </div>

        {rec.recommended_route && (
          <div style={{ background: "linear-gradient(135deg,#C4531A,#A8441A)", borderRadius: 16, padding: 24, color: "#fff", marginBottom: 24 }}>
            <div style={{ fontSize: 12, opacity: 0.8 }}>🤖 AI Recommends</div>
            <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>{rec.recommended_route}</div>
            <p style={{ fontSize: 14, opacity: 0.95, margin: "0 0 12px" }}>{rec.reason}</p>
            {rec.money_saved && <span style={{ padding: "6px 14px", borderRadius: 100, background: "rgba(255,255,255,0.2)", fontSize: 13, fontWeight: 700 }}>💰 Save ₹{Number(rec.money_saved).toLocaleString()}</span>}
            {rec.special_tips?.map((t, i) => <div key={i} style={{ fontSize: 12, opacity: 0.9, marginTop: 4 }}>• {t}</div>)}
          </div>
        )}

        {sr.length > 0 && <>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: "#1A1208", marginBottom: 12 }}>🛤️ Smart Routes</h2>
          {sr.map((r, i) => (
            <div key={i} style={{ ...cs, border: selRoute === i ? "2px solid #C4531A" : "1px solid #E8DCC8" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <div><h3 style={{ fontSize: 17, fontWeight: 700, color: "#1A1208", margin: "0 0 4px" }}>{r.route_name}</h3><div style={{ fontSize: 13, color: "#8B7355" }}>{r.transport_combination}</div></div>
                <div style={{ textAlign: "right" }}><div style={{ fontSize: 22, fontWeight: 800, color: "#C4531A" }}>₹{Number(r.total_estimated_cost || 0).toLocaleString()}</div><div style={{ fontSize: 12, color: "#8B7355" }}>{r.total_time_hours}h • {"⭐".repeat(r.comfort_rating || 3)}</div></div>
              </div>
              <div style={{ display: "inline-block", padding: "4px 12px", borderRadius: 100, background: "#C4531A10", color: "#C4531A", fontSize: 11, fontWeight: 600, marginBottom: 12 }}>{r.best_for}</div>
              {r.description && <p style={{ fontSize: 13, color: "#5C4A32", marginBottom: 12 }}>{r.description}</p>}
              {r.legs?.map((l, j) => (
                <div key={j} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, background: "#FFFDF8", border: "1px solid #F0E6D6", marginBottom: 6 }}>
                  <span style={{ fontSize: 20 }}>{icons[l.mode] || "🚀"}</span>
                  <div style={{ flex: 1 }}><div style={{ fontSize: 13, fontWeight: 600, color: "#1A1208" }}>{l.from} → {l.to}</div><div style={{ fontSize: 11, color: "#8B7355" }}>{l.mode} • {l.time} • ₹{Number(l.estimated_cost || 0).toLocaleString()}</div></div>
                  {l.booking_link && <a href={l.booking_link} target="_blank" rel="noopener noreferrer" style={{ padding: "4px 10px", borderRadius: 8, background: "#C4531A", color: "#fff", fontSize: 10, fontWeight: 700, textDecoration: "none" }}>Book</a>}
                </div>
              ))}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, margin: "12px 0" }}>
                <div>{r.pros?.map((p, j) => <div key={j} style={{ fontSize: 11, color: "#27ae60" }}>✅ {p}</div>)}</div>
                <div>{r.cons?.map((c, j) => <div key={j} style={{ fontSize: 11, color: "#e74c3c" }}>❌ {c}</div>)}</div>
              </div>
              <button onClick={() => { setSelRoute(i); showToast(`Selected: ${r.route_name} ✅`); }} style={{ width: "100%", padding: 12, borderRadius: 10, background: selRoute === i ? "#C4531A" : "#FFFDF8", color: selRoute === i ? "#fff" : "#C4531A", border: selRoute === i ? "none" : "1.5px solid #C4531A", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>{selRoute === i ? "✓ Selected" : "Select This Route"}</button>
            </div>
          ))}
        </>}

        {Object.keys(cc).length > 0 && <>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: "#1A1208", marginBottom: 12 }}>📊 Cost Comparison</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
            {[{k:"cheapest_option",l:"💚 Cheapest",c:"#27ae60"},{k:"fastest_option",l:"⚡ Fastest",c:"#f39c12"},{k:"best_value_option",l:"💎 Best Value",c:"#8e44ad"},{k:"most_comfortable",l:"🛋️ Comfortable",c:"#2980b9"}].map(({k,l,c}) => { const o = cc[k]; if(!o) return null; return <div key={k} style={{...cs,marginBottom:0,borderLeft:`4px solid ${c}`}}><div style={{fontSize:12,fontWeight:600,color:c,marginBottom:6}}>{l}</div><div style={{fontSize:20,fontWeight:800,color:"#1A1208"}}>₹{Number(o.total||0).toLocaleString()}</div><div style={{fontSize:12,color:"#8B7355",textTransform:"capitalize"}}>{o.mode?.replace(/_/g," ")}</div></div>; })}
          </div>
        </>}

        <h2 style={{ fontSize: 18, fontWeight: 700, color: "#1A1208", marginBottom: 12 }}>🔗 Booking Links</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {[["🚂 IRCTC","https://www.irctc.co.in/nget/train-search"],["🚌 RedBus","https://www.redbus.in"],["🚌 AbhiBus","https://www.abhibus.com"],["✈️ MakeMyTrip","https://www.makemytrip.com/flights/"],["✈️ Goibibo","https://www.goibibo.com/flights/"],["✈️ Skyscanner","https://www.skyscanner.co.in"],["🚕 Ola","https://www.olacabs.com/intercity"],["🚕 Uber","https://www.uber.com/in/en/ride/intercity/"],["🏍️ Royal Enfield","https://www.royalenfield.com/in/en/ride/self-drive/"]].map(([l,u],i) => (
            <a key={i} href={u} target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 14px", borderRadius: 12, background: "#fff", border: "1px solid #E8DCC8", color: "#1A1208", textDecoration: "none", fontSize: 13, fontWeight: 600 }}>{l}</a>
          ))}
        </div>
      </div>
    </div>
  );
}

function NoData({ navigate }) {
  return <div style={{ minHeight: "100vh", background: "#FFF8F0", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}><span style={{ fontSize: 48 }}>🚆</span><p style={{ color: "#5C4A32" }}>Generate a trip first</p><button onClick={() => navigate(-1)} style={{ padding: "10px 24px", borderRadius: 10, background: "#C4531A", color: "#fff", border: "none", fontWeight: 600, cursor: "pointer" }}>Go Back</button></div>;
}

function Loading({ msg }) {
  return <div style={{ minHeight: "100vh", background: "#FFF8F0", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 20 }}><div style={{ fontSize: 64, animation: "float 3s ease-in-out infinite" }}>🌍</div><h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, color: "#1A1208" }}>Smart Transport Planner</h2><p style={{ color: "#8B7355" }}>{msg}</p><div style={{ width: 200, height: 6, borderRadius: 3, background: "#E8DCC8", overflow: "hidden" }}><div style={{ height: "100%", background: "#C4531A", borderRadius: 3, width: "60%", animation: "shimmer 2s infinite" }} /></div></div>;
}
