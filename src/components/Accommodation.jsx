import React, { useState } from 'react';
import { getUnsplashUrl } from '../utils/api';
import { formatCurrency, getGroupConfig, generateConfirmation, daysBetween, getDestinationHotels } from '../utils/helpers';

export default function Accommodation({ tripData, darkMode }) {
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [bookingConfirm, setBookingConfirm] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hotels, setHotels] = useState(null);
  const [activeDestIdx, setActiveDestIdx] = useState(0);

  const destinations = tripData?.destinations?.filter(d => d) || ['Destination'];
  const groupConfig = getGroupConfig(tripData?.groupType || 'solo');
  const numDays = daysBetween(tripData?.startDate, tripData?.endDate);
  const activeDest = destinations[activeDestIdx] || destinations[0];

  const defaultHotels = generateDefaultHotels(activeDest, tripData, groupConfig);
  const displayHotels = hotels || defaultHotels;

  const handleBook = (hotel) => {
    if (window.showToast) window.showToast('Opening booking page...');
    const url = `https://www.makemytrip.com/hotels/hotel-listing/?searchText=${encodeURIComponent(hotel.name)}+${encodeURIComponent(activeDest)}`;
    window.open(url, '_blank');
  };

  const packingSuggestions = getPackingSuggestions(tripData?.accommodationType, tripData?.groupType, tripData?.weatherPref);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">🏨 Accommodation</h1>
          <p className="text-dark-400 mt-1">Handpicked stays for your {groupConfig.label} trip</p>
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
      {bookingConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/80 backdrop-blur-sm animate-fade-in" onClick={() => setBookingConfirm(null)}>
          <div className="glass-card p-8 max-w-md mx-4 text-center animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="font-display text-2xl font-bold mb-2">Booking Confirmed!</h2>
            <p className="text-dark-300 mb-4">
              Your stay at <span className="text-primary-400 font-semibold">{bookingConfirm.hotel}</span> is confirmed for <span className="font-semibold">{bookingConfirm.dates}</span>
            </p>
            <div className="bg-white/5 rounded-xl p-4 mb-4">
              <span className="text-xs text-dark-500">Confirmation #</span>
              <div className="text-2xl font-bold font-mono gradient-text">{bookingConfirm.confirmation}</div>
            </div>
            <p className="text-lg font-bold mb-4">Total: {formatCurrency(bookingConfirm.total, tripData?.currency)}</p>
            <button onClick={() => setBookingConfirm(null)} className="btn-primary px-8">Done</button>
          </div>
        </div>
      )}

      {/* Hotel Cards */}
      <div className="space-y-4 mb-8">
        {displayHotels.map((hotel, i) => (
          <div key={i} className="glass-card overflow-hidden animate-fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="flex flex-col md:flex-row">
              {/* Hotel Image */}
              <div className="relative w-full md:w-72 h-52 md:h-auto shrink-0">
                <img src={getUnsplashUrl(hotel.type + ' hotel room ' + activeDest, 600, 400)} alt={hotel.name} className="w-full h-full object-cover"
                  onError={e => { e.target.src = getUnsplashUrl('luxury hotel room', 600, 400); }} />
                {hotel.tag && (
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-primary-500 text-white">{hotel.tag}</span>
                )}
                {hotel.cancellation && (
                  <span className="absolute bottom-3 left-3 px-2 py-1 rounded-full text-xs bg-emerald-500/80 text-white">✓ Free Cancellation</span>
                )}
              </div>

              {/* Hotel Info */}
              <div className="flex-1 p-5">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-display text-xl font-bold">{hotel.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-amber-400">{'★'.repeat(hotel.stars)}{'☆'.repeat(5 - hotel.stars)}</span>
                      <span className="text-xs text-dark-500">{hotel.type}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold gradient-text">{formatCurrency(hotel.pricePerNight, tripData?.currency)}</div>
                    <div className="text-xs text-dark-500">per night</div>
                    <div className="text-sm font-medium mt-1">{formatCurrency(hotel.pricePerNight * numDays, tripData?.currency)} total</div>
                  </div>
                </div>

                {/* Rating */}
                <div className="flex items-center gap-3 mb-3">
                  <span className="px-2 py-1 rounded-lg bg-primary-500/20 text-primary-400 font-bold text-sm">{hotel.rating}/10</span>
                  <span className="text-xs text-dark-500">📍 {hotel.distance}</span>
                </div>

                {/* Amenities */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {hotel.amenities.map((a, j) => (
                    <span key={j} className="text-xs px-2 py-1 rounded-full bg-white/5 text-dark-400">{a}</span>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <button onClick={() => handleBook(hotel)} className="btn-primary text-sm py-2 px-6">
                    Book Now
                  </button>
                  <button onClick={() => setSelectedHotel(selectedHotel === i ? null : i)} className="btn-secondary text-sm py-2 px-4">
                    Details
                  </button>
                </div>
              </div>
            </div>

            {/* Expanded Details */}
            {selectedHotel === i && (
              <div className="px-5 pb-5 border-t border-white/5 pt-4 animate-fade-in">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="text-center p-3 bg-white/3 rounded-xl">
                    <div className="text-xs text-dark-500">Check-in</div>
                    <div className="font-medium text-sm">2:00 PM</div>
                  </div>
                  <div className="text-center p-3 bg-white/3 rounded-xl">
                    <div className="text-xs text-dark-500">Check-out</div>
                    <div className="font-medium text-sm">11:00 AM</div>
                  </div>
                  <div className="text-center p-3 bg-white/3 rounded-xl">
                    <div className="text-xs text-dark-500">Room Type</div>
                    <div className="font-medium text-sm">Deluxe</div>
                  </div>
                  <div className="text-center p-3 bg-white/3 rounded-xl">
                    <div className="text-xs text-dark-500">Max Guests</div>
                    <div className="font-medium text-sm">{hotel.type === 'Hostel' ? '6 (shared)' : '2-3'}</div>
                  </div>
                </div>
                <h4 className="font-medium text-sm mt-4 mb-2">All Amenities</h4>
                <div className="flex flex-wrap gap-2">
                  {hotel.amenities.map((a, j) => (
                    <span key={j} className="text-xs px-3 py-1.5 rounded-full bg-white/5 text-dark-300">{a}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Alternative Accommodation Types */}
      <div className="glass-card p-6 mb-8">
        <h3 className="font-display text-xl font-bold mb-4">🏡 Alternative Stays</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { type: 'Airbnb Rental', icon: '🏘️', desc: 'Local home experience', price: 'From ' + formatCurrency(60, tripData?.currency) + '/night' },
            { type: 'Hostel', icon: '🛏️', desc: 'Social & budget-friendly', price: 'From ' + formatCurrency(15, tripData?.currency) + '/night' },
            { type: 'Glamping', icon: '⛺', desc: 'Nature meets luxury', price: 'From ' + formatCurrency(80, tripData?.currency) + '/night' },
            { type: 'Homestay', icon: '🏠', desc: 'Live with locals', price: 'From ' + formatCurrency(30, tripData?.currency) + '/night' },
          ].map((alt, i) => (
            <div key={i} onClick={() => {
              // Generate generic alternatives for this destination
              const newHotels = [
                { name: `${destinations[0] || 'Local'} Premium ${alt.type}`, stars: 3, pricePerNight: parseInt(alt.price.replace(/\D/g, '')), rating: 9.1, amenities: ['WiFi', 'Kitchen', 'Local Guide'], distance: 'Near center', cancellation: true, tag: 'Top Rated', type: alt.type },
                { name: `Cozy ${alt.type} near Market`, stars: 2, pricePerNight: parseInt(alt.price.replace(/\D/g, '')) * 0.8, rating: 8.5, amenities: ['WiFi', 'Shared Lounge'], distance: 'Central', cancellation: false, tag: 'Budget Pick', type: alt.type },
              ];
              setHotels(newHotels);
            }} className="p-4 rounded-xl bg-white/3 hover:bg-white/5 transition-colors cursor-pointer text-center">
              <div className="text-3xl mb-2">{alt.icon}</div>
              <h4 className="font-semibold text-sm">{alt.type}</h4>
              <p className="text-xs text-dark-500 mt-1">{alt.desc}</p>
              <p className="text-xs text-primary-400 mt-2 font-medium">{alt.price}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Packing Suggestions */}
      <div className="glass-card p-6">
        <h3 className="font-display text-xl font-bold mb-4">🧳 Packing Suggestions</h3>
        <p className="text-xs text-dark-500 mb-4">Based on {tripData?.accommodationType} stay, {groupConfig.label} group, and {tripData?.weatherPref} weather</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(packingSuggestions).map(([category, items]) => (
            <div key={category} className="p-4 rounded-xl bg-white/3">
              <h4 className="font-semibold text-sm capitalize mb-2">{category}</h4>
              <ul className="space-y-1">
                {items.map((item, i) => (
                  <li key={i} className="text-xs text-dark-400 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-500" /> {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function generateDefaultHotels(dest, tripData, groupConfig) {
  const realHotels = getDestinationHotels(dest);
  if (realHotels) {
    return realHotels.map((h, i) => ({
      name: h.name, stars: h.stars, pricePerNight: h.price, rating: h.rating,
      amenities: ['Free WiFi', 'Restaurant', 'Room Service', 'AC', 'Parking', 'Laundry', 'Concierge', '24hr Front Desk'].slice(0, 4 + h.stars),
      distance: `${(0.2 + i * 0.5).toFixed(1)} km from center`, cancellation: h.stars >= 4,
      tag: i === 0 ? groupConfig.hotelTags[0] : i === 1 ? 'Best Value' : i === 2 ? 'Great Location' : 'Budget Pick',
      type: h.type,
    }));
  }
  return [
    { name: `${dest} Grand Palace`, stars: 5, pricePerNight: 220, rating: 9.4, amenities: ['Free WiFi', 'Pool', 'Spa', 'Restaurant', 'Gym', 'Room Service'], distance: '0.3 km from center', cancellation: true, tag: groupConfig.hotelTags[0], type: 'Luxury Hotel' },
    { name: `${dest} Boutique Inn`, stars: 4, pricePerNight: 110, rating: 8.9, amenities: ['Free WiFi', 'Restaurant', 'Bar', 'Concierge', 'Laundry'], distance: '0.5 km from center', cancellation: true, tag: 'Best Value', type: 'Boutique Hotel' },
    { name: `Central ${dest} Hotel`, stars: 3, pricePerNight: 65, rating: 8.2, amenities: ['Free WiFi', 'Restaurant', 'Parking', 'AC', 'Room Service'], distance: '0.1 km from center', cancellation: true, tag: 'Great Location', type: 'Mid-Range Hotel' },
    { name: `${dest} Backpackers Hub`, stars: 2, pricePerNight: 20, rating: 8.0, amenities: ['Free WiFi', 'Kitchen', 'Lounge', 'Lockers', 'Tour Desk'], distance: '0.8 km from center', cancellation: false, tag: 'Solo Traveler Pick', type: 'Hostel' },
  ];
}

function getPackingSuggestions(accType, groupType, weather) {
  const base = {
    essentials: ['Passport & copies', 'Travel insurance docs', 'Phone charger & adapter', 'Medications', 'Cash & cards'],
    clothing: ['Comfortable walking shoes', 'Light layers', 'Sleepwear', 'Swimwear'],
    toiletries: ['Sunscreen SPF 50', 'Insect repellent', 'Hand sanitizer', 'Personal hygiene items'],
  };

  if (weather === 'cold' || weather === 'snowy') {
    base.clothing.push('Heavy jacket', 'Thermal wear', 'Gloves', 'Beanie', 'Warm socks');
  } else if (weather === 'tropical') {
    base.clothing.push('Light cotton clothes', 'Flip flops', 'Hat', 'Rain poncho');
  }

  if (groupType === 'family-kids') {
    base.essentials.push('Kids snacks', 'Entertainment for travel', 'First aid kit', 'Diapers/wipes');
  }
  if (groupType === 'honeymoon') {
    base.essentials.push('Celebration outfit', 'Camera', 'Romantic playlist');
  }
  if (accType === 'hostel') {
    base.essentials.push('Padlock', 'Eye mask', 'Ear plugs', 'Quick-dry towel');
  }
  if (accType === 'glamping') {
    base.essentials.push('Flashlight', 'Bug spray', 'Layers for night');
  }

  return base;
}
