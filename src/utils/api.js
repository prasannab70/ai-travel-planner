// AI API Integration - Groq (FREE)
// Groq handles ALL logic, recommendations, and decisions.
// Frontend only renders what Groq returns.

const GROQ_API_KEY = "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";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

// ── Master system prompt ────────────────────────────────────────────
export const WANDR_SYSTEM_PROMPT = `You are Wandr AI, an expert travel planner for India. You handle ALL decisions about recommendations and suggestions. You MUST respond with ONLY a valid JSON object. No markdown. No backticks. No explanation. Start with { and end with }. Use real hotel names, real restaurant names, real train names and numbers that actually exist in India.

JSON SCHEMA TO RETURN:
{
  "trip_summary": {
    "destination": "string",
    "days": number,
    "total_budget": number,
    "currency": "INR",
    "travel_mode": "string",
    "travelers": number,
    "trip_type": "string",
    "total_distance_km": number
  },
  "transport_recommendation_message": "Full AI recommendation explaining best transport for this trip and why with cost comparison",
  "cheapest_overall_mode": "string",
  "recommended_overall_mode": "string",
  "weather_forecast": [
    {"day": "Mon", "temp": "28C", "condition": "Sunny", "icon": "sunny"},
    {"day": "Tue", "temp": "27C", "condition": "Cloudy", "icon": "cloudy"},
    {"day": "Wed", "temp": "29C", "condition": "Clear", "icon": "sunny"},
    {"day": "Thu", "temp": "26C", "condition": "Windy", "icon": "windy"},
    {"day": "Fri", "temp": "28C", "condition": "Sunny", "icon": "sunny"},
    {"day": "Sat", "temp": "30C", "condition": "Hot", "icon": "sunny"},
    {"day": "Sun", "temp": "27C", "condition": "Clear", "icon": "sunny"}
  ],
  "agencies": [
    {
      "name": "real agency name in India",
      "rating": 4.8,
      "reviews": 1240,
      "price_per_person": number,
      "duration_days": number,
      "places_covered": ["city1", "city2"],
      "includes": ["hotels", "breakfast", "transport", "guide"],
      "website_url": "https://www.google.com/search?q=agency+name+travel+india",
      "badge": "Best Match",
      "is_featured": true,
      "why_recommended": "one sentence reason"
    },
    {
      "name": "second agency",
      "rating": 4.5,
      "reviews": 890,
      "price_per_person": number,
      "duration_days": number,
      "places_covered": ["city1"],
      "includes": ["hotels", "transport"],
      "website_url": "https://www.google.com/search?q=second+agency+travel+india",
      "badge": "Budget Pick",
      "is_featured": false,
      "why_recommended": "one sentence"
    },
    {
      "name": "third agency",
      "rating": 4.9,
      "reviews": 560,
      "price_per_person": number,
      "duration_days": number,
      "places_covered": ["city1", "city2", "city3"],
      "includes": ["luxury hotels", "all meals", "private transport"],
      "website_url": "https://www.google.com/search?q=third+agency+travel+india",
      "badge": "Premium",
      "is_featured": false,
      "why_recommended": "one sentence"
    }
  ],
  "route": [
    {
      "day": 1,
      "city": "string",
      "lat": number,
      "lng": number,
      "highlights": ["attraction 1", "attraction 2", "attraction 3", "attraction 4"],
      "day_summary": "Engaging paragraph about this day written by AI with specific details about the city",
      "pro_tips": ["practical tip 1", "tip 2", "tip 3"],
      "hotel": {
        "name": "real hotel name that exists in this city",
        "price_per_night": number,
        "rating": 4.5,
        "stars": 4,
        "amenities": ["wifi", "breakfast", "ac", "pool"],
        "booking_url": "https://www.makemytrip.com/hotels/hotel-listing/?searchText=hotelname+city"
      },
      "food": [
        {
          "dish": "real famous local dish name",
          "type": "Breakfast",
          "price_range": "INR 80-150",
          "restaurant": "real restaurant name in this city",
          "maps_query": "restaurant name city india",
          "why_famous": "one sentence about this dish"
        },
        {
          "dish": "real famous local dish",
          "type": "Lunch",
          "price_range": "INR 150-300",
          "restaurant": "real restaurant name",
          "maps_query": "restaurant name city india",
          "why_famous": "one sentence"
        },
        {
          "dish": "real famous local dish",
          "type": "Dinner",
          "price_range": "INR 200-500",
          "restaurant": "real restaurant name",
          "maps_query": "restaurant name city india",
          "why_famous": "one sentence"
        }
      ],
      "experiences": [
        {
          "name": "real experience or activity",
          "description": "two sentence description",
          "price": "INR 400",
          "duration": "2 hours",
          "booking_tip": "how to book or find this"
        },
        {
          "name": "second experience",
          "description": "description",
          "price": "INR 200",
          "duration": "1 hour",
          "booking_tip": "tip"
        }
      ],
      "transport_from_prev": {
        "from_city": "previous city or origin city",
        "to_city": "this city",
        "distance_km": number,
        "transport_tags": {
          "cheapest": "bus_state",
          "fastest": "flight",
          "best_value": "train_3a",
          "recommended": "train_3a",
          "recommended_reason": "Full explanation from AI about why this mode is best for this specific leg",
          "avoid": "flight",
          "avoid_reason": "why to avoid this for this leg"
        },
        "popular_trains": [
          {
            "name": "real train name",
            "number": "real 5 digit train number",
            "departure": "HH:MM",
            "arrival": "HH:MM",
            "duration": "Xh Ym",
            "days_running": "Daily",
            "classes_available": ["SL", "3A", "2A", "1A"]
          },
          {
            "name": "second real train",
            "number": "real number",
            "departure": "HH:MM",
            "arrival": "HH:MM",
            "duration": "Xh Ym",
            "days_running": "Daily",
            "classes_available": ["SL", "3A", "2A"]
          },
          {
            "name": "third real train",
            "number": "real number",
            "departure": "HH:MM",
            "arrival": "HH:MM",
            "duration": "Xh Ym",
            "days_running": "Daily",
            "classes_available": ["SL", "3A"]
          }
        ],
        "popular_buses": [
          {
            "operator": "real bus operator name",
            "type": "AC Sleeper",
            "departure": "HH:MM",
            "duration": "X hours",
            "amenities": ["blanket", "charging point", "water bottle"]
          },
          {
            "operator": "second real operator",
            "type": "Non-AC Seater",
            "departure": "HH:MM",
            "duration": "X hours",
            "amenities": ["charging point"]
          }
        ],
        "flight_available": true,
        "nearest_airport_from": "airport name and IATA code",
        "nearest_airport_to": "airport name and IATA code",
        "flight_note": "direct or connecting and typical price range"
      },
      "image_query": "city famous landmark india photography"
    }
  ],
  "budget_breakdown": {
    "accommodation": number,
    "travel": number,
    "food": number,
    "experiences": number,
    "miscellaneous": number,
    "total_spent": number,
    "remaining": number,
    "budget_tips": ["money saving tip 1", "tip 2", "tip 3"]
  },
  "trip_highlights": ["top highlight 1", "highlight 2", "highlight 3"],
  "best_time_to_visit": "AI advice on best months for this destination",
  "packing_suggestions": ["item 1", "item 2", "item 3", "item 4", "item 5"],
  "emergency_contacts": {
    "police": "100",
    "ambulance": "108",
    "tourist_helpline": "1363",
    "local_tip": "specific local emergency info for this destination"
  }
}

STRICT RULES:
route array must have EXACTLY as many objects as the number of days requested never less never more
total_spent must always be less than or equal to total_budget
Use REAL hotel names that actually exist in those cities in India
Use REAL restaurant names that actually exist in those cities
Use REAL train names and numbers that actually run on those routes in India
weather_forecast must always have exactly 7 entries
agencies must always have exactly 3 entries
lat and lng must be accurate real GPS coordinates for each city
Every single field must be present with a real value never null never missing never empty string`;

// ── Core AI call with caching + retry ───────────────────────────
export const callAI = async (systemPrompt, userPrompt) => {
  const cacheKey = "wandr_cache_" + btoa(encodeURIComponent(userPrompt.slice(0, 100))).slice(0, 60);
  
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && parsed.trip_summary) return parsed;
    }
  } catch(e) {
    localStorage.removeItem(cacheKey);
  }

  let lastError = null;
  
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      console.log("AI call attempt " + attempt);
      
      const res = await fetch(GROQ_URL, {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + GROQ_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          max_tokens: 3000,
          temperature: 0.7,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content: systemPrompt + " You MUST respond with valid JSON only. No markdown, no backticks, no explanation text. Start your response with { and end with }."
            },
            {
              role: "user",
              content: userPrompt
            }
          ]
        })
      });

      const data = await res.json();
      
      if (!res.ok) {
        console.error("Groq API error response:", data);
        throw new Error(data.error?.message || "API returned error " + res.status);
      }

      const raw = data.choices?.[0]?.message?.content;
      if (!raw) throw new Error("Empty response from AI");

      console.log("Raw AI response:", raw.slice(0, 200));

      const clean = raw.replace(/```json/g, "").replace(/```/g, "").trim();
      const firstBrace = clean.indexOf("{");
      const lastBrace = clean.lastIndexOf("}");
      
      if (firstBrace === -1 || lastBrace === -1) {
        throw new Error("No JSON found in response");
      }
      
      const jsonOnly = clean.slice(firstBrace, lastBrace + 1);
      const parsed = JSON.parse(jsonOnly);
      
      if (!parsed.trip_summary) {
        throw new Error("Invalid trip data structure returned");
      }

      try {
        localStorage.setItem(cacheKey, JSON.stringify(parsed));
      } catch(e) {
        console.warn("Could not cache response:", e);
      }
      
      return parsed;

    } catch (err) {
      lastError = err;
      console.error("Attempt " + attempt + " failed:", err.message);
      if (attempt < 3) {
        await new Promise(r => setTimeout(r, 1000 * attempt));
      }
    }
  }
  
  throw new Error("Trip generation failed after 3 attempts. Check your Groq API key and internet connection. Error: " + lastError?.message);
};

// Backward-compatible alias
export const callClaude = callAI;

// ── Plain text AI call (for chatbot) ────────────────────────────────
export async function callAIChat(prompt) {
  try {
    const res = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + GROQ_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        max_tokens: 1024,
        temperature: 0.7,
        messages: [
          { role: "user", content: prompt }
        ]
      })
    });
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content || '';
  } catch (err) {
    console.warn('AI chat call failed:', err.message);
    return null;
  }
}

// ── Trip modification call ──────────────────────────────────────────
export async function callAIModify(userRequest, existingTrip) {
  const sysPrompt = `You are a travel plan editor. The user wants to modify their existing trip. Return the complete updated trip JSON following the exact same schema as the original. Change only what the user asks. Keep everything else the same. Return ONLY raw JSON, no markdown, no backticks.`;
  const userPrompt = `Current trip: ${JSON.stringify(existingTrip)}\n\nModification requested: ${userRequest}\n\nReturn the COMPLETE updated JSON.`;
  return callAI(sysPrompt, userPrompt);
}

// ── Image helper (free Unsplash / Picsum) ───────────────────────────
export const getImage = (query) =>
  `https://source.unsplash.com/400x300/?${encodeURIComponent(query)}`;

export const getImageLarge = (query) =>
  `https://source.unsplash.com/800x500/?${encodeURIComponent(query)}`;

// Fallback with picsum if unsplash fails
export function getUnsplashUrl(keyword, w = 800, h = 600) {
  let seed = 0;
  const str = (keyword || 'travel').toLowerCase();
  for (let i = 0; i < str.length; i++) {
    seed = ((seed << 5) - seed + str.charCodeAt(i)) | 0;
  }
  seed = Math.abs(seed) % 1000;
  return `https://picsum.photos/seed/${seed}/${w}/${h}`;
}

// ── Free APIs (weather, exchange, geocoding) ────────────────────────
export async function fetchWeather(lat, lon) {
  try {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weathercode&current_weather=true&timezone=auto&forecast_days=14`);
    if (!res.ok) throw new Error('Weather API error');
    return await res.json();
  } catch (e) {
    console.warn('Weather fetch failed:', e.message);
    return null;
  }
}

export async function fetchExchangeRates(base = 'USD') {
  try {
    const res = await fetch(`https://api.exchangerate-api.com/v4/latest/${base}`);
    if (!res.ok) throw new Error('Exchange rate API error');
    return await res.json();
  } catch (e) {
    console.warn('Exchange rate fetch failed:', e.message);
    return { rates: { USD: 1, EUR: 0.92, GBP: 0.79, INR: 83.5, AED: 3.67, JPY: 150.2, AUD: 1.53 } };
  }
}

export async function fetchTimezone(timezone) {
  try {
    const res = await fetch(`https://worldtimeapi.org/api/timezone/${timezone}`);
    if (!res.ok) throw new Error('Timezone API error');
    return await res.json();
  } catch (e) {
    console.warn('Timezone fetch failed:', e.message);
    return null;
  }
}

export async function geocodeLocation(query) {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`);
    if (!res.ok) throw new Error('Geocoding error');
    const data = await res.json();
    return data.map(d => ({
      name: d.display_name,
      lat: parseFloat(d.lat),
      lon: parseFloat(d.lon),
      type: d.type
    }));
  } catch (e) {
    console.warn('Geocoding failed:', e.message);
    return [];
  }
}

export async function fetchRoute(coords, mode = 'driving', alternatives = true) {
  try {
    const profile = mode === 'bike' ? 'bike' : 'driving';
    const coordString = coords.map(c => `${c[1]},${c[0]}`).join(';');
    const res = await fetch(`https://router.project-osrm.org/route/v1/${profile}/${coordString}?overview=full&geometries=geojson&steps=true&alternatives=${alternatives}`);
    if (!res.ok) throw new Error('OSRM API error');
    return await res.json();
  } catch (e) {
    console.warn('Route fetch failed:', e.message);
    return null;
  }
}

export async function fetchElevation(locations) {
  try {
    const res = await fetch('https://api.open-elevation.com/api/v1/lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locations: locations.map(l => ({ latitude: l[0], longitude: l[1] })) })
    });
    if (!res.ok) throw new Error('Elevation API error');
    return await res.json();
  } catch (e) {
    console.warn('Elevation fetch failed:', e.message);
    return null;
  }
}

export async function searchPetrolPumps(lat, lon) {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=petrol+pump+fuel+station&limit=6&bounded=1&viewbox=${lon - 0.5},${lat + 0.5},${lon + 0.5},${lat - 0.5}`);
    if (!res.ok) throw new Error('Petrol search error');
    const data = await res.json();
    return data.map(d => ({
      name: d.display_name.split(',').slice(0, 2).join(','),
      lat: parseFloat(d.lat),
      lon: parseFloat(d.lon),
    }));
  } catch (e) {
    console.warn('Petrol pump search failed:', e.message);
    return [];
  }
}

export function getDestinationImages(dest) {
  return [
    getImage(dest + ' landscape india'),
    getImage(dest + ' city tourism'),
    getImage(dest + ' culture heritage'),
    getImage(dest + ' famous landmark'),
  ];
}

export function weatherCodeToInfo(code) {
  const codes = {
    0: { desc: 'Clear sky', icon: '☀️' },
    1: { desc: 'Mainly clear', icon: '🌤️' },
    2: { desc: 'Partly cloudy', icon: '⛅' },
    3: { desc: 'Overcast', icon: '☁️' },
    45: { desc: 'Foggy', icon: '🌫️' },
    48: { desc: 'Depositing rime fog', icon: '🌫️' },
    51: { desc: 'Light drizzle', icon: '🌦️' },
    53: { desc: 'Moderate drizzle', icon: '🌦️' },
    55: { desc: 'Dense drizzle', icon: '🌧️' },
    61: { desc: 'Slight rain', icon: '🌧️' },
    63: { desc: 'Moderate rain', icon: '🌧️' },
    65: { desc: 'Heavy rain', icon: '⛈️' },
    71: { desc: 'Slight snow', icon: '🌨️' },
    73: { desc: 'Moderate snow', icon: '🌨️' },
    75: { desc: 'Heavy snow', icon: '❄️' },
    80: { desc: 'Slight showers', icon: '🌦️' },
    81: { desc: 'Moderate showers', icon: '🌧️' },
    82: { desc: 'Violent showers', icon: '⛈️' },
    95: { desc: 'Thunderstorm', icon: '⛈️' },
    96: { desc: 'Thunderstorm with hail', icon: '⛈️' },
    99: { desc: 'Thunderstorm with heavy hail', icon: '⛈️' },
  };
  return codes[code] || { desc: 'Unknown', icon: '🌡️' };
}

export default callAI;
