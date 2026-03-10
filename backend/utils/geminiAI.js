const axios = require('axios');

class GeminiAI {
  constructor(apiKey) {
    this.apiKey = apiKey;
this.baseURL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';  }

 async generateItinerary(tripData, realPlacesData = null) {
  const maxRetries = 3;
  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`🤖 Calling Gemini API for: ${tripData.destination} (attempt ${attempt})`);
      const prompt = this.createDetailedPrompt(tripData, realPlacesData);

      const response = await axios.post(
        `${this.baseURL}?key=${this.apiKey}`,
        {
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
         generationConfig: { temperature: 0.85, maxOutputTokens: 16000 }
        },
        { headers: { 'Content-Type': 'application/json' }, timeout: 60000 }
      );

      if (!response.data.candidates?.length) throw new Error('No AI response');

      const text = response.data.candidates[0].content.parts[0].text;
      console.log('✅ Gemini raw response length:', text.length);
      console.log('📄 First 300 chars:', text.substring(0, 300));

      try {
        const parsed = this.parseResponse(text, tripData, realPlacesData);
        console.log('✅ Parse successful, days:', parsed.days?.length);
        console.log('🔍 Day 1 first activity:', JSON.stringify(parsed.days?.[0]?.activities?.[0]));
        return parsed;
      } catch (e) {
        console.error('❌ Parse failed:', e.message);
        console.log('📄 Full Gemini response:\n', text);
        throw e;
      }

    } catch (error) {
      lastError = error;
      const status = error.response?.status;

      if (status === 429) {
        // Extract retry delay from Gemini response or default to 10s
        const retryDelay = error.response?.data?.error?.details
          ?.find(d => d.retryDelay)?.retryDelay;
        const waitMs = retryDelay
          ? Math.ceil(parseFloat(retryDelay) * 1000) + 2000
          : attempt * 15000; // 15s, 30s, 45s

        console.warn(`⏳ Gemini rate limited. Waiting ${waitMs / 1000}s before retry ${attempt}/${maxRetries}...`);
        await new Promise(resolve => setTimeout(resolve, waitMs));
        continue;
      }

      // Non-429 error — don't retry
      console.error('❌ Gemini API call failed:', error.message);
      if (error.response) {
        console.error('📄 Gemini error:', JSON.stringify(error.response.data));
      }
      break;
    }
  }

  console.warn('⚠️ All Gemini attempts failed, using fallback');
  return this.createFallbackItinerary(tripData, realPlacesData);
}

  // ─── Prompt Builder ──────────────────────────────────────────────────────────

  formatPlacesForPrompt(realPlacesData) {
    if (!realPlacesData) return '';

    const section = (label, list) => {
      if (!list?.length) return '';
      const lines = list
        .map(p => `  • ${p.name}${p.address ? ' — ' + p.address : ''}${p.openHours ? ' | Hours: ' + p.openHours : ''}${p.cuisine ? ' | Cuisine: ' + p.cuisine : ''}`)
        .join('\n');
      return `\n${label}:\n${lines}`;
    };

    return `
==== REAL PLACES DATA FROM OPENSTREETMAP (USE THESE IN THE ITINERARY) ====
${section('🏛  Tourist Attractions', realPlacesData.touristAttractions)}
${section('🏨  Hotels & Stays', realPlacesData.hotels)}
${section('🍽  Restaurants', realPlacesData.restaurants)}
${section('🖼  Museums & Galleries', realPlacesData.museums)}
${section('🌳  Parks & Gardens', realPlacesData.parks)}
${section('☕  Cafes', realPlacesData.cafes)}
${section('⛩  Places of Worship', realPlacesData.temples)}
${section('🛍  Shopping', realPlacesData.shoppingMalls)}
==========================================================================`;
  }

createDetailedPrompt(tripData, realPlacesData) {
  const { days, destination, source, members, budget, startDate, endDate, preferences } = tripData;
  const dailyBudget = Math.round(budget / days);
  const priceRange = this.getPriceRange(dailyBudget);

  // Build real places block if OSM data came through
  let realPlacesBlock = '';
  if (realPlacesData) {
    const fmt = (list, label) => {
      if (!list?.length) return '';
      const items = list
        .filter(p => p.name && p.name !== 'Unnamed Place')
        .map(p => `  • ${p.name}${p.address ? ' (' + p.address + ')' : ''}`)
        .join('\n');
      return items ? `\n${label}:\n${items}` : '';
    };
    const block = [
      fmt(realPlacesData.touristAttractions, '🏛 Attractions'),
      fmt(realPlacesData.hotels,             '🏨 Hotels'),
      fmt(realPlacesData.restaurants,        '🍽 Restaurants'),
      fmt(realPlacesData.museums,            '🖼 Museums'),
      fmt(realPlacesData.parks,              '🌳 Parks'),
      fmt(realPlacesData.cafes,              '☕ Cafes'),
      fmt(realPlacesData.temples,            '⛩ Temples & Worship'),
      fmt(realPlacesData.shoppingMalls,      '🛍 Shopping')
    ].filter(Boolean).join('');

    if (block) {
      realPlacesBlock = `\nREAL PLACES FOUND NEAR ${destination.toUpperCase()} (prioritize using these):\n${block}\n`;
    }
  }

  return `You are an expert travel guide who knows ${destination} extremely well. 
Plan a detailed ${days}-day trip from ${source} to ${destination}.

TRIP DETAILS:
- Travelers: ${members} people
- Budget: $${budget} total (~$${dailyBudget}/day)
- Dates: ${startDate} to ${endDate}
- Duration: ${days} days
${preferences ? `- Special preferences: ${preferences}` : ''}
${realPlacesBlock}

STRICT RULES — VERY IMPORTANT:
1. NEVER write generic descriptions like "visit the main city landmark" or "explore the city center" or "orientation walk".
2. ALWAYS use SPECIFIC real place names that exist in ${destination}. For example:
   - Instead of "visit a famous mosque" → write "Visit Jama Masjid, one of India's largest mosques built in 1656"
   - Instead of "lunch at a local restaurant" → write "Lunch at Karim's near Jama Masjid, famous for Mughlai cuisine since 1913"
   - Instead of "visit a market" → write "Explore Chandni Chowk market, the oldest and busiest market in Old Delhi"
3. Use your deep knowledge of ${destination} to name:
   - Specific famous landmarks with historical context
   - Specific well-known restaurants or food streets with their specialty
   - Specific neighborhoods and what makes them unique
   - Specific museums, parks, temples, forts, palaces by their real names
4. Each activity title must be the REAL NAME of the place (e.g. "Red Fort", "India Gate", "Humayun's Tomb")
5. Each day must cover a DIFFERENT area/neighborhood of ${destination}
6. Day themes must be meaningful (e.g. "Old Delhi Heritage Trail", "Mughal Monuments Day", "Modern Delhi & Shopping")
7. For hotels: name real well-known hotels in ${destination} appropriate for $${dailyBudget}/day budget
8. For nearby places: list 3 real specific places near that day's area with their actual names

Return ONLY a raw valid JSON object — no markdown, no backticks, no text outside the JSON:

{
  "days": [
    {
      "day": 1,
      "date": "${startDate}",
      "theme": "Arrival & Old Delhi Heritage Trail",
      "area": "Old Delhi",
      "activities": [
        {
          "time": "11:00 AM",
          "title": "Red Fort (Lal Qila)",
          "description": "Explore the UNESCO World Heritage Red Fort, the main residence of Mughal emperors for nearly 200 years. Walk through Lahori Gate, Diwan-i-Aam and the royal chambers. Allow at least 2 hours to fully explore.",
          "location": "Netaji Subhash Marg, Lal Qila, Chandni Chowk, Old Delhi",
          "category": "culture",
          "estimatedCost": "$5 per person",
          "duration": "2 hours",
          "tips": "Visit early morning to avoid crowds. The light and sound show in the evening is spectacular."
        },
        {
          "time": "01:30 PM",
          "title": "Lunch at Karim's",
          "description": "Iconic Mughlai restaurant established in 1913, just 2 minutes from Jama Masjid. Famous for mutton burra, seekh kebabs and nihari. A must-eat Delhi experience that has served royalty.",
          "location": "16, Jama Masjid, Gali Kababian, Old Delhi",
          "category": "dining",
          "estimatedCost": "$8 per person",
          "duration": "1 hour",
          "tips": "Order the mutton burra and shahi tukda for dessert. Very busy on weekends."
        }
      ],
      "hotelSuggestion": {
        "name": "The Imperial New Delhi",
        "address": "Janpath, New Delhi, 110001",
        "priceRange": "${priceRange}",
        "rating": 4.7,
        "highlight": "Heritage luxury hotel built in 1931, walking distance from Connaught Place"
      },
      "nearbyPlaces": [
        {
          "name": "Jama Masjid",
          "type": "temple",
          "description": "India's largest mosque built by Shah Jahan in 1656, can hold 25,000 worshippers. Climb the minaret for a panoramic view of Old Delhi.",
          "distance": "0.3 km from Red Fort",
          "openHours": "7:00 AM - 12:00 PM, 1:30 PM - 6:30 PM",
          "mustTry": "Climb the south minaret for a stunning view of Old Delhi rooftops"
        },
        {
          "name": "Chandni Chowk",
          "type": "market",
          "description": "One of the oldest and busiest markets in India, dating back to the 17th century. Famous for spices, textiles, jewelry and street food.",
          "distance": "0.2 km from Red Fort",
          "openHours": "9:00 AM - 8:00 PM (closed Sundays)",
          "mustTry": "Paranthe Wali Gali for stuffed parathas, Gali Siyan Ram for dry fruits"
        }
      ],
      "notes": "Start with Old Delhi to experience the historic Mughal heart of the city. Wear comfortable shoes as the lanes are narrow.",
      "estimatedDailySpend": "$${dailyBudget}"
    }
  ],
  "summary": {
    "totalEstimatedCost": "$${Math.round(budget * 0.85)}",
    "mustEatFoods": ["Butter Chicken at Moti Mahal", "Chole Bhature at Sita Ram Diwan Chand", "Paranthe at Paranthe Wali Gali", "Kebabs at Karim's"],
    "transportationTips": "Use Delhi Metro for most attractions — it's cheap, fast and air-conditioned. Download the Delhi Metro app. Use Ola/Uber for late nights.",
    "bestTimeToVisitAttractions": "Reach monuments by 9 AM before tour groups arrive. Markets are best on weekday mornings.",
    "packingSuggestions": "Light cotton clothes for summer heat, comfortable walking shoes, sunscreen, reusable water bottle. Carry a light shawl for mosques.",
    "localCustomsTips": "Remove shoes before entering mosques and temples. Dress modestly at religious sites. Bargain respectfully in markets — start at 40% of asking price."
  }
}

Generate ALL ${days} days. Every activity MUST have a real specific place name in ${destination}. No generic descriptions.`;
}

  // ─── Response Parsing ─────────────────────────────────────────────────────

  parseResponse(text, tripData, realPlacesData) {
  let cleaned = text.trim().replace(/```json/gi, '').replace(/```/g, '').trim();

  const start = cleaned.indexOf('{');
  if (start === -1) throw new Error('No JSON found');
  cleaned = cleaned.substring(start);

  // Try full parse first
  try {
    const parsed = JSON.parse(cleaned);
    if (parsed.days && Array.isArray(parsed.days)) {
      console.log('✅ Full JSON parse successful, days:', parsed.days.length);
      return this.validateAndEnrich(parsed, tripData, realPlacesData);
    }
  } catch (e) {
    console.warn('⚠️ Full parse failed, trying partial recovery...');
  }

  // Partial recovery — salvage completed days even if JSON is cut off
  try {
    const days = [];
    let searchPos = 0;

    while (searchPos < cleaned.length) {
      const dayStart = cleaned.indexOf('"day"', searchPos);
      if (dayStart === -1) break;

      // Find the opening brace of this day object
      let bracePos = dayStart;
      while (bracePos > 0 && cleaned[bracePos] !== '{') bracePos--;

      // Find matching closing brace
      let depth = 0;
      let endPos = -1;
      for (let i = bracePos; i < cleaned.length; i++) {
        if (cleaned[i] === '{') depth++;
        if (cleaned[i] === '}') {
          depth--;
          if (depth === 0) { endPos = i; break; }
        }
      }

      if (endPos === -1) {
        console.warn('⚠️ Day object not closed — JSON was cut off here');
        break;
      }

      try {
        const dayObj = JSON.parse(cleaned.substring(bracePos, endPos + 1));
        if (dayObj.day && dayObj.activities) {
          days.push(dayObj);
          console.log(`✅ Recovered day ${dayObj.day}: ${dayObj.theme || 'no theme'}`);
        }
      } catch (e) {
        // skip malformed day
      }

      searchPos = endPos + 1;
    }

    if (days.length > 0) {
      console.log(`✅ Partial recovery: ${days.length}/${tripData.days} days recovered`);
      return this.validateAndEnrich({ days, summary: null }, tripData, realPlacesData);
    }

    throw new Error('No days recovered');
  } catch (err) {
    throw new Error('Parse completely failed: ' + err.message);
  }
}

  validateAndEnrich(parsed, tripData, realPlacesData) {
    while (parsed.days.length < tripData.days) {
      parsed.days.push(this.createFallbackDay(parsed.days.length + 1, tripData, realPlacesData));
    }

    parsed.days = parsed.days.slice(0, tripData.days).map((day, i) => ({
      day: i + 1,
      date: day.date || this.getDate(tripData.startDate, i),
      theme: day.theme || `Day ${i + 1} in ${tripData.destination}`,
      area: day.area || tripData.destination,
      activities: this.sanitizeActivities(day.activities, i + 1, tripData),
      hotelSuggestion: this.sanitizeHotel(day.hotelSuggestion, tripData, realPlacesData),
      nearbyPlaces: this.sanitizeNearbyPlaces(day.nearbyPlaces, i + 1, tripData, realPlacesData),
      notes: day.notes || `Enjoy day ${i + 1} in ${tripData.destination}!`,
      estimatedDailySpend: day.estimatedDailySpend || `$${Math.round(tripData.budget / tripData.days)}`
    }));

    if (!parsed.summary) {
      parsed.summary = this.defaultSummary(tripData);
    }

    return parsed;
  }

  // ─── Sanitizers ───────────────────────────────────────────────────────────

  sanitizeActivities(activities, dayNum, tripData) {
    if (!Array.isArray(activities) || !activities.length) {
      return this.generateFallbackActivities(dayNum, tripData);
    }
    return activities.map((act, i) => ({
      time: act.time || this.getActivityTime(i),
      title: act.title || act.description?.split('.')[0] || `Activity ${i + 1}`,
      description: act.description || `Explore ${tripData.destination}`,
      location: act.location || tripData.destination,
      category: act.category || 'sightseeing',
      estimatedCost: act.estimatedCost || 'Varies',
      duration: act.duration || '1-2 hours',
      tips: act.tips || ''
    }));
  }

  sanitizeHotel(hotel, tripData, realPlacesData) {
    const priceRange = this.getPriceRange(tripData.budget / tripData.days);
    const realHotel = realPlacesData?.hotels?.[0];

    if (!hotel?.name) {
      return {
        name: realHotel?.name || `${tripData.destination} Hotel`,
        address: realHotel?.address || tripData.destination,
        priceRange,
        rating: 4.0,
        highlight: 'Centrally located with good access to attractions',
        osmId: realHotel?.placeId || null
      };
    }

    return {
      name: hotel.name,
      address: hotel.address || tripData.destination,
      priceRange: hotel.priceRange || priceRange,
      rating: typeof hotel.rating === 'number' ? hotel.rating : 4.0,
      highlight: hotel.highlight || 'Great location',
      osmId: hotel.osmId || null
    };
  }

  sanitizeNearbyPlaces(nearbyPlaces, dayNum, tripData, realPlacesData) {
    if (Array.isArray(nearbyPlaces) && nearbyPlaces.length > 0) {
      return nearbyPlaces.map(p => ({
        name: p.name || 'Nearby Place',
        type: p.type || 'attraction',
        description: p.description || 'Worth a visit',
        distance: p.distance || '1 km',
        openHours: p.openHours || 'Check locally',
        mustTry: p.mustTry || ''
      }));
    }

    // Fallback: rotate real OSM places across days
    const pool = [
      ...(realPlacesData?.touristAttractions || []),
      ...(realPlacesData?.parks || []),
      ...(realPlacesData?.museums || []),
      ...(realPlacesData?.temples || [])
    ];

    const offset = (dayNum - 1) * 3;
    return pool.slice(offset, offset + 3).map(p => ({
      name: p.name,
      type: p.type || 'attraction',
      description: p.address || `Real place in ${tripData.destination}`,
      distance: 'Nearby',
      openHours: p.openHours || 'Check locally',
      mustTry: ''
    }));
  }

  // ─── Fallbacks ────────────────────────────────────────────────────────────

  generateFallbackActivities(dayNum, tripData) {
    const dest = tripData.destination;
    const times = ['09:00 AM', '11:30 AM', '01:30 PM', '04:00 PM', '07:00 PM'];
    const isFirst = dayNum === 1;
    const isLast = dayNum === tripData.days;

    const descs = isFirst
      ? [`Arrive in ${dest} and check into hotel`, `Orientation walk around city center`, `Lunch at a popular local spot`, `Visit the main city landmark`, `Welcome dinner at a local restaurant`]
      : isLast
      ? [`Morning visit to top attraction`, `Last-minute souvenir shopping`, `Farewell lunch`, `Check out of hotel`, `Head to airport / departure`]
      : [`Morning visit to local landmark`, `Explore a local neighborhood`, `Lunch at a recommended eatery`, `Museum or cultural site visit`, `Evening entertainment or night market`];

    return descs.map((desc, i) => ({
      time: times[i],
      title: desc.split(' ').slice(0, 5).join(' '),
      description: desc,
      location: dest,
      category: 'sightseeing',
      estimatedCost: 'Varies',
      duration: '1-2 hours',
      tips: ''
    }));
  }

  createFallbackDay(dayNum, tripData, realPlacesData) {
    return {
      day: dayNum,
      date: this.getDate(tripData.startDate, dayNum - 1),
      theme: `Day ${dayNum} Exploration`,
      area: tripData.destination,
      activities: this.generateFallbackActivities(dayNum, tripData),
      hotelSuggestion: this.sanitizeHotel(null, tripData, realPlacesData),
      nearbyPlaces: this.sanitizeNearbyPlaces(null, dayNum, tripData, realPlacesData),
      notes: `Day ${dayNum}: Discover more of ${tripData.destination}`,
      estimatedDailySpend: `$${Math.round(tripData.budget / tripData.days)}`
    };
  }

  createFallbackItinerary(tripData, realPlacesData) {
    return {
      days: Array.from({ length: tripData.days }, (_, i) =>
        this.createFallbackDay(i + 1, tripData, realPlacesData)
      ),
      summary: this.defaultSummary(tripData)
    };
  }

  defaultSummary(tripData) {
    return {
      totalEstimatedCost: `$${Math.round(tripData.budget * 0.85)}`,
      mustEatFoods: ['Local specialty', 'Street food', 'Regional dish'],
      transportationTips: `Use public transport and local taxis in ${tripData.destination}`,
      bestTimeToVisitAttractions: 'Visit early morning to avoid crowds',
      packingSuggestions: 'Comfortable shoes, camera, weather-appropriate clothing',
      localCustomsTips: `Respect local customs and dress codes in ${tripData.destination}`
    };
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  getPriceRange(dailyBudget) {
    if (dailyBudget > 300) return '$$$$';
    if (dailyBudget > 150) return '$$$';
    if (dailyBudget > 80) return '$$';
    return '$';
  }

  getActivityTime(index) {
    return ['09:00 AM', '11:00 AM', '01:30 PM', '04:00 PM', '07:00 PM'][index] || '12:00 PM';
  }

  getDate(startDate, offset) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + offset);
    return d.toISOString().split('T')[0];
  }
}

module.exports = GeminiAI;