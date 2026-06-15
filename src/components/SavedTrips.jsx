import React from 'react';
import { getSavedTrips, setCurrentTrip, deleteSavedTrip } from '../utils/storage';
import { formatCurrency, daysBetween } from '../utils/helpers';
import { getUnsplashUrl } from '../utils/api';

export default function SavedTrips({ setView, setTripData, setItinerary }) {
  const savedTrips = getSavedTrips();

  const handleOpenTrip = (trip) => {
    // Reopen the full plan
    setTripData(trip);
    setItinerary(trip.itinerary || null);
    setCurrentTrip({ tripData: trip, itinerary: trip.itinerary || null, id: trip.id || Date.now().toString() });
    setView('dashboard');  // matches VIEWS.DASHBOARD value
  };

  const handleDeleteTrip = (e, tripId) => {
    e.stopPropagation();
    if (confirm('Delete this saved trip?')) {
      deleteSavedTrip(tripId);
      // Force re-render by triggering parent
      if (window.showToast) window.showToast('Trip deleted');
      // Force component to re-render
      window.location.reload();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="font-display text-3xl font-bold mb-2">🗂️ My Saved Trips</h1>
      <p className="text-dark-400 mb-8">View and reopen your previously planned adventures.</p>

      {savedTrips.length === 0 ? (
        <div className="text-center p-12 glass-card">
          <div className="text-6xl mb-4 animate-float">🗺️</div>
          <h3 className="font-display text-xl font-bold mb-2">No saved trips yet</h3>
          <p className="text-dark-300">Plan your first trip and it'll show up here!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {savedTrips.map((trip, i) => {
            const dests = trip.destinations?.filter(d => d) || ['Unknown Destination'];
            const numDays = daysBetween(trip.startDate, trip.endDate) || 1;
            const savedDate = new Date(trip.savedAt || Date.now()).toLocaleDateString();
            const hasItinerary = !!trip.itinerary;

            return (
              <div key={trip.id || i} onClick={() => handleOpenTrip(trip)} className="glass-card overflow-hidden group cursor-pointer hover:bg-white/5 transition-colors animate-fade-in-up" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="flex">
                  <img src={getUnsplashUrl(dests[0] + ' travel', 200, 200)} alt={dests[0]} className="w-24 h-24 object-cover shrink-0"
                    onError={(e) => { e.target.src = getUnsplashUrl('travel landscape scenic', 200, 200); }} />
                  <div className="p-4 flex-1">
                    <div className="flex items-start justify-between">
                      <h3 className="font-display text-lg font-bold">{dests.join(' → ')}</h3>
                      <button onClick={(e) => handleDeleteTrip(e, trip.id)} className="text-dark-500 hover:text-rose-400 transition-colors text-sm ml-2" title="Delete trip">
                        🗑️
                      </button>
                    </div>
                    <div className="flex flex-col gap-1 mt-2 text-xs text-dark-400">
                      <span>📅 Saved on: {savedDate}</span>
                      <span>⏱️ {numDays} Days</span>
                      <span>💰 {formatCurrency(trip.budget || 0, trip.currency)}</span>
                    </div>
                    {hasItinerary && (
                      <span className="inline-block mt-2 px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        ✅ Full itinerary saved
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
