import React, { useState } from 'react';
import { formatCurrency, getGroupConfig } from '../utils/helpers';

export default function Agencies({ tripData, itinerary, darkMode, onViewAgency }) {
  const [compareList, setCompareList] = useState([]);
  const [filters, setFilters] = useState({ maxPrice: tripData?.budget || 100000, minRating: 0 });
  const [showCompare, setShowCompare] = useState(false);

  const groupConfig = getGroupConfig(tripData?.groupType || 'solo');
  const destinations = tripData?.destinations?.filter(d => d) || ['Destination'];

  // Use AI-generated agencies from itinerary if available, else fallback
  const aiAgencies = itinerary?.agencies || [];
  const agencies = aiAgencies.length > 0 ? aiAgencies.map(a => ({
    name: a.name,
    initials: a.name?.slice(0, 2).toUpperCase() || 'AG',
    color: ['#e23744', '#1a73e8', '#27ae60', '#f39c12', '#845ef7', '#2980b9', '#e74c3c'][Math.floor(Math.random() * 7)],
    rating: a.rating || 4.5,
    verified: true,
    pricePerPerson: a.price_per_person || 0,
    duration: a.duration_days ? `${a.duration_days} Days` : '5 Days',
    inclusions: a.includes || [],
    departureDates: ['Daily departures'],
    website: a.website_url || `https://www.google.com/search?q=${encodeURIComponent(a.name + ' travel india')}`,
    whatsapp: '9123456789',
    badge: a.badge || null,
    why_recommended: a.why_recommended || '',
    reviews: a.reviews || 0,
    places_covered: a.places_covered || destinations,
    is_featured: a.is_featured || false,
    price_per_person: a.price_per_person || 0,
    duration_days: a.duration_days || 5,
    includes: a.includes || [],
  })) : getAgencies(destinations, tripData, groupConfig);

  const filteredAgencies = agencies.filter(a =>
    (a.pricePerPerson || a.price_per_person) <= filters.maxPrice &&
    a.rating >= filters.minRating
  );

  const toggleCompare = (idx) => {
    if (compareList.includes(idx)) {
      setCompareList(compareList.filter(i => i !== idx));
    } else if (compareList.length < 3) {
      setCompareList([...compareList, idx]);
    }
  };

  const handleViewDetails = (agency) => {
    if (onViewAgency) {
      onViewAgency(agency);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">🏢 Travel Agencies & Packages</h1>
          <p className="text-dark-400 mt-1">Curated packages for {destinations.join(', ')}</p>
        </div>
        {compareList.length >= 2 && (
          <button onClick={() => setShowCompare(true)} className="btn-primary text-sm">
            📊 Compare ({compareList.length})
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="glass-card p-4 mb-6 flex flex-wrap gap-4 items-end">
        <div>
          <label className="text-xs text-dark-500 block mb-1">Max Price/Person</label>
          <div className="flex items-center gap-2">
            <span className="text-sm text-dark-400">{tripData?.currency === 'INR' ? '₹' : '$'}</span>
            <input type="number" 
              value={filters.maxPrice}
              onChange={e => setFilters({...filters, maxPrice: Number(e.target.value)})}
              className="input-styled w-32 py-2 text-sm" />
          </div>
        </div>
        <div>
          <label className="text-xs text-dark-500 block mb-1">Min Rating</label>
          <select className="input-styled w-24 py-2 text-sm" value={filters.minRating} onChange={e => setFilters({...filters, minRating: Number(e.target.value)})}>
            <option value={0}>Any</option>
            <option value={3}>3+ ★</option>
            <option value={4}>4+ ★</option>
            <option value={4.5}>4.5+ ★</option>
          </select>
        </div>
        <span className="text-xs text-dark-500 mb-2">{filteredAgencies.length} packages found</span>
      </div>

      {/* Compare Modal */}
      {showCompare && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/80 backdrop-blur-sm animate-fade-in" onClick={() => setShowCompare(false)}>
          <div className="glass-card p-6 max-w-4xl mx-4 w-full max-h-[80vh] overflow-y-auto animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-bold">📊 Package Comparison</h2>
              <button onClick={() => setShowCompare(false)} className="text-dark-400 hover:text-white text-xl">✕</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-2 text-dark-500 font-medium">Feature</th>
                    {compareList.map(idx => (
                      <th key={idx} className="text-left py-3 px-2 font-medium">{agencies[idx].name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: 'Price/Person', render: a => formatCurrency(a.pricePerPerson || a.price_per_person, tripData?.currency) },
                    { label: 'Rating', render: a => `${'★'.repeat(Math.floor(a.rating))} ${a.rating}` },
                    { label: 'Duration', render: a => a.duration || `${a.duration_days} days` },
                    { label: 'Inclusions', render: a => (a.inclusions || a.includes || []).join(', ') },
                    { label: 'Verified', render: a => a.verified ? '✅ Yes' : '❌ No' },
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-white/5">
                      <td className="py-3 px-2 text-dark-500">{row.label}</td>
                      {compareList.map(idx => (
                        <td key={idx} className="py-3 px-2">{row.render(agencies[idx])}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Agency Cards */}
      <div className="space-y-4">
        {filteredAgencies.map((agency, i) => (
          <div key={i} className="glass-card overflow-hidden animate-fade-in-up" style={{ animationDelay: `${i * 0.08}s` }}>
            <div className="flex flex-col md:flex-row">
              {/* Logo */}
              <div className="flex items-center justify-center w-full md:w-48 h-32 md:h-auto shrink-0 bg-gradient-to-br from-primary-500/10 to-purple-500/10">
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-bold font-display" style={{ background: (agency.color || '#C4531A') + '20', color: agency.color || '#C4531A' }}>
                  {agency.initials || agency.name?.slice(0, 2).toUpperCase()}
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 p-5">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-xl font-bold">{agency.name}</h3>
                      {agency.verified && <span className="px-2 py-0.5 rounded-full text-xs bg-blue-500/20 text-blue-400">✓ Verified</span>}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-amber-400 text-sm">{'★'.repeat(Math.floor(agency.rating))}</span>
                      <span className="text-sm text-dark-400">{agency.rating}</span>
                      {agency.reviews > 0 && <span className="text-xs text-dark-500">({agency.reviews} reviews)</span>}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold gradient-text">{formatCurrency(agency.pricePerPerson || agency.price_per_person, tripData?.currency)}</div>
                    <div className="text-xs text-dark-500">per person</div>
                  </div>
                </div>

                {/* Why Recommended */}
                {agency.why_recommended && (
                  <p className="text-xs text-dark-400 mb-2 italic">💡 {agency.why_recommended}</p>
                )}

                {/* Badges */}
                <div className="flex gap-2 mb-3">
                  {agency.badge && (
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      agency.badge === 'Best Value' || agency.badge === 'Best Match' ? 'bg-emerald-500/20 text-emerald-400' :
                      agency.badge === 'Budget Pick' ? 'bg-amber-500/20 text-amber-400' :
                      agency.badge === 'Premium' ? 'bg-purple-500/20 text-purple-400' :
                      'bg-amber-500/20 text-amber-400'
                    }`}>{agency.badge === 'Best Value' || agency.badge === 'Best Match' ? '💎' : '🔥'} {agency.badge}</span>
                  )}
                  <span className="text-xs text-dark-500">⏱️ {agency.duration || `${agency.duration_days} days`}</span>
                </div>

                {/* Inclusions */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {(agency.inclusions || agency.includes || []).map((inc, j) => (
                    <span key={j} className="text-xs px-2 py-1 rounded-full bg-white/5 text-dark-400">✓ {inc}</span>
                  ))}
                </div>

                {/* Places Covered */}
                {agency.places_covered?.length > 0 && (
                  <div className="text-xs text-dark-500 mb-3">
                    📍 {agency.places_covered.join(', ')}
                  </div>
                )}

                {/* Actions - Fixed: View Details navigates in-app */}
                <div className="flex flex-wrap gap-3">
                  <button onClick={() => handleViewDetails(agency)}
                    className="btn-primary text-sm py-2 px-5">
                    👁️ View Details
                  </button>
                  <a href={`https://www.google.com/search?q=${encodeURIComponent(agency.name + ' travel india contact')}`}
                    target="_blank" rel="noopener noreferrer"
                    className="btn-secondary text-sm py-2 px-5 !bg-emerald-500/10 !border-emerald-500/20 !text-emerald-400">
                    📞 Contact
                  </a>
                  <button onClick={() => toggleCompare(i)}
                    className={`btn-secondary text-sm py-2 px-4 ${compareList.includes(i) ? '!bg-primary-500/20 !border-primary-500/30 !text-primary-400' : ''}`}>
                    {compareList.includes(i) ? '✓ Added' : '+ Compare'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function getAgencies(destinations, tripData, groupConfig) {
  const dest = destinations[0] || 'Destination';
  const destEncoded = encodeURIComponent(dest + ' travel packages India');
  const budget = Number(tripData?.budget || 100000);
  const basePrice = Math.round(budget * 0.7);

  return [
    {
      name: 'MakeMyTrip',
      initials: 'MM',
      color: '#e23744',
      rating: 4.5,
      verified: true,
      pricePerPerson: Math.round(basePrice * 0.7),
      duration: '5 Days / 4 Nights',
      inclusions: ['Hotels', 'Breakfast', 'Sightseeing', 'Airport Transfer'],
      departureDates: ['Daily departures'],
      website: `https://www.makemytrip.com/holidays-india/${encodeURIComponent(dest.toLowerCase().replace(/\s+/g, '-'))}-packages.html`,
      whatsapp: '9123456789',
      badge: 'Best Value',
      places_covered: destinations,
      reviews: 1240,
      why_recommended: 'Best overall value with trusted service',
    },
    {
      name: 'Thomas Cook India',
      initials: 'TC',
      color: '#1a73e8',
      rating: 4.6,
      verified: true,
      pricePerPerson: Math.round(basePrice * 1.0),
      duration: '7 Days / 6 Nights',
      inclusions: ['Flights', 'Hotels', 'All Meals', 'Sightseeing', 'Airport Transfer', 'Guide'],
      departureDates: ['Jun 15', 'Jul 1', 'Jul 15', 'Aug 5'],
      website: `https://www.thomascook.in/holidays/search?destination=${encodeURIComponent(dest)}`,
      whatsapp: '9876543210',
      badge: 'Most Popular',
      places_covered: destinations,
      reviews: 890,
      why_recommended: 'Premium all-inclusive experience',
    },
    {
      name: 'Thrillophilia',
      initials: 'TH',
      color: '#27ae60',
      rating: 4.7,
      verified: true,
      pricePerPerson: Math.round(basePrice * 0.8),
      duration: '5 Days / 4 Nights',
      inclusions: ['Hotels', 'Meals', 'Adventure Activities', 'Transport', 'Guide'],
      departureDates: ['Daily departures'],
      website: `https://www.thrillophilia.com/${encodeURIComponent(dest.toLowerCase().replace(/\s+/g, '-'))}-tourism`,
      whatsapp: '9876543212',
      badge: 'Best Value',
      places_covered: destinations,
      reviews: 560,
      why_recommended: 'Great for adventure and unique experiences',
    },
  ];
}
