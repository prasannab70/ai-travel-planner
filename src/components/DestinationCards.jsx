import React, { useState, useEffect } from 'react';
import { getUnsplashUrl, getDestinationImages, fetchExchangeRates, callAIChat } from '../utils/api';
import { formatCurrency, getGroupConfig, estimateCrowdLevel, CURRENCIES, getDestinationAttractions, getDestinationFood } from '../utils/helpers';

export default function DestinationCards({ tripData, darkMode }) {
  const [activeTab, setActiveTab] = useState(0);
  const [exchangeRates, setExchangeRates] = useState(null);
  const [guideData, setGuideData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [convertFrom, setConvertFrom] = useState('USD');
  const [convertTo, setConvertTo] = useState(tripData?.currency || 'INR');
  const [convertAmount, setConvertAmount] = useState(100);

  const destinations = tripData?.destinations?.filter(d => d) || ['Paris'];
  const activeDest = destinations[activeTab] || destinations[0];
  const groupConfig = getGroupConfig(tripData?.groupType || 'solo');
  const images = getDestinationImages(activeDest);

  useEffect(() => {
    loadDestinationData();
  }, [activeTab]);

  const loadDestinationData = async () => {
    setLoading(true);
    fetchExchangeRates('USD').then(data => setExchangeRates(data?.rates));

    // Use real local data first, AI as enhancement
    const localAttractions = getDestinationAttractions(activeDest);
    const localFoods = getDestinationFood(activeDest);

    if (localAttractions) {
      setGuideData(buildLocalGuide(activeDest, localAttractions, localFoods));
      setLoading(false);
      return;
    }

    // Fallback: try AI, then generic
    const prompt = `For "${activeDest}", give JSON: {"attractions":[{"name":"...","description":"...","entryFee":"...","hours":"...","rating":4.5}] (top 10 REAL places),"foods":[{"name":"...","desc":"...","price":100}] (5 real local dishes),"experiences":["..."] (5),"hiddenGems":[{"name":"...","description":"..."}] (5),"phrases":[{"phrase":"...","meaning":"...","pronunciation":"..."}] (5),"safetyRating":"Safe","visaInfo":"...","healthAdvisory":"..."}. Only valid JSON.`;
    const result = await callAIChat(prompt);
    try {
      let parsed;
      if (typeof result === 'string') {
        const cleaned = result.replace(/```json?\n?/g, '').replace(/```$/g, '').trim();
        parsed = JSON.parse(cleaned);
      } else parsed = result;
      setGuideData(parsed);
    } catch {
      setGuideData(buildGenericGuide(activeDest));
    }
    setLoading(false);
  };

  const buildLocalGuide = (dest, attractions, foods) => ({
    attractions,
    foods: foods || [],
    experiences: attractions.filter(a => a.bookable).map(a => a.name + ' tour'),
    hiddenGems: attractions.filter(a => a.rating >= 4.7).map(a => ({ name: a.name, description: a.description })),
    phrases: getPhrases(dest),
    safetyRating: 'Safe',
    visaInfo: 'Indian citizens: No visa needed for domestic travel. Foreign nationals: Check e-Visa eligibility at indianvisaonline.gov.in',
    healthAdvisory: getHealthAdvisory(dest),
  });

  const getPhrases = (dest) => {
    const d = dest.toLowerCase();
    if (d.includes('ladakh') || d.includes('leh')) return [
      { phrase: 'Julley', meaning: 'Hello / Thank you / Goodbye', pronunciation: 'JOO-lay' },
      { phrase: 'Khamzang in-ley?', meaning: 'How are you?', pronunciation: 'kham-ZANG in-lay' },
      { phrase: 'Joo-lay sky-ot', meaning: 'Please sit down', pronunciation: 'joo-lay SKY-ot' },
      { phrase: 'Mangalam', meaning: 'Blessings', pronunciation: 'mang-ga-LAM' },
      { phrase: 'Tashi Delek', meaning: 'Good luck / Greetings', pronunciation: 'TA-shi DEH-lek' },
    ];
    if (d.includes('goa')) return [
      { phrase: 'Dev boren dis', meaning: 'Good morning (Konkani)', pronunciation: 'dev bo-REN diss' },
      { phrase: 'Kitleak?', meaning: 'How much? (Konkani)', pronunciation: 'kit-LEAK' },
      { phrase: 'Borem asa?', meaning: 'How are you?', pronunciation: 'bo-REM ah-sa' },
      { phrase: 'Deu borem korum', meaning: 'God bless you', pronunciation: 'deu bo-REM ko-rum' },
      { phrase: 'Mog asa', meaning: 'With love', pronunciation: 'mog AH-sa' },
    ];
    return [
      { phrase: 'Namaste', meaning: 'Hello / Greetings', pronunciation: 'nah-MAS-tay' },
      { phrase: 'Dhanyavaad', meaning: 'Thank you', pronunciation: 'dhan-ya-VAAD' },
      { phrase: 'Kitna hai?', meaning: 'How much is this?', pronunciation: 'KIT-na hai' },
      { phrase: 'Kahan hai?', meaning: 'Where is...?', pronunciation: 'ka-HAAN hai' },
      { phrase: 'Bahut accha', meaning: 'Very good', pronunciation: 'ba-HOOT ach-CHA' },
    ];
  };

  const getHealthAdvisory = (dest) => {
    const d = dest.toLowerCase();
    if (d.includes('ladakh') || d.includes('leh')) return '⚠️ High altitude (11,500+ ft). Acclimatize for 1-2 days. Carry Diamox for altitude sickness. Stay hydrated. Avoid alcohol on arrival. Carry sunscreen SPF 50+ and lip balm.';
    if (d.includes('goa')) return 'Carry mosquito repellent. Stay hydrated in tropical heat. Avoid tap water — drink bottled. Sunscreen is essential. Be cautious with seafood freshness.';
    if (d.includes('manali')) return 'Carry warm layers even in summer (nights are cold). Altitude sickness possible at Rohtang Pass. Carry basic medicines and sunscreen.';
    return 'Carry basic medication, sunscreen, and mosquito repellent. Drink bottled water. Keep travel insurance documents handy.';
  };

  const getConvertedAmount = () => {
    if (!exchangeRates) return '...';
    const rate = (exchangeRates[convertTo] || 1) / (exchangeRates[convertFrom] || 1);
    return (convertAmount * rate).toFixed(2);
  };

  const crowdLevel = estimateCrowdLevel(new Date(tripData?.startDate || Date.now()).getMonth());
  const crowdColors = { Low: '#10b981', Medium: '#fbbf24', High: '#f97316', 'Very High': '#ef4444', Peak: '#ef4444' };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="font-display text-3xl font-bold mb-2">🌍 Destination Guide</h1>
      <p className="text-dark-400 mb-6">Everything you need to know about your destinations</p>

      {destinations.length > 1 && (
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {destinations.map((dest, i) => (
            <button key={i} onClick={() => setActiveTab(i)}
              className={`px-5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${activeTab === i ? 'bg-primary-500 text-white' : 'bg-white/5 text-dark-400 hover:bg-white/10'}`}>
              {dest}
            </button>
          ))}
        </div>
      )}

      {/* Hero Image Gallery */}
      <div className="grid grid-cols-4 gap-2 mb-8 h-72 md:h-96 rounded-2xl overflow-hidden">
        <div className="col-span-2 row-span-2">
          <img src={images[0]} alt={activeDest} className="w-full h-full object-cover" loading="lazy" />
        </div>
        <div><img src={images[1]} alt="Scene" className="w-full h-full object-cover" loading="lazy" /></div>
        <div><img src={images[2]} alt="Culture" className="w-full h-full object-cover" loading="lazy" /></div>
        <div><img src={images[3] || images[0]} alt="Nature" className="w-full h-full object-cover" loading="lazy" /></div>
        <div><img src={getUnsplashUrl(activeDest + ' street', 400, 400)} alt="Street" className="w-full h-full object-cover" loading="lazy" /></div>
      </div>

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="skeleton h-32 rounded-2xl" />)}</div>
      ) : (
        <div className="space-y-6">
          {/* Safety & Advisory */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass-card p-5">
              <h3 className="text-sm font-medium text-dark-400 mb-2">🛡️ Safety Rating</h3>
              <div className="text-2xl font-bold" style={{ color: '#10b981' }}>{guideData?.safetyRating || 'Safe'}</div>
              <p className="text-xs text-dark-500 mt-1">Standard travel precautions apply.</p>
            </div>
            <div className="glass-card p-5">
              <h3 className="text-sm font-medium text-dark-400 mb-2">📊 Crowd Level</h3>
              <div className="text-2xl font-bold" style={{ color: crowdColors[crowdLevel] }}>{crowdLevel}</div>
              <div className="w-full h-2 bg-white/10 rounded-full mt-2">
                <div className="h-full rounded-full transition-all" style={{
                  width: { Low: '20%', Medium: '40%', High: '60%', 'Very High': '80%', Peak: '95%' }[crowdLevel],
                  background: crowdColors[crowdLevel]
                }} />
              </div>
            </div>
            <div className="glass-card p-5">
              <h3 className="text-sm font-medium text-dark-400 mb-2">📋 Visa Info</h3>
              <p className="text-sm">{guideData?.visaInfo || 'Check visa requirements for your nationality.'}</p>
            </div>
          </div>

          {/* Top Attractions with images and booking */}
          <div className="glass-card p-6">
            <h3 className="font-display text-xl font-bold mb-4">🏛️ Top Attractions — Places You'll Visit</h3>
            <div className="space-y-3">
              {(guideData?.attractions || []).map((attr, i) => (
                <div key={i} className="flex gap-4 p-4 rounded-xl bg-white/3 hover:bg-white/6 transition-colors">
                  <img src={getUnsplashUrl(attr.name, 160, 120)} alt={attr.name}
                    className="w-28 h-20 rounded-xl object-cover shrink-0" loading="lazy" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold">{attr.name}</h4>
                      {attr.rating && <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full shrink-0">⭐ {attr.rating}</span>}
                    </div>
                    <p className="text-xs text-dark-400 mt-0.5 line-clamp-2">{attr.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-dark-500 flex-wrap">
                      <span>🎫 {attr.entryFee}</span>
                      <span>🕐 {attr.hours}</span>
                      {attr.bookable && (
                        <button onClick={() => alert(`Booking for ${attr.name} — redirecting to booking partner...`)}
                          className="text-primary-400 hover:text-primary-300 font-medium">
                          📌 Book Now
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Must-Try Foods */}
          <div className="glass-card p-6">
            <h3 className="font-display text-xl font-bold mb-4">🍜 Must-Try Local Foods</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(guideData?.foods || []).map((food, i) => (
                <div key={i} className="flex gap-4 p-4 rounded-xl bg-white/3 hover:bg-white/5 transition-colors">
                  <img src={getUnsplashUrl((food.name || food.dish) + ' food', 200, 200)} alt={food.name || food.dish}
                    className="w-20 h-20 rounded-xl object-cover shrink-0" loading="lazy" />
                  <div>
                    <h4 className="font-semibold text-sm">{food.name || food.dish}</h4>
                    <p className="text-xs text-dark-500 mt-0.5">{food.desc || food.description}</p>
                    {food.price && <span className="text-xs text-emerald-400 font-medium mt-1 inline-block">~₹{food.price}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Unique Experiences */}
          {guideData?.experiences?.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="font-display text-xl font-bold mb-4">✨ Unique Experiences</h3>
              <div className="flex flex-wrap gap-3">
                {guideData.experiences.map((exp, i) => (
                  <span key={i} className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm hover:border-primary-500/30 transition-colors">{exp}</span>
                ))}
              </div>
            </div>
          )}

          {/* Hidden Gems */}
          {guideData?.hiddenGems?.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="font-display text-xl font-bold mb-4">💎 Hidden Gems</h3>
              <div className="space-y-3">
                {guideData.hiddenGems.map((gem, i) => (
                  <div key={i} className="p-4 rounded-xl bg-gradient-to-r from-purple-500/5 to-primary-500/5 border border-purple-500/10">
                    <h4 className="font-semibold text-sm">{gem.name}</h4>
                    <p className="text-xs text-dark-400 mt-1">{gem.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Local Phrasebook */}
          <div className="glass-card p-6">
            <h3 className="font-display text-xl font-bold mb-4">🗣️ Local Phrasebook</h3>
            <div className="space-y-2">
              {(guideData?.phrases || []).map((p, i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-white/3 flex-wrap">
                  <span className="text-lg font-bold text-primary-400 font-display">"{p.phrase}"</span>
                  <span className="text-sm text-dark-400">— {p.meaning}</span>
                  {p.pronunciation && <span className="text-xs text-dark-500 italic">({p.pronunciation})</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Currency Converter */}
          <div className="glass-card p-6">
            <h3 className="font-display text-xl font-bold mb-4">💱 Currency Converter</h3>
            <div className="flex flex-wrap items-end gap-4">
              <div>
                <label className="text-xs text-dark-500 block mb-1">Amount</label>
                <input type="number" className="input-styled w-32" value={convertAmount} onChange={e => setConvertAmount(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-dark-500 block mb-1">From</label>
                <select className="input-styled w-28" value={convertFrom} onChange={e => setConvertFrom(e.target.value)}>
                  {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code}</option>)}
                </select>
              </div>
              <span className="text-2xl text-dark-500 pb-2">→</span>
              <div>
                <label className="text-xs text-dark-500 block mb-1">To</label>
                <select className="input-styled w-28" value={convertTo} onChange={e => setConvertTo(e.target.value)}>
                  {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code}</option>)}
                </select>
              </div>
              <div className="pb-2">
                <span className="text-2xl font-bold gradient-text">{getConvertedAmount()} {convertTo}</span>
              </div>
            </div>
          </div>

          {/* Health Advisory */}
          <div className="glass-card p-6">
            <h3 className="font-display text-xl font-bold mb-4">🏥 Health & Vaccination Advisory</h3>
            <p className="text-sm text-dark-300">{guideData?.healthAdvisory || 'Consult your doctor about recommended vaccinations before travel.'}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function buildGenericGuide(dest) {
  return {
    attractions: [
      { name: `${dest} Main Square`, description: 'The vibrant heart of the city', entryFee: 'Free', hours: '24/7', rating: 4.5 },
      { name: `${dest} Heritage Museum`, description: 'Rich history and cultural artifacts', entryFee: '₹200', hours: '9AM-6PM', rating: 4.4 },
      { name: `${dest} Local Market`, description: 'Bustling market with local crafts and food', entryFee: 'Free', hours: '8AM-8PM', rating: 4.3 },
      { name: `${dest} Temple/Monument`, description: 'Iconic religious or historical landmark', entryFee: '₹100', hours: '6AM-6PM', rating: 4.6 },
      { name: `${dest} Nature Park`, description: 'Green space with walking trails and views', entryFee: '₹50', hours: '5AM-7PM', rating: 4.5 },
    ],
    foods: [
      { name: 'Local Thali', desc: 'Complete traditional meal with all courses', price: 200 },
      { name: 'Street Chaat', desc: 'Popular savory street snacks', price: 50 },
      { name: 'Regional Sweet', desc: 'Famous local dessert specialty', price: 80 },
    ],
    experiences: ['Walking heritage tour', 'Local cooking class', 'Sunrise viewpoint visit', 'Market shopping experience', 'Traditional art workshop'],
    hiddenGems: [{ name: 'Secret Viewpoint', description: 'A locals-only spot with stunning views' }],
    phrases: [
      { phrase: 'Namaste', meaning: 'Hello', pronunciation: 'nah-MAS-tay' },
      { phrase: 'Dhanyavaad', meaning: 'Thank you', pronunciation: 'dhan-ya-VAAD' },
      { phrase: 'Kitna hai?', meaning: 'How much?', pronunciation: 'KIT-na hai' },
    ],
    safetyRating: 'Safe',
    visaInfo: 'Check requirements based on nationality.',
    healthAdvisory: 'Carry basic medicines, sunscreen, and drink bottled water.',
  };
}
