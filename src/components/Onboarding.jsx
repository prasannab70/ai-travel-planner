import React, { useState, useEffect } from 'react';
import { VIBES, ACCOMMODATION_TYPES, TRANSPORT_MODES, CURRENCIES, WEATHER_PREFS, GROUP_TYPES } from '../utils/helpers';
import { getUnsplashUrl } from '../utils/api';

const STEPS = [
  { id: 'welcome', title: 'Welcome', subtitle: 'Let\'s plan your dream trip' },
  { id: 'name', title: 'About You', subtitle: 'Tell us your name' },
  { id: 'group', title: 'Travel Group', subtitle: 'Who are you travelling with?' },
  { id: 'departure', title: 'Departure', subtitle: 'Where are you starting from?' },
  { id: 'destination', title: 'Destination', subtitle: 'Where do you want to go?' },
  { id: 'dates', title: 'Travel Dates', subtitle: 'When are you travelling?' },
  { id: 'budget', title: 'Budget', subtitle: 'What\'s your budget?' },
  { id: 'travelers', title: 'Travelers', subtitle: 'How many are going?' },
  { id: 'transport', title: 'Transport', subtitle: 'How do you want to travel?' },
  { id: 'accommodation', title: 'Stay Style', subtitle: 'Where do you want to stay?' },
  { id: 'vibes', title: 'Trip Vibes', subtitle: 'What\'s the mood?' },
  { id: 'preferences', title: 'Preferences', subtitle: 'Final touches' },
];

export default function Onboarding({ onComplete, darkMode, initialData }) {
  const [step, setStep] = useState(initialData?.skipWelcome ? 1 : 0);
  const [direction, setDirection] = useState('right');
  const [formData, setFormData] = useState({
    fullName: '',
    departureCity: '',
    homeAddress: '',
    destinations: [''],
    surpriseMe: false,
    startDate: '',
    endDate: '',
    flexibleDates: false,
    budget: '',
    currency: 'INR',
    adults: 2,
    kids: 0,
    seniors: 0,
    transportMode: 'mixed',
    accommodationType: 'mid-range',
    vibes: [],
    weatherPref: 'warm',
    dietaryRestrictions: '',
    accessibilityNeeds: '',
    pastTrips: '',
    groupType: 'couple',
    pace: 'moderate',
    ...(initialData || {}),
  });

  const progress = ((step) / (STEPS.length - 1)) * 100;

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const goNext = () => {
    if (step < STEPS.length - 1) {
      setDirection('right');
      setStep(step + 1);
    }
  };

  const goPrev = () => {
    if (step > 0) {
      setDirection('left');
      setStep(step - 1);
    }
  };

  const handleComplete = () => {
    onComplete(formData);
  };

  const addDestination = () => {
    updateField('destinations', [...formData.destinations, '']);
  };

  const removeDestination = (idx) => {
    const d = formData.destinations.filter((_, i) => i !== idx);
    updateField('destinations', d.length ? d : ['']);
  };

  const updateDestination = (idx, val) => {
    const d = [...formData.destinations];
    d[idx] = val;
    updateField('destinations', d);
  };

  const toggleVibe = (id) => {
    const v = formData.vibes.includes(id)
      ? formData.vibes.filter(v => v !== id)
      : [...formData.vibes, id];
    updateField('vibes', v);
  };

  const animClass = direction === 'right' ? 'animate-slide-right' : 'animate-slide-left';

  const renderStep = () => {
    switch (STEPS[step].id) {
      case 'welcome':
        return (
          <div className={`flex flex-col items-center text-center gap-8 ${animClass}`} key="welcome">
            <div className="text-8xl animate-float">✈️</div>
            <h1 className="font-display text-5xl md:text-6xl font-bold gradient-text leading-tight">
              Wandr
            </h1>
            <p className="text-lg md:text-xl text-dark-400 max-w-lg">
              Your AI-powered personal travel concierge. Plan breathtaking trips across India with intelligent recommendations, interactive maps, and transport comparison.
            </p>
            <button onClick={goNext} className="btn-primary text-lg px-12 py-4 mt-4 animate-pulse-glow">
              Start Planning ✨
            </button>
            <div className="flex gap-6 mt-4 text-dark-500 text-sm">
              <span>🗺️ Smart Itineraries</span>
              <span>🤖 AI Assistant</span>
              <span>💰 Budget Tracking</span>
            </div>
          </div>
        );

      case 'name':
        return (
          <div className={`flex flex-col gap-6 w-full max-w-md ${animClass}`} key="name">
            <div className="text-5xl text-center mb-2">👋</div>
            <label className="text-sm font-medium text-dark-400">Full Name</label>
            <input
              type="text"
              className="input-styled text-lg"
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={e => updateField('fullName', e.target.value)}
              autoFocus
            />
          </div>
        );

      case 'group':
        return (
          <div className={`flex flex-col gap-6 w-full max-w-2xl ${animClass}`} key="group">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {GROUP_TYPES.map(g => (
                <button
                  key={g.id}
                  onClick={() => updateField('groupType', g.id)}
                  className={`relative flex flex-col items-center gap-3 p-5 rounded-2xl border transition-all duration-300 cursor-pointer
                    ${formData.groupType === g.id
                      ? 'border-primary-500 bg-primary-500/10 shadow-lg shadow-primary-500/20'
                      : 'border-white/10 bg-white/3 hover:bg-white/6 hover:border-white/20'
                    }`}
                >
                  {formData.groupType === g.id && (
                    <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center text-white text-xs">✓</div>
                  )}
                  <span className="text-3xl">{g.icon}</span>
                  <span className="font-semibold text-sm">{g.label}</span>
                  <span className="text-xs text-dark-500 text-center">{g.desc}</span>
                </button>
              ))}
            </div>
          </div>
        );

      case 'departure':
        return (
          <div className={`flex flex-col gap-6 w-full max-w-md ${animClass}`} key="departure">
            <div className="text-5xl text-center mb-2">📍</div>
            <label className="text-sm font-medium text-dark-400">Departure City</label>
            <input
              type="text"
              className="input-styled"
              placeholder="e.g., Mumbai, New York, London"
              value={formData.departureCity}
              onChange={e => updateField('departureCity', e.target.value)}
              autoFocus
            />
            <label className="text-sm font-medium text-dark-400 mt-2">Home Address (optional)</label>
            <input
              type="text"
              className="input-styled"
              placeholder="Your full home address for routing"
              value={formData.homeAddress}
              onChange={e => updateField('homeAddress', e.target.value)}
            />
          </div>
        );

      case 'destination':
        return (
          <div className={`flex flex-col gap-6 w-full max-w-md ${animClass}`} key="destination">
            <div className="text-5xl text-center mb-2">🌍</div>
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-dark-400">Destinations</label>
              <button
                onClick={() => {
                  updateField('surpriseMe', !formData.surpriseMe);
                  if (!formData.surpriseMe) updateField('destinations', ['']);
                }}
                className={`tag text-sm ${formData.surpriseMe ? 'active' : ''}`}
              >
                🎲 Surprise Me!
              </button>
            </div>
            {!formData.surpriseMe ? (
              <>
                {formData.destinations.map((dest, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      className="input-styled flex-1"
                      placeholder={`Destination ${idx + 1}`}
                      value={dest}
                      onChange={e => updateDestination(idx, e.target.value)}
                    />
                    {formData.destinations.length > 1 && (
                      <button onClick={() => removeDestination(idx)} className="text-rose-400 hover:text-rose-300 px-2 text-xl">×</button>
                    )}
                  </div>
                ))}
                <button onClick={addDestination} className="btn-secondary text-sm self-start">
                  + Add Destination
                </button>
              </>
            ) : (
              <div className="glass-card p-6 text-center">
                <div className="text-4xl mb-3 animate-float">🎁</div>
                <p className="text-dark-300">We'll pick a mystery destination based on your budget and vibes!</p>
              </div>
            )}
          </div>
        );

      case 'dates':
        return (
          <div className={`flex flex-col gap-6 w-full max-w-md ${animClass}`} key="dates">
            <div className="text-5xl text-center mb-2">📅</div>
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-dark-400">Travel Dates</label>
              <button
                onClick={() => updateField('flexibleDates', !formData.flexibleDates)}
                className={`tag text-sm ${formData.flexibleDates ? 'active' : ''}`}
              >
                🔄 Flexible Dates
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-dark-500 mb-1 block">Start Date</label>
                <input
                  type="date"
                  className="input-styled"
                  value={formData.startDate}
                  onChange={e => updateField('startDate', e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-dark-500 mb-1 block">End Date</label>
                <input
                  type="date"
                  className="input-styled"
                  value={formData.endDate}
                  onChange={e => updateField('endDate', e.target.value)}
                />
              </div>
            </div>
            {formData.flexibleDates && (
              <p className="text-sm text-primary-400">✨ We'll suggest the best dates based on weather and crowd levels</p>
            )}
            <div>
              <label className="text-sm font-medium text-dark-400 mb-3 block">Travel Pace</label>
              <div className="flex gap-3">
                {['relaxed', 'moderate', 'packed'].map(pace => (
                  <button
                    key={pace}
                    onClick={() => updateField('pace', pace)}
                    className={`tag flex-1 justify-center capitalize ${formData.pace === pace ? 'active' : ''}`}
                  >
                    {pace === 'relaxed' ? '🧘' : pace === 'moderate' ? '🚶' : '⚡'} {pace}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case 'budget':
        return (
          <div className={`flex flex-col gap-6 w-full max-w-md ${animClass}`} key="budget">
            <div className="text-5xl text-center mb-2">💰</div>
            <label className="text-sm font-medium text-dark-400">Total Budget</label>
            <div className="flex gap-3">
              <select
                className="input-styled w-28"
                value={formData.currency}
                onChange={e => updateField('currency', e.target.value)}
              >
                {CURRENCIES.map(c => (
                  <option key={c.code} value={c.code}>{c.symbol} {c.code}</option>
                ))}
              </select>
              <input
                type="number"
                className="input-styled flex-1"
                placeholder="Enter total budget"
                value={formData.budget}
                onChange={e => updateField('budget', e.target.value)}
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {[5000, 10000, 25000, 50000, 100000, 200000, 500000].map(amt => (
                <button
                  key={amt}
                  onClick={() => updateField('budget', amt.toString())}
                  className={`tag text-sm ${formData.budget === amt.toString() ? 'active' : ''}`}
                >
                  {amt >= 100000 ? `${amt / 100000}L` : amt >= 1000 ? `${amt / 1000}K` : amt}
                </button>
              ))}
            </div>
            <p className="text-xs text-dark-500 mt-2">💡 Type any amount above — these are just quick picks. Your entire trip will be planned within this budget.</p>
          </div>
        );

      case 'travelers':
        return (
          <div className={`flex flex-col gap-6 w-full max-w-md ${animClass}`} key="travelers">
            <div className="text-5xl text-center mb-2">👥</div>
            {[
              { key: 'adults', label: 'Adults (18+)', icon: '🧑' },
              { key: 'kids', label: 'Kids (0-17)', icon: '👶' },
              { key: 'seniors', label: 'Seniors (60+)', icon: '👴' },
            ].map(({ key, label, icon }) => (
              <div key={key} className="flex items-center justify-between glass-card p-4">
                <span className="flex items-center gap-3">
                  <span className="text-2xl">{icon}</span>
                  <span className="font-medium">{label}</span>
                </span>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => updateField(key, Math.max(key === 'adults' ? 1 : 0, formData[key] - 1))}
                    className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-xl font-bold transition-colors"
                  >−</button>
                  <span className="text-xl font-bold w-8 text-center">{formData[key]}</span>
                  <button
                    onClick={() => updateField(key, formData[key] + 1)}
                    className="w-10 h-10 rounded-xl bg-primary-500/20 hover:bg-primary-500/30 text-primary-400 flex items-center justify-center text-xl font-bold transition-colors"
                  >+</button>
                </div>
              </div>
            ))}
          </div>
        );

      case 'transport':
        return (
          <div className={`flex flex-col gap-6 w-full max-w-md ${animClass}`} key="transport">
            <div className="text-5xl text-center mb-2">🚀</div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {TRANSPORT_MODES.map(m => (
                <button
                  key={m.id}
                  onClick={() => updateField('transportMode', m.id)}
                  className={`flex flex-col items-center gap-2 p-5 rounded-2xl border transition-all duration-300
                    ${formData.transportMode === m.id
                      ? 'border-primary-500 bg-primary-500/10 shadow-lg shadow-primary-500/20'
                      : 'border-white/10 bg-white/3 hover:bg-white/6'
                    }`}
                >
                  <span className="text-3xl">{m.icon}</span>
                  <span className="font-medium text-sm">{m.label}</span>
                </button>
              ))}
            </div>
          </div>
        );

      case 'accommodation':
        return (
          <div className={`flex flex-col gap-6 w-full max-w-md ${animClass}`} key="accommodation">
            <div className="text-5xl text-center mb-2">🏨</div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {ACCOMMODATION_TYPES.map(a => (
                <button
                  key={a.id}
                  onClick={() => updateField('accommodationType', a.id)}
                  className={`flex flex-col items-center gap-2 p-5 rounded-2xl border transition-all duration-300
                    ${formData.accommodationType === a.id
                      ? 'border-primary-500 bg-primary-500/10 shadow-lg shadow-primary-500/20'
                      : 'border-white/10 bg-white/3 hover:bg-white/6'
                    }`}
                >
                  <span className="text-3xl">{a.icon}</span>
                  <span className="font-medium text-sm">{a.label}</span>
                  <span className="text-xs text-dark-500">{'$'.repeat(a.priceLevel)}</span>
                </button>
              ))}
            </div>
          </div>
        );

      case 'vibes':
        return (
          <div className={`flex flex-col gap-6 w-full max-w-2xl ${animClass}`} key="vibes">
            <div className="text-5xl text-center mb-2">🎨</div>
            <p className="text-sm text-dark-400 text-center">Select all that match your trip mood</p>
            <div className="flex flex-wrap gap-3 justify-center">
              {VIBES.map(v => (
                <button
                  key={v.id}
                  onClick={() => toggleVibe(v.id)}
                  className={`tag text-base px-6 py-3 ${formData.vibes.includes(v.id) ? 'active' : ''}`}
                >
                  {v.icon} {v.label}
                </button>
              ))}
            </div>
            <div className="mt-4">
              <label className="text-sm font-medium text-dark-400 mb-3 block">Weather Preference</label>
              <div className="flex flex-wrap gap-3 justify-center">
                {WEATHER_PREFS.map(w => (
                  <button
                    key={w.id}
                    onClick={() => updateField('weatherPref', w.id)}
                    className={`tag ${formData.weatherPref === w.id ? 'active' : ''}`}
                  >
                    {w.icon} {w.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case 'preferences':
        return (
          <div className={`flex flex-col gap-6 w-full max-w-md ${animClass}`} key="preferences">
            <div className="text-5xl text-center mb-2">⚙️</div>
            <div>
              <label className="text-sm font-medium text-dark-400 mb-2 block">Dietary Restrictions</label>
              <input
                type="text"
                className="input-styled"
                placeholder="e.g., Vegetarian, Vegan, Halal, Gluten-free"
                value={formData.dietaryRestrictions}
                onChange={e => updateField('dietaryRestrictions', e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-dark-400 mb-2 block">Accessibility Needs</label>
              <input
                type="text"
                className="input-styled"
                placeholder="e.g., Wheelchair access, Limited mobility"
                value={formData.accessibilityNeeds}
                onChange={e => updateField('accessibilityNeeds', e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-dark-400 mb-2 block">Special Requests & Interests</label>
              <textarea
                className="input-styled min-h-24"
                placeholder="Tell us more! e.g., 'I want to see historic forts', 'Find me the best local street food', or 'Must have a swimming pool'."
                value={formData.specialRequests || ''}
                onChange={e => updateField('specialRequests', e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-dark-400 mb-2 block">Past Trips to Avoid</label>
              <input
                type="text"
                className="input-styled"
                placeholder="e.g., Paris, Bali (places you've already been)"
                value={formData.pastTrips}
                onChange={e => updateField('pastTrips', e.target.value)}
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-600/5 rounded-full blur-3xl" />
      </div>

      {/* Progress Bar */}
      {step > 0 && (
        <div className="fixed top-0 left-0 right-0 z-50">
          <div className="progress-bar">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="flex justify-between items-center px-6 py-3">
            <span className="text-xs text-dark-500">Step {step} of {STEPS.length - 1}</span>
            <span className="text-xs text-dark-500 font-medium">{Math.round(progress)}% complete</span>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-20">
        {step > 0 && (
          <div className="text-center mb-8 animate-fade-in">
            <h2 className="font-display text-3xl font-bold mb-2">{STEPS[step].title}</h2>
            <p className="text-dark-400">{STEPS[step].subtitle}</p>
          </div>
        )}

        {renderStep()}

        {/* Navigation */}
        {step > 0 && (
          <div className="flex gap-4 mt-10 animate-fade-in">
            <button onClick={goPrev} className="btn-secondary px-8">
              ← Back
            </button>
            {step < STEPS.length - 1 ? (
              <>
                <button onClick={goNext} className="text-dark-500 hover:text-dark-300 px-4 transition-colors text-sm">
                  Skip
                </button>
                <button onClick={goNext} className="btn-primary px-8">
                  Continue →
                </button>
              </>
            ) : (
              <button onClick={handleComplete} className="btn-primary px-10 py-4 text-lg animate-pulse-glow">
                🚀 Generate My Trip
              </button>
            )}
          </div>
        )}
      </div>

      {/* Step indicators */}
      {step > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex gap-1.5">
          {STEPS.slice(1).map((_, i) => (
            <button
              key={i}
              onClick={() => { setDirection(i + 1 > step ? 'right' : 'left'); setStep(i + 1); }}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i + 1 === step ? 'w-8 bg-primary-500' : i + 1 < step ? 'w-3 bg-primary-500/50' : 'w-3 bg-white/10'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
