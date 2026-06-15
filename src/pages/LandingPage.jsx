import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUnsplashUrl } from '../utils/api';

const DESTINATIONS_CYCLE = [
  { name: 'Goa', query: 'goa beach india', tagline: 'Sun, Sand & Seafood' },
  { name: 'Rajasthan', query: 'rajasthan fort india', tagline: 'Land of Kings' },
  { name: 'Kerala', query: 'kerala backwaters india', tagline: 'God\'s Own Country' },
  { name: 'Himachal', query: 'himachal mountains india', tagline: 'Snow-Capped Dreams' },
  { name: 'Ladakh', query: 'ladakh landscape india', tagline: 'Land of High Passes' },
  { name: 'Varanasi', query: 'varanasi ganga india', tagline: 'Spiritual Heart of India' },
];

const FEATURES = [
  { icon: '🤖', title: 'AI Trip Planning', desc: 'Tell AI your budget and dream' },
  { icon: '🗺️', title: 'Smart Routes', desc: 'Best transport routes suggested' },
  { icon: '🏨', title: 'Hotels and Food', desc: 'Real hotels and restaurants' },
  { icon: '🎫', title: 'Book Everything', desc: 'Book trains, hotels, cabs' },
];

const SEASON_DESTINATIONS = {
  summer: ['Manali', 'Shimla', 'Leh Ladakh', 'Spiti Valley', 'Chopta', 'Munsiyari'],
  monsoon: ['Coorg', 'Munnar', 'Wayanad', 'Chirapunji', 'Valley of Flowers', 'Ziro'],
  winter: ['Goa', 'Rajasthan', 'Kerala', 'Hampi', 'Andaman', 'Rann of Kutch'],
};

const SEASON_DESCRIPTIONS = {
  'Manali': 'Perfect escape from summer heat with snow-capped views',
  'Shimla': 'Queen of Hills at her best with pleasant weather',
  'Leh Ladakh': 'Roads are open and the landscapes are breathtaking',
  'Spiti Valley': 'Stark moonscapes and ancient monasteries await',
  'Chopta': 'Mini Switzerland of India with lush meadows',
  'Munsiyari': 'Hidden gem with panoramic Himalayan views',
  'Coorg': 'Misty coffee plantations in monsoon magic',
  'Munnar': 'Tea gardens draped in monsoon clouds',
  'Wayanad': 'Lush green paradise with monsoon waterfalls',
  'Chirapunji': 'Wettest place on earth comes alive',
  'Valley of Flowers': 'UNESCO site blooms with rare Himalayan flowers',
  'Ziro': 'Pristine tribal valley with music festival vibes',
  'Goa': 'Beach paradise with perfect winter sun',
  'Rajasthan': 'Golden deserts and palatial heritage in cool weather',
  'Kerala': 'Backwaters and beaches at their tranquil best',
  'Hampi': 'Ancient ruins under clear winter skies',
  'Andaman': 'Crystal clear waters and pristine beaches',
  'Rann of Kutch': 'White salt desert under starlit nights',
};

function getCurrentSeason() {
  const month = new Date().getMonth();
  if (month >= 3 && month <= 5) return 'summer';
  if (month >= 6 && month <= 8) return 'monsoon';
  return 'winter';
}

export default function LandingPage() {
  const navigate = useNavigate();
  const { currentUser, userProfile } = useAuth();
  const [bgIdx, setBgIdx] = useState(0);
  const [showSurprise, setShowSurprise] = useState(false);
  const [surprisePhase, setSurprisePhase] = useState('idle'); // idle, spinning, revealed
  const [surpriseDest, setSurpriseDest] = useState(null);
  const [statsVisible, setStatsVisible] = useState(false);

  // Cycle background images
  useEffect(() => {
    const t = setInterval(() => setBgIdx(p => (p + 1) % DESTINATIONS_CYCLE.length), 4000);
    return () => clearInterval(t);
  }, []);

  // Animate stats on scroll
  useEffect(() => {
    const timer = setTimeout(() => setStatsVisible(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const currentDest = DESTINATIONS_CYCLE[bgIdx];

  const handlePlanTrip = () => navigate('/plan');

  const handleSurprise = () => {
    setShowSurprise(true);
    setSurprisePhase('spinning');
    const season = getCurrentSeason();
    const dests = SEASON_DESTINATIONS[season];
    const pick = dests[Math.floor(Math.random() * dests.length)];
    setTimeout(() => {
      setSurpriseDest(pick);
      setSurprisePhase('revealed');
    }, 1500);
  };

  const handleSpinAgain = () => {
    setSurprisePhase('spinning');
    const season = getCurrentSeason();
    const dests = SEASON_DESTINATIONS[season];
    const pick = dests[Math.floor(Math.random() * dests.length)];
    setTimeout(() => {
      setSurpriseDest(pick);
      setSurprisePhase('revealed');
    }, 1500);
  };

  const handlePlanSurprise = () => {
    setShowSurprise(false);
    navigate('/plan', { state: { prefilledDest: surpriseDest } });
  };

  const handleChooseOwn = () => {
    setShowSurprise(false);
    navigate('/plan');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#1A1208', color: '#FFF8F0', position: 'relative', overflow: 'hidden' }}>
      {/* Background cycling images */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        {DESTINATIONS_CYCLE.map((d, i) => (
          <div key={d.name} style={{
            position: 'absolute', inset: 0,
            backgroundImage: `url(${getUnsplashUrl(d.query, 1200, 800)})`,
            backgroundSize: 'cover', backgroundPosition: 'center',
            opacity: bgIdx === i ? 0.25 : 0,
            transition: 'opacity 1.5s ease-in-out',
          }} />
        ))}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(180deg, rgba(26,18,8,0.85) 0%, rgba(45,31,16,0.92) 50%, rgba(26,18,8,0.98) 100%)',
        }} />
        {/* Subtle pattern */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.03,
          backgroundImage: 'radial-gradient(circle at 25% 50%, #D4A84B 1px, transparent 1px), radial-gradient(circle at 75% 50%, #D4A84B 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }} />
      </div>

      {/* Top Navigation */}
      <nav style={{
        position: 'relative', zIndex: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 24px', maxWidth: 1200, margin: '0 auto',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 28 }}>✈️</span>
          <span style={{
            fontFamily: "'Playfair Display', serif", fontSize: 26, fontWeight: 800,
            color: '#D4A84B', letterSpacing: '-0.5px',
          }}>Wandr</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {currentUser ? (
            <>
              {/* My Saved Trips shortcut */}
              <button onClick={() => navigate('/my-trips')} style={{
                padding: '8px 16px', borderRadius: 100, border: '1px solid rgba(212,168,75,0.3)',
                background: 'rgba(212,168,75,0.1)', color: '#D4A84B',
                fontSize: 13, fontWeight: 600, cursor: 'pointer',
              }}>
                🗂️ My Trips
              </button>
              <button onClick={() => navigate('/profile')} style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '8px 16px', borderRadius: 100, border: '1px solid rgba(255,255,255,0.15)',
                background: 'rgba(255,255,255,0.06)', color: '#FFF8F0',
                fontSize: 13, fontWeight: 600, cursor: 'pointer',
              }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #C4531A, #D4A84B)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14, fontWeight: 700, color: '#fff',
                }}>
                  {(currentUser.displayName || currentUser.email || 'U')[0].toUpperCase()}
                </div>
                <span>{currentUser.displayName?.split(' ')[0] || 'Profile'}</span>
              </button>
            </>
          ) : (
            <button onClick={() => navigate('/login')} style={{
              padding: '10px 24px', borderRadius: 100, border: 'none',
              background: 'linear-gradient(135deg, #C4531A, #D4A84B)',
              color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(196,83,26,0.3)',
            }}>
              Login / Register
            </button>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <div style={{
        position: 'relative', zIndex: 5,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        textAlign: 'center', padding: '60px 24px 40px', maxWidth: 800, margin: '0 auto',
      }}>
        {/* Cycling destination label */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '6px 18px', borderRadius: 100, marginBottom: 24,
          background: 'rgba(212,168,75,0.12)', border: '1px solid rgba(212,168,75,0.2)',
          animation: 'landingFadeIn 0.6s ease-out',
        }}>
          <span style={{ fontSize: 12 }}>🌏</span>
          <span style={{ fontSize: 13, color: '#D4A84B', fontWeight: 600 }}>
            Trending: {currentDest.name} — {currentDest.tagline}
          </span>
        </div>

        <h1 style={{
          fontFamily: "'Playfair Display', serif", fontSize: 'clamp(32px, 6vw, 56px)',
          fontWeight: 800, lineHeight: 1.15, margin: '0 0 20px',
          color: '#FFF8F0', letterSpacing: '-1px',
          animation: 'landingFadeInUp 0.8s ease-out',
        }}>
          Your next adventure<br />starts here
        </h1>

        <p style={{
          fontSize: 'clamp(15px, 2.5vw, 19px)', color: 'rgba(255,248,240,0.6)',
          maxWidth: 520, margin: '0 0 40px', lineHeight: 1.6,
          fontFamily: "'DM Sans', sans-serif",
          animation: 'landingFadeInUp 0.8s ease-out 0.15s both',
        }}>
          AI-powered trip planning for the perfect Indian journey
        </p>

        {/* CTA Buttons */}
        <div style={{
          display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center',
          animation: 'landingFadeInUp 0.8s ease-out 0.3s both',
        }}>
          <button onClick={handlePlanTrip} id="plan-my-trip-btn" style={{
            padding: '16px 40px', borderRadius: 14, border: 'none',
            background: '#C4531A', color: '#fff',
            fontSize: 17, fontWeight: 700, cursor: 'pointer',
            boxShadow: '0 6px 24px rgba(196,83,26,0.35)',
            display: 'flex', alignItems: 'center', gap: 10,
            transition: 'transform 0.15s ease, box-shadow 0.15s ease',
          }}
            onMouseEnter={e => { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 8px 32px rgba(196,83,26,0.45)'; }}
            onMouseLeave={e => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 6px 24px rgba(196,83,26,0.35)'; }}
          >
            ✨ Plan My Trip
          </button>

          <button onClick={handleSurprise} id="surprise-me-btn" style={{
            padding: '16px 32px', borderRadius: 14,
            border: '1.5px solid rgba(212,168,75,0.4)',
            background: 'rgba(212,168,75,0.08)', color: '#D4A84B',
            fontSize: 17, fontWeight: 700, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 10,
            transition: 'all 0.15s ease',
          }}
            onMouseEnter={e => { e.target.style.background = 'rgba(212,168,75,0.15)'; e.target.style.borderColor = 'rgba(212,168,75,0.6)'; }}
            onMouseLeave={e => { e.target.style.background = 'rgba(212,168,75,0.08)'; e.target.style.borderColor = 'rgba(212,168,75,0.4)'; }}
          >
            🎲 Surprise Me
          </button>
        </div>
      </div>

      {/* Floating Destination Cards */}
      <div style={{
        position: 'relative', zIndex: 5, padding: '20px 24px 40px',
        maxWidth: 1100, margin: '0 auto',
        overflow: 'hidden',
      }}>
        <div style={{
          display: 'flex', gap: 16, overflowX: 'auto', paddingBottom: 16,
          scrollbarWidth: 'none', msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch',
        }}>
          {DESTINATIONS_CYCLE.map((d, i) => (
            <div key={d.name} style={{
              minWidth: 200, height: 240, borderRadius: 20, overflow: 'hidden',
              position: 'relative', flexShrink: 0, cursor: 'pointer',
              border: '1px solid rgba(255,255,255,0.08)',
              transform: bgIdx === i ? 'scale(1.05)' : 'scale(1)',
              transition: 'transform 0.5s ease',
            }}
              onClick={() => navigate('/plan', { state: { prefilledDest: d.name } })}
            >
              <img
                src={getUnsplashUrl(d.query, 400, 500)}
                alt={d.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={e => { e.target.src = getUnsplashUrl('travel india ' + d.name, 400, 500); }}
              />
              <div style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(to top, rgba(26,18,8,0.9) 0%, transparent 60%)',
              }} />
              <div style={{ position: 'absolute', bottom: 16, left: 16, right: 16 }}>
                <h3 style={{
                  fontFamily: "'Playfair Display', serif", fontSize: 20,
                  fontWeight: 700, margin: '0 0 4px', color: '#FFF8F0',
                }}>{d.name}</h3>
                <p style={{ fontSize: 12, color: 'rgba(255,248,240,0.6)', margin: 0 }}>{d.tagline}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Feature Cards */}
      <div style={{
        position: 'relative', zIndex: 5, padding: '0 24px 40px',
        maxWidth: 1100, margin: '0 auto',
      }}>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
        }}>
          {FEATURES.map((f, i) => (
            <div key={i} style={{
              background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 20, padding: 24, textAlign: 'center',
              transition: 'all 0.3s ease', cursor: 'default',
              animation: `landingFadeInUp 0.6s ease-out ${0.4 + i * 0.1}s both`,
            }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.borderColor = 'rgba(196,83,26,0.3)'; e.currentTarget.style.transform = 'translateY(-4px)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              <div style={{
                width: 56, height: 56, borderRadius: 16,
                background: 'rgba(196,83,26,0.12)', margin: '0 auto 16px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 28,
              }}>{f.icon}</div>
              <h3 style={{
                fontFamily: "'Playfair Display', serif", fontSize: 16,
                fontWeight: 700, margin: '0 0 6px', color: '#FFF8F0',
              }}>{f.title}</h3>
              <p style={{ fontSize: 13, color: 'rgba(255,248,240,0.5)', margin: 0 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Statistics Bar */}
      <div style={{
        position: 'relative', zIndex: 5, padding: '40px 24px',
        maxWidth: 800, margin: '0 auto', textAlign: 'center',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        <div style={{
          display: 'flex', justifyContent: 'center', gap: 48, flexWrap: 'wrap',
          opacity: statsVisible ? 1 : 0,
          transform: statsVisible ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.8s ease-out',
        }}>
          {[
            { value: '50,000+', label: 'Travelers' },
            { value: '500+', label: 'Destinations' },
            { value: '4.9 ⭐', label: 'Rating' },
          ].map((s, i) => (
            <div key={i}>
              <div style={{
                fontFamily: "'Playfair Display', serif", fontSize: 28,
                fontWeight: 800, color: '#D4A84B', marginBottom: 4,
              }}>{s.value}</div>
              <div style={{ fontSize: 13, color: 'rgba(255,248,240,0.4)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      <div style={{
        position: 'relative', zIndex: 5, textAlign: 'center',
        padding: '40px 24px 100px',
      }}>
        <p style={{
          fontSize: 14, color: 'rgba(255,248,240,0.35)',
          fontFamily: "'DM Sans', sans-serif",
        }}>
          Join 50,000+ travelers who planned with Wandr
        </p>
      </div>

      {/* Bottom Navigation Bar */}
      <nav style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 40,
        background: 'rgba(26,18,8,0.97)', borderTop: '1px solid rgba(255,255,255,0.06)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-around',
          padding: '8px 0',
        }}>
          {[
            { icon: '🏠', label: 'Home', action: () => navigate('/') },
            { icon: '📋', label: 'Plan', action: () => navigate('/plan') },
            { icon: '🗂️', label: 'My Trips', action: () => navigate(currentUser ? '/my-trips' : '/login') },
            { icon: '👤', label: 'Profile', action: () => navigate(currentUser ? '/profile' : '/login') },
          ].map((item, i) => (
            <button key={i} onClick={item.action} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
              padding: '6px 16px', background: 'transparent', border: 'none',
              color: i === 0 ? '#C4531A' : 'rgba(255,248,240,0.4)',
              cursor: 'pointer', fontSize: 10, fontWeight: 600,
            }}>
              <span style={{ fontSize: 20 }}>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* ── Surprise Me Modal ──────────────────────────────────────── */}
      {showSurprise && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 80,
          background: 'rgba(26,18,8,0.85)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 24,
          animation: 'landingFadeIn 0.3s ease-out',
        }}
          onClick={() => { setShowSurprise(false); setSurprisePhase('idle'); }}
        >
          <div style={{
            background: '#2D1F10', border: '1px solid rgba(212,168,75,0.2)',
            borderRadius: 24, padding: 32, maxWidth: 420, width: '100%',
            textAlign: 'center', position: 'relative',
            animation: 'landingSurpriseIn 0.4s ease-out',
          }}
            onClick={e => e.stopPropagation()}
          >
            {surprisePhase === 'spinning' && (
              <>
                <div style={{
                  fontSize: 64, marginBottom: 16,
                  animation: 'landingSpin 1s linear infinite',
                }}>🎲</div>
                <h2 style={{
                  fontFamily: "'Playfair Display', serif", fontSize: 24,
                  fontWeight: 700, color: '#D4A84B', margin: '0 0 8px',
                }}>Spinning the globe...</h2>
                <p style={{ fontSize: 14, color: 'rgba(255,248,240,0.5)', margin: 0 }}>
                  Finding your perfect {getCurrentSeason()} destination
                </p>
              </>
            )}

            {surprisePhase === 'revealed' && surpriseDest && (
              <>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
                <h2 style={{
                  fontFamily: "'Playfair Display', serif", fontSize: 32,
                  fontWeight: 800, color: '#FFF8F0', margin: '0 0 8px',
                }}>
                  {surpriseDest}
                </h2>
                <p style={{
                  fontSize: 14, color: '#D4A84B', margin: '0 0 8px',
                  fontWeight: 500,
                }}>
                  {SEASON_DESCRIPTIONS[surpriseDest] || 'A perfect destination awaits you!'}
                </p>
                <p style={{
                  fontSize: 12, color: 'rgba(255,248,240,0.4)', margin: '0 0 24px',
                }}>
                  🌤️ Best for {getCurrentSeason()} season travel
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <button onClick={handlePlanSurprise} style={{
                    width: '100%', padding: '14px 24px', borderRadius: 12,
                    background: '#C4531A', color: '#fff', border: 'none',
                    fontSize: 15, fontWeight: 700, cursor: 'pointer',
                    boxShadow: '0 4px 16px rgba(196,83,26,0.3)',
                  }}>
                    ✅ Yes! Plan This Trip
                  </button>
                  <button onClick={handleSpinAgain} style={{
                    width: '100%', padding: '12px 24px', borderRadius: 12,
                    background: 'rgba(212,168,75,0.1)', color: '#D4A84B',
                    border: '1px solid rgba(212,168,75,0.3)',
                    fontSize: 14, fontWeight: 600, cursor: 'pointer',
                  }}>
                    🎲 Spin Again
                  </button>
                  <button onClick={handleChooseOwn} style={{
                    width: '100%', padding: '12px 24px', borderRadius: 12,
                    background: 'transparent', color: 'rgba(255,248,240,0.5)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    fontSize: 14, fontWeight: 500, cursor: 'pointer',
                  }}>
                    🗺️ Choose My Own Destination
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes landingFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes landingFadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes landingSurpriseIn {
          from { opacity: 0; transform: scale(0.9) translateY(20px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes landingSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        /* Hide scrollbar on destination cards */
        div::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
}
