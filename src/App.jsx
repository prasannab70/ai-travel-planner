import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Pages
import SplashPage from './pages/SplashPage';
import LandingPage from './pages/LandingPage';
import PlannerPage from './pages/PlannerPage';
import ResultsPage from './pages/ResultsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import TransportSmartPage from './pages/TransportSmartPage';
import AgencyTripPreviewPage from './pages/AgencyTripPreviewPage';
import SettingsPage from './pages/SettingsPage';

// Components
import SavedTrips from './components/SavedTrips';

import { getDarkMode, setDarkMode as saveDarkMode } from './utils/storage';

// Protected Route wrapper — requires login
function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth();
  if (loading) return null;
  if (!currentUser) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Dark mode on body
  useEffect(() => {
    const dark = getDarkMode();
    if (!dark) document.body.classList.add('light-mode');
    else document.body.classList.remove('light-mode');
  }, []);

  // ── SPLASH LOGIC ─────────────────────────────────────────────────
  // On very first app launch, redirect to /splash.
  // After splash has been seen (or user is logged in), go to / (landing).
  useEffect(() => {
    const splashSeen = localStorage.getItem('wandr_splash_seen');
    if (!splashSeen && location.pathname !== '/splash') {
      // First launch — show splash
      navigate('/splash', { replace: true });
    }
  }, []); // only once on mount

  return (
    <div className="min-h-screen">
      <Routes>
        {/* SCREEN 1 — Splash (first launch only) */}
        <Route path="/splash" element={<SplashPage />} />

        {/* SCREEN 2 — Landing / Home (always accessible) */}
        <Route path="/" element={<LandingPage />} />

        {/* SCREEN 3 — Planner Form */}
        <Route path="/plan" element={<PlannerPage />} />

        {/* Also handle /new-trip → planner with cleared state */}
        <Route path="/new-trip" element={<Navigate to="/plan" state={{ newTrip: true }} replace />} />

        {/* SCREEN 4 — Results */}
        <Route path="/results" element={<ResultsPage />} />

        {/* Legacy route — redirect old /home to /results if trip exists, else / */}
        <Route path="/home" element={<Navigate to="/results" replace />} />

        {/* Legacy route — redirect old /planner to /plan */}
        <Route path="/planner" element={<Navigate to="/plan" replace />} />

        {/* Auth */}
        <Route path="/login" element={currentUser ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/register" element={currentUser ? <Navigate to="/" replace /> : <RegisterPage />} />

        {/* Protected pages */}
        <Route path="/transport-smart" element={<ProtectedRoute><TransportSmartPage /></ProtectedRoute>} />
        <Route path="/agency-preview" element={<ProtectedRoute><AgencyTripPreviewPage /></ProtectedRoute>} />
        <Route path="/my-trips" element={
          <ProtectedRoute>
            <MyTripsPageWrapper />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

        {/* Loading (legacy) — redirect to results */}
        <Route path="/loading" element={<Navigate to="/results" replace />} />

        {/* Catch-all → Landing */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

// Wrapper for SavedTrips to handle navigation
function MyTripsPageWrapper() {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', background: '#0d1117', color: '#f1f3f5' }}>
      {/* Back nav */}
      <div style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={() => navigate('/')} style={{
          background: 'transparent', border: 'none', color: '#adb5bd',
          fontSize: 14, cursor: 'pointer', padding: '8px 0',
        }}>← Back to Home</button>
      </div>
      <SavedTrips
        setView={() => {}}
        setTripData={() => {}}
        setItinerary={() => {}}
      />
    </div>
  );
}
