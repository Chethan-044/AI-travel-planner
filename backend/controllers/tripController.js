const Trip = require('../models/Trip');
const Itinerary = require('../models/Itinerary');
const GeminiAI = require('../utils/geminiAI');
const GeocodingService = require('../utils/geocoding');
const { validationResult } = require('express-validator');

// Helper function to ensure nearbyPlaces is properly formatted
function ensureNearbyPlacesArray(nearbyPlaces) {
  if (!nearbyPlaces) return [];
  
  // If it's already an array, return it
  if (Array.isArray(nearbyPlaces)) {
    return nearbyPlaces.map(place => {
      if (typeof place === 'string') {
        return {
          name: place,
          type: 'place',
          description: 'Nearby place to visit',
          distance: '1 km'
        };
      }
      if (typeof place === 'object' && place !== null) {
        return {
          name: place.name || 'Place',
          type: place.type || 'attraction',
          description: place.description || 'Nearby attraction',
          distance: place.distance || '1 km'
        };
      }
      return {
        name: 'Place',
        type: 'attraction',
        description: 'Nearby place to visit',
        distance: '1 km'
      };
    });
  }
  
  // If it's a string that looks like an array, try to parse it
  if (typeof nearbyPlaces === 'string') {
    try {
      // Remove any weird formatting
      const cleaned = nearbyPlaces.replace(/\\n/g, '').replace(/\\'/g, "'").trim();
      // Try to parse as JSON
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch (e) {
      console.log('Could not parse nearbyPlaces string as JSON:', e.message);
      // If it looks like an array string but not JSON, try to extract
      if (nearbyPlaces.includes('[') && nearbyPlaces.includes(']')) {
        // Extract content between brackets
        const match = nearbyPlaces.match(/\[(.*?)\]/s);
        if (match) {
          const content = match[1];
          // Simple parsing for array-like strings
          const items = content.split('},').map(item => {
            const nameMatch = item.match(/name:\s*['"](.*?)['"]/);
            const typeMatch = item.match(/type:\s*['"](.*?)['"]/);
            const descMatch = item.match(/description:\s*['"](.*?)['"]/);
            const distMatch = item.match(/distance:\s*['"](.*?)['"]/);
            
            return {
              name: nameMatch ? nameMatch[1] : 'Place',
              type: typeMatch ? typeMatch[1] : 'attraction',
              description: descMatch ? descMatch[1] : 'Nearby place',
              distance: distMatch ? distMatch[1] : '1 km'
            };
          });
          return items.filter(item => item.name);
        }
      }
    }
  }
  
  // Default to empty array
  return [];
}

exports.createTrip = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      source,
      destination,
      startDate,
      endDate,
      days,
      budget,
      members,
      preferences
    } = req.body;

    // Initialize services
    const geocodingService = new GeocodingService(process.env.OPENCAGE_API_KEY);
    const geminiAI = new GeminiAI(process.env.GEMINI_API_KEY);

    // Get coordinates for source and destination
    const coordinates = await geocodingService.getRouteCoordinates(source, destination);

    // Create trip
    const trip = new Trip({
      user: req.user._id,
      source,
      destination,
      startDate,
      endDate,
      days,
      budget,
      members,
      preferences: preferences || '',
      sourceCoords: {
        lat: coordinates.source.lat,
        lng: coordinates.source.lng
      },
      destinationCoords: {
        lat: coordinates.destination.lat,
        lng: coordinates.destination.lng
      }
    });

    await trip.save();
    console.log('✅ Trip saved with ID:', trip._id);

    // Generate itinerary using AI
    console.log('Generating AI itinerary...');
    let itineraryData;
    
    try {
      itineraryData = await geminiAI.generateItinerary({
        source,
        destination,
        startDate,
        endDate,
        days,
        budget,
        members,
        preferences: preferences || ''
      });
      console.log('✅ AI itinerary generated successfully');
    } catch (aiError) {
      console.error('❌ AI itinerary generation error:', aiError.message);
      // Use fallback if AI fails
      itineraryData = geminiAI.createFallbackItinerary({
        source,
        destination,
        startDate,
        endDate,
        days,
        budget,
        members,
        preferences: preferences || ''
      });
      console.log('✅ Using fallback itinerary');
    }

    // Validate and clean itinerary data BEFORE saving
    console.log('Validating and cleaning itinerary data...');
    
    if (!itineraryData.days || !Array.isArray(itineraryData.days)) {
      console.error('❌ Invalid itinerary data: days array missing');
      itineraryData.days = [];
    }

    // Ensure we have the right number of days
    if (itineraryData.days.length < days) {
      console.log(`⚠️ Adding missing days (have ${itineraryData.days.length}, need ${days})`);
      while (itineraryData.days.length < days) {
        const lastDay = itineraryData.days[itineraryData.days.length - 1] || {
          activities: [],
          hotelSuggestion: {
            name: `${destination} Hotel`,
            address: 'Address to be determined',
            priceRange: '$$',
            rating: 4.0
          },
          nearbyPlaces: [],
          notes: `Day ${itineraryData.days.length + 1}`
        };
        
        const newDay = {
          ...JSON.parse(JSON.stringify(lastDay)), // Deep clone
          day: itineraryData.days.length + 1,
          date: new Date(new Date(startDate).setDate(new Date(startDate).getDate() + itineraryData.days.length))
            .toISOString().split('T')[0]
        };
        itineraryData.days.push(newDay);
      }
    }

    // Clean each day's data
    itineraryData.days.forEach((day, index) => {
      // Ensure day number is correct
      day.day = index + 1;
      
      // Ensure date is set
      if (!day.date) {
        const dayDate = new Date(startDate);
        dayDate.setDate(dayDate.getDate() + index);
        day.date = dayDate.toISOString().split('T')[0];
      }
      
      // Ensure activities is an array
      if (!Array.isArray(day.activities)) {
        console.log(`Day ${day.day}: activities not an array, setting to empty`);
        day.activities = [];
      }
      
      // Clean activities - ensure each is an object
      day.activities = day.activities.map((activity, actIndex) => {
        if (typeof activity === 'string') {
          return {
            time: actIndex === 0 ? '09:00 AM' : 
                  actIndex === 1 ? '11:00 AM' : 
                  actIndex === 2 ? '01:00 PM' : 
                  actIndex === 3 ? '03:00 PM' : '07:00 PM',
            description: activity,
            location: destination
          };
        }
        if (typeof activity === 'object' && activity !== null) {
          return {
            time: activity.time || (actIndex === 0 ? '09:00 AM' : 
                   actIndex === 1 ? '11:00 AM' : 
                   actIndex === 2 ? '01:00 PM' : 
                   actIndex === 3 ? '03:00 PM' : '07:00 PM'),
            description: activity.description || `Activity ${actIndex + 1}`,
            location: activity.location || destination
          };
        }
        return {
          time: actIndex === 0 ? '09:00 AM' : 
                actIndex === 1 ? '11:00 AM' : 
                actIndex === 2 ? '01:00 PM' : 
                actIndex === 3 ? '03:00 PM' : '07:00 PM',
          description: `Activity ${actIndex + 1}`,
          location: destination
        };
      });
      
      // Ensure hotelSuggestion exists and is an object
      if (!day.hotelSuggestion || typeof day.hotelSuggestion !== 'object') {
        console.log(`Day ${day.day}: hotelSuggestion missing or invalid, creating default`);
        day.hotelSuggestion = {
          name: `${destination} Hotel`,
          address: 'Address to be determined',
          priceRange: budget > 2000 ? '$$$' : budget > 1000 ? '$$' : '$',
          rating: 4.0
        };
      }
      
      // Ensure hotelSuggestion has all required fields
      day.hotelSuggestion = {
        name: day.hotelSuggestion.name || `${destination} Hotel`,
        address: day.hotelSuggestion.address || 'Address to be determined',
        priceRange: day.hotelSuggestion.priceRange || '$$',
        rating: typeof day.hotelSuggestion.rating === 'number' ? day.hotelSuggestion.rating : 4.0
      };
      
      // FIXED: Use the helper function to ensure nearbyPlaces is an array
      day.nearbyPlaces = ensureNearbyPlacesArray(day.nearbyPlaces);
      
      // Ensure notes exists
      if (!day.notes) {
        day.notes = `Day ${day.day}: Enjoy your time in ${destination}!`;
      }
    });
    
    console.log('✅ Itinerary data cleaned and validated');

    // Save itinerary to database
    console.log('Saving itinerary to database...');
    const itineraryPromises = itineraryData.days.map(dayData => {
      // Final validation before saving
      const itineraryDataToSave = {
        trip: trip._id,
        day: dayData.day,
        date: dayData.date,
        activities: dayData.activities,
        hotelSuggestion: dayData.hotelSuggestion,
        nearbyPlaces: dayData.nearbyPlaces,
        notes: dayData.notes
      };
      
      // Log what we're saving for debugging
      console.log(`Saving day ${dayData.day}:`, {
        activitiesCount: itineraryDataToSave.activities.length,
        nearbyPlacesCount: itineraryDataToSave.nearbyPlaces.length,
        nearbyPlacesType: Array.isArray(itineraryDataToSave.nearbyPlaces) ? 'array' : typeof itineraryDataToSave.nearbyPlaces
      });
      
      const itinerary = new Itinerary(itineraryDataToSave);
      return itinerary.save();
    });

    await Promise.all(itineraryPromises);
    console.log('✅ Itinerary saved successfully');

    // Ensure summary exists
    if (!itineraryData.summary) {
      itineraryData.summary = {
        totalEstimatedCost: `$${budget}`,
        transportationTips: 'Use public transportation for convenience',
        packingSuggestions: 'Pack according to weather and planned activities'
      };
    }

    // Get complete trip with itinerary
    const completeTrip = await Trip.findById(trip._id);
    const itinerary = await Itinerary.find({ trip: trip._id }).sort('day');

    console.log('✅ Trip creation complete!');
    res.status(201).json({
      message: 'Trip created successfully',
      trip: completeTrip,
      itinerary,
      summary: itineraryData.summary
    });

  } catch (error) {
    console.error('❌ Create Trip Error:', error);
    
    // Provide more specific error messages
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation Error', 
        message: error.message,
        details: error.errors 
      });
    }
    
    if (error.name === 'CastError') {
      console.error('CastError details:', {
        path: error.path,
        value: error.value,
        kind: error.kind
      });
      return res.status(400).json({ 
        error: 'Data Type Error', 
        message: `Invalid data format for field: ${error.path}`,
        field: error.path 
      });
    }
    
    res.status(500).json({ 
      error: 'Failed to create trip',
      message: error.message || 'Internal server error',
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

exports.getUserTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ user: req.user._id })
      .sort('-createdAt')
      .populate('user', 'name email');

    res.json({ trips });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getTripDetails = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    // Check if user owns the trip
    if (trip.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const itinerary = await Itinerary.find({ trip: trip._id }).sort('day');

    res.json({
      trip,
      itinerary
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.deleteTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    // Check if user owns the trip
    if (trip.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Delete associated itineraries
    await Itinerary.deleteMany({ trip: trip._id });
    
    // Delete trip
    await trip.deleteOne();

    res.json({ message: 'Trip deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};