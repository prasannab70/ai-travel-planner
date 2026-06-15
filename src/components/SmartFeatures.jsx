import React, { useState, useEffect } from 'react';
import { callAIChat, getUnsplashUrl } from '../utils/api';
import { getGroupConfig, calculateCarbonFootprint, getEcoAlternative, formatCurrency, daysBetween, estimateCrowdLevel, POPULAR_DESTINATIONS } from '../utils/helpers';
import { getSavedTrips } from '../utils/storage';

export default function SmartFeatures({ tripData, darkMode, onSurpriseReveal }) {
  const [surpriseRevealed, setSurpriseRevealed] = useState(false);
  const [surpriseDest, setSurpriseDest] = useState(null);
  const [seasonalAdvice, setSeasonalAdvice] = useState(null);
  const [localsTips, setLocalsTips] = useState(null);
  const [visaInfo, setVisaInfo] = useState(null);
  const [healthInfo, setHealthInfo] = useState(null);
  const [loading, setLoading] = useState({});
  const [compareTrips, setCompareTrips] = useState([]);

  const destinations = tripData?.destinations?.filter(d => d) || ['Destination'];
  const groupConfig = getGroupConfig(tripData?.groupType || 'solo');
  const numDays = daysBetween(tripData?.startDate, tripData?.endDate);
  const savedTrips = getSavedTrips();

  // Carbon footprint
  const distance = numDays * 150; // rough estimate
  const carbonKg = calculateCarbonFootprint(distance, tripData?.transportMode || 'mixed');
  const ecoTip = getEcoAlternative(tripData?.transportMode || 'mixed');

  // Crowd level
  const travelMonth = new Date(tripData?.startDate || Date.now()).getMonth();
  const crowdLevel = estimateCrowdLevel(travelMonth);

  const handleSurpriseMe = () => {
    const vibes = tripData?.vibes || [];
    const budget = Number(tripData?.budget || 1000);

    let candidates = POPULAR_DESTINATIONS.filter(d => {
      if (vibes.length > 0) return vibes.some(v => d.vibes.includes(v));
      return true;
    });

    if (candidates.length === 0) candidates = POPULAR_DESTINATIONS;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    setSurpriseDest(pick);

    // Dramatic reveal
    setTimeout(() => setSurpriseRevealed(true), 100);

    if (typeof window.confetti === 'function') {
      setTimeout(() => {
        window.confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
      }, 1500);
    }
  };

  const loadSeasonalAdvice = async () => {
    setLoading(prev => ({ ...prev, seasonal: true }));
    const prompt = `For ${destinations.join(', ')}, what are the best months to visit? The user plans to visit in ${new Date(tripData?.startDate || Date.now()).toLocaleString('default', { month: 'long' })}. Is this a good time? Warn if off-season. Keep it to 3-4 sentences.`;
    const result = await callAIChat(prompt);
    setSeasonalAdvice(result);
    setLoading(prev => ({ ...prev, seasonal: false }));
  };

  const loadLocalsTips = async () => {
    setLoading(prev => ({ ...prev, locals: true }));
    const prompt = `Give 5 insider tips from locals for visiting ${destinations[0]}. The traveler is a ${groupConfig.label} type (${groupConfig.tone}). Format as numbered list. Be specific and practical.`;
    const result = await callAIChat(prompt);
    setLocalsTips(result);
    setLoading(prev => ({ ...prev, locals: false }));
  };

  const loadVisaInfo = async () => {
    setLoading(prev => ({ ...prev, visa: true }));
    const prompt = `What are the general visa and entry requirements for visiting ${destinations.join(', ')}? Include passport validity, visa on arrival info, and any special requirements. Keep it concise, 4-5 sentences.`;
    const result = await callAIChat(prompt);
    setVisaInfo(result);
    setLoading(prev => ({ ...prev, visa: false }));
  };

  const loadHealthInfo = async () => {
    setLoading(prev => ({ ...prev, health: true }));
    const prompt = `What vaccinations and health precautions are recommended for traveling to ${destinations.join(', ')}? Include any mandatory vaccines, recommended vaccines, and general health tips. Keep it to 4-5 sentences.`;
    const result = await callAIChat(prompt);
    setHealthInfo(result);
    setLoading(prev => ({ ...prev, health: false }));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="font-display text-3xl font-bold mb-2">✨ Smart Features</h1>
      <p className="text-dark-400 mb-8">AI-powered insights for your {groupConfig.icon} {groupConfig.label} trip</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Surprise Me */}
        <div className="glass-card p-6 animate-fade-in-up">
          <h3 className="font-display text-xl font-bold mb-3">🎲 Surprise Me!</h3>
          <p className="text-sm text-dark-400 mb-4">Let AI pick a mystery destination based on your vibes and budget</p>

          {surpriseDest && surpriseRevealed ? (
            <div className="animate-unveil">
              <div className="relative rounded-xl overflow-hidden mb-4">
                <img src={getUnsplashUrl(surpriseDest.name + ' landscape', 600, 400)} alt={surpriseDest.name} className="w-full h-48 object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-950/80 to-transparent" />
                <div className="absolute bottom-4 left-4">
                  <h4 className="font-display text-2xl font-bold">{surpriseDest.name}</h4>
                  <p className="text-sm text-dark-300">{surpriseDest.vibes.join(', ')}</p>
                </div>
              </div>
              <button onClick={handleSurpriseMe} className="btn-secondary text-sm w-full">🎲 Try Again</button>
            </div>
          ) : (
            <button onClick={handleSurpriseMe} className="btn-primary w-full text-lg py-4 animate-pulse-glow">
              ✨ Reveal My Surprise Destination
            </button>
          )}
        </div>

        {/* Carbon Footprint */}
        <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
          <h3 className="font-display text-xl font-bold mb-3">🌱 Carbon Footprint</h3>
          <div className="flex items-center gap-6 mb-4">
            <div>
              <div className="text-4xl font-bold gradient-text font-display">{carbonKg}</div>
              <div className="text-xs text-dark-500">kg CO₂ estimated</div>
            </div>
            <div className="flex-1">
              <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{
                  width: `${Math.min(100, (carbonKg / 1000) * 100)}%`,
                  background: carbonKg < 200 ? '#10b981' : carbonKg < 500 ? '#fbbf24' : '#ef4444',
                }} />
              </div>
              <div className="flex justify-between text-xs text-dark-500 mt-1">
                <span>Low</span><span>High</span>
              </div>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
            <p className="text-sm text-emerald-400">💡 {ecoTip}</p>
          </div>
          <div className="mt-3 text-xs text-dark-500">
            🌳 Offset: Plant ~{Math.ceil(carbonKg / 22)} trees to neutralize this trip's emissions
          </div>
        </div>

        {/* Crowd Level Predictor */}
        <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <h3 className="font-display text-xl font-bold mb-3">📊 Crowd Level Predictor</h3>
          <div className="flex items-center gap-4 mb-4">
            <div className="text-3xl font-bold" style={{
              color: { Low: '#10b981', Medium: '#fbbf24', High: '#f97316', 'Very High': '#ef4444', Peak: '#ef4444' }[crowdLevel]
            }}>{crowdLevel}</div>
            <span className="text-sm text-dark-400">
              for {new Date(tripData?.startDate || Date.now()).toLocaleString('default', { month: 'long', year: 'numeric' })}
            </span>
          </div>
          <div className="flex gap-1 mb-3">
            {['Low', 'Medium', 'High', 'Very High', 'Peak'].map((level, i) => (
              <div key={level} className={`flex-1 h-4 rounded ${i === 0 ? 'rounded-l-full' : ''} ${i === 4 ? 'rounded-r-full' : ''}`}
                style={{
                  background: level === crowdLevel ? { Low: '#10b981', Medium: '#fbbf24', High: '#f97316', 'Very High': '#ef4444', Peak: '#ef4444' }[level] : 'rgba(255,255,255,0.05)',
                }} />
            ))}
          </div>
          <p className="text-xs text-dark-500">
            {crowdLevel === 'Peak' || crowdLevel === 'Very High'
              ? '⚠️ Expect large crowds. Book everything in advance!'
              : crowdLevel === 'Low'
              ? '✅ Great timing! Fewer crowds and better deals.'
              : '📌 Moderate crowds. Book popular attractions early.'}
          </p>
        </div>

        {/* Seasonal Advisor */}
        <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
          <h3 className="font-display text-xl font-bold mb-3">📅 Seasonal Trip Advisor</h3>
          {seasonalAdvice ? (
            <p className="text-sm text-dark-300 whitespace-pre-line">{seasonalAdvice}</p>
          ) : (
            <button onClick={loadSeasonalAdvice} disabled={loading.seasonal} className="btn-primary text-sm w-full">
              {loading.seasonal ? <LoadingSpinner /> : '🔍 Check Best Season'}
            </button>
          )}
        </div>

        {/* Locals Tips */}
        <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <h3 className="font-display text-xl font-bold mb-3">🗣️ Locals' Tips</h3>
          <p className="text-xs text-dark-500 mb-3">Insider tips tailored for {groupConfig.label}</p>
          {localsTips ? (
            <div className="text-sm text-dark-300 whitespace-pre-line">{localsTips}</div>
          ) : (
            <button onClick={loadLocalsTips} disabled={loading.locals} className="btn-primary text-sm w-full">
              {loading.locals ? <LoadingSpinner /> : '💡 Get Insider Tips'}
            </button>
          )}
        </div>

        {/* Visa & Entry */}
        <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.25s' }}>
          <h3 className="font-display text-xl font-bold mb-3">🛂 Visa & Entry Requirements</h3>
          {visaInfo ? (
            <p className="text-sm text-dark-300 whitespace-pre-line">{visaInfo}</p>
          ) : (
            <button onClick={loadVisaInfo} disabled={loading.visa} className="btn-primary text-sm w-full">
              {loading.visa ? <LoadingSpinner /> : '📋 Check Requirements'}
            </button>
          )}
        </div>

        {/* Health Advisory */}
        <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <h3 className="font-display text-xl font-bold mb-3">💉 Vaccination & Health</h3>
          {healthInfo ? (
            <p className="text-sm text-dark-300 whitespace-pre-line">{healthInfo}</p>
          ) : (
            <button onClick={loadHealthInfo} disabled={loading.health} className="btn-primary text-sm w-full">
              {loading.health ? <LoadingSpinner /> : '🏥 Check Health Advisory'}
            </button>
          )}
        </div>

        {/* Trip Comparison */}
        <div className="glass-card p-6 animate-fade-in-up md:col-span-2" style={{ animationDelay: '0.35s' }}>
          <h3 className="font-display text-xl font-bold mb-3">⚖️ Trip Comparison</h3>
          {savedTrips.length >= 2 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-2 text-dark-500">Feature</th>
                    {savedTrips.map((trip, i) => (
                      <th key={i} className="text-left py-2">{trip.destinations?.join(', ') || `Trip ${i + 1}`}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {['budget', 'groupType', 'transportMode', 'accommodationType'].map(field => (
                    <tr key={field} className="border-b border-white/5">
                      <td className="py-2 text-dark-500 capitalize">{field.replace(/([A-Z])/g, ' $1')}</td>
                      {savedTrips.map((trip, i) => (
                        <td key={i} className="py-2">{trip[field] || '—'}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-dark-500">Save at least 2 trips to compare them side by side.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function LoadingSpinner() {
  return (
    <span className="flex items-center justify-center gap-2">
      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      Loading...
    </span>
  );
}
