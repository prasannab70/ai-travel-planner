import React, { useState } from 'react';
import { getUnsplashUrl } from '../utils/api';
import { formatCurrency, getGroupConfig, generateConfirmation, getDestinationRestaurants, getDestinationFood } from '../utils/helpers';

export default function Dining({ tripData, darkMode }) {
  const [bookingModal, setBookingModal] = useState(null);
  const [bookingForm, setBookingForm] = useState({ date: '', time: '19:00', partySize: 2 });
  const [confirmation, setConfirmation] = useState(null);
  const [activeDestIdx, setActiveDestIdx] = useState(0);

  const destinations = tripData?.destinations?.filter(d => d) || ['Destination'];
  const groupConfig = getGroupConfig(tripData?.groupType || 'solo');
  const activeDest = destinations[activeDestIdx] || destinations[0];

  const restaurants = getRestaurants(activeDest, groupConfig, tripData);
  const streetFood = getStreetFood(activeDest);

  const handleBooking = () => {
    const conf = generateConfirmation();
    setConfirmation({
      restaurant: bookingModal.name,
      date: bookingForm.date,
      time: bookingForm.time,
      partySize: bookingForm.partySize,
      ref: conf,
    });
    setBookingModal(null);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">🍽️ Dining & Food</h1>
          <p className="text-dark-400 mt-1">Curated restaurants for {groupConfig.label} • {tripData?.dietaryRestrictions || 'All cuisines'}</p>
        </div>
        <span className="px-3 py-1.5 rounded-full text-sm" style={{ background: `${groupConfig.color}15`, color: groupConfig.color }}>
          {groupConfig.icon} {groupConfig.label}
        </span>
      </div>

      {/* Destination Tabs */}
      {destinations.length > 1 && (
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {destinations.map((dest, i) => (
            <button key={i} onClick={() => setActiveDestIdx(i)}
              className={`px-5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${activeDestIdx === i ? 'bg-primary-500 text-white' : 'bg-white/5 text-dark-400 hover:bg-white/10'}`}>
              {dest}
            </button>
          ))}
        </div>
      )}

      {/* Booking Confirmation Modal */}
      {confirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/80 backdrop-blur-sm animate-fade-in" onClick={() => setConfirmation(null)}>
          <div className="glass-card p-8 max-w-md mx-4 text-center animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="font-display text-2xl font-bold mb-2">Table Booked!</h2>
            <p className="text-dark-300 mb-4">
              Table for <span className="font-bold text-primary-400">{confirmation.partySize}</span> booked at <span className="font-bold text-primary-400">{confirmation.restaurant}</span> on <span className="font-semibold">{confirmation.date}</span> at <span className="font-semibold">{confirmation.time}</span>
            </p>
            <div className="bg-white/5 rounded-xl p-4 mb-4">
              <span className="text-xs text-dark-500">Reference #</span>
              <div className="text-2xl font-bold font-mono gradient-text">{confirmation.ref}</div>
            </div>
            <button onClick={() => setConfirmation(null)} className="btn-primary px-8">Done</button>
          </div>
        </div>
      )}

      {/* Booking Form Modal */}
      {bookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/80 backdrop-blur-sm animate-fade-in" onClick={() => setBookingModal(null)}>
          <div className="glass-card p-6 max-w-md mx-4 animate-scale-in" onClick={e => e.stopPropagation()}>
            <h2 className="font-display text-xl font-bold mb-4">📋 Book a Table</h2>
            <h3 className="text-primary-400 font-semibold mb-4">{bookingModal.name}</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-dark-500 block mb-1">Date</label>
                <input type="date" className="input-styled" value={bookingForm.date} onChange={e => setBookingForm({...bookingForm, date: e.target.value})} />
              </div>
              <div>
                <label className="text-xs text-dark-500 block mb-1">Time</label>
                <select className="input-styled" value={bookingForm.time} onChange={e => setBookingForm({...bookingForm, time: e.target.value})}>
                  {['12:00', '12:30', '13:00', '13:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-dark-500 block mb-1">Party Size</label>
                <div className="flex items-center gap-4">
                  <button onClick={() => setBookingForm({...bookingForm, partySize: Math.max(1, bookingForm.partySize - 1)})} className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-lg">−</button>
                  <span className="text-xl font-bold w-8 text-center">{bookingForm.partySize}</span>
                  <button onClick={() => setBookingForm({...bookingForm, partySize: bookingForm.partySize + 1})} className="w-10 h-10 rounded-xl bg-primary-500/20 text-primary-400 flex items-center justify-center text-lg">+</button>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={handleBooking} className="btn-primary flex-1">Confirm Booking</button>
                <button onClick={() => setBookingModal(null)} className="btn-secondary">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Restaurant Cards */}
      <div className="space-y-4 mb-8">
        {restaurants.map((rest, i) => (
          <div key={i} className="glass-card overflow-hidden animate-fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="flex flex-col md:flex-row">
              <div className="relative w-full md:w-64 h-48 md:h-auto shrink-0">
                <img src={getUnsplashUrl(rest.cuisine + ' food restaurant ' + activeDest, 500, 400)} alt={rest.name} className="w-full h-full object-cover"
                  onError={e => { e.target.src = getUnsplashUrl('restaurant food', 500, 400); }} />
                {rest.awards.map((award, j) => (
                  <span key={j} className="absolute top-3 left-3 px-2 py-1 rounded-full text-xs font-bold bg-gold-500/90 text-dark-900">{award}</span>
                ))}
              </div>
              <div className="flex-1 p-5">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-display text-xl font-bold">{rest.name}</h3>
                    <p className="text-sm text-dark-400 mt-0.5">{rest.cuisine}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold">{formatCurrency(rest.avgCost, tripData?.currency)}</span>
                    <span className="text-xs text-dark-500 block">per person</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-amber-400">{'★'.repeat(Math.floor(rest.rating))}{'☆'.repeat(5 - Math.floor(rest.rating))}</span>
                  <span className="text-sm text-dark-400">{rest.rating}</span>
                </div>
                <div className="mb-3">
                  <span className="text-xs text-dark-500">🍳 Signature Dish:</span>
                  <span className="text-sm font-medium ml-2">{rest.signature}</span>
                </div>
                <div className="flex flex-wrap gap-2 mb-4">
                  {rest.dietary.map((d, j) => (
                    <span key={j} className="text-xs px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-400">{d}</span>
                  ))}
                </div>
                <button onClick={() => {
                  const query = rest.name ? `${rest.name} ${activeDest}` : `best restaurants in ${activeDest}`;
                  window.open(`https://www.google.com/maps/search/${encodeURIComponent(query)}`, '_blank');
                  // Trigger toast if possible (we'll implement this later)
                  if (window.showToast) window.showToast('Opening Google Maps...');
                }} className="btn-primary text-sm py-2 px-6">
                  📋 Book Table
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Street Food Guide */}
      <div className="glass-card p-6">
        <h3 className="font-display text-xl font-bold mb-4">🥙 Street Food Guide</h3>
        <p className="text-sm text-dark-400 mb-4">Famous food stalls and local bites in {activeDest}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {streetFood.map((item, i) => (
            <div key={i} className="flex gap-4 p-4 rounded-xl bg-white/3 hover:bg-white/5 transition-colors">
              <img src={getUnsplashUrl(item.name + ' street food', 200, 200)} alt={item.name} className="w-16 h-16 rounded-xl object-cover shrink-0"
                onError={e => { e.target.src = getUnsplashUrl('street food', 200, 200); }} />
              <div>
                <h4 className="font-semibold text-sm">{item.name}</h4>
                <p className="text-xs text-primary-400">📍 {item.location}</p>
                <p className="text-xs text-dark-500 mt-1">{item.desc}</p>
                <span className="text-xs text-emerald-400 font-medium">{formatCurrency(item.price, tripData?.currency)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function getRestaurants(dest, groupConfig, tripData) {
  const realRests = getDestinationRestaurants(dest);
  if (realRests) {
    return realRests.map(r => ({
      ...r,
      awards: r.rating > 4.6 ? ['⭐ Local Favorite'] : [],
      dietary: ['Vegetarian Options', 'Local Specialty']
    }));
  }
  return [
    { name: `The Heritage ${dest}`, cuisine: 'Fine Dining - Local', avgCost: 45, rating: 4.8, signature: 'Chef\'s Tasting Menu with Local Wines', awards: ['🏆 Award Winner'], dietary: ['Vegetarian Options', 'Gluten-Free Options', 'Wine Pairing'] },
    { name: `Spice Garden ${dest}`, cuisine: 'Traditional Local Cuisine', avgCost: 18, rating: 4.6, signature: 'Grand Spice Platter for Two', awards: ['⭐ Local Favorite'], dietary: ['Vegetarian', 'Vegan Options', 'Halal'] },
    { name: `Ocean Breeze Bistro`, cuisine: 'Seafood & Mediterranean', avgCost: 30, rating: 4.7, signature: 'Fresh Catch of the Day', awards: ['🥇 Top Rated'], dietary: ['Pescatarian', 'Gluten-Free', 'Dairy-Free Options'] },
  ];
}

function getStreetFood(dest) {
  const realFoods = getDestinationFood(dest);
  if (realFoods) {
    return realFoods.map(f => ({
      name: f.name,
      location: f.restaurant || 'Local Street Market',
      desc: f.desc || f.description,
      price: f.price || 50
    }));
  }
  return [
    { name: 'Night Market Noodles', location: `${dest} Night Market`, desc: 'Fresh handmade noodles with local sauce', price: 5 },
    { name: 'Traditional Flatbread', location: `Old Town ${dest}`, desc: 'Crispy flatbread with spiced fillings', price: 3 },
    { name: 'Local Sweet Treats', location: `${dest} Central Market`, desc: 'Traditional desserts and sweets', price: 4 },
    { name: 'Grilled Skewers Stand', location: `${dest} Food Street`, desc: 'Smoky grilled meat and vegetable skewers', price: 6 },
  ];
}
