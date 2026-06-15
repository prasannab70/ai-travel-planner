import React, { useState, useEffect } from 'react';
import { getGroupConfig, formatCurrency, getCountdown, daysBetween, calculateCarbonFootprint, getEcoAlternative, estimateCrowdLevel } from '../utils/helpers';
import { getUnsplashUrl, fetchWeather, weatherCodeToInfo } from '../utils/api';
import { getLeaderboard, getChecklist, saveChecklist, saveTripToList } from '../utils/storage';

export default function Dashboard({ tripData, itinerary, onViewItinerary, onViewMap, onViewAccommodation, onViewDining, onViewAgencies, onViewBudget, onViewSmart, onViewTransport, onNewTrip, onModifyTrip, darkMode }) {
  const [countdown, setCountdown] = useState(null);
  const [weather, setWeather] = useState(null);
  const [checklist, setChecklistState] = useState(getChecklist());
  const [showTooltip, setShowTooltip] = useState(true);

  const groupConfig = getGroupConfig(tripData?.groupType || 'solo');
  const totalTravelers = (tripData?.adults || 1) + (tripData?.kids || 0) + (tripData?.seniors || 0);
  const numDays = daysBetween(tripData?.startDate, tripData?.endDate);

  useEffect(() => {
    if (tripData?.startDate) {
      const interval = setInterval(() => {
        setCountdown(getCountdown(tripData.startDate));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [tripData?.startDate]);

  useEffect(() => {
    setTimeout(() => setShowTooltip(false), 5000);
  }, []);

  const leaderboard = getLeaderboard();

  const toggleCheckItem = (id) => {
    const updated = checklist.map(item =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    setChecklistState(updated);
    saveChecklist(updated);
  };

  const destinations = tripData?.destinations?.filter(d => d) || ['Unknown'];
  const heroImage = getUnsplashUrl(destinations[0] + ' travel landscape', 1200, 600);

  const carbonFootprint = calculateCarbonFootprint(
    numDays * 100, // rough estimate
    tripData?.transportMode || 'mixed'
  );

  const crowdLevel = estimateCrowdLevel(new Date(tripData?.startDate || Date.now()).getMonth());

  // Trip highlights from Claude
  const highlights = itinerary?.trip_highlights || [];
  const bestTime = itinerary?.best_time_to_visit || '';
  const packingSuggestions = itinerary?.packing_suggestions || [];

  return (
    <div className="min-h-screen pb-24">
      {/* Hero Section */}
      <div className="relative h-[50vh] md:h-[60vh] overflow-hidden">
        <img
          src={heroImage}
          alt={destinations[0]}
          className="w-full h-full object-cover"
          onError={(e) => { e.target.src = getUnsplashUrl('travel landscape scenic', 1200, 600); }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/50 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
          <div className="flex items-center gap-3 mb-4 animate-fade-in-up flex-wrap">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium"
              style={{ background: `${groupConfig.color}20`, color: groupConfig.color, border: `1px solid ${groupConfig.color}40` }}>
              {groupConfig.icon} {groupConfig.label}
            </span>
            {tripData?.pace && (
              <span className="px-3 py-1.5 rounded-full text-xs font-medium bg-white/10 text-white/70 border border-white/10">
                {tripData.pace === 'relaxed' ? '🧘' : tripData.pace === 'packed' ? '⚡' : '🚶'} {tripData.pace} pace
              </span>
            )}
            <div className="flex gap-2 ml-auto flex-wrap">
              <button onClick={() => {
                if (window.showToast) window.showToast('Trip saved!');
                saveTripToList(tripData, itinerary);
              }} className="px-4 py-1.5 rounded-full text-xs font-bold bg-primary-500 text-white hover:bg-primary-600 transition-colors shadow-lg">
                💾 Save Trip
              </button>
              <button onClick={onNewTrip} className="px-4 py-1.5 rounded-full text-xs font-bold bg-white/10 text-white hover:bg-white/20 transition-colors border border-white/20">
                ➕ Plan New Trip
              </button>
              <button onClick={onModifyTrip} className="px-4 py-1.5 rounded-full text-xs font-bold bg-white/10 text-white hover:bg-white/20 transition-colors border border-white/20">
                ✏️ Modify This Trip
              </button>
            </div>
          </div>
          <h1 className="font-display text-4xl md:text-6xl font-bold mb-3 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            {destinations.join(' → ')}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-dark-300 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            {tripData?.startDate && (
              <span className="flex items-center gap-2">📅 {new Date(tripData.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} — {tripData.endDate ? new Date(tripData.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'TBD'}</span>
            )}
            <span className="flex items-center gap-2">👥 {totalTravelers} traveler{totalTravelers > 1 ? 's' : ''}</span>
            <span className="flex items-center gap-2">💰 {formatCurrency(tripData?.budget || 0, tripData?.currency)} budget</span>
            <span className="flex items-center gap-2">📆 {numDays} days</span>
          </div>
        </div>
      </div>

      {/* Weather from Claude */}
      {itinerary?.weather_forecast?.length > 0 && (
        <div className="mx-4 md:mx-8 -mt-4 relative z-10 animate-fade-in-up">
          <div className="glass-card p-4 overflow-x-auto">
            <h3 className="text-sm font-medium text-dark-400 mb-3">🌤️ Weather Forecast</h3>
            <div className="flex gap-3 min-w-max">
              {itinerary.weather_forecast.map((w, i) => (
                <div key={i} className="text-center px-3 py-2 rounded-xl bg-white/5 min-w-[70px]">
                  <div className="text-xs text-dark-500 mb-1">{w.day}</div>
                  <div className="text-lg mb-1">
                    {w.icon === 'sunny' ? '☀️' : w.icon === 'cloudy' ? '⛅' : w.icon === 'rainy' ? '🌧️' : w.icon === 'windy' ? '💨' : w.icon === 'snowy' ? '❄️' : '🌤️'}
                  </div>
                  <div className="text-xs font-bold">{w.temp}</div>
                  <div className="text-[10px] text-dark-500">{w.condition}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Countdown Timer */}
      {countdown && !countdown.expired && (
        <div className="mx-4 md:mx-8 mt-6 animate-fade-in-up">
          <div className="glass-card p-6">
            <h3 className="text-sm font-medium text-dark-400 mb-4">✈️ Departure Countdown</h3>
            <div className="grid grid-cols-4 gap-4">
              {[
                { label: 'Days', value: countdown.days },
                { label: 'Hours', value: countdown.hours },
                { label: 'Minutes', value: countdown.minutes },
                { label: 'Seconds', value: countdown.seconds },
              ].map(item => (
                <div key={item.label} className="text-center">
                  <div className="text-3xl md:text-4xl font-bold font-display gradient-text">{String(item.value).padStart(2, '0')}</div>
                  <div className="text-xs text-dark-500 mt-1">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions Grid */}
      <div className="px-4 md:px-8 mt-8">
        <h2 className="font-display text-2xl font-bold mb-6">Your Trip at a Glance</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[
            { icon: '📋', label: 'Day-by-Day Itinerary', desc: `${numDays} days planned`, action: onViewItinerary, color: '#748ffc' },
            { icon: '🗺️', label: 'Interactive Map', desc: 'Routes & waypoints', action: onViewMap, color: '#69db7c' },
            { icon: '🚆', label: 'Transport Compare', desc: 'Compare all options', action: onViewTransport, color: '#4dabf7' },
            { icon: '🏨', label: 'Accommodation', desc: 'Hotels & stays', action: onViewAccommodation, color: '#ffa94d' },
            { icon: '🍽️', label: 'Dining & Food', desc: 'Restaurants & cuisine', action: onViewDining, color: '#f06595' },
            { icon: '🏢', label: 'Travel Agencies', desc: 'Packages & deals', action: onViewAgencies, color: '#845ef7' },
            { icon: '💰', label: 'Budget Tracker', desc: formatCurrency(tripData?.budget || 0, tripData?.currency), action: onViewBudget, color: '#20c997' },
            { icon: '✨', label: 'Smart Features', desc: 'AI-powered insights', action: onViewSmart, color: '#da77f2' },
          ].map((item, i) => (
            <button
              key={i}
              onClick={item.action}
              className="glass-card p-5 text-left group animate-fade-in-up"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-3 transition-transform group-hover:scale-110"
                style={{ background: `${item.color}15` }}>
                {item.icon}
              </div>
              <h3 className="font-semibold text-sm mb-1">{item.label}</h3>
              <p className="text-xs text-dark-500">{item.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="px-4 md:px-8 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Trip Highlights from Claude */}
          {highlights.length > 0 && (
            <div className="glass-card p-6 animate-fade-in-up">
              <h3 className="font-display text-lg font-bold mb-4">🌟 Trip Highlights</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {highlights.map((h, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white/5">
                    <span className="text-primary-400 text-lg mt-0.5">✦</span>
                    <span className="text-sm text-dark-300">{h}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Trip Vibes */}
          {tripData?.vibes?.length > 0 && (
            <div className="glass-card p-6 animate-fade-in-up">
              <h3 className="font-display text-lg font-bold mb-4">🎨 Trip Vibes</h3>
              <div className="flex flex-wrap gap-2">
                {tripData.vibes.map(v => (
                  <span key={v} className="px-4 py-2 rounded-full text-sm bg-primary-500/10 text-primary-400 border border-primary-500/20">
                    {v}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Destination Preview Cards */}
          <div className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <h3 className="font-display text-lg font-bold mb-4">🌍 Destinations</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {destinations.map((dest, i) => (
                <div key={i} className="glass-card overflow-hidden group cursor-pointer" onClick={onViewItinerary}>
                  <div className="relative h-40 overflow-hidden">
                    <img src={getUnsplashUrl(dest + ' city', 600, 400)} alt={dest} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      onError={(e) => { e.target.src = getUnsplashUrl('travel destination', 600, 400); }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-dark-950/80 to-transparent" />
                    <div className="absolute bottom-3 left-4">
                      <h4 className="font-display text-lg font-bold">{dest}</h4>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span className="px-2 py-1 rounded-full text-xs bg-dark-950/60 backdrop-blur-sm">
                        📊 Crowd: {crowdLevel}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Carbon Footprint */}
          <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <h3 className="font-display text-lg font-bold mb-3">🌱 Carbon Footprint</h3>
            <div className="flex items-center gap-4">
              <div className="text-3xl font-bold gradient-text">{carbonFootprint} kg</div>
              <div className="text-sm text-dark-400">CO₂ estimated</div>
            </div>
            <p className="text-sm text-emerald-400 mt-3">💡 {getEcoAlternative(tripData?.transportMode || 'mixed')}</p>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Budget Breakdown from Claude */}
          {itinerary?.budget_breakdown && (
            <div className="glass-card p-6 animate-fade-in-up">
              <h3 className="font-display text-lg font-bold mb-4">💰 Budget Overview</h3>
              <div className="space-y-3">
                {[
                  { label: 'Accommodation', value: itinerary.budget_breakdown.accommodation, color: '#ffa94d' },
                  { label: 'Travel', value: itinerary.budget_breakdown.travel, color: '#4dabf7' },
                  { label: 'Food', value: itinerary.budget_breakdown.food, color: '#f06595' },
                  { label: 'Experiences', value: itinerary.budget_breakdown.experiences, color: '#845ef7' },
                  { label: 'Miscellaneous', value: itinerary.budget_breakdown.miscellaneous, color: '#868e96' },
                ].map(item => (
                  <div key={item.label} className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-2 text-dark-400">
                      <span className="w-2 h-2 rounded-full" style={{ background: item.color }} />
                      {item.label}
                    </span>
                    <span className="font-medium">{formatCurrency(item.value || 0, tripData?.currency)}</span>
                  </div>
                ))}
                <div className="border-t border-white/10 pt-2 flex justify-between text-sm font-bold">
                  <span>Total</span>
                  <span className="text-emerald-400">{formatCurrency(itinerary.budget_breakdown.total_spent || 0, tripData?.currency)}</span>
                </div>
                {itinerary.budget_breakdown.remaining > 0 && (
                  <p className="text-xs text-emerald-400">✨ {formatCurrency(itinerary.budget_breakdown.remaining, tripData?.currency)} remaining!</p>
                )}
              </div>
            </div>
          )}

          {/* Pre-Trip Checklist */}
          <div className="glass-card p-6 animate-fade-in-up">
            <h3 className="font-display text-lg font-bold mb-4">✅ Pre-Trip Checklist</h3>
            <div className="space-y-2">
              {checklist.map(item => (
                <label key={item.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => toggleCheckItem(item.id)}
                    className="w-5 h-5 rounded accent-primary-500"
                  />
                  <span className={`text-sm ${item.checked ? 'line-through text-dark-500' : ''}`}>{item.label}</span>
                </label>
              ))}
            </div>
            <div className="mt-3 text-xs text-dark-500">
              {checklist.filter(i => i.checked).length}/{checklist.length} completed
            </div>
          </div>

          {/* Packing Suggestions from Claude */}
          {packingSuggestions.length > 0 && (
            <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
              <h3 className="font-display text-lg font-bold mb-4">🎒 Packing Suggestions</h3>
              <div className="flex flex-wrap gap-2">
                {packingSuggestions.map((item, i) => (
                  <span key={i} className="px-3 py-1.5 rounded-full text-xs bg-white/5 border border-white/10 text-dark-300">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Leaderboard */}
          <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <h3 className="font-display text-lg font-bold mb-4">🏆 Popular Destinations</h3>
            {leaderboard.length > 0 ? (
              <div className="space-y-2">
                {leaderboard.slice(0, 5).map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-2">
                    <span className="flex items-center gap-2">
                      <span className="text-sm font-bold text-dark-500">{i + 1}.</span>
                      <span className="text-sm">{item.destination}</span>
                    </span>
                    <span className="text-xs text-dark-500">{item.count} trips</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-dark-500">Plan trips to see the leaderboard!</p>
            )}
          </div>

          {/* Quick Stats */}
          <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <h3 className="font-display text-lg font-bold mb-4">📊 Trip Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-dark-400">Duration</span>
                <span className="font-medium">{numDays} days</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-dark-400">Transport</span>
                <span className="font-medium capitalize">{tripData?.transportMode}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-dark-400">Stay Style</span>
                <span className="font-medium capitalize">{tripData?.accommodationType}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-dark-400">Budget/person</span>
                <span className="font-medium">{formatCurrency(Math.round((tripData?.budget || 0) / totalTravelers), tripData?.currency)}</span>
              </div>
              {bestTime && (
                <div className="flex justify-between text-sm">
                  <span className="text-dark-400">Best Time</span>
                  <span className="font-medium text-emerald-400 text-right max-w-[60%]">{bestTime}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Plan New Trip at Bottom */}
      <div className="px-4 md:px-8 mt-12 mb-20 text-center animate-fade-in-up">
        <h2 className="font-display text-2xl font-bold mb-4">Ready for another adventure?</h2>
        <button onClick={onNewTrip} className="btn-primary py-4 px-12 text-lg shadow-xl hover:scale-105 transition-transform">
          Tell me about your next trip!
        </button>
      </div>

      {/* First-time tooltip */}
      {showTooltip && (
        <div className="fixed bottom-24 right-6 z-50 animate-fade-in-up no-print">
          <div className="bg-primary-600 text-white px-4 py-3 rounded-xl text-sm max-w-xs shadow-lg relative">
            <button onClick={() => setShowTooltip(false)} className="absolute top-1 right-2 text-white/60 hover:text-white">×</button>
            💡 Click the chat icon below to ask your AI travel assistant anything or modify your trip!
            <div className="tooltip-arrow" />
          </div>
        </div>
      )}
    </div>
  );
}
