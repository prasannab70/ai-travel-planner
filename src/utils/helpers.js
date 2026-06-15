// Helper utilities

// Calculate carbon footprint (kg CO2)
export function calculateCarbonFootprint(distanceKm, mode) {
  const factors = { flight: 0.255, car: 0.21, train: 0.041, bike: 0, bus: 0.089, mixed: 0.15 };
  return Math.round(distanceKm * (factors[mode] || 0.15));
}

// Eco-friendly alternative suggestion
export function getEcoAlternative(mode) {
  const alts = {
    flight: 'Consider taking a train for shorter distances — up to 80% less CO2!',
    car: 'Try carpooling or taking a bus — reduces emissions by 60%!',
    mixed: 'Prioritize trains and buses over flights where possible.',
    bike: 'Amazing choice! Cycling is the greenest way to travel! 🚴',
    train: 'Great choice! Trains are one of the greenest transport options! 🚆',
  };
  return alts[mode] || 'Consider public transport for a greener journey.';
}

// Format currency
export function formatCurrency(amount, currency = 'USD') {
  const symbols = { USD: '$', EUR: '€', GBP: '£', INR: '₹', AED: 'د.إ', JPY: '¥', AUD: 'A$' };
  const sym = symbols[currency] || currency + ' ';
  return `${sym}${Number(amount).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

// Calculate days between dates
export function daysBetween(start, end) {
  if (!start || !end) return 3;
  const s = new Date(start), e = new Date(end);
  return Math.max(1, Math.ceil((e - s) / (1000 * 60 * 60 * 24)));
}

// Countdown timer
export function getCountdown(targetDate) {
  const now = new Date();
  const target = new Date(targetDate);
  const diff = target - now;
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((diff % (1000 * 60)) / 1000),
    expired: false
  };
}

// Generate random confirmation number
export function generateConfirmation() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Crowd level estimator
export function estimateCrowdLevel(month) {
  const crowdMap = {
    0: 'Low', 1: 'Low', 2: 'Medium', 3: 'Medium', 4: 'High',
    5: 'Very High', 6: 'Peak', 7: 'Peak', 8: 'High',
    9: 'Medium', 10: 'Medium', 11: 'High'
  };
  return crowdMap[month] || 'Medium';
}

// Fuel cost estimator
export function estimateFuelCost(distanceKm, mode = 'car', fuelPrice = 1.5) {
  const consumption = mode === 'bike' ? 3 : 8; // L per 100km
  return Math.round((distanceKm / 100) * consumption * fuelPrice);
}

// Toll cost estimator (rough)
export function estimateTollCost(distanceKm) {
  return Math.round(distanceKm * 0.05);
}

// Format distance
export function formatDistance(meters) {
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)} km`;
  return `${Math.round(meters)} m`;
}

// Format duration
export function formatDuration(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m} min`;
}

// Get best months to visit
export function getBestMonths(destination) {
  // Simplified mapping
  const seasons = {
    default: ['March', 'April', 'October', 'November'],
    tropical: ['November', 'December', 'January', 'February', 'March'],
    europe: ['May', 'June', 'September', 'October'],
    winter: ['December', 'January', 'February'],
  };
  return seasons.default;
}

// Group type config
export function getGroupConfig(groupType) {
  const configs = {
    solo: {
      label: 'Solo Explorer', icon: '🎒', color: '#748ffc',
      tone: 'independent and flexible',
      hotelTags: ['Solo Traveler Recommended', 'Social Hostel'],
      activityPrefs: ['Walking tours', 'Local cafes', 'Photography spots', 'Meetup events'],
      diningStyle: 'casual solo-friendly',
      avoid: [],
    },
    couple: {
      label: 'Romantic Getaway', icon: '💑', color: '#f06595',
      tone: 'romantic and intimate',
      hotelTags: ['Couples Pick', 'Romantic Stay'],
      activityPrefs: ['Sunset viewpoints', 'Couples spa', 'Fine dining', 'Private experiences'],
      diningStyle: 'romantic candlelit restaurants',
      avoid: ['group activities', 'party hostels'],
    },
    friends: {
      label: 'Friends Trip', icon: '🎉', color: '#ffa94d',
      tone: 'fun and adventurous',
      hotelTags: ['Party-Friendly', 'Group Deals'],
      activityPrefs: ['Adventure sports', 'Nightlife', 'Group tours', 'Beach parties'],
      diningStyle: 'group dining deals and street food',
      avoid: [],
    },
    'family-parents': {
      label: 'Family with Parents', icon: '👨‍👩‍👦', color: '#69db7c',
      tone: 'comfortable and cultural',
      hotelTags: ['Family Friendly', 'Accessible'],
      activityPrefs: ['Cultural sites', 'Religious places', 'Gentle walks', 'Local markets'],
      diningStyle: 'vegetarian options and comfortable restaurants',
      avoid: ['strenuous trekking', 'nightlife', 'extreme sports'],
    },
    'family-kids': {
      label: 'Family with Kids', icon: '👶', color: '#66d9e8',
      tone: 'fun and kid-friendly',
      hotelTags: ['Family Friendly', 'Kids Club'],
      activityPrefs: ['Theme parks', 'Safe beaches', 'Museums', 'Zoo & aquariums'],
      diningStyle: 'child menu options and family restaurants',
      avoid: ['long drives', 'extreme sports', 'nightlife'],
    },
    honeymoon: {
      label: 'Honeymoon', icon: '💍', color: '#e599f7',
      tone: 'ultra-romantic and luxurious',
      hotelTags: ['Honeymoon Suite', 'Luxury Stay'],
      activityPrefs: ['Private beach dinners', 'Couples activities', 'Spa packages', 'Surprise experiences'],
      diningStyle: 'luxury romantic dining',
      avoid: ['budget options', 'group tours', 'crowded places'],
    },
    office: {
      label: 'Office Group', icon: '💼', color: '#868e96',
      tone: 'professional and team-building',
      hotelTags: ['Conference-Friendly', 'Group Booking'],
      activityPrefs: ['Team activities', 'Conference rooms', 'Group dining', 'Networking venues'],
      diningStyle: 'team dinner packages',
      avoid: [],
    },
    mixed: {
      label: 'Mixed Group', icon: '🌍', color: '#845ef7',
      tone: 'diverse and inclusive',
      hotelTags: ['Group Friendly', 'Versatile'],
      activityPrefs: ['Variety of activities', 'Cultural experiences', 'Food tours', 'Sightseeing'],
      diningStyle: 'diverse cuisine options',
      avoid: [],
    },
  };
  return configs[groupType] || configs.solo;
}

// Vibe configurations
export const VIBES = [
  { id: 'adventure', label: 'Adventure', icon: '🏔️' },
  { id: 'cultural', label: 'Cultural', icon: '🏛️' },
  { id: 'romantic', label: 'Romantic', icon: '💕' },
  { id: 'family', label: 'Family', icon: '👨‍👩‍👧‍👦' },
  { id: 'solo', label: 'Solo', icon: '🎒' },
  { id: 'food', label: 'Food & Drink', icon: '🍜' },
  { id: 'wellness', label: 'Wellness', icon: '🧘' },
  { id: 'nature', label: 'Nature', icon: '🌿' },
  { id: 'photography', label: 'Photography', icon: '📸' },
];

// Accommodation types
export const ACCOMMODATION_TYPES = [
  { id: 'hostel', label: 'Hostel', icon: '🏠', priceLevel: 1 },
  { id: 'budget', label: 'Budget Hotel', icon: '🏨', priceLevel: 2 },
  { id: 'mid-range', label: 'Mid-Range', icon: '🏢', priceLevel: 3 },
  { id: 'luxury', label: 'Luxury', icon: '🏰', priceLevel: 4 },
  { id: 'villa', label: 'Villa', icon: '🏡', priceLevel: 4 },
  { id: 'glamping', label: 'Glamping', icon: '⛺', priceLevel: 3 },
];

// Transport modes
export const TRANSPORT_MODES = [
  { id: 'car', label: 'Car', icon: '🚗' },
  { id: 'bike', label: 'Bike', icon: '🏍️' },
  { id: 'flight', label: 'Flight', icon: '✈️' },
  { id: 'train', label: 'Train', icon: '🚆' },
  { id: 'mixed', label: 'Mixed', icon: '🔄' },
];

// Currencies
export const CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'THB', symbol: '฿', name: 'Thai Baht' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
];

// Weather preferences
export const WEATHER_PREFS = [
  { id: 'warm', label: 'Warm', icon: '☀️' },
  { id: 'cold', label: 'Cold', icon: '❄️' },
  { id: 'tropical', label: 'Tropical', icon: '🌴' },
  { id: 'dry', label: 'Dry', icon: '🏜️' },
  { id: 'snowy', label: 'Snowy', icon: '🌨️' },
];

// Popular destinations for fallback / surprise me
export const POPULAR_DESTINATIONS = [
  { name: 'Bali, Indonesia', lat: -8.4095, lon: 115.1889, timezone: 'Asia/Makassar', vibes: ['nature', 'wellness', 'cultural'] },
  { name: 'Paris, France', lat: 48.8566, lon: 2.3522, timezone: 'Europe/Paris', vibes: ['romantic', 'cultural', 'food'] },
  { name: 'Tokyo, Japan', lat: 35.6762, lon: 139.6503, timezone: 'Asia/Tokyo', vibes: ['cultural', 'food', 'photography'] },
  { name: 'Santorini, Greece', lat: 36.3932, lon: 25.4615, timezone: 'Europe/Athens', vibes: ['romantic', 'photography', 'nature'] },
  { name: 'Manali, India', lat: 32.2396, lon: 77.1887, timezone: 'Asia/Kolkata', vibes: ['adventure', 'nature', 'photography'] },
  { name: 'Dubai, UAE', lat: 25.2048, lon: 55.2708, timezone: 'Asia/Dubai', vibes: ['adventure', 'food', 'photography'] },
  { name: 'Goa, India', lat: 15.2993, lon: 74.124, timezone: 'Asia/Kolkata', vibes: ['nature', 'food', 'solo'] },
  { name: 'Barcelona, Spain', lat: 41.3874, lon: 2.1686, timezone: 'Europe/Madrid', vibes: ['cultural', 'food', 'photography'] },
  { name: 'Maldives', lat: 3.2028, lon: 73.2207, timezone: 'Indian/Maldives', vibes: ['romantic', 'nature', 'wellness'] },
  { name: 'Kyoto, Japan', lat: 35.0116, lon: 135.7681, timezone: 'Asia/Tokyo', vibes: ['cultural', 'photography', 'nature'] },
  { name: 'Iceland', lat: 64.1466, lon: -21.9426, timezone: 'Atlantic/Reykjavik', vibes: ['adventure', 'nature', 'photography'] },
  { name: 'Swiss Alps', lat: 46.818, lon: 8.2275, timezone: 'Europe/Zurich', vibes: ['adventure', 'nature', 'photography'] },
  { name: 'New York, USA', lat: 40.7128, lon: -74.006, timezone: 'America/New_York', vibes: ['cultural', 'food', 'photography'] },
  { name: 'Cape Town, South Africa', lat: -33.9249, lon: 18.4241, timezone: 'Africa/Johannesburg', vibes: ['adventure', 'nature', 'photography'] },
  { name: 'Jaipur, India', lat: 26.9124, lon: 75.7873, timezone: 'Asia/Kolkata', vibes: ['cultural', 'photography', 'food'] },
];

// Group types for onboarding
export const GROUP_TYPES = [
  { id: 'solo', label: 'Solo', icon: '🎒', desc: 'Just me, exploring the world' },
  { id: 'couple', label: 'Couple', icon: '💑', desc: 'A romantic trip for two' },
  { id: 'friends', label: 'Friends Group', icon: '🎉', desc: 'Fun times with the squad' },
  { id: 'family-parents', label: 'Family with Parents', icon: '👨‍👩‍👦', desc: 'Comfortable family vacation' },
  { id: 'family-kids', label: 'Family with Kids', icon: '👶', desc: 'Kid-friendly adventure' },
  { id: 'honeymoon', label: 'Honeymoon', icon: '💍', desc: 'Celebrating love & new beginnings' },
  { id: 'office', label: 'Office Group', icon: '💼', desc: 'Team outing or retreat' },
  { id: 'mixed', label: 'Mixed Group', icon: '🌍', desc: 'Diverse group with varied interests' },
];

// ===== DESTINATION-SPECIFIC REAL DATA =====
export const DESTINATION_DATA = {
  ladakh: {
    attractions: [
      { name: 'Pangong Tso Lake', description: 'Stunning blue lake at 14,270 ft stretching into Tibet, famous from 3 Idiots', entryFee: '₹100', hours: '24/7 (best sunrise)', rating: 4.9, bookable: true },
      { name: 'Khardung La Pass', description: 'One of the world\'s highest motorable passes at 17,982 ft', entryFee: 'Free', hours: '6AM-5PM (weather permitting)', rating: 4.8, bookable: false },
      { name: 'Nubra Valley', description: 'Valley of flowers with double-humped Bactrian camels and sand dunes', entryFee: '₹100', hours: 'Daylight hours', rating: 4.8, bookable: true },
      { name: 'Magnetic Hill', description: 'Optical illusion hill where vehicles appear to roll uphill', entryFee: 'Free', hours: '24/7', rating: 4.2, bookable: false },
      { name: 'Thiksey Monastery', description: 'Beautiful 12-storey Tibetan Buddhist monastery resembling Potala Palace', entryFee: '₹50', hours: '6AM-6PM', rating: 4.7, bookable: false },
      { name: 'Shanti Stupa', description: 'White-domed Buddhist stupa with panoramic views of Leh town', entryFee: 'Free', hours: '5AM-9PM', rating: 4.6, bookable: false },
      { name: 'Hemis Monastery', description: 'Largest and richest monastery in Ladakh, hosts annual Hemis Festival', entryFee: '₹50', hours: '8AM-6PM', rating: 4.5, bookable: false },
      { name: 'Zanskar Valley', description: 'Remote valley with frozen river trek (Chadar Trek) and monasteries', entryFee: 'Free', hours: 'Daylight', rating: 4.9, bookable: true },
      { name: 'Tso Moriri Lake', description: 'High-altitude pristine lake surrounded by snow-capped mountains', entryFee: '₹100', hours: '24/7', rating: 4.7, bookable: false },
      { name: 'Leh Palace', description: '17th-century former royal palace, resembles a mini Potala Palace', entryFee: '₹50', hours: '7AM-4PM', rating: 4.4, bookable: false },
    ],
    foods: [
      { name: 'Thukpa', desc: 'Hearty Tibetan noodle soup with vegetables & meat', price: 150 },
      { name: 'Momos', desc: 'Steamed/fried dumplings with yak meat or vegetables', price: 100 },
      { name: 'Butter Tea (Po Cha)', desc: 'Traditional salted Tibetan butter tea', price: 50 },
      { name: 'Skyu', desc: 'Traditional Ladakhi pasta with root vegetables', price: 180 },
      { name: 'Chhang', desc: 'Local barley beer served warm in winter', price: 80 },
    ],
    hotels: [
      { name: 'The Grand Dragon Ladakh', stars: 5, price: 8500, rating: 9.2, type: 'Luxury Hotel' },
      { name: 'Hotel Ladakh Residency', stars: 4, price: 3500, rating: 8.5, type: 'Mid-Range' },
      { name: 'Pangong Retreat Camp', stars: 4, price: 5000, rating: 8.8, type: 'Luxury Camp' },
      { name: 'Leh Ling Hostel', stars: 2, price: 800, rating: 8.0, type: 'Hostel' },
      { name: 'TIH Camp Nubra', stars: 3, price: 4000, rating: 8.3, type: 'Glamping' },
    ],
    restaurants: [
      { name: 'Bon Appetit, Leh', cuisine: 'Multi-Cuisine & Ladakhi', avgCost: 400, rating: 4.6, signature: 'Yak Cheese Pizza & Thukpa' },
      { name: 'Tibetan Kitchen', cuisine: 'Tibetan & Ladakhi', avgCost: 250, rating: 4.5, signature: 'Butter Tea with Momos Platter' },
      { name: 'Gesmo Restaurant', cuisine: 'Continental & Indian', avgCost: 350, rating: 4.4, signature: 'Wood-fired Pizza & Dal Tadka' },
    ],
  },
  goa: {
    attractions: [
      { name: 'Baga Beach', description: 'Famous party beach with water sports, shacks, and vibrant nightlife', entryFee: 'Free', hours: '24/7', rating: 4.5, bookable: false },
      { name: 'Basilica of Bom Jesus', description: 'UNESCO World Heritage baroque church holding St. Francis Xavier\'s remains', entryFee: 'Free', hours: '9AM-6:30PM', rating: 4.7, bookable: false },
      { name: 'Dudhsagar Waterfalls', description: 'Spectacular 310m four-tiered waterfall on Mandovi River', entryFee: '₹400', hours: '7AM-4PM (Oct-May)', rating: 4.8, bookable: true },
      { name: 'Fort Aguada', description: '17th-century Portuguese fort with lighthouse and sea views', entryFee: 'Free', hours: '8:30AM-5:30PM', rating: 4.5, bookable: false },
      { name: 'Anjuna Flea Market', description: 'Famous Wednesday market with clothes, jewelry, spices & live music', entryFee: 'Free', hours: '8AM-6PM (Wed only)', rating: 4.3, bookable: false },
      { name: 'Palolem Beach', description: 'Crescent-shaped beach in South Goa, quieter and stunning', entryFee: 'Free', hours: '24/7', rating: 4.7, bookable: false },
      { name: 'Chapora Fort', description: 'Famous "Dil Chahta Hai" fort with panoramic sunset views', entryFee: 'Free', hours: '24/7', rating: 4.4, bookable: false },
      { name: 'Spice Plantation Tour', description: 'Guided tour with spice tasting and traditional Goan lunch', entryFee: '₹400-800', hours: '9AM-4PM', rating: 4.5, bookable: true },
      { name: 'Casino Cruise', description: 'Floating casinos with games, entertainment, and dinner buffet', entryFee: '₹2000-5000', hours: '6PM-3AM', rating: 4.2, bookable: true },
      { name: 'Old Goa Churches Walk', description: 'Walking tour of heritage Portuguese churches and cathedrals', entryFee: 'Free', hours: '8AM-5PM', rating: 4.6, bookable: false },
    ],
    foods: [
      { name: 'Fish Curry Rice', desc: 'Goa\'s staple — fresh fish in tangy coconut curry', price: 250 },
      { name: 'Bebinca', desc: 'Traditional 7-layer Goan dessert with coconut milk', price: 150 },
      { name: 'Prawn Balchão', desc: 'Spicy pickled prawns in tangy red masala', price: 350 },
      { name: 'Vindaloo', desc: 'Famous Goan pork dish with vinegar and spices', price: 300 },
      { name: 'Feni', desc: 'Local cashew or coconut liquor, unique to Goa', price: 100 },
    ],
    hotels: [
      { name: 'Taj Exotica Resort & Spa', stars: 5, price: 15000, rating: 9.4, type: 'Luxury Resort' },
      { name: 'W Goa', stars: 5, price: 20000, rating: 9.5, type: 'Luxury Hotel' },
      { name: 'The Park Calangute', stars: 4, price: 5500, rating: 8.6, type: 'Mid-Range' },
      { name: 'Alila Diwa Goa', stars: 5, price: 12000, rating: 9.0, type: 'Luxury Resort' },
      { name: 'La Cabana Beach & Spa', stars: 4, price: 4000, rating: 8.3, type: 'Beach Resort' },
      { name: 'OYO Home Calangute', stars: 3, price: 1800, rating: 7.8, type: 'Budget' },
      { name: 'Zostel Goa Anjuna', stars: 2, price: 600, rating: 8.2, type: 'Hostel' },
      { name: 'The Hosteller Goa', stars: 2, price: 500, rating: 8.0, type: 'Hostel' },
    ],
    restaurants: [
      { name: 'Gunpowder, Assagao', cuisine: 'South Indian & Goan', avgCost: 600, rating: 4.7, signature: 'Malabar Prawn Curry & Appam' },
      { name: 'Britto\'s, Baga', cuisine: 'Goan Seafood', avgCost: 800, rating: 4.4, signature: 'Grilled Lobster & Goan Fish Thali' },
      { name: 'Vinayak Family Restaurant', cuisine: 'Local Goan', avgCost: 200, rating: 4.5, signature: 'Fish Curry Rice & Prawn Rawa Fry' },
      { name: 'Thalassa, Vagator', cuisine: 'Greek & Mediterranean', avgCost: 1200, rating: 4.6, signature: 'Greek Platter with sea views' },
      { name: 'Fisherman\'s Wharf', cuisine: 'Goan Seafood', avgCost: 900, rating: 4.5, signature: 'Goan Fish Thali & Prawn Curry' },
    ],
  },
  manali: {
    attractions: [
      { name: 'Rohtang Pass', description: 'High mountain pass at 13,050 ft with snow, stunning views', entryFee: '₹550 (permit)', hours: '6AM-3PM (Jun-Oct)', rating: 4.7, bookable: true },
      { name: 'Solang Valley', description: 'Adventure hub for paragliding, skiing, zorbing, and ropeway', entryFee: '₹300-2500 per activity', hours: '9AM-5PM', rating: 4.6, bookable: true },
      { name: 'Hadimba Temple', description: 'Ancient wooden temple in a cedar forest, dedicated to Hadimba Devi', entryFee: 'Free', hours: '8AM-6PM', rating: 4.5, bookable: false },
      { name: 'Old Manali', description: 'Charming village with cafes, hippie culture, and riverside walks', entryFee: 'Free', hours: '24/7', rating: 4.4, bookable: false },
      { name: 'Jogini Waterfall', description: 'Beautiful trek through forests to a cascading waterfall', entryFee: 'Free', hours: 'Daylight', rating: 4.5, bookable: false },
      { name: 'Atal Tunnel', description: 'World\'s longest highway tunnel at 10,000 ft, connects to Lahaul', entryFee: 'Free', hours: '24/7', rating: 4.6, bookable: false },
      { name: 'Beas River Rafting', description: 'White water rafting on Beas River, Class II-III rapids', entryFee: '₹500-1500', hours: '9AM-4PM', rating: 4.5, bookable: true },
      { name: 'Naggar Castle', description: 'Centuries-old stone castle with art gallery and valley views', entryFee: '₹50', hours: '9AM-5PM', rating: 4.3, bookable: false },
    ],
    foods: [
      { name: 'Siddu', desc: 'Traditional steamed bread stuffed with poppy seeds', price: 100 },
      { name: 'Trout Fish', desc: 'Freshly caught river trout, grilled or fried', price: 400 },
      { name: 'Dham', desc: 'Traditional Himachali festive meal with dal, rice, and rajma', price: 200 },
      { name: 'Babru', desc: 'Deep-fried bread stuffed with black gram, local snack', price: 50 },
    ],
    hotels: [
      { name: 'The Himalayan', stars: 5, price: 10000, rating: 9.1, type: 'Luxury Resort' },
      { name: 'Hotel Johnson Lodge', stars: 4, price: 3000, rating: 8.4, type: 'Mid-Range' },
      { name: 'Zostel Manali', stars: 2, price: 500, rating: 8.3, type: 'Hostel' },
      { name: 'Solang Valley Resort', stars: 4, price: 6000, rating: 8.7, type: 'Mountain Resort' },
    ],
    restaurants: [
      { name: 'Drifters Inn, Old Manali', cuisine: 'Continental & Israeli', avgCost: 400, rating: 4.5, signature: 'Wood-fired Pizza & Shakshuka' },
      { name: 'Lazy Dog Lounge', cuisine: 'Multi-Cuisine', avgCost: 500, rating: 4.4, signature: 'Trout with Valley Views' },
      { name: 'Johnson\'s Café', cuisine: 'European & Indian', avgCost: 600, rating: 4.6, signature: 'Trout Amandine & Apple Pie' },
    ],
  },
  delhi: {
    attractions: [
      { name: 'Red Fort (Lal Qila)', description: 'Iconic Mughal fort, UNESCO site, symbol of India', entryFee: '₹35 (Indian) / ₹500 (Foreign)', hours: '9:30AM-4:30PM (Closed Mon)', rating: 4.6, bookable: true },
      { name: 'India Gate', description: 'War memorial arch, popular evening spot with gardens', entryFee: 'Free', hours: '24/7', rating: 4.5, bookable: false },
      { name: 'Qutub Minar', description: 'UNESCO World Heritage 73m tall 12th-century victory tower', entryFee: '₹35/₹550', hours: '7AM-5PM', rating: 4.7, bookable: false },
      { name: 'Humayun\'s Tomb', description: 'Mughal garden tomb, precursor to the Taj Mahal', entryFee: '₹35/₹550', hours: '6AM-6PM', rating: 4.7, bookable: false },
      { name: 'Lotus Temple', description: 'Stunning Bahá\'í temple shaped like a lotus flower', entryFee: 'Free', hours: '9AM-5PM (Closed Mon)', rating: 4.5, bookable: false },
      { name: 'Chandni Chowk', description: 'Historic bustling market street with amazing street food', entryFee: 'Free', hours: '10AM-9PM', rating: 4.4, bookable: false },
      { name: 'Akshardham Temple', description: 'Magnificent Hindu temple complex with light and sound show', entryFee: 'Free (show ₹80)', hours: '9:30AM-6:30PM (Closed Mon)', rating: 4.8, bookable: false },
      { name: 'Jama Masjid', description: 'India\'s largest mosque, stunning Mughal architecture', entryFee: 'Free (camera ₹300)', hours: '7AM-12PM, 1:30-6:30PM', rating: 4.5, bookable: false },
    ],
    foods: [
      { name: 'Paranthe Wali Gali', desc: 'Famous stuffed parathas from a 100-year-old lane', price: 150 },
      { name: 'Chole Bhature', desc: 'Spiced chickpea curry with fluffy fried bread', price: 100 },
      { name: 'Butter Chicken', desc: 'Creamy tomato-based chicken curry, invented in Delhi', price: 350 },
      { name: 'Chaat at Bengali Market', desc: 'Golgappa, aloo tikki, papdi chaat — street food heaven', price: 80 },
      { name: 'Kebabs at Jama Masjid', desc: 'Seekh kebabs and shami kebabs from Old Delhi', price: 200 },
    ],
    hotels: [
      { name: 'The Imperial New Delhi', stars: 5, price: 18000, rating: 9.5, type: 'Heritage Luxury' },
      { name: 'ITC Maurya', stars: 5, price: 22000, rating: 9.3, type: 'Luxury' },
      { name: 'The Leela Palace', stars: 5, price: 20000, rating: 9.4, type: 'Luxury Hotel' },
      { name: 'Hotel Vivanta by Taj', stars: 4, price: 7000, rating: 8.7, type: 'Premium' },
      { name: 'The Lalit New Delhi', stars: 5, price: 9000, rating: 8.8, type: 'Luxury' },
      { name: 'FabHotel Prime', stars: 3, price: 2500, rating: 8.0, type: 'Budget' },
      { name: 'Zostel Delhi', stars: 2, price: 700, rating: 7.9, type: 'Hostel' },
      { name: 'Madpackers Hostel', stars: 2, price: 500, rating: 8.3, type: 'Hostel' },
    ],
    restaurants: [
      { name: 'Karim\'s, Jama Masjid', cuisine: 'Mughlai', avgCost: 500, rating: 4.7, signature: 'Mutton Burra & Shahi Nihari' },
      { name: 'Indian Accent', cuisine: 'Modern Indian', avgCost: 3500, rating: 4.9, signature: 'Chef\'s Tasting Menu' },
      { name: 'Paranthe Wali Gali', cuisine: 'Street Food', avgCost: 150, rating: 4.5, signature: 'Stuffed Parathas (30+ varieties)' },
      { name: 'Bukhara, ITC Maurya', cuisine: 'North-West Frontier', avgCost: 4000, rating: 4.8, signature: 'Dal Bukhara & Tandoori Meats' },
      { name: 'SodaBottleOpenerWala', cuisine: 'Parsi & Irani', avgCost: 700, rating: 4.4, signature: 'Berry Pulao & Bun Maska' },
    ],
  },
  jaipur: {
    attractions: [
      { name: 'Amber Fort (Amer Fort)', description: 'Majestic hilltop fort with stunning architecture and elephant rides', entryFee: '₹100/₹500', hours: '8AM-5:30PM', rating: 4.8, bookable: true },
      { name: 'Hawa Mahal', description: 'Iconic "Palace of Winds" with 953 small windows', entryFee: '₹50/₹200', hours: '9AM-5PM', rating: 4.6, bookable: false },
      { name: 'City Palace', description: 'Grand palace complex blending Rajput and Mughal architecture', entryFee: '₹200/₹700', hours: '9:30AM-5PM', rating: 4.7, bookable: true },
      { name: 'Jantar Mantar', description: 'UNESCO astronomical observation site with giant sundials', entryFee: '₹50/₹200', hours: '9AM-4:30PM', rating: 4.5, bookable: false },
      { name: 'Nahargarh Fort', description: 'Fort overlooking Jaipur with stunning sunset views', entryFee: '₹50/₹200', hours: '10AM-5:30PM', rating: 4.6, bookable: false },
      { name: 'Jal Mahal', description: 'Water palace in the middle of Man Sagar Lake', entryFee: 'Free (view only)', hours: 'Daylight', rating: 4.4, bookable: false },
    ],
    foods: [
      { name: 'Dal Baati Churma', desc: 'Rajasthan\'s iconic baked wheat balls with lentils', price: 200 },
      { name: 'Laal Maas', desc: 'Fiery red mutton curry with mathania chilies', price: 350 },
      { name: 'Pyaaz Kachori', desc: 'Spiced onion-stuffed fried pastry, Jaipur favorite', price: 30 },
      { name: 'Ghevar', desc: 'Disc-shaped sweet soaked in sugar syrup', price: 100 },
    ],
    hotels: [
      { name: 'Rambagh Palace', stars: 5, price: 35000, rating: 9.7, type: 'Heritage Palace' },
      { name: 'The Oberoi Rajvilas', stars: 5, price: 28000, rating: 9.5, type: 'Luxury Resort' },
      { name: 'ITC Rajputana', stars: 5, price: 8000, rating: 8.9, type: 'Luxury Hotel' },
      { name: 'Hotel Pearl Palace', stars: 3, price: 2000, rating: 8.8, type: 'Heritage Budget' },
      { name: 'Treebo Trend Natraj', stars: 3, price: 1500, rating: 7.9, type: 'Budget' },
      { name: 'Zostel Jaipur', stars: 2, price: 500, rating: 8.1, type: 'Hostel' },
      { name: 'Moustache Jaipur', stars: 2, price: 400, rating: 8.2, type: 'Hostel' },
    ],
    restaurants: [
      { name: 'LMB (Laxmi Mishthan Bhandar)', cuisine: 'Rajasthani Vegetarian', avgCost: 400, rating: 4.6, signature: 'Royal Rajasthani Thali' },
      { name: 'Tapri Central', cuisine: 'Café & Chai', avgCost: 200, rating: 4.5, signature: 'Masala Chai with Jaipur Views' },
      { name: '1135 AD at Amber Fort', cuisine: 'Royal Rajasthani', avgCost: 2000, rating: 4.7, signature: 'Fine dining inside the fort' },
      { name: 'Rawat Mishtan Bhandar', cuisine: 'Sweets & Snacks', avgCost: 150, rating: 4.5, signature: 'Pyaaz Kachori & Ghevar' },
    ],
  },
  mumbai: {
    attractions: [
      { name: 'Gateway of India', description: 'Iconic monument overlooking the Arabian Sea', entryFee: 'Free', hours: '24/7', rating: 4.6, bookable: false },
      { name: 'Marine Drive', description: 'Queen\'s Necklace crescent-shaped boulevard', entryFee: 'Free', hours: '24/7', rating: 4.8, bookable: false },
      { name: 'Elephanta Caves', description: 'UNESCO rock-cut caves on an island', entryFee: '₹40/₹600 + Ferry', hours: '9AM-5PM (Closed Mon)', rating: 4.5, bookable: true },
      { name: 'Colaba Causeway', description: 'Bustling street market for shopping and cafes', entryFee: 'Free', hours: '10AM-10PM', rating: 4.3, bookable: false },
      { name: 'Sanjay Gandhi National Park', description: 'Protected forest within the city limits with Kanheri Caves', entryFee: '₹85', hours: '7:30AM-5:30PM', rating: 4.4, bookable: true },
    ],
    foods: [
      { name: 'Vada Pav', desc: 'Mumbai\'s favorite street food burger', price: 20 },
      { name: 'Pav Bhaji', desc: 'Spiced mashed vegetables served with buttered bread', price: 150 },
      { name: 'Bombay Sandwich', desc: 'Grilled sandwich with chutney, veggies, and lots of cheese', price: 80 },
      { name: 'Bun Maska & Irani Chai', desc: 'Classic Parsi cafe breakfast', price: 60 },
    ],
    hotels: [
      { name: 'The Taj Mahal Palace', stars: 5, price: 25000, rating: 9.6, type: 'Luxury Palace' },
      { name: 'Trident Nariman Point', stars: 5, price: 12000, rating: 8.9, type: 'Premium' },
      { name: 'Zostel Mumbai', stars: 2, price: 800, rating: 8.4, type: 'Hostel' },
      { name: 'Residency Hotel Fort', stars: 3, price: 4000, rating: 8.2, type: 'Mid-Range' },
    ],
    restaurants: [
      { name: 'Britannia & Co.', cuisine: 'Parsi', avgCost: 800, rating: 4.6, signature: 'Berry Pulao' },
      { name: 'Leopold Cafe', cuisine: 'Continental & Indian', avgCost: 1000, rating: 4.3, signature: 'Roast Chicken & Beer' },
      { name: 'Bademiya', cuisine: 'Street Kebab', avgCost: 400, rating: 4.2, signature: 'Chicken Baida Roti' },
    ],
  },
  kerala: {
    attractions: [
      { name: 'Alleppey Backwaters', description: 'Houseboat cruise through scenic palm-fringed canals', entryFee: 'Varies', hours: 'Daylight', rating: 4.8, bookable: true },
      { name: 'Munnar Tea Gardens', description: 'Rolling hills covered in lush green tea plantations', entryFee: 'Free', hours: 'Daylight', rating: 4.7, bookable: false },
      { name: 'Fort Kochi', description: 'Historic area with Chinese fishing nets and colonial architecture', entryFee: 'Free', hours: '24/7', rating: 4.5, bookable: false },
      { name: 'Periyar National Park', description: 'Wildlife sanctuary famous for elephants and tiger reserve', entryFee: '₹45/₹500', hours: '6AM-5PM', rating: 4.4, bookable: true },
      { name: 'Varkala Cliff Beach', description: 'Stunning beach bordered by red laterite cliffs and cafes', entryFee: 'Free', hours: '24/7', rating: 4.6, bookable: false },
    ],
    foods: [
      { name: 'Appam with Stew', desc: 'Lace-edged rice pancake with mild coconut curry', price: 150 },
      { name: 'Kerala Beef Fry', desc: 'Spicy, slow-roasted beef with coconut slices', price: 250 },
      { name: 'Karimeen Pollichathu', desc: 'Pearl spot fish marinated and baked in banana leaf', price: 400 },
      { name: 'Sadhya', desc: 'Traditional vegetarian feast served on a banana leaf', price: 300 },
    ],
    hotels: [
      { name: 'Kumarakom Lake Resort', stars: 5, price: 22000, rating: 9.4, type: 'Luxury Resort' },
      { name: 'Taj Malabar Resort, Kochi', stars: 5, price: 15000, rating: 9.1, type: 'Premium' },
      { name: 'Zostel Alleppey', stars: 2, price: 600, rating: 8.5, type: 'Hostel' },
      { name: 'Munnar Tea Country Resort', stars: 4, price: 6000, rating: 8.8, type: 'Mid-Range' },
    ],
    restaurants: [
      { name: 'Kashi Art Cafe, Kochi', cuisine: 'Cafe', avgCost: 600, rating: 4.6, signature: 'Chocolate Cake & Coffee' },
      { name: 'Villa Maya, Trivandrum', cuisine: 'Fine Dining Kerala', avgCost: 1500, rating: 4.8, signature: 'Stuffed Crab' },
      { name: 'Paragon, Calicut', cuisine: 'Kerala & Malabar', avgCost: 500, rating: 4.7, signature: 'Malabar Biryani' },
    ],
  },
  bengaluru: {
    attractions: [
      { name: 'Lalbagh Botanical Garden', description: 'Historic 240-acre garden with rare plants and glass house', entryFee: '₹20', hours: '6AM-7PM', rating: 4.6, bookable: false },
      { name: 'Bangalore Palace', description: 'Tudor-style palace inspired by Windsor Castle', entryFee: '₹230', hours: '10AM-5:30PM', rating: 4.3, bookable: true },
      { name: 'Cubbon Park', description: 'Green lung of the city with walking trails and museums', entryFee: 'Free', hours: '6AM-6PM', rating: 4.5, bookable: false },
      { name: 'ISKCON Temple', description: 'Grand modern temple complex on Hare Krishna Hill', entryFee: 'Free', hours: '4:15AM-1PM, 4-8:30PM', rating: 4.6, bookable: false },
      { name: 'Nandi Hills', description: 'Hilltop viewpoint famous for sunrise above the clouds', entryFee: '₹20', hours: '6AM-6PM', rating: 4.5, bookable: false },
      { name: 'UB City Mall', description: 'Luxury shopping and dining destination', entryFee: 'Free', hours: '11AM-9PM', rating: 4.2, bookable: false },
    ],
    foods: [
      { name: 'Masala Dosa', desc: 'Crispy rice crepe with spiced potato filling at MTR or CTR', price: 80 },
      { name: 'Bisi Bele Bath', desc: 'Spicy lentil-rice dish with vegetables, a Karnataka classic', price: 100 },
      { name: 'Filter Coffee', desc: 'Strong South Indian filtered coffee in steel tumbler', price: 30 },
      { name: 'Ragi Mudde', desc: 'Finger millet balls served with spicy sambar', price: 60 },
      { name: 'Mangalore Buns', desc: 'Sweet banana-flavored fried bread with coconut chutney', price: 50 },
    ],
    hotels: [
      { name: 'The Leela Palace Bengaluru', stars: 5, price: 18000, rating: 9.5, type: 'Luxury Hotel' },
      { name: 'ITC Gardenia', stars: 5, price: 14000, rating: 9.2, type: 'Luxury Hotel' },
      { name: 'Taj West End', stars: 5, price: 12000, rating: 9.1, type: 'Heritage Luxury' },
      { name: 'The Oberoi Bengaluru', stars: 5, price: 16000, rating: 9.3, type: 'Luxury Hotel' },
      { name: 'Lemon Tree Premier', stars: 4, price: 4500, rating: 8.4, type: 'Mid-Range' },
      { name: 'Treebo Trend Royal Orchid Suites', stars: 3, price: 2800, rating: 8.0, type: 'Budget' },
      { name: 'Zostel Bengaluru', stars: 2, price: 600, rating: 8.2, type: 'Hostel' },
      { name: 'goSTOPS Bengaluru', stars: 2, price: 500, rating: 7.9, type: 'Hostel' },
    ],
    restaurants: [
      { name: 'MTR (Mavalli Tiffin Rooms)', cuisine: 'South Indian', avgCost: 200, rating: 4.7, signature: 'Masala Dosa & Filter Coffee' },
      { name: 'Vidyarthi Bhavan', cuisine: 'South Indian', avgCost: 150, rating: 4.6, signature: 'Crispy Masala Dosa since 1943' },
      { name: 'Karavalli at Taj Gateway', cuisine: 'Coastal Karnataka', avgCost: 1500, rating: 4.8, signature: 'Kane Rava Fry & Appam' },
      { name: 'Toit Brewpub', cuisine: 'Craft Beer & Multi-Cuisine', avgCost: 800, rating: 4.5, signature: 'Basmati Blonde & Wood-fired Pizza' },
      { name: 'The Only Place', cuisine: 'Steaks & Continental', avgCost: 700, rating: 4.4, signature: 'Tenderloin Steak since 1965' },
    ],
  },
  udaipur: {
    attractions: [
      { name: 'City Palace', description: 'Massive palace complex overlooking Lake Pichola', entryFee: '₹300', hours: '9:30AM-5:30PM', rating: 4.8, bookable: true },
      { name: 'Lake Pichola Boat Ride', description: 'Scenic boat ride with views of Jag Mandir and Lake Palace', entryFee: '₹400-800', hours: '10AM-5PM', rating: 4.7, bookable: true },
      { name: 'Jagdish Temple', description: 'Ornate Hindu temple with stunning carvings', entryFee: 'Free', hours: '5AM-2PM, 4-10PM', rating: 4.5, bookable: false },
      { name: 'Saheliyon ki Bari', description: 'Garden of maidens with fountains and marble elephants', entryFee: '₹10', hours: '9AM-7PM', rating: 4.3, bookable: false },
    ],
    foods: [
      { name: 'Dal Baati Churma', desc: 'Rajasthani classic with baked wheat balls', price: 200 },
      { name: 'Gatte ki Sabzi', desc: 'Gram flour dumplings in spicy yogurt gravy', price: 150 },
      { name: 'Kachori', desc: 'Spicy deep-fried pastry with mint chutney', price: 30 },
    ],
    hotels: [
      { name: 'Taj Lake Palace', stars: 5, price: 45000, rating: 9.8, type: 'Heritage Palace' },
      { name: 'The Oberoi Udaivilas', stars: 5, price: 40000, rating: 9.7, type: 'Luxury Resort' },
      { name: 'Fateh Prakash Palace', stars: 4, price: 8000, rating: 8.9, type: 'Heritage Hotel' },
      { name: 'Hotel Lakend', stars: 4, price: 4500, rating: 8.5, type: 'Mid-Range' },
      { name: 'Zostel Udaipur', stars: 2, price: 500, rating: 8.3, type: 'Hostel' },
      { name: 'BunkYard Hostels', stars: 2, price: 400, rating: 8.0, type: 'Hostel' },
    ],
    restaurants: [
      { name: 'Ambrai Restaurant', cuisine: 'Rajasthani & Indian', avgCost: 800, rating: 4.7, signature: 'Lake-view dining & Laal Maas' },
      { name: 'Upre by 1559 AD', cuisine: 'Fine Dining Indian', avgCost: 1200, rating: 4.6, signature: 'Rooftop dinner with palace view' },
      { name: 'Savage Garden', cuisine: 'Continental & Indian', avgCost: 500, rating: 4.4, signature: 'Pasta & cocktails with lake view' },
      { name: 'Natraj Dining Hall', cuisine: 'Rajasthani Thali', avgCost: 250, rating: 4.5, signature: 'Unlimited Rajasthani Thali' },
    ],
  },
  varanasi: {
    attractions: [
      { name: 'Dashashwamedh Ghat', description: 'Famous ghat for the spectacular evening Ganga Aarti', entryFee: 'Free', hours: '24/7 (Aarti 6:45PM)', rating: 4.8, bookable: false },
      { name: 'Kashi Vishwanath Temple', description: 'One of the holiest Hindu temples dedicated to Lord Shiva', entryFee: 'Free', hours: '3AM-11PM', rating: 4.9, bookable: false },
      { name: 'Sarnath', description: 'Where Buddha gave his first sermon, ancient Buddhist site', entryFee: '₹25', hours: '9AM-5PM', rating: 4.6, bookable: false },
      { name: 'Boat Ride on Ganges', description: 'Sunrise boat ride past 84 ghats and cremation grounds', entryFee: '₹200-500', hours: '5:30AM-7AM (best)', rating: 4.7, bookable: true },
    ],
    foods: [
      { name: 'Banarasi Paan', desc: 'Famous betel leaf preparation, sweet or spicy', price: 30 },
      { name: 'Kachori Sabzi', desc: 'Crispy fried bread with spicy potato curry', price: 40 },
      { name: 'Thandai', desc: 'Spiced milk drink with almonds and saffron', price: 50 },
      { name: 'Malaiyo', desc: 'Light saffron milk foam, a winter delicacy', price: 30 },
    ],
    hotels: [
      { name: 'Taj Nadesar Palace', stars: 5, price: 20000, rating: 9.4, type: 'Heritage Palace' },
      { name: 'BrijRama Palace', stars: 5, price: 15000, rating: 9.2, type: 'Heritage Boutique' },
      { name: 'Hotel Surya', stars: 4, price: 3500, rating: 8.3, type: 'Mid-Range' },
      { name: 'Zostel Varanasi', stars: 2, price: 500, rating: 8.1, type: 'Hostel' },
      { name: 'Moustache Hostel', stars: 2, price: 400, rating: 8.4, type: 'Hostel' },
    ],
    restaurants: [
      { name: 'Baati Chokha', cuisine: 'Authentic Bihari & UP', avgCost: 300, rating: 4.5, signature: 'Litti Chokha & Sattu Paratha' },
      { name: 'Kashi Chat Bhandar', cuisine: 'Street Food', avgCost: 100, rating: 4.6, signature: 'Tamatar Chaat & Pani Puri' },
      { name: 'The Great Kabab Factory', cuisine: 'Mughlai & Kebabs', avgCost: 800, rating: 4.4, signature: 'Unlimited Kebab Tasting' },
      { name: 'Blue Lassi Shop', cuisine: 'Lassi & Drinks', avgCost: 80, rating: 4.7, signature: 'Thick fruit lassi in clay cups' },
    ],
  },
  rishikesh: {
    attractions: [
      { name: 'Laxman Jhula', description: 'Iconic suspension bridge over the Ganges', entryFee: 'Free', hours: '24/7', rating: 4.5, bookable: false },
      { name: 'River Rafting', description: 'White water rafting on the Ganges, Grade III-IV rapids', entryFee: '₹600-2000', hours: '9AM-4PM', rating: 4.7, bookable: true },
      { name: 'Beatles Ashram', description: 'Abandoned ashram where The Beatles stayed in 1968', entryFee: '₹150', hours: '9AM-4PM', rating: 4.4, bookable: false },
      { name: 'Triveni Ghat Aarti', description: 'Evening prayer ceremony at the confluence of rivers', entryFee: 'Free', hours: '6PM daily', rating: 4.6, bookable: false },
      { name: 'Bungee Jumping', description: 'India\'s highest bungee at 83m by Jumpin Heights', entryFee: '₹3550', hours: '9AM-5PM', rating: 4.6, bookable: true },
    ],
    foods: [
      { name: 'Aloo Puri', desc: 'Spicy potato curry with fried bread, breakfast staple', price: 60 },
      { name: 'Fresh Juice & Smoothies', desc: 'Tropical fruit blends from cafe culture', price: 80 },
      { name: 'Israeli Shakshuka', desc: 'Popular dish from the backpacker cafe scene', price: 150 },
    ],
    hotels: [
      { name: 'Aloha on the Ganges', stars: 4, price: 6000, rating: 8.8, type: 'Resort' },
      { name: 'Taj Rishikesh Resort', stars: 5, price: 18000, rating: 9.3, type: 'Luxury Resort' },
      { name: 'Zostel Rishikesh', stars: 2, price: 500, rating: 8.5, type: 'Hostel' },
      { name: 'The Hostel Crowd', stars: 2, price: 400, rating: 8.2, type: 'Hostel' },
      { name: 'Divine Ganga Cottage', stars: 3, price: 2500, rating: 8.4, type: 'Budget' },
    ],
    restaurants: [
      { name: 'Little Buddha Cafe', cuisine: 'Multi-Cuisine & Israeli', avgCost: 300, rating: 4.5, signature: 'Falafel Plate with Ganges view' },
      { name: 'Chotiwala Restaurant', cuisine: 'North Indian Vegetarian', avgCost: 200, rating: 4.3, signature: 'Thali & live mascot outside' },
      { name: 'The Sitting Elephant', cuisine: 'Cafe & Continental', avgCost: 350, rating: 4.4, signature: 'Pancakes & mountain views' },
    ],
  },
  agra: {
    attractions: [
      { name: 'Taj Mahal', description: 'UNESCO Wonder of the World, iconic marble mausoleum', entryFee: '₹50/₹1100', hours: '6AM-6:30PM (Closed Fri)', rating: 4.9, bookable: true },
      { name: 'Agra Fort', description: 'UNESCO red sandstone Mughal fortress', entryFee: '₹50/₹550', hours: '6AM-6PM', rating: 4.7, bookable: false },
      { name: 'Mehtab Bagh', description: 'Moonlight garden with best sunset view of Taj Mahal', entryFee: '₹50/₹300', hours: '6AM-6PM', rating: 4.5, bookable: false },
      { name: 'Fatehpur Sikri', description: 'Abandoned Mughal capital city, UNESCO site', entryFee: '₹50/₹550', hours: '6AM-6PM', rating: 4.6, bookable: false },
    ],
    foods: [
      { name: 'Petha', desc: 'Famous Agra sweet made from ash gourd', price: 100 },
      { name: 'Bedai & Jalebi', desc: 'Fried bread with spicy lentil curry and sweet jalebi', price: 60 },
      { name: 'Mughlai Paratha', desc: 'Stuffed egg and meat paratha', price: 120 },
    ],
    hotels: [
      { name: 'The Oberoi Amarvilas', stars: 5, price: 35000, rating: 9.6, type: 'Luxury (Taj view)' },
      { name: 'ITC Mughal', stars: 5, price: 10000, rating: 9.0, type: 'Luxury Resort' },
      { name: 'Radisson Blu Agra', stars: 4, price: 5000, rating: 8.5, type: 'Mid-Range' },
      { name: 'Zostel Agra', stars: 2, price: 500, rating: 8.0, type: 'Hostel' },
      { name: 'Hotel Atulyaa Taj', stars: 3, price: 2500, rating: 8.3, type: 'Budget (Taj view)' },
    ],
    restaurants: [
      { name: 'Pinch of Spice', cuisine: 'North Indian & Mughlai', avgCost: 500, rating: 4.5, signature: 'Butter Chicken & Biryani' },
      { name: 'Esphahan at Oberoi', cuisine: 'Fine Dining Mughlai', avgCost: 3000, rating: 4.8, signature: 'Dining with Taj Mahal view' },
      { name: 'Mama Chicken', cuisine: 'Mughlai Street', avgCost: 200, rating: 4.3, signature: 'Chicken Shawarma & Kebabs' },
    ],
  },
  shimla: {
    attractions: [
      { name: 'The Ridge', description: 'Open space in the heart of Shimla with mountain views', entryFee: 'Free', hours: '24/7', rating: 4.5, bookable: false },
      { name: 'Mall Road', description: 'Main shopping promenade with cafes and colonial buildings', entryFee: 'Free', hours: '9AM-9PM', rating: 4.4, bookable: false },
      { name: 'Jakhoo Temple', description: 'Hilltop Hanuman temple with panoramic views', entryFee: 'Free', hours: '5AM-9PM', rating: 4.3, bookable: false },
      { name: 'Kalka-Shimla Toy Train', description: 'UNESCO Heritage railway through 102 tunnels', entryFee: '₹30-700', hours: 'Multiple daily', rating: 4.7, bookable: true },
      { name: 'Kufri', description: 'Hill station near Shimla with skiing and horse riding', entryFee: '₹100-500', hours: 'Daylight', rating: 4.4, bookable: false },
    ],
    foods: [
      { name: 'Sidu', desc: 'Himachali steamed bread with ghee and dal', price: 80 },
      { name: 'Tudkiya Bhath', desc: 'Spiced rice dish with lentils and vegetables', price: 120 },
      { name: 'Chha Gosht', desc: 'Himachali lamb in yogurt-based gravy', price: 300 },
    ],
    hotels: [
      { name: 'Wildflower Hall, Oberoi', stars: 5, price: 25000, rating: 9.5, type: 'Luxury Resort' },
      { name: 'The Cecil, Oberoi', stars: 5, price: 15000, rating: 9.2, type: 'Heritage Luxury' },
      { name: 'Hotel Willow Banks', stars: 3, price: 3000, rating: 8.3, type: 'Mid-Range' },
      { name: 'Zostel Shimla', stars: 2, price: 500, rating: 8.4, type: 'Hostel' },
      { name: 'Hotel Combermere', stars: 4, price: 5500, rating: 8.6, type: 'Heritage Hotel' },
    ],
    restaurants: [
      { name: 'Cafe Shimla Times', cuisine: 'Cafe & Continental', avgCost: 400, rating: 4.4, signature: 'Waffles & Valley Views' },
      { name: 'Ashiana & Goofa', cuisine: 'Indian & Chinese', avgCost: 300, rating: 4.3, signature: 'Cave-themed dining at The Ridge' },
      { name: 'Wake & Bake Cafe', cuisine: 'Cafe & Bakery', avgCost: 350, rating: 4.5, signature: 'Artisan coffee & banana bread' },
      { name: 'Baljees Restaurant', cuisine: 'North Indian', avgCost: 500, rating: 4.4, signature: 'Butter Chicken since 1950' },
    ],
  },
};

// Lookup functions
export function getDestinationAttractions(dest) {
  const key = dest.toLowerCase().split(',')[0].trim();
  for (const [name, data] of Object.entries(DESTINATION_DATA)) {
    if (key.includes(name) || name.includes(key)) return data.attractions;
  }
  return null;
}

export function getDestinationFood(dest) {
  const key = dest.toLowerCase().split(',')[0].trim();
  for (const [name, data] of Object.entries(DESTINATION_DATA)) {
    if (key.includes(name) || name.includes(key)) return data.foods;
  }
  return null;
}

export function getDestinationHotels(dest) {
  const key = dest.toLowerCase().split(',')[0].trim();
  for (const [name, data] of Object.entries(DESTINATION_DATA)) {
    if (key.includes(name) || name.includes(key)) return data.hotels;
  }
  return null;
}

export function getDestinationRestaurants(dest) {
  const key = dest.toLowerCase().split(',')[0].trim();
  for (const [name, data] of Object.entries(DESTINATION_DATA)) {
    if (key.includes(name) || name.includes(key)) return data.restaurants;
  }
  return null;
}
