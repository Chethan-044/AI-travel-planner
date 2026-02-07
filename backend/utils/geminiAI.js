const axios = require('axios');

class GeminiAI {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseURL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-001:generateContent';
  }

  async generateItinerary(tripData) {
    try {
      console.log('Generating unique daily itinerary with Gemini AI...');
      
      const prompt = this.createDetailedPrompt(tripData);
      console.log('Prompt length:', prompt.length, 'characters');
      
      const response = await axios.post(
        `${this.baseURL}?key=${this.apiKey}`,
        {
          contents: [{
            role: "user",
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            temperature: 0.8, // Increased for more variety
            maxOutputTokens: 4096, // Increased for more content
          }
        },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 30000
        }
      );

      if (!response.data.candidates || response.data.candidates.length === 0) {
        throw new Error('No response from AI');
      }

      const itineraryText = response.data.candidates[0].content.parts[0].text;
      console.log('AI Response length:', itineraryText.length);
      
      // Try to parse
      try {
        const parsed = this.parseResponse(itineraryText, tripData);
        console.log('✅ AI itinerary parsed successfully');
        return parsed;
      } catch (parseError) {
        console.log('Parse failed, using fallback:', parseError.message);
        return this.createFallbackItinerary(tripData);
      }
      
    } catch (error) {
      console.error('Gemini API Error:', error.message);
      return this.createFallbackItinerary(tripData);
    }
  }

  createDetailedPrompt(tripData) {
    const days = tripData.days;
    const destination = tripData.destination;
    const source = tripData.source;
    
    return `Create a detailed ${days}-day travel itinerary from ${source} to ${destination}.

TRAVEL DETAILS:
- Travelers: ${tripData.members} people
- Total Budget: $${tripData.budget}
- Dates: ${tripData.startDate} to ${tripData.endDate}
${tripData.preferences ? `- Preferences: ${tripData.preferences}` : ''}

CRITICAL REQUIREMENTS:
1. Each day MUST be unique and different from other days
2. Activities should progress logically (arrival → exploration → departure)
3. Include a mix of cultural, historical, and leisure activities
4. Suggest different restaurants or food experiences each day
5. Nearby places should be different for each day

ITINERARY STRUCTURE:
For EACH of the ${days} days, provide:
1. Day number and date
2. 4-5 timed activities with descriptions and locations
3. Hotel suggestion (can be same hotel for all days)
4. 2-3 unique nearby places to visit that day
5. Notes specific to that day

EXAMPLE FOR DAY 1:
{
  "day": 1,
  "date": "${tripData.startDate}",
  "activities": [
    {"time": "09:00 AM", "description": "Arrival and hotel check-in", "location": "Airport/Hotel"},
    {"time": "11:00 AM", "description": "Visit [Famous Landmark 1]", "location": "[Landmark Location]"},
    {"time": "01:30 PM", "description": "Lunch at [Local Restaurant 1]", "location": "[Restaurant Area]"},
    {"time": "03:30 PM", "description": "Explore [Neighborhood 1]", "location": "[Neighborhood Name]"},
    {"time": "07:00 PM", "description": "Welcome dinner at [Restaurant 2]", "location": "[Restaurant Location]"}
  ],
  "hotelSuggestion": {
    "name": "[Hotel Name]",
    "address": "[Hotel Address]",
    "priceRange": "${this.getPriceRange(tripData.budget / tripData.days)}",
    "rating": 4.0
  },
  "nearbyPlaces": [
    {"name": "[Unique Place 1]", "type": "attraction", "description": "[Description]", "distance": "0.5 km"},
    {"name": "[Unique Place 2]", "type": "park", "description": "[Description]", "distance": "0.8 km"}
  ],
  "notes": "Arrival day - settle in and start exploring gently"
}

EXAMPLE FOR DAY ${days} (Last Day):
{
  "day": ${days},
  "date": "${tripData.endDate}",
  "activities": [
    {"time": "09:00 AM", "description": "Visit [Final Attraction]", "location": "[Attraction Location]"},
    {"time": "12:00 PM", "description": "Farewell lunch", "location": "[Special Restaurant]"},
    {"time": "02:00 PM", "description": "Last-minute shopping", "location": "[Shopping Area]"},
    {"time": "04:00 PM", "description": "Prepare for departure", "location": "Hotel"},
    {"time": "06:00 PM", "description": "Departure to airport", "location": "Airport"}
  ],
  "hotelSuggestion": {
    "name": "[Same Hotel Name]",
    "address": "[Hotel Address]",
    "priceRange": "${this.getPriceRange(tripData.budget / tripData.days)}",
    "rating": 4.0
  },
  "nearbyPlaces": [
    {"name": "[Different Place 1]", "type": "museum", "description": "[Description]", "distance": "1.0 km"},
    {"name": "[Different Place 2]", "type": "garden", "description": "[Description]", "distance": "1.5 km"}
  ],
  "notes": "Final day - enjoy last experiences before departure"
}

Return ONLY a valid JSON object with this structure:
{
  "days": [array of ${days} unique day objects],
  "summary": {
    "totalEstimatedCost": "$${(tripData.budget * 0.7).toFixed(0)}",
    "transportationTips": "Practical transportation advice",
    "packingSuggestions": "What to pack for this trip"
  }
}

IMPORTANT: Make each day's activities, nearby places, and notes UNIQUE and appropriate for that specific day of the trip.`;
  }

  getPriceRange(dailyBudget) {
    if (dailyBudget > 300) return "$$$$";
    if (dailyBudget > 150) return "$$$";
    if (dailyBudget > 80) return "$$";
    return "$";
  }

  parseResponse(text, tripData) {
    try {
      // Clean the text
      let cleaned = text.trim();
      
      // Remove markdown
      cleaned = cleaned.replace(/```json/g, '');
      cleaned = cleaned.replace(/```/g, '');
      
      // Find JSON
      const start = cleaned.indexOf('{');
      const end = cleaned.lastIndexOf('}') + 1;
      
      if (start === -1 || end === 0) {
        throw new Error('No JSON found');
      }
      
      const jsonText = cleaned.substring(start, end);
      const parsed = JSON.parse(jsonText);
      
      // Validate
      if (!parsed.days || !Array.isArray(parsed.days)) {
        throw new Error('Invalid structure');
      }
      
      return this.validateItinerary(parsed, tripData);
      
    } catch (error) {
      throw new Error('Parse failed: ' + error.message);
    }
  }

  validateItinerary(parsed, tripData) {
    // Ensure days array exists
    if (!parsed.days || !Array.isArray(parsed.days)) {
      parsed.days = [];
    }
    
    // Ensure we have enough days
    while (parsed.days.length < tripData.days) {
      const dayNum = parsed.days.length + 1;
      parsed.days.push(this.createUniqueDay(dayNum, tripData, parsed.days));
    }
    
    // Clean and ensure uniqueness for each day
    parsed.days = parsed.days.slice(0, tripData.days).map((day, index) => {
      const dayNum = index + 1;
      
      return {
        day: dayNum,
        date: day.date || this.getDate(tripData.startDate, index),
        activities: this.ensureUniqueActivities(day.activities, dayNum, tripData),
        hotelSuggestion: this.ensureHotelObject(day.hotelSuggestion, tripData, dayNum),
        nearbyPlaces: this.ensureUniqueNearbyPlaces(day.nearbyPlaces, dayNum),
        notes: day.notes || this.generateDayNotes(dayNum, tripData)
      };
    });
    
    // Ensure summary
    if (!parsed.summary) {
      parsed.summary = {
        totalEstimatedCost: `$${tripData.budget}`,
        transportationTips: 'Use a mix of public transport and taxis',
        packingSuggestions: 'Pack layers, comfortable shoes, and local currency'
      };
    }
    
    return parsed;
  }

  ensureUniqueActivities(activities, dayNum, tripData) {
    if (!Array.isArray(activities) || activities.length === 0) {
      // Generate unique activities based on day number
      return this.generateDayActivities(dayNum, tripData);
    }
    
    // Ensure each activity has required fields
    return activities.map((act, index) => ({
      time: act.time || this.getActivityTime(index),
      description: act.description || this.generateActivityDescription(dayNum, index, tripData),
      location: act.location || tripData.destination
    }));
  }

  ensureUniqueNearbyPlaces(nearbyPlaces, dayNum) {
    if (!nearbyPlaces || !Array.isArray(nearbyPlaces) || nearbyPlaces.length === 0) {
      // Generate unique nearby places based on day number
      return this.generateDayNearbyPlaces(dayNum);
    }
    
    return nearbyPlaces.map((place, index) => {
      if (typeof place === 'object' && place !== null) {
        return {
          name: place.name || `Day ${dayNum} Place ${index + 1}`,
          type: place.type || this.getPlaceType(index),
          description: place.description || `Interesting place to visit on day ${dayNum}`,
          distance: place.distance || `${0.3 + (dayNum * 0.2) + (index * 0.1)} km`
        };
      }
      
      if (typeof place === 'string') {
        return {
          name: place,
          type: this.getPlaceType(index),
          description: `Visit this place on day ${dayNum}`,
          distance: `${0.3 + (dayNum * 0.2) + (index * 0.1)} km`
        };
      }
      
      return {
        name: `Day ${dayNum} Attraction ${index + 1}`,
        type: this.getPlaceType(index),
        description: `Local attraction for day ${dayNum}`,
        distance: `${0.3 + (dayNum * 0.2) + (index * 0.1)} km`
      };
    });
  }

  // Helper methods for generating unique content
  generateDayActivities(dayNum, tripData) {
    const isFirstDay = dayNum === 1;
    const isLastDay = dayNum === tripData.days;
    const destination = tripData.destination;
    
    const activityTemplates = {
      1: [
        "Arrival and hotel check-in",
        `Initial exploration of ${destination}`,
        `Lunch at a local ${destination} restaurant`,
        "Visit to a major landmark",
        "Welcome dinner experience"
      ],
      2: [
        "Morning visit to historical site",
        "Cultural museum or gallery",
        "Local market exploration",
        "Traditional craft workshop",
        "Evening entertainment show"
      ],
      3: [
        "Nature or park visit",
        "Artisan district tour",
        "Cooking or food tasting class",
        "Architectural highlights tour",
        "Rooftop bar or night views"
      ],
      4: [
        "Day trip to nearby attraction",
        "Photography tour",
        "Wellness or spa experience",
        "Shopping for souvenirs",
        "Fine dining experience"
      ],
      5: [
        "Hidden gems exploration",
        "Local festival or event",
        "Waterfront or river activities",
        "Wine or beverage tasting",
        "Farewell celebration"
      ]
    };
    
    const templateKey = dayNum <= 5 ? dayNum : (dayNum % 5) || 5;
    const baseActivities = activityTemplates[templateKey] || activityTemplates[1];
    
    // Modify based on day position
    if (isFirstDay) {
      baseActivities[0] = `Arrival in ${destination} and hotel check-in`;
      baseActivities[baseActivities.length - 1] = `Welcome dinner in ${destination}`;
    }
    
    if (isLastDay) {
      baseActivities[baseActivities.length - 2] = "Last-minute souvenir shopping";
      baseActivities[baseActivities.length - 1] = `Departure from ${destination}`;
    }
    
    return baseActivities.map((desc, index) => ({
      time: this.getActivityTime(index),
      description: desc,
      location: destination
    }));
  }

  generateDayNearbyPlaces(dayNum) {
    const placeTypes = ['museum', 'park', 'market', 'garden', 'viewpoint', 'temple', 'gallery', 'cafe', 'shop', 'landmark'];
    const placeNames = [
      'Historic District', 'Cultural Center', 'Local Market', 'City Park', 
      'Art Gallery', 'Observation Deck', 'Botanical Garden', 'Shopping Street',
      'Food Court', 'Waterfront Area', 'Old Town', 'Modern Complex'
    ];
    
    const places = [];
    for (let i = 0; i < 3; i++) {
      const typeIndex = (dayNum + i) % placeTypes.length;
      const nameIndex = (dayNum * 2 + i) % placeNames.length;
      
      places.push({
        name: `Day ${dayNum} ${placeNames[nameIndex]}`,
        type: placeTypes[typeIndex],
        description: `Perfect for day ${dayNum} exploration`,
        distance: `${0.5 + (dayNum * 0.3) + (i * 0.2)} km`
      });
    }
    
    return places;
  }

  getActivityTime(index) {
    const times = ['09:00 AM', '11:00 AM', '01:30 PM', '03:30 PM', '07:00 PM'];
    return times[index] || '12:00 PM';
  }

  getPlaceType(index) {
    const types = ['museum', 'park', 'market', 'attraction', 'landmark'];
    return types[index % types.length];
  }

  generateActivityDescription(dayNum, activityIndex, tripData) {
    const verbs = ['Visit', 'Explore', 'Discover', 'Experience', 'Enjoy', 'Tour', 'See'];
    const nouns = ['landmarks', 'local culture', 'hidden gems', 'famous sites', 'traditional arts', 'local cuisine'];
    
    const verb = verbs[(dayNum + activityIndex) % verbs.length];
    const noun = nouns[(dayNum * 2 + activityIndex) % nouns.length];
    
    return `${verb} ${noun} in ${tripData.destination}`;
  }

  generateDayNotes(dayNum, tripData) {
    const notes = [
      `Day ${dayNum}: Start your adventure in ${tripData.destination}!`,
      `Day ${dayNum}: Dive deeper into the culture of ${tripData.destination}`,
      `Day ${dayNum}: Explore more hidden treasures of ${tripData.destination}`,
      `Day ${dayNum}: Experience the unique flavors of ${tripData.destination}`,
      `Day ${dayNum}: Discover the heart of ${tripData.destination}`
    ];
    
    const noteIndex = (dayNum - 1) % notes.length;
    return notes[noteIndex];
  }

  createUniqueDay(dayNum, tripData, existingDays = []) {
    return {
      day: dayNum,
      date: this.getDate(tripData.startDate, dayNum - 1),
      activities: this.generateDayActivities(dayNum, tripData),
      hotelSuggestion: this.ensureHotelObject(null, tripData, dayNum),
      nearbyPlaces: this.generateDayNearbyPlaces(dayNum),
      notes: this.generateDayNotes(dayNum, tripData)
    };
  }

  ensureHotelObject(hotel, tripData, dayNum) {
    const hotelNames = [
      `${tripData.destination} Grand Hotel`,
      `${tripData.destination} Palace`,
      `${tripData.destination} Boutique Hotel`,
      `${tripData.destination} View Hotel`,
      `${tripData.destination} Central Hotel`
    ];
    
    const hotelIndex = dayNum % hotelNames.length;
    
    if (!hotel || typeof hotel !== 'object') {
      return {
        name: hotelNames[hotelIndex],
        address: `${dayNum} Travel Street, ${tripData.destination}`,
        priceRange: this.getPriceRange(tripData.budget / tripData.days),
        rating: 3.8 + (Math.random() * 0.4)
      };
    }
    
    return {
      name: hotel.name || hotelNames[hotelIndex],
      address: hotel.address || `${dayNum} Travel Street, ${tripData.destination}`,
      priceRange: hotel.priceRange || this.getPriceRange(tripData.budget / tripData.days),
      rating: hotel.rating || 3.8 + (Math.random() * 0.4)
    };
  }

  getDate(startDate, offset) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + offset);
    return date.toISOString().split('T')[0];
  }

  createFallbackItinerary(tripData) {
    console.log('Creating unique fallback itinerary...');
    
    const days = [];
    const startDate = new Date(tripData.startDate);
    
    for (let i = 0; i < tripData.days; i++) {
      const dayNum = i + 1;
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      
      days.push(this.createUniqueDay(dayNum, tripData, days));
    }
    
    return {
      days,
      summary: {
        totalEstimatedCost: `$${Math.round(tripData.budget * 0.7)}`,
        transportationTips: 'Mix of walking, public transport, and occasional taxis recommended',
        packingSuggestions: 'Comfortable shoes, weather-appropriate clothing, camera, portable charger'
      }
    };
  }
}

module.exports = GeminiAI;