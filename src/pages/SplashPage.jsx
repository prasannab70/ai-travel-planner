import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SplashPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem('wandr_splash_seen', 'true');
      navigate('/', { replace: true });
    }, 2000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div style={{
      minHeight: '100vh',
      background: '#FFF8F0',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Playfair Display', serif",
    }}>
      {/* Logo */}
      <div style={{
        width: 100, height: 100, borderRadius: 28,
        background: 'linear-gradient(135deg, #C4531A, #D4A84B)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: 24, boxShadow: '0 12px 40px rgba(196,83,26,0.25)',
        animation: 'splashPulse 1.5s ease-in-out infinite',
      }}>
        <span style={{ fontSize: 48, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))' }}>✈️</span>
      </div>

      {/* App Name */}
      <h1 style={{
        fontSize: 52, fontWeight: 800, color: '#C4531A',
        margin: '0 0 8px', letterSpacing: '-1px',
        animation: 'splashFadeIn 0.8s ease-out',
      }}>
        Wandr
      </h1>

      {/* Tagline */}
      <p style={{
        fontSize: 16, color: '#8B7355', fontWeight: 400,
        fontFamily: "'DM Sans', sans-serif", margin: 0,
        animation: 'splashFadeIn 1s ease-out 0.3s both',
      }}>
        Plan your perfect adventure
      </p>

      {/* Loading dots */}
      <div style={{
        display: 'flex', gap: 6, marginTop: 40,
        animation: 'splashFadeIn 1s ease-out 0.6s both',
      }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 8, height: 8, borderRadius: '50%', background: '#C4531A',
            animation: `splashDot 1.2s ease-in-out ${i * 0.15}s infinite`,
          }} />
        ))}
      </div>

      <style>{`
        @keyframes splashPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes splashFadeIn {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes splashDot {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
}
