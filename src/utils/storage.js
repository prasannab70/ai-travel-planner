// localStorage Utility Functions

const KEYS = {
  ITINERARIES: 'voyageur_itineraries',
  BOOKINGS: 'voyageur_bookings',
  PREFERENCES: 'voyageur_preferences',
  JOURNAL: 'voyageur_journal',
  LEADERBOARD: 'voyageur_leaderboard',
  CHECKLIST: 'voyageur_checklist',
  DARK_MODE: 'voyageur_dark_mode',
  ONBOARDING_DONE: 'voyageur_onboarding_done',
  VOTES: 'voyageur_votes',
  CURRENT_TRIP: 'voyageur_current_trip',
  SAVED_TRIPS: 'voyageur_saved_trips',
  USER_PROFILE: 'voyageur_user_profile',
};

function safeGet(key, fallback = null) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch { return fallback; }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('localStorage write failed:', e.message);
  }
}

// Itineraries
export function saveItinerary(itinerary) {
  const all = safeGet(KEYS.ITINERARIES, []);
  const id = itinerary.id || Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  const item = { ...itinerary, id, updatedAt: new Date().toISOString() };
  const idx = all.findIndex(i => i.id === id);
  if (idx >= 0) all[idx] = item; else all.push(item);
  safeSet(KEYS.ITINERARIES, all);
  return id;
}

export function getItineraries() { return safeGet(KEYS.ITINERARIES, []); }
export function getItinerary(id) { return getItineraries().find(i => i.id === id) || null; }
export function deleteItinerary(id) {
  safeSet(KEYS.ITINERARIES, getItineraries().filter(i => i.id !== id));
}

// Current Trip
export function setCurrentTrip(trip) { safeSet(KEYS.CURRENT_TRIP, trip); }
export function getCurrentTrip() { return safeGet(KEYS.CURRENT_TRIP, null); }

// Saved Trips
export function saveTripToList(tripData, itinerary) {
  const all = safeGet(KEYS.SAVED_TRIPS, []);
  const id = 'wandr_saved_' + Date.now();
  all.push({
    ...tripData,
    itinerary,
    id,
    savedAt: new Date().toISOString()
  });
  safeSet(KEYS.SAVED_TRIPS, all);
  return id;
}
export function getSavedTrips() { return safeGet(KEYS.SAVED_TRIPS, []); }
export function deleteSavedTrip(id) {
  const all = safeGet(KEYS.SAVED_TRIPS, []);
  safeSet(KEYS.SAVED_TRIPS, all.filter(t => t.id !== id));
}

// Clear all trip data (for Plan New Trip)
export function clearAllTripData() {
  safeSet(KEYS.CURRENT_TRIP, null);
  // Clear all wandr_ cached API responses
  const keysToRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('wandr_') && !key.startsWith('wandr_saved_')) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach(k => localStorage.removeItem(k));
}

// Bookings
export function saveBooking(booking) {
  const all = safeGet(KEYS.BOOKINGS, []);
  all.push({ ...booking, id: Date.now().toString(36), bookedAt: new Date().toISOString() });
  safeSet(KEYS.BOOKINGS, all);
}
export function getBookings() { return safeGet(KEYS.BOOKINGS, []); }

// User Profile & Preferences
export function saveUserProfile(profile) { safeSet(KEYS.USER_PROFILE, profile); }
export function getUserProfile() { return safeGet(KEYS.USER_PROFILE, null); }
export function savePreferences(prefs) { safeSet(KEYS.PREFERENCES, prefs); }
export function getPreferences() { return safeGet(KEYS.PREFERENCES, {}); }

// Journal
export function saveJournalEntry(tripId, day, text) {
  const journal = safeGet(KEYS.JOURNAL, {});
  if (!journal[tripId]) journal[tripId] = {};
  journal[tripId][day] = { text, updatedAt: new Date().toISOString() };
  safeSet(KEYS.JOURNAL, journal);
}
export function getJournal(tripId) { return safeGet(KEYS.JOURNAL, {})[tripId] || {}; }

// Leaderboard
export function updateLeaderboard(destination) {
  const lb = safeGet(KEYS.LEADERBOARD, {});
  lb[destination] = (lb[destination] || 0) + 1;
  safeSet(KEYS.LEADERBOARD, lb);
}
export function getLeaderboard() {
  const lb = safeGet(KEYS.LEADERBOARD, {});
  return Object.entries(lb).sort((a, b) => b[1] - a[1]).map(([dest, count]) => ({ destination: dest, count }));
}

// Checklist
export function saveChecklist(items) { safeSet(KEYS.CHECKLIST, items); }
export function getChecklist() {
  return safeGet(KEYS.CHECKLIST, [
    { id: 'passport', label: 'Passport', checked: false },
    { id: 'visa', label: 'Visa (if required)', checked: false },
    { id: 'insurance', label: 'Travel Insurance', checked: false },
    { id: 'vaccination', label: 'Vaccinations', checked: false },
    { id: 'packing', label: 'Packing Complete', checked: false },
    { id: 'currency', label: 'Foreign Currency', checked: false },
    { id: 'copies', label: 'Document Copies', checked: false },
    { id: 'charger', label: 'Charger & Adapter', checked: false },
    { id: 'accommodation', label: 'Accommodation Confirmed', checked: false },
    { id: 'transport', label: 'Transport Booked', checked: false },
  ]);
}

// Dark Mode
export function getDarkMode() { return safeGet(KEYS.DARK_MODE, true); }
export function setDarkMode(val) { safeSet(KEYS.DARK_MODE, val); }

// Onboarding
export function isOnboardingDone() { return safeGet(KEYS.ONBOARDING_DONE, false); }
export function setOnboardingDone() { safeSet(KEYS.ONBOARDING_DONE, true); }

// Votes (for share with friends)
export function saveVote(tripId, activityId, vote) {
  const votes = safeGet(KEYS.VOTES, {});
  if (!votes[tripId]) votes[tripId] = {};
  votes[tripId][activityId] = vote;
  safeSet(KEYS.VOTES, votes);
}
export function getVotes(tripId) { return safeGet(KEYS.VOTES, {})[tripId] || {}; }

// Generate shareable URL
export function generateShareUrl(trip) {
  const params = new URLSearchParams();
  params.set('dest', trip.destinations?.join(',') || '');
  params.set('dates', `${trip.startDate || ''}_${trip.endDate || ''}`);
  params.set('budget', trip.budget || '');
  params.set('vibe', trip.vibes?.join(',') || '');
  params.set('group', trip.groupType || '');
  return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
}

// CSV Export
export function exportBudgetCSV(budgetData) {
  const headers = ['Category', 'Estimated Cost', 'Currency'];
  const rows = budgetData.map(item => [item.category, item.cost, item.currency || 'USD']);
  const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'trip-budget.csv';
  a.click();
  URL.revokeObjectURL(url);
}
