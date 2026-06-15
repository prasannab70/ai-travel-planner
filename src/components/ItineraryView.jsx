import React, { useState } from 'react';
import { getUnsplashUrl } from '../utils/api';
import { formatCurrency, daysBetween, getGroupConfig } from '../utils/helpers';
import { saveJournalEntry, getJournal } from '../utils/storage';

export default function ItineraryView({ tripData, itinerary, setItinerary, darkMode }) {
  const [expandedDay, setExpandedDay] = useState(0);
  const [journalDay, setJournalDay] = useState(null);
  const [journalText, setJournalText] = useState('');

  const groupConfig = getGroupConfig(tripData?.groupType || 'solo');
  const numDays = daysBetween(tripData?.startDate, tripData?.endDate) || 1;
  const journal = getJournal(tripData?.id || 'current');
  const destinations = tripData?.destinations?.filter(d => d) || ['Destination'];

  // Ensure dynamic looping over route array
  const route = itinerary?.route || [];

  const handleSaveJournal = (day) => {
    saveJournalEntry(tripData?.id || 'current', day, journalText);
    setJournalDay(null);
    setJournalText('');
  };

  if (!route.length) {
    return <div className="p-8 text-center">Loading itinerary...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold">📋 Day-by-Day Itinerary</h1>
          <p className="text-dark-400 mt-1">{route.length} days • {destinations.join(' → ')} • {groupConfig.icon} {groupConfig.label}</p>
        </div>
        <span className="px-3 py-1.5 rounded-full text-sm font-medium hidden sm:inline-block" style={{ background: `${groupConfig.color}15`, color: groupConfig.color }}>
          {groupConfig.icon} {groupConfig.label}
        </span>
      </div>

      {/* Day Cards */}
      <div className="space-y-4">
        {route.map((dayObj, dayIdx) => {
          const isExpanded = expandedDay === dayIdx;
          const dayDate = tripData?.startDate
            ? new Date(new Date(tripData.startDate).getTime() + dayIdx * 86400000).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
            : `Day ${dayObj.day}`;
          const existingJournal = journal[dayObj.day];

          return (
            <div key={dayIdx} className="glass-card overflow-hidden animate-fade-in-up" style={{ animationDelay: `${dayIdx * 0.05}s` }}>
              {/* Day Header */}
              <button
                onClick={() => setExpandedDay(isExpanded ? -1 : dayIdx)}
                className="w-full flex items-center justify-between p-5 hover:bg-white/3 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center text-white font-bold text-lg">
                    {dayObj.day}
                  </div>
                  <div className="text-left">
                    <h3 className="font-display text-lg font-bold">{dayObj.city}</h3>
                    <p className="text-sm text-dark-500">{dayDate} • {dayObj.highlights?.length || 0} highlights</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-2xl transition-transform ${isExpanded ? 'rotate-180' : ''}`}>▾</span>
                </div>
              </button>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="px-5 pb-5 animate-fade-in">
                  
                  {/* Highlights */}
                  {dayObj.highlights?.length > 0 && (
                    <div className="mb-6">
                      <h4 className="font-medium text-sm text-primary-400 mb-2 uppercase tracking-wider">🌟 Highlights</h4>
                      <ul className="list-disc pl-5 space-y-1 text-sm">
                        {dayObj.highlights.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Experiences */}
                  {dayObj.experiences?.length > 0 && (
                    <div className="mb-6">
                      <h4 className="font-medium text-sm text-primary-400 mb-2 uppercase tracking-wider">🎯 Experiences</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {dayObj.experiences.map((exp, i) => (
                          <div key={i} className="bg-white/5 p-3 rounded-xl border border-white/10">
                            <h5 className="font-bold text-sm">{exp.name}</h5>
                            <p className="text-xs text-dark-300 mt-1 mb-2">{exp.description}</p>
                            <div className="flex justify-between items-center text-xs font-mono">
                              <span className="text-emerald-400">{exp.price}</span>
                              <span className="text-dark-500">⏱️ {exp.duration}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Food */}
                  {dayObj.food?.length > 0 && (
                    <div className="mb-6">
                      <h4 className="font-medium text-sm text-primary-400 mb-2 uppercase tracking-wider">🍽️ Food & Dining</h4>
                      <div className="space-y-3">
                        {dayObj.food.map((f, i) => (
                          <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between bg-white/5 p-3 rounded-xl border border-white/10">
                            <div>
                              <span className="text-xs font-medium px-2 py-1 rounded-full bg-orange-500/10 text-orange-400 mr-2">{f.type}</span>
                              <span className="font-bold text-sm">{f.dish}</span>
                              <p className="text-xs text-dark-300 mt-1">@ {f.restaurant}</p>
                            </div>
                            <div className="mt-2 sm:mt-0 flex items-center gap-3">
                              <span className="text-xs font-mono text-emerald-400">{f.price_range}</span>
                              <button onClick={() => {
                                window.open(`https://www.google.com/maps/search/${encodeURIComponent(f.maps_query || f.restaurant)}`, '_blank');
                                if (window.showToast) window.showToast('Opening Google Maps...');
                              }} className="btn-secondary text-xs px-3 py-1">📍 Map</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hotel */}
                  {dayObj.hotel && (
                    <div className="mb-6">
                      <h4 className="font-medium text-sm text-primary-400 mb-2 uppercase tracking-wider">🏨 Accommodation</h4>
                      <div className="bg-white/5 p-4 rounded-xl border border-white/10 flex flex-col sm:flex-row sm:items-center gap-4">
                        <div className="flex-1">
                          <h5 className="font-bold text-md">{dayObj.hotel.name}</h5>
                          <div className="text-amber-400 text-xs mt-1">
                            {'★'.repeat(dayObj.hotel.stars || 3)}{'☆'.repeat(5 - (dayObj.hotel.stars || 3))}
                          </div>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {dayObj.hotel.amenities?.map((a, i) => (
                              <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-dark-300">{a}</span>
                            ))}
                          </div>
                        </div>
                        <div className="text-right flex flex-row sm:flex-col items-center sm:items-end justify-between gap-3">
                          <div>
                            <span className="font-bold text-emerald-400 block">{formatCurrency(dayObj.hotel.price_per_night, tripData?.currency)}</span>
                            <span className="text-[10px] text-dark-500">per night</span>
                          </div>
                          <button onClick={() => {
                            if (window.showToast) window.showToast('Opening booking page...');
                            window.open(dayObj.hotel.booking_url || `https://www.makemytrip.com/hotels/hotel-listing/?searchText=${encodeURIComponent(dayObj.hotel.name)}+${encodeURIComponent(dayObj.city)}`, '_blank');
                          }} className="btn-primary text-xs px-4 py-1.5">Book</button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Travel Info */}
                  {dayObj.distance_from_prev_km > 0 && (
                    <div className="bg-primary-500/10 border border-primary-500/20 rounded-xl p-3 mb-4 text-xs text-primary-300 flex items-center justify-between">
                      <span>🚗 Distance from previous: {dayObj.distance_from_prev_km} km</span>
                      <span>⏱️ Travel time: {dayObj.travel_time}</span>
                    </div>
                  )}

                  {/* Journal */}
                  {journalDay === dayObj.day ? (
                    <div className="mt-4 border-t border-white/10 pt-4">
                      <textarea
                        className="input-styled min-h-24 w-full"
                        placeholder="Write about your day..."
                        value={journalText}
                        onChange={e => setJournalText(e.target.value)}
                      />
                      <div className="flex gap-2 mt-2">
                        <button onClick={() => handleSaveJournal(dayObj.day)} className="btn-primary text-sm px-4 py-2">Save Entry</button>
                        <button onClick={() => setJournalDay(null)} className="btn-secondary text-sm px-4 py-2">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 border-t border-white/10 pt-4">
                      <button
                        onClick={() => { setJournalDay(dayObj.day); setJournalText(existingJournal?.text || ''); }}
                        className="text-sm text-primary-400 hover:text-primary-300 flex items-center gap-2"
                      >
                        📝 {existingJournal ? 'Edit Journal Entry' : 'Write Journal Entry'}
                      </button>
                      {existingJournal && journalDay !== dayObj.day && (
                        <p className="text-sm text-dark-300 mt-2 italic bg-white/5 p-3 rounded-lg">"{existingJournal.text}"</p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
