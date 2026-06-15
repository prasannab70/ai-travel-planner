import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentTrip, clearAllTripData, setCurrentTrip, saveTripToList } from '../utils/storage';
import { callAIModify } from '../utils/api';
import { showToast } from '../utils/toast';
import { getGroupConfig, formatCurrency, daysBetween } from '../utils/helpers';
import { getUnsplashUrl } from '../utils/api';

// Components
import Dashboard from '../components/Dashboard';
import ItineraryView from '../components/ItineraryView';
import MapView from '../components/MapView';
import DestinationCards from '../components/DestinationCards';
import Accommodation from '../components/Accommodation';
import Dining from '../components/Dining';
import Agencies from '../components/Agencies';
import BudgetTracker from '../components/BudgetTracker';
import SmartFeatures from '../components/SmartFeatures';
import Social from '../components/Social';
import ChatBot from '../components/ChatBot';
import SOS from '../components/SOS';
import TransportView from '../components/TransportView';

export default function ResultsPage() {
  const navigate = useNavigate();
  const [tripData, setTripData] = useState(null);
  const [itinerary, setItinerary] = useState(null);
  const [activeView, setActiveView] = useState('dashboard');
  const [showModify, setShowModify] = useState(false);
  const [darkMode] = useState(true);

  useEffect(() => {
    const saved = getCurrentTrip();
    if (saved && saved.itinerary) {
      setTripData(saved.tripData);
      setItinerary(saved.itinerary);
    } else {
      // No trip data, go back to planner
      navigate('/plan', { replace: true });
    }
  }, [navigate]);

  const handleNewTrip = () => {
    clearAllTripData();
    setTripData(null);
    setItinerary(null);
    setCurrentTrip(null);
    navigate('/plan', { state: { newTrip: true } });
  };

  const handleModifyTrip = async (modificationRequest) => {
    if (!itinerary || !modificationRequest.trim()) return;
    showToast("Modifying your trip...");
    try {
      const modified = await callAIModify(modificationRequest, itinerary);
      if (modified && modified.route) {
        setItinerary(modified);
        setCurrentTrip({ tripData, itinerary: modified, id: Date.now().toString() });
        showToast("Trip updated! ✨");
        return modified;
      } else {
        showToast("Modification failed. Please try again.", "error");
        return null;
      }
    } catch (err) {
      console.error("Modification failed:", err);
      showToast("Could not modify trip. Try again.", "error");
      return null;
    }
  };

  if (!tripData || !itinerary) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0d1117', color: '#f1f3f5' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🌍</div>
          <p>Loading your trip...</p>
        </div>
      </div>
    );
  }

  const renderMainView = () => {
    switch (activeView) {
      case 'itinerary':
        return <ItineraryView tripData={tripData} itinerary={itinerary} setItinerary={setItinerary} darkMode={darkMode} />;
      case 'map':
        return <MapView tripData={tripData} itinerary={itinerary} darkMode={darkMode} />;
      case 'transport':
        return <TransportView tripData={tripData} itinerary={itinerary} darkMode={darkMode} onViewSmartTransport={() => navigate('/transport-smart', { state: { tripData, itinerary } })} />;
      case 'guides':
        return <DestinationCards tripData={tripData} darkMode={darkMode} />;
      case 'stay':
        return <Accommodation tripData={tripData} darkMode={darkMode} />;
      case 'dine':
        return <Dining tripData={tripData} darkMode={darkMode} />;
      case 'agencies':
        return <Agencies tripData={tripData} itinerary={itinerary} darkMode={darkMode} onViewAgency={(agency) => navigate('/agency-preview', { state: { agency, tripData, itinerary } })} />;
      case 'budget':
        return <BudgetTracker tripData={tripData} itinerary={itinerary} darkMode={darkMode} />;
      case 'smart':
        return <SmartFeatures tripData={tripData} darkMode={darkMode} />;
      case 'share':
        return <Social tripData={tripData} itinerary={itinerary} darkMode={darkMode} />;
      default:
        return (
          <Dashboard
            tripData={tripData}
            itinerary={itinerary}
            darkMode={darkMode}
            onViewItinerary={() => setActiveView('itinerary')}
            onViewMap={() => setActiveView('map')}
            onViewAccommodation={() => setActiveView('stay')}
            onViewDining={() => setActiveView('dine')}
            onViewAgencies={() => setActiveView('agencies')}
            onViewBudget={() => setActiveView('budget')}
            onViewSmart={() => setActiveView('smart')}
            onViewTransport={() => setActiveView('transport')}
            onNewTrip={handleNewTrip}
            onModifyTrip={() => setShowModify(true)}
          />
        );
    }
  };

  const navItems = [
    { view: 'dashboard', icon: '🏠', label: 'Home' },
    { view: 'itinerary', icon: '📋', label: 'Plan' },
    { view: 'map', icon: '🗺️', label: 'Map' },
    { view: 'transport', icon: '🚆', label: 'Travel' },
    { view: 'guides', icon: '🌍', label: 'Guides' },
    { view: 'stay', icon: '🏨', label: 'Stay' },
    { view: 'dine', icon: '🍽️', label: 'Dine' },
    { view: 'agencies', icon: '🏢', label: 'Agency' },
    { view: 'budget', icon: '💰', label: 'Budget' },
    { view: 'smart', icon: '✨', label: 'Smart' },
    { view: 'share', icon: '🔗', label: 'Share' },
  ];

  return (
    <div className="min-h-screen" style={{ background: '#0d1117', color: '#f1f3f5' }}>
      {/* Top Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-40 glass no-print" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
        <div className="max-w-7xl mx-auto px-3 h-14 flex items-center justify-between gap-2">
          <button onClick={() => navigate('/')} className="flex items-center gap-1.5 shrink-0">
            <span className="text-xl">✈️</span>
            <span className="font-display text-lg font-bold gradient-text hidden sm:block">Wandr</span>
          </button>

          <div className="flex items-center gap-0.5 overflow-x-auto hide-scrollbar flex-1 mx-1" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}>
            {navItems.map(item => (
              <button
                key={item.view}
                onClick={() => setActiveView(item.view)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                  activeView === item.view
                    ? 'bg-primary-500/15 text-primary-400'
                    : 'text-dark-400'
                }`}
              >
                <span className="text-sm">{item.icon}</span>
                <span className="hidden md:inline">{item.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button onClick={() => navigate('/profile')} className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/5 text-base" title="Profile">
              👤
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main style={{ paddingTop: 'calc(3.5rem + env(safe-area-inset-top, 0px))' }}>
        {renderMainView()}
      </main>

      {/* Floating Components */}
      <div className="fixed bottom-20 sm:bottom-6 right-4 z-50 flex flex-col gap-2.5 no-print">
        <SOS tripData={tripData} darkMode={darkMode} />
        <ChatBot tripData={tripData} itinerary={itinerary} darkMode={darkMode} onModify={handleModifyTrip} />
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 no-print"
        style={{ background: 'rgba(13,17,23,0.97)', borderTop: '1px solid rgba(255,255,255,0.08)', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
        <div className="flex items-center justify-around px-1 py-1.5">
          {[
            { view: 'dashboard', icon: '🏠', label: 'Home' },
            { view: 'itinerary', icon: '📋', label: 'Plan' },
            { view: 'transport', icon: '🚆', label: 'Travel' },
            { icon: '🗂️', label: 'Trips', path: '/my-trips' },
            { icon: '➕', label: 'New', action: handleNewTrip },
          ].map((item, i) => (
            <button
              key={i}
              onClick={() => item.path ? navigate(item.path) : item.action ? item.action() : setActiveView(item.view)}
              className={`flex flex-col items-center gap-0.5 py-1.5 px-3 rounded-xl ${
                item.view && activeView === item.view ? 'text-primary-400' : 'text-dark-500'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Modify Trip Panel */}
      {showModify && (
        <ModifyTripPanel
          onClose={() => setShowModify(false)}
          onModify={handleModifyTrip}
          darkMode={darkMode}
        />
      )}
    </div>
  );
}

// Modify Trip Panel
function ModifyTripPanel({ onClose, onModify, darkMode }) {
  const [request, setRequest] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  const handleSubmit = async () => {
    if (!request.trim() || loading) return;
    const msg = request.trim();
    setRequest('');
    setHistory(prev => [...prev, { role: 'user', text: msg }]);
    setLoading(true);

    const result = await onModify(msg);
    if (result) {
      setHistory(prev => [...prev, { role: 'assistant', text: '✅ Trip updated successfully! Check your itinerary for the changes.' }]);
    } else {
      setHistory(prev => [...prev, { role: 'assistant', text: '❌ Could not apply that modification. Try rephrasing your request.' }]);
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center" style={{ background: 'rgba(13,17,23,0.7)' }} onClick={onClose}>
      <div className="w-full max-w-lg mx-4 rounded-2xl overflow-hidden shadow-2xl animate-scale-in"
        style={{ background: 'rgba(13, 17, 23, 0.98)', border: '1px solid rgba(255,255,255,0.08)' }}
        onClick={e => e.stopPropagation()}>

        <div className="px-6 py-4 flex items-center justify-between" style={{ background: '#C4531A' }}>
          <div className="flex items-center gap-3">
            <span className="text-2xl">✏️</span>
            <div>
              <h3 className="font-semibold text-white">Modify Your Trip</h3>
              <p className="text-xs text-white/70">Tell AI what you want to change</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/60 hover:text-white text-xl">✕</button>
        </div>

        <div className="max-h-[300px] overflow-y-auto px-6 py-4 space-y-3">
          {history.length === 0 && (
            <div className="text-center py-8">
              <p className="text-dark-400 text-sm mb-4">Examples of what you can say:</p>
              <div className="space-y-2">
                {[
                  "Add a day trip to Agra",
                  "Change all hotels to 5-star",
                  "Replace day 3 with beach activities",
                  "Reduce budget by 20%",
                  "Add more street food options",
                ].map((ex, i) => (
                  <button key={i} onClick={() => setRequest(ex)}
                    className="block w-full text-left text-sm px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-dark-300 transition-colors">
                    "{ex}"
                  </button>
                ))}
              </div>
            </div>
          )}
          {history.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm ${
                msg.role === 'user' ? 'text-white rounded-br-md' : 'bg-white/5 rounded-bl-md'
              }`} style={msg.role === 'user' ? { background: '#C4531A' } : {}}>
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white/5 px-4 py-3 rounded-2xl rounded-bl-md">
                <div className="flex gap-1.5">
                  <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: '#C4531A', animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: '#C4531A', animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: '#C4531A', animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-white/5">
          <div className="flex gap-2">
            <input
              type="text"
              className="input-styled flex-1 py-2.5 text-sm"
              placeholder="e.g., Add a visit to Taj Mahal on day 2..."
              value={request}
              onChange={e => setRequest(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              disabled={loading}
            />
            <button onClick={handleSubmit} disabled={loading || !request.trim()} className="px-4 py-2.5 text-sm rounded-xl text-white font-semibold" style={{ background: '#C4531A' }}>
              ✏️
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
