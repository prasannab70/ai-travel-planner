import React, { useState } from 'react';
import { calcCosts, getBookingUrls, MODE_CONFIG } from '../utils/transportUtils';
import { formatCurrency, daysBetween } from '../utils/helpers';

export default function TransportView({ tripData, itinerary, darkMode, onViewSmartTransport }) {
  const [expandedLeg, setExpandedLeg] = useState(0);
  const route = itinerary?.route || [];
  const currency = tripData?.currency || 'INR';
  const pax = (tripData?.adults || 1) + (tripData?.kids || 0) + (tripData?.seniors || 0);

  // Transport recommendation from Claude
  const recMessage = itinerary?.transport_recommendation_message || '';
  const summaryMessage = itinerary?.transport_summary_message || '';
  const cheapestOverall = itinerary?.cheapest_overall_mode || '';
  const recommendedOverall = itinerary?.recommended_overall_mode || '';

  if (!route.length) {
    return <div className="p-8 text-center text-dark-400">No itinerary loaded. Generate a trip first.</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold mb-2">🚆 Transport Comparison</h1>
          <p className="text-dark-400">Compare travel options for each leg of your journey. AI picks the best value.</p>
        </div>
        {onViewSmartTransport && (
          <button onClick={onViewSmartTransport} className="btn-primary text-sm py-2.5 px-5 flex items-center gap-2 whitespace-nowrap">
            🧠 Smart Transport Planner
          </button>
        )}
      </div>

      {/* AI Recommendation Banner */}
      {recMessage && (
        <div className="glass-card p-6 mb-6 border-l-4 border-primary-500/50 animate-fade-in-up">
          <div className="flex items-start gap-4">
            <span className="text-3xl mt-1">🤖</span>
            <div>
              <h3 className="font-display text-lg font-bold mb-2">AI Recommendation</h3>
              <p className="text-sm text-dark-300 leading-relaxed">{recMessage}</p>
              {summaryMessage && (
                <p className="text-sm text-emerald-400 mt-2 font-medium">{summaryMessage}</p>
              )}
              <div className="flex flex-wrap gap-3 mt-4">
                {cheapestOverall && (
                  <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    💚 Cheapest: {cheapestOverall.replace(/_/g, ' ')}
                  </span>
                )}
                {recommendedOverall && (
                  <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-primary-500/10 text-primary-400 border border-primary-500/20">
                    ⭐ Recommended: {recommendedOverall.replace(/_/g, ' ')}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Leg Cards */}
      <div className="space-y-4">
        {route.map((dayObj, dayIdx) => {
          const tp = dayObj.transport_from_prev;
          if (!tp || tp.distance_km === 0 || dayIdx === 0) return null;

          const isExpanded = expandedLeg === dayIdx;
          const distKm = tp.distance_km || 0;
          const costs = calcCosts(distKm, pax);
          const tags = tp.transport_tags || {};
          const bookingUrls = getBookingUrls(tp.from_city || '', tp.to_city || '');

          return (
            <div key={dayIdx} className="glass-card overflow-hidden animate-fade-in-up" style={{ animationDelay: `${dayIdx * 0.05}s` }}>
              {/* Leg Header */}
              <button
                onClick={() => setExpandedLeg(isExpanded ? -1 : dayIdx)}
                className="w-full flex items-center justify-between p-5 hover:bg-white/3 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary-500/10 flex items-center justify-center text-2xl">
                    🚗
                  </div>
                  <div className="text-left">
                    <h3 className="font-display text-lg font-bold">
                      {tp.from_city} → {tp.to_city}
                    </h3>
                    <p className="text-sm text-dark-500">
                      {distKm} km • Day {dayObj.day}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {tags.recommended && (
                    <span className="hidden sm:inline-block px-3 py-1 rounded-full text-xs font-bold bg-primary-500/10 text-primary-400">
                      ⭐ {tags.recommended.replace(/_/g, ' ')}
                    </span>
                  )}
                  <span className={`text-2xl transition-transform ${isExpanded ? 'rotate-180' : ''}`}>▾</span>
                </div>
              </button>

              {/* Expanded Transport Options */}
              {isExpanded && (
                <div className="px-5 pb-5 animate-fade-in">
                  {/* AI Tags */}
                  {tags.recommended_reason && (
                    <div className="mb-4 p-3 rounded-xl bg-primary-500/5 border border-primary-500/15">
                      <p className="text-sm text-primary-300">
                        <span className="font-bold">💡 Why {tags.recommended?.replace(/_/g, ' ')}?</span> {tags.recommended_reason}
                      </p>
                      {tags.avoid && (
                        <p className="text-xs text-rose-400 mt-2">
                          ⚠️ Avoid: {tags.avoid.replace(/_/g, ' ')} — {tags.avoid_reason}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Transport Mode Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Train */}
                    <TransportCard
                      icon="🚂" title="Train" mode="train"
                      options={[
                        { label: 'Sleeper (SL)', cost: costs.train.sl.total, perPerson: costs.train.sl.perPerson },
                        { label: '3rd AC (3A)', cost: costs.train.threeA.total, perPerson: costs.train.threeA.perPerson },
                        { label: '2nd AC (2A)', cost: costs.train.twoA.total, perPerson: costs.train.twoA.perPerson },
                        { label: '1st AC (1A)', cost: costs.train.oneA.total, perPerson: costs.train.oneA.perPerson },
                      ]}
                      duration={`${costs.train.hours} hrs`}
                      tags={tags}
                      modeKey="train"
                      currency={currency}
                      pax={pax}
                      bookUrls={bookingUrls.train}
                      popularItems={tp.popular_trains}
                      itemLabel="trains"
                    />

                    {/* Bus */}
                    <TransportCard
                      icon="🚌" title="Bus" mode="bus"
                      options={[
                        { label: 'State Bus', cost: costs.bus.state.total, perPerson: costs.bus.state.perPerson },
                        { label: 'Private Non-AC', cost: costs.bus.pvtNonAC.total, perPerson: costs.bus.pvtNonAC.perPerson },
                        { label: 'AC Seater', cost: costs.bus.pvtACSeater.total, perPerson: costs.bus.pvtACSeater.perPerson },
                        { label: 'AC Sleeper', cost: costs.bus.pvtACSleeper.total, perPerson: costs.bus.pvtACSleeper.perPerson },
                      ]}
                      duration={`${costs.bus.hours} hrs`}
                      tags={tags}
                      modeKey="bus"
                      currency={currency}
                      pax={pax}
                      bookUrls={bookingUrls.bus}
                      popularItems={tp.popular_buses}
                      itemLabel="buses"
                    />

                    {/* Car */}
                    <TransportCard
                      icon="🚗" title="Car" mode="car"
                      options={[
                        { label: 'Self Drive (fuel+toll)', cost: costs.car.selfDrive.total },
                        { label: 'Taxi / Cab', cost: costs.car.taxi.total, perPerson: costs.car.taxi.perPerson },
                      ]}
                      duration={`${costs.car.hours} hrs`}
                      tags={tags}
                      modeKey="car"
                      currency={currency}
                      pax={pax}
                      bookUrls={bookingUrls.car}
                    />

                    {/* Bike */}
                    <TransportCard
                      icon="🏍️" title="Bike" mode="bike"
                      options={[
                        { label: 'Own Bike (fuel only)', cost: costs.bike.own.total },
                        { label: 'Rental Bike', cost: costs.bike.rental.total },
                      ]}
                      duration={`${costs.bike.hours} hrs`}
                      tags={tags}
                      modeKey="bike"
                      currency={currency}
                      pax={pax}
                      bookUrls={bookingUrls.bike}
                    />

                    {/* Flight */}
                    {tp.flight_available !== false && distKm > 200 && (
                      <TransportCard
                        icon="✈️" title="Flight" mode="flight"
                        options={[
                          { label: 'Economy', cost: costs.flight.economy.total, perPerson: costs.flight.economy.perPerson },
                        ]}
                        duration={`~${costs.flight.hours} hrs`}
                        tags={tags}
                        modeKey="flight"
                        currency={currency}
                        pax={pax}
                        bookUrls={bookingUrls.flight}
                        extraInfo={tp.flight_note ? `📋 ${tp.flight_note}` : (tp.nearest_airport_from && tp.nearest_airport_to ? `✈️ ${tp.nearest_airport_from} → ${tp.nearest_airport_to}` : null)}
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* No transport legs message */}
      {route.filter((d, i) => i > 0 && d.transport_from_prev?.distance_km > 0).length === 0 && (
        <div className="glass-card p-8 text-center">
          <div className="text-4xl mb-4">🗺️</div>
          <p className="text-dark-300">No inter-city transport needed for this trip — you're staying in one location!</p>
        </div>
      )}
    </div>
  );
}

// Individual Transport Card Component
function TransportCard({ icon, title, mode, options, duration, tags, modeKey, currency, pax, bookUrls, popularItems, itemLabel, extraInfo }) {
  const [showDetails, setShowDetails] = useState(false);

  const isRecommended = tags.recommended?.includes(modeKey);
  const isCheapest = tags.cheapest?.includes(modeKey);
  const isFastest = tags.fastest?.includes(modeKey);
  const isBestValue = tags.best_value?.includes(modeKey);
  const isAvoid = tags.avoid?.includes(modeKey);

  const lowestCost = Math.min(...options.map(o => o.cost));

  return (
    <div className={`rounded-xl border p-4 transition-all ${
      isRecommended ? 'border-primary-500/40 bg-primary-500/5' :
      isCheapest ? 'border-emerald-500/40 bg-emerald-500/5' :
      isAvoid ? 'border-rose-500/20 bg-rose-500/5 opacity-70' :
      'border-white/10 bg-white/3'
    }`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">{icon}</span>
          <span className="font-bold text-sm">{title}</span>
          <span className="text-xs text-dark-500">⏱️ {duration}</span>
        </div>
        <div className="flex gap-1.5">
          {isRecommended && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary-500/15 text-primary-400">⭐ Best</span>}
          {isCheapest && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400">💚 Cheapest</span>}
          {isFastest && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-400">⚡ Fastest</span>}
          {isBestValue && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-400">💎 Value</span>}
          {isAvoid && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-400">⚠️ Skip</span>}
        </div>
      </div>

      {/* Options list */}
      <div className="space-y-2">
        {options.map((opt, i) => (
          <div key={i} className="flex items-center justify-between text-sm py-1.5 px-2 rounded-lg hover:bg-white/5 transition-colors">
            <span className="text-dark-300">{opt.label}</span>
            <div className="text-right">
              <span className="font-bold text-emerald-400">{formatCurrency(opt.cost, currency)}</span>
              {opt.perPerson && pax > 1 && (
                <span className="text-[10px] text-dark-500 block">{formatCurrency(opt.perPerson, currency)}/person</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Extra info */}
      {extraInfo && (
        <p className="text-xs text-dark-400 mt-2 px-2">{extraInfo}</p>
      )}

      {/* Popular trains/buses from Claude */}
      {popularItems?.length > 0 && (
        <div className="mt-3">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-xs text-primary-400 hover:text-primary-300 transition-colors"
          >
            {showDetails ? '▾ Hide' : '▸ Show'} popular {itemLabel} ({popularItems.length})
          </button>
          {showDetails && (
            <div className="mt-2 space-y-2">
              {popularItems.map((item, i) => (
                <div key={i} className="text-xs bg-white/5 rounded-lg p-2.5 border border-white/5">
                  {item.name || item.operator ? (
                    <>
                      <div className="font-bold text-dark-200">
                        {item.name || item.operator}
                        {item.number && <span className="text-dark-500 ml-2">#{item.number}</span>}
                        {item.type && <span className="text-dark-500 ml-2">({item.type})</span>}
                      </div>
                      <div className="text-dark-400 mt-1 flex flex-wrap gap-2">
                        {item.departure && <span>🕐 Dep: {item.departure}</span>}
                        {item.arrival && <span>🕐 Arr: {item.arrival}</span>}
                        {item.duration && <span>⏱️ {item.duration}</span>}
                        {item.days_running && <span>📅 {item.days_running}</span>}
                      </div>
                      {item.classes_available && (
                        <div className="flex gap-1 mt-1.5">
                          {item.classes_available.map((c, j) => (
                            <span key={j} className="px-1.5 py-0.5 rounded text-[10px] bg-white/10">{c}</span>
                          ))}
                        </div>
                      )}
                      {item.amenities && (
                        <div className="flex gap-1 mt-1.5">
                          {item.amenities.map((a, j) => (
                            <span key={j} className="px-1.5 py-0.5 rounded text-[10px] bg-white/10">{a}</span>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <span>{JSON.stringify(item)}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Booking links */}
      {bookUrls && (
        <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-white/5">
          {Object.entries(bookUrls).map(([name, url]) => (
            <a
              key={name}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] px-2.5 py-1 rounded-full bg-primary-500/10 text-primary-400 border border-primary-500/20 hover:bg-primary-500/20 transition-colors capitalize"
              onClick={(e) => { e.stopPropagation(); if (window.showToast) window.showToast(`Opening ${name}...`); }}
            >
              🔗 {name.replace(/([A-Z])/g, ' $1').trim()}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
