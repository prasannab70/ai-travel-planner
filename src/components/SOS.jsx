import React, { useState } from 'react';

export default function SOS({ tripData, darkMode }) {
  const [isOpen, setIsOpen] = useState(false);

  const destinations = tripData?.destinations?.filter(d => d) || ['Destination'];
  const activeDest = destinations[0];

  const emergencyData = {
    police: { number: '112 / 911', icon: '👮' },
    ambulance: { number: '112 / 108', icon: '🚑' },
    fire: { number: '101', icon: '🚒' },
    hospital: { name: `${activeDest} General Hospital`, distance: '2.3 km', icon: '🏥' },
    embassy: { name: `Embassy / Consulate in ${activeDest}`, phone: '+1-XXX-XXX-XXXX', icon: '🏛️' },
    policeStation: { name: `${activeDest} Central Police Station`, distance: '1.5 km', icon: '🚔' },
  };

  return (
    <>
      {/* SOS Button - Fixed */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 left-6 z-50 w-12 h-12 rounded-full bg-red-600 hover:bg-red-500 flex items-center justify-center text-white text-lg shadow-lg shadow-red-600/30 transition-all hover:scale-105 no-print"
        title="Emergency SOS"
      >
        🆘
      </button>

      {/* SOS Panel */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-dark-950/80 backdrop-blur-sm animate-fade-in no-print" onClick={() => setIsOpen(false)}>
          <div className="w-full max-w-md mx-4 mb-4 md:mb-0 animate-fade-in-up" onClick={e => e.stopPropagation()}>
            <div className="rounded-2xl overflow-hidden" style={{ background: darkMode ? 'rgba(13, 17, 23, 0.98)' : 'rgba(255,255,255,0.98)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.08)' }}>
              {/* Header */}
              <div className="bg-red-600 px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🆘</span>
                  <div>
                    <h3 className="font-bold text-white">Emergency SOS</h3>
                    <p className="text-xs text-white/70">{activeDest}</p>
                  </div>
                </div>
                <button onClick={() => setIsOpen(false)} className="text-white/60 hover:text-white text-xl">✕</button>
              </div>

              {/* Emergency Contacts */}
              <div className="p-5 space-y-3">
                {/* Quick Dial */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {[
                    { label: 'Police', number: emergencyData.police.number, icon: '👮', color: '#3b82f6' },
                    { label: 'Ambulance', number: emergencyData.ambulance.number, icon: '🚑', color: '#ef4444' },
                    { label: 'Fire', number: emergencyData.fire.number, icon: '🚒', color: '#f97316' },
                  ].map((item, i) => (
                    <a key={i} href={`tel:${item.number.split('/')[0].trim()}`}
                      className="flex flex-col items-center gap-2 p-4 rounded-xl transition-all hover:scale-105"
                      style={{ background: `${item.color}15`, border: `1px solid ${item.color}30` }}>
                      <span className="text-2xl">{item.icon}</span>
                      <span className="text-xs font-medium">{item.label}</span>
                      <span className="text-xs font-bold" style={{ color: item.color }}>{item.number}</span>
                    </a>
                  ))}
                </div>

                {/* Nearby Facilities */}
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-dark-400">Nearest Facilities</h4>

                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white/3 hover:bg-white/5 transition-colors">
                    <span className="text-2xl">{emergencyData.hospital.icon}</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{emergencyData.hospital.name}</p>
                      <p className="text-xs text-dark-500">📍 {emergencyData.hospital.distance} away</p>
                    </div>
                    <a href={`https://www.google.com/maps/search/hospital+near+${encodeURIComponent(activeDest)}`} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-primary-400 hover:text-primary-300">📍 Map</a>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white/3 hover:bg-white/5 transition-colors">
                    <span className="text-2xl">{emergencyData.policeStation.icon}</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{emergencyData.policeStation.name}</p>
                      <p className="text-xs text-dark-500">📍 {emergencyData.policeStation.distance} away</p>
                    </div>
                    <a href={`https://www.google.com/maps/search/police+station+near+${encodeURIComponent(activeDest)}`} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-primary-400 hover:text-primary-300">📍 Map</a>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white/3 hover:bg-white/5 transition-colors">
                    <span className="text-2xl">{emergencyData.embassy.icon}</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{emergencyData.embassy.name}</p>
                      <p className="text-xs text-dark-500">📞 {emergencyData.embassy.phone}</p>
                    </div>
                  </div>
                </div>

                {/* Safety Tips */}
                <div className="mt-4 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10">
                  <h4 className="text-xs font-medium text-amber-400 mb-2">⚠️ Quick Safety Tips</h4>
                  <ul className="text-xs text-dark-400 space-y-1">
                    <li>• Keep copies of your passport & ID</li>
                    <li>• Share your location with a trusted person</li>
                    <li>• Save embassy number in your phone</li>
                    <li>• Know basic local emergency phrases</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
