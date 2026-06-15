import React, { useState, useEffect, useRef } from 'react';
import { fetchRoute, geocodeLocation, getUnsplashUrl, searchPetrolPumps } from '../utils/api';
import { formatDistance, formatDuration, estimateFuelCost, estimateTollCost } from '../utils/helpers';

export default function MapView({ tripData, itinerary, darkMode }) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const [routeInfo, setRouteInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [waypoints, setWaypoints] = useState([]);
  const [error, setError] = useState(null);

  const destinations = tripData?.destinations?.filter(d => d) || [];
  const departureCity = tripData?.departureCity || '';
  const transportMode = tripData?.transportMode || 'car';

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    const L = window.L;
    if (!L) { setError('Leaflet not loaded'); return; }

    const map = L.map(mapRef.current, {
      center: [20, 0],
      zoom: 2,
      zoomControl: false,
    });

    // Dark tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap © CARTO',
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: 'topright' }).addTo(map);
    mapInstance.current = map;

    // Geocode and plot
    initializeMap(map, L);

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  const initializeMap = async (map, L) => {
    setLoading(true);
    try {
      const routeCities = [departureCity, ...destinations].filter(d => d);
      if (routeCities.length === 0) {
        setLoading(false);
        return;
      }

      // 1. Geocode or use itinerary coordinates for route cities
      const geocodedPoints = [];
      
      // Try using route coordinates from Claude's response first
      if (itinerary?.route?.length > 0) {
        // Add departure city
        if (departureCity) {
          const results = await geocodeLocation(departureCity);
          if (results.length > 0) {
            geocodedPoints.push({ name: departureCity, lat: results[0].lat, lon: results[0].lon, isCity: true });
          }
        }
        // Use Claude's lat/lng for route cities
        itinerary.route.forEach(dayObj => {
          if (dayObj.lat && dayObj.lng && dayObj.city) {
            geocodedPoints.push({ name: dayObj.city, lat: dayObj.lat, lon: dayObj.lng, isCity: true });
          }
        });
      }
      
      // Fallback: geocode if no route coordinates
      if (geocodedPoints.length === 0) {
        for (const loc of routeCities) {
          const results = await geocodeLocation(loc);
          if (results.length > 0) {
            geocodedPoints.push({ name: loc, lat: results[0].lat, lon: results[0].lon, isCity: true });
          }
        }
      }

      if (geocodedPoints.length === 0) {
        setError('Could not find locations');
        setLoading(false);
        return;
      }

      setWaypoints(geocodedPoints);

      // Create marker cluster group
      const markers = L.markerClusterGroup ? L.markerClusterGroup() : L.layerGroup();

      // Add main city markers
      geocodedPoints.forEach((point, idx) => {
        const isStart = idx === 0;
        const markerColor = isStart ? '#10b981' : '#5c7cfa';
        const icon = L.divIcon({
          html: `<div style="background:${markerColor};color:white;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:14px;border:3px solid white;box-shadow:0 2px 10px rgba(0,0,0,0.3)">${isStart ? '🏠' : idx}</div>`,
          className: '', iconSize: [32, 32], iconAnchor: [16, 16],
        });
        const marker = L.marker([point.lat, point.lon], { icon });
        marker.bindPopup(`<div style="font-family:'DM Sans',sans-serif;min-width:200px">
            <h3 style="margin:0 0 8px;font-weight:700">${isStart ? '📍 Start: ' : `${idx}. `}${point.name}</h3>
          </div>`);
        markers.addLayer(marker);
      });

      // 2. Plot itinerary places (POIs) if available
      if (itinerary && itinerary.route) {
        const uniquePlaces = new Set();
        itinerary.route.forEach(d => {
          // Use highlights from Claude's route schema
          if (d.highlights) {
            d.highlights.forEach(h => {
              if (h && h.length > 4) {
                uniquePlaces.add(h);
              }
            });
          }
        });

        // Limit to 4 POIs to avoid Nominatim rate limits (1 sec per request)
        const poisToGeocode = Array.from(uniquePlaces).slice(0, 4);
        for (const poi of poisToGeocode) {
          const results = await geocodeLocation(`${poi}, ${destinations[0]}`); // search within first destination
          if (results.length > 0) {
            const poiIcon = L.divIcon({
              html: `<div style="background:#da77f2;color:white;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;border:2px solid white;box-shadow:0 2px 5px rgba(0,0,0,0.3)">📸</div>`,
              className: '', iconSize: [24, 24], iconAnchor: [12, 12],
            });
            const pMarker = L.marker([results[0].lat, results[0].lon], { icon: poiIcon });
            pMarker.bindPopup(`<div style="font-family:'DM Sans',sans-serif"><h4 style="margin:0 0 4px;font-weight:600;font-size:12px">📸 ${poi}</h4></div>`);
            markers.addLayer(pMarker);
            geocodedPoints.push({ lat: results[0].lat, lon: results[0].lon, isCity: false }); // to fit bounds
          }
        }
      }

      map.addLayer(markers);

      // Fit bounds including cities and POIs
      const bounds = L.latLngBounds(geocodedPoints.map(p => [p.lat, p.lon]));
      map.fitBounds(bounds, { padding: [50, 50] });

      // Draw route ONLY for cities (car/bike and multiple points)
      const routeCitiesPoints = geocodedPoints.filter(p => p.isCity);
      if ((transportMode === 'car' || transportMode === 'bike' || transportMode === 'mixed') && routeCitiesPoints.length >= 2) {
        const coords = routeCitiesPoints.map(p => [p.lat, p.lon]);
        const mode = transportMode === 'bike' ? 'bike' : 'driving';
        const routeData = await fetchRoute(coords, mode);

        if (routeData?.routes?.length > 0) {
          // Render alternative routes first so they are under the main route
          if (routeData.routes.length > 1) {
            for (let i = 1; i < routeData.routes.length; i++) {
              L.geoJSON(routeData.routes[i].geometry, {
                style: { color: '#868e96', weight: 3, opacity: 0.5, dashArray: '5, 5' }
              }).bindPopup('Alternative Route').addTo(map);
            }
          }

          // Main route
          const route = routeData.routes[0];
          const geoJson = route.geometry;

          L.geoJSON(geoJson, {
            style: { color: '#5c7cfa', weight: 5, opacity: 0.9, dashArray: transportMode === 'bike' ? '10, 10' : null }
          }).bindPopup('Main Route').addTo(map);

          setRouteInfo({
            distance: route.distance, duration: route.duration,
            fuelCost: estimateFuelCost(route.distance / 1000, transportMode),
            tollCost: estimateTollCost(route.distance / 1000),
          });
          
          // Add Petrol Pumps for road trips
          if (transportMode === 'car' || transportMode === 'bike' || transportMode === 'mixed') {
            try {
              const midLat = (routeCitiesPoints[0].lat + routeCitiesPoints[routeCitiesPoints.length-1].lat) / 2;
              const midLon = (routeCitiesPoints[0].lon + routeCitiesPoints[routeCitiesPoints.length-1].lon) / 2;
              const pumps = await searchPetrolPumps(midLat, midLon);
              
              if (pumps && pumps.length > 0) {
                pumps.forEach((pump) => {
                  const pumpIcon = L.divIcon({
                    html: `<div style="background:#f97316;color:white;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;border:2px solid white;box-shadow:0 2px 5px rgba(0,0,0,0.3)">⛽</div>`,
                    className: '', iconSize: [24, 24], iconAnchor: [12, 12],
                  });
                  const pMarker = L.marker([pump.lat, pump.lon], { icon: pumpIcon });
                  pMarker.bindPopup(`<div style="font-family:'DM Sans',sans-serif"><h4 style="margin:0 0 4px;font-weight:600;font-size:12px">⛽ ${pump.name || 'Petrol Station'}</h4></div>`);
                  markers.addLayer(pMarker);
                });
              }
            } catch (err) { console.warn("Failed to load petrol pumps", err); }
          }
        }
      } else if (transportMode === 'flight' && routeCitiesPoints.length >= 2) {
        // Draw great circle arcs for flights
        for (let i = 0; i < geocodedPoints.length - 1; i++) {
          const start = [geocodedPoints[i].lat, geocodedPoints[i].lon];
          const end = [geocodedPoints[i + 1].lat, geocodedPoints[i + 1].lon];

          const arcPoints = generateArc(start, end, 50);
          L.polyline(arcPoints, {
            color: '#da77f2',
            weight: 3,
            opacity: 0.7,
            dashArray: '8, 12',
          }).addTo(map);
        }
      }
    } catch (e) {
      console.error('Map init error:', e);
      setError('Failed to load map data');
    }
    setLoading(false);
  };

  const generateArc = (start, end, numPoints) => {
    const points = [];
    for (let i = 0; i <= numPoints; i++) {
      const t = i / numPoints;
      const lat = start[0] + (end[0] - start[0]) * t;
      const lon = start[1] + (end[1] - start[1]) * t;
      // Add curvature
      const curve = Math.sin(Math.PI * t) * Math.min(10, Math.abs(end[1] - start[1]) * 0.15);
      points.push([lat + curve, lon]);
    }
    return points;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">🗺️ Interactive Map</h1>
          <p className="text-dark-400 mt-1">Route from {departureCity || 'home'} to {destinations.join(', ')}</p>
        </div>
        <button
          onClick={() => alert('Offline maps would be downloaded here. This is a simulated feature.')}
          className="btn-secondary text-sm"
        >
          📥 Download Offline Map
        </button>
      </div>

      {/* Map Container */}
      <div className="glass-card overflow-hidden mb-6">
        <div ref={mapRef} className="w-full h-[500px] md:h-[600px] relative">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-dark-900/80 z-10">
              <div className="text-center">
                <div className="w-12 h-12 border-3 border-primary-500/30 border-t-primary-500 rounded-full animate-spin mx-auto mb-4" />
                <p className="text-dark-400">Loading map & routes...</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Route Info Cards */}
      {routeInfo && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6 animate-fade-in-up">
          <div className="glass-card p-4 text-center">
            <div className="text-xs text-dark-500 mb-1">Total Distance</div>
            <div className="text-xl font-bold gradient-text">{formatDistance(routeInfo.distance)}</div>
          </div>
          <div className="glass-card p-4 text-center">
            <div className="text-xs text-dark-500 mb-1">Drive Time</div>
            <div className="text-xl font-bold gradient-text">{formatDuration(routeInfo.duration)}</div>
          </div>
          <div className="glass-card p-4 text-center">
            <div className="text-xs text-dark-500 mb-1">Fuel Cost (est.)</div>
            <div className="text-xl font-bold text-emerald-400">${routeInfo.fuelCost}</div>
          </div>
          <div className="glass-card p-4 text-center">
            <div className="text-xs text-dark-500 mb-1">Toll Cost (est.)</div>
            <div className="text-xl font-bold text-amber-400">${routeInfo.tollCost}</div>
          </div>
          <div className="glass-card p-4 text-center">
            <div className="text-xs text-dark-500 mb-1">Waypoints</div>
            <div className="text-xl font-bold text-primary-400">{waypoints.length}</div>
          </div>
        </div>
      )}

      {/* Traffic Warning */}
      <div className="glass-card p-4 mb-6 border-l-4 border-amber-500/50">
        <div className="flex items-center gap-3">
          <span className="text-2xl">⚠️</span>
          <div>
            <h4 className="font-medium text-sm">Traffic Notice</h4>
            <p className="text-xs text-dark-400">Estimated times may vary based on real-time traffic conditions. Plan buffer time for peak hours and road conditions.</p>
          </div>
        </div>
      </div>

      {/* Waypoints List */}
      {waypoints.length > 0 && (
        <div className="glass-card p-6">
          <h3 className="font-display text-lg font-bold mb-4">📍 Waypoints</h3>
          <div className="space-y-3">
            {waypoints.map((wp, i) => (
              <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-white/3 hover:bg-white/5 transition-colors">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: i === 0 ? '#10b98120' : '#5c7cfa20', color: i === 0 ? '#10b981' : '#5c7cfa' }}>
                  {i === 0 ? '🏠' : i}
                </div>
                <div className="flex-1">
                  <span className="font-medium text-sm">{wp.name}</span>
                  <span className="text-xs text-dark-500 ml-3">({wp.lat.toFixed(4)}, {wp.lon.toFixed(4)})</span>
                </div>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${wp.lat}&mlon=${wp.lon}#map=15/${wp.lat}/${wp.lon}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-primary-400 hover:text-primary-300"
                >
                  🗺️ Street View
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="glass-card p-4 mt-4 border-l-4 border-rose-500/50">
          <p className="text-sm text-rose-400">⚠️ {error}</p>
        </div>
      )}
    </div>
  );
}
