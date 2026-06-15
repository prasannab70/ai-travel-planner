import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { showToast } from "../utils/toast";
import { clearAllTripData, setCurrentTrip, saveTripToList } from "../utils/storage";
import { callAI, WANDR_SYSTEM_PROMPT } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase/config";
import { doc, setDoc, collection } from "firebase/firestore";
import { daysBetween } from "../utils/helpers";
import Onboarding from "../components/Onboarding";

export default function PlannerPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();

  // Check for pre-filled destination from Surprise Me or direct nav
  const prefilledDest = location.state?.prefilledDest || "";
  const isNewTrip = location.state?.newTrip === true;

  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [tripDest, setTripDest] = useState("");

  // Clear trip data if arriving from "New Trip"
  useEffect(() => {
    if (isNewTrip) {
      clearAllTripData();
    }
  }, [isNewTrip]);

  const loadingMessages = [
    "🌍 Asking AI to plan your trip...",
    "🚆 Finding best transport routes...",
    "🚌 Checking train and bus options...",
    "🏨 Discovering top hotels in budget...",
    "🍽️ Finding famous food spots...",
    "💰 Calculating transport costs...",
    "📋 Building your itinerary...",
    "✨ Almost ready...",
  ];

  // Called when the Onboarding wizard completes
  const handleOnboardingComplete = async (formData) => {
    // If pre-filled destination was provided, inject it
    if (prefilledDest && (!formData.destinations || !formData.destinations[0])) {
      formData.destinations = [prefilledDest];
    }

    const dest = (formData.destinations || []).filter(d => d).join(", ") || "India";
    setTripDest(dest);
    setLoading(true);
    setLoadingProgress(0);

    // Start loading messages
    let msgIdx = 0;
    setLoadingMsg(loadingMessages[0]);
    const msgInterval = setInterval(() => {
      msgIdx = (msgIdx + 1) % loadingMessages.length;
      setLoadingMsg(loadingMessages[msgIdx]);
    }, 2000);
    const progInterval = setInterval(() => {
      setLoadingProgress(p => (p >= 95 ? 95 : p + 95 / 160));
    }, 100);

    const numDays = daysBetween(formData.startDate, formData.endDate) || 5;
    const totalTravelers = (formData.adults || 1) + (formData.kids || 0) + (formData.seniors || 0);

    const userPrompt = `Plan a ${numDays} day ${formData.vibes?.join(", ") || "culture"} trip to ${dest} for ${totalTravelers} travelers. Total budget: ${formData.currency || "INR"} ${formData.budget || 25000}. Preferred transport: ${formData.transportMode || "mixed"}. Weather preference: ${formData.weatherPref || "any"}. Accommodation type: ${formData.accommodationType || "mid-range"}. Travel pace: ${formData.pace || "moderate"}. Group type: ${formData.groupType || "couple"}. Special requirements: ${formData.dietaryRestrictions || "none"}, accessibility: ${formData.accessibilityNeeds || "none"}. Generate EXACTLY ${numDays} day objects in the route array. Every day must have complete details. Never truncate or summarize.`;

    try {
      const tripData = await callAI(WANDR_SYSTEM_PROMPT, userPrompt);

      clearInterval(msgInterval);
      clearInterval(progInterval);
      setLoadingProgress(100);

      if (tripData && tripData.trip_summary && tripData.route) {
        // Save trip
        const tripId = Date.now().toString();
        setCurrentTrip({ tripData: formData, itinerary: tripData, id: tripId });
        saveTripToList(formData, tripData);

        // Save to Firestore if logged in
        if (currentUser) {
          try {
            await setDoc(
              doc(collection(db, "users", currentUser.uid, "trips"), tripId),
              {
                destination: dest,
                days: numDays,
                travelers: totalTravelers,
                budget: formData.budget,
                tripData: JSON.parse(JSON.stringify(formData)),
                transportMode: formData.transportMode,
                tripType: formData.vibes?.join(", ") || "culture",
                createdAt: new Date().toISOString(),
              }
            );
          } catch (e) {
            console.warn("Firestore save failed:", e.message);
          }
        }

        // Confetti
        if (typeof window.confetti === "function") {
          setTimeout(() => {
            window.confetti({
              particleCount: 200,
              spread: 100,
              origin: { y: 0.5 },
              colors: ["#C4531A", "#FFF8F0", "#ffa94d", "#69db7c"],
            });
          }, 300);
        }

        navigate("/results");
      } else {
        showToast("AI returned incomplete data. Please try again.", "error");
        setLoading(false);
      }
    } catch (err) {
      clearInterval(msgInterval);
      clearInterval(progInterval);
      console.error("Trip generation error:", err);
      showToast("Failed to generate trip: " + err.message, "error");
      setLoading(false);
    }
  };

  // ── Loading Overlay ──────────────────────────────────────────────
  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          background: "linear-gradient(135deg, #0d1117 0%, #161b22 50%, #1a1208 100%)",
        }}
      >
        <div style={{ textAlign: "center", maxWidth: 420, width: "100%" }}>
          {/* Animated globe */}
          <div
            style={{
              width: 120,
              height: 120,
              margin: "0 auto 32px",
              position: "relative",
            }}
          >
            <div
              style={{
                fontSize: 64,
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                animation: "plannerFloat 3s ease-in-out infinite",
              }}
            >
              🌍
            </div>
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                border: "3px solid rgba(196,83,26,0.3)",
                animation: "plannerSpin 8s linear infinite",
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: -8,
                borderRadius: "50%",
                border: "2px dashed rgba(196,83,26,0.15)",
                animation: "plannerSpin 12s linear infinite reverse",
              }}
            />
          </div>

          <h2
            style={{
              fontFamily: "'Playfair Display',serif",
              fontSize: 22,
              fontWeight: 700,
              color: "rgba(255,255,255,0.6)",
              margin: "0 0 8px",
            }}
          >
            Planning your trip to
          </h2>
          <h1
            style={{
              fontFamily: "'Playfair Display',serif",
              fontSize: 32,
              fontWeight: 800,
              background: "linear-gradient(135deg, #C4531A, #ffa94d)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              margin: "0 0 28px",
            }}
          >
            {tripDest}
          </h1>

          <p
            style={{
              fontSize: 15,
              color: "rgba(255,255,255,0.5)",
              marginBottom: 28,
              minHeight: 24,
              transition: "all 0.4s ease",
            }}
          >
            {loadingMsg}
          </p>

          {/* Progress bar */}
          <div
            style={{
              width: "100%",
              borderRadius: 100,
              height: 8,
              background: "rgba(255,255,255,0.08)",
              overflow: "hidden",
              marginBottom: 12,
            }}
          >
            <div
              style={{
                height: 8,
                borderRadius: 100,
                background: "linear-gradient(90deg, #C4531A, #ffa94d)",
                width: `${Math.min(loadingProgress, 100)}%`,
                transition: "width 0.1s linear",
                boxShadow: "0 0 12px rgba(196,83,26,0.4)",
              }}
            />
          </div>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.35)" }}>
            {Math.round(Math.min(loadingProgress, 100))}% complete
          </p>
        </div>
        <style>{`
          @keyframes plannerFloat {
            0%,100% { transform: translateY(0); }
            50% { transform: translateY(-10px); }
          }
          @keyframes plannerSpin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // ── Multi-Step Wizard (Onboarding Component) ─────────────────────
  const initialData = prefilledDest
    ? { destinations: [prefilledDest], skipWelcome: true }
    : undefined;

  return <Onboarding onComplete={handleOnboardingComplete} darkMode={true} initialData={initialData} />;
}
