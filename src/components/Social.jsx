import React, { useState } from 'react';
import { generateShareUrl, saveVote, getVotes } from '../utils/storage';
import { getGroupConfig, formatCurrency, daysBetween } from '../utils/helpers';
import { getUnsplashUrl } from '../utils/api';

export default function Social({ tripData, itinerary, darkMode }) {
  const [shareLink, setShareLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [friendVotes, setFriendVotes] = useState(getVotes(tripData?.id || 'current'));
  const [showPrintPreview, setShowPrintPreview] = useState(false);

  const groupConfig = getGroupConfig(tripData?.groupType || 'solo');
  const destinations = tripData?.destinations?.filter(d => d) || ['Destination'];
  const numDays = daysBetween(tripData?.startDate, tripData?.endDate);
  const days = itinerary?.days || [];

  const handleGenerateLink = () => {
    const url = generateShareUrl(tripData);
    setShareLink(url);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVote = (activityId, vote) => {
    saveVote(tripData?.id || 'current', activityId, vote);
    setFriendVotes(prev => ({ ...prev, [activityId]: vote }));
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportHTML = () => {
    const htmlContent = generatePrintHTML(tripData, itinerary, groupConfig, destinations);
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `voyageur-trip-${destinations[0].replace(/\s+/g, '-').toLowerCase()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="font-display text-3xl font-bold mb-2">🔗 Social & Sharing</h1>
      <p className="text-dark-400 mb-8">Share, export, and collaborate on your trip</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Share Link */}
        <div className="glass-card p-6 animate-fade-in-up">
          <h3 className="font-display text-xl font-bold mb-3">📤 Share Your Trip</h3>
          <p className="text-sm text-dark-400 mb-4">Generate a link to share your itinerary with friends</p>
          {shareLink ? (
            <div className="space-y-3">
              <div className="flex gap-2">
                <input type="text" readOnly value={shareLink} className="input-styled flex-1 text-xs" />
                <button onClick={handleCopy} className="btn-primary text-sm px-4">
                  {copied ? '✓ Copied!' : '📋 Copy'}
                </button>
              </div>
              <div className="flex gap-2">
                <a href={`https://wa.me/?text=${encodeURIComponent('Check out my trip plan! ' + shareLink)}`} target="_blank" rel="noopener noreferrer"
                  className="btn-secondary text-sm flex-1 text-center !bg-emerald-500/10 !text-emerald-400">💬 WhatsApp</a>
                <a href={`mailto:?subject=My Trip Plan&body=${encodeURIComponent('Check out my trip plan: ' + shareLink)}`}
                  className="btn-secondary text-sm flex-1 text-center">📧 Email</a>
              </div>
            </div>
          ) : (
            <button onClick={handleGenerateLink} className="btn-primary w-full">🔗 Generate Share Link</button>
          )}
        </div>

        {/* Export */}
        <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
          <h3 className="font-display text-xl font-bold mb-3">📄 Export Trip</h3>
          <p className="text-sm text-dark-400 mb-4">Download or print your complete trip plan</p>
          <div className="space-y-3">
            <button onClick={handlePrint} className="btn-primary w-full flex items-center justify-center gap-2">
              🖨️ Print as PDF
            </button>
            <button onClick={handleExportHTML} className="btn-secondary w-full flex items-center justify-center gap-2">
              📥 Download as Travel Magazine HTML
            </button>
          </div>
        </div>

        {/* Travel with Friends - Vote */}
        <div className="glass-card p-6 md:col-span-2 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <h3 className="font-display text-xl font-bold mb-3">👥 Travel with Friends — Vote on Activities</h3>
          <p className="text-sm text-dark-400 mb-4">Share the link with friends so they can vote on activities!</p>

          {days.length > 0 ? (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
              {days.flatMap((day, dayIdx) =>
                day.activities?.map((activity, actIdx) => {
                  const actId = `d${dayIdx}_a${actIdx}`;
                  const vote = friendVotes[actId];
                  return (
                    <div key={actId} className="flex items-center justify-between p-3 rounded-xl bg-white/3 hover:bg-white/5 transition-colors">
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-dark-500 font-mono">Day {day.day}</span>
                        <span className="text-sm font-medium">{activity.name}</span>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleVote(actId, 'up')}
                          className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg transition-all ${
                            vote === 'up' ? 'bg-emerald-500/20 scale-110' : 'bg-white/5 hover:bg-white/10'
                          }`}>👍</button>
                        <button onClick={() => handleVote(actId, 'down')}
                          className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg transition-all ${
                            vote === 'down' ? 'bg-rose-500/20 scale-110' : 'bg-white/5 hover:bg-white/10'
                          }`}>👎</button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <p className="text-sm text-dark-500">Generate an itinerary first to enable voting!</p>
          )}
        </div>

        {/* Trip Stats for Sharing */}
        <div className="glass-card p-6 md:col-span-2 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
          <h3 className="font-display text-xl font-bold mb-4">📊 Trip Summary Card</h3>
          <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-primary-600/20 via-purple-600/20 to-rose-600/20 p-8">
            <div className="absolute top-0 right-0 w-40 h-40 bg-primary-500/10 rounded-full blur-3xl" />
            <div className="relative">
              <h2 className="font-display text-3xl font-bold gradient-text mb-2">{destinations.join(' → ')}</h2>
              <div className="flex flex-wrap gap-4 text-sm text-dark-300 mb-4">
                <span>📅 {numDays} Days</span>
                <span>👥 {(tripData?.adults || 1) + (tripData?.kids || 0) + (tripData?.seniors || 0)} Travelers</span>
                <span>💰 {formatCurrency(tripData?.budget || 0, tripData?.currency)}</span>
                <span>{groupConfig.icon} {groupConfig.label}</span>
              </div>
              {tripData?.vibes?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tripData.vibes.map(v => (
                    <span key={v} className="px-3 py-1 rounded-full text-xs bg-white/10 text-white/70 capitalize">{v}</span>
                  ))}
                </div>
              )}
              <div className="mt-4 text-xs text-dark-500">Planned with Voyageur AI ✈️</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function generatePrintHTML(tripData, itinerary, groupConfig, destinations) {
  const days = itinerary?.days || [];
  const numDays = daysBetween(tripData?.startDate, tripData?.endDate);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Trip to ${destinations.join(', ')} — Voyageur AI</title>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'DM Sans', sans-serif; color: #212529; background: #fff; padding: 40px; max-width: 900px; margin: 0 auto; }
    h1, h2, h3 { font-family: 'Playfair Display', serif; }
    .hero { text-align: center; margin-bottom: 40px; padding: 60px 20px; background: linear-gradient(135deg, #4c6ef5, #7950f2, #da77f2); border-radius: 20px; color: white; }
    .hero h1 { font-size: 2.5rem; margin-bottom: 10px; }
    .hero p { font-size: 1.1rem; opacity: 0.9; }
    .badge { display: inline-block; padding: 6px 16px; border-radius: 100px; font-size: 0.85rem; background: rgba(255,255,255,0.2); margin: 4px; }
    .day-card { margin: 24px 0; padding: 24px; border: 1px solid #e9ecef; border-radius: 16px; page-break-inside: avoid; }
    .day-card h2 { color: #4c6ef5; margin-bottom: 16px; }
    .activity { padding: 10px 0; border-bottom: 1px solid #f1f3f5; display: flex; gap: 12px; }
    .activity:last-child { border-bottom: none; }
    .time { color: #868e96; font-size: 0.85rem; min-width: 50px; font-family: monospace; }
    .activity-name { font-weight: 600; }
    .meta { font-size: 0.8rem; color: #868e96; margin-top: 2px; }
    .footer { text-align: center; margin-top: 40px; padding: 20px; color: #868e96; font-size: 0.85rem; }
    @media print { body { padding: 20px; } .hero { page-break-after: always; } }
  </style>
</head>
<body>
  <div class="hero">
    <h1>✈️ ${destinations.join(' → ')}</h1>
    <p>${numDays} Days • ${groupConfig.icon} ${groupConfig.label}</p>
    <div style="margin-top: 16px">
      <span class="badge">💰 ${tripData?.budget || '—'} ${tripData?.currency || 'USD'}</span>
      <span class="badge">👥 ${(tripData?.adults||1)+(tripData?.kids||0)+(tripData?.seniors||0)} Travelers</span>
      <span class="badge">📅 ${tripData?.startDate || 'TBD'} — ${tripData?.endDate || 'TBD'}</span>
    </div>
  </div>
  ${days.map(day => `
    <div class="day-card">
      <h2>Day ${day.day}: ${day.title || ''}</h2>
      ${day.activities.map(a => `
        <div class="activity">
          <span class="time">${a.time}</span>
          <div>
            <div class="activity-name">${a.name}</div>
            <div class="meta">⏱️ ${a.duration} ${a.cost ? '• 💰 ' + a.cost : ''} ${a.tips ? '• 💡 ' + a.tips : ''}</div>
          </div>
        </div>
      `).join('')}
    </div>
  `).join('')}
  <div class="footer">
    <p>Planned with ❤️ using Voyageur AI — Your Premium Travel Planner</p>
    <p>Generated on ${new Date().toLocaleDateString()}</p>
  </div>
</body>
</html>`;
}
