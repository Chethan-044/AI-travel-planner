const Trip = require('../models/Trip');
const Itinerary = require('../models/Itinerary');
const GeminiAI = require('../utils/geminiAI');
const GeocodingService = require('../utils/geocoding');
const PlacesService = require('../utils/placesService');
const { validationResult } = require('express-validator');

const placesService = new PlacesService();

// Helper function to ensure nearbyPlaces is properly formatted
function ensureNearbyPlacesArray(nearbyPlaces) {
  if (!nearbyPlaces) return [];

  if (Array.isArray(nearbyPlaces)) {
    return nearbyPlaces.map(place => {
      if (typeof place === 'string') {
        return { name: place, type: 'place', description: 'Nearby place to visit', distance: '1 km', openHours: '', mustTry: '' };
      }
      if (typeof place === 'object' && place !== null) {
        return {
          name: place.name || 'Place',
          type: place.type || 'attraction',
          description: place.description || 'Nearby attraction',
          distance: place.distance || '1 km',
          openHours: place.openHours || '',
          mustTry: place.mustTry || ''
        };
      }
      return { name: 'Place', type: 'attraction', description: 'Nearby place to visit', distance: '1 km', openHours: '', mustTry: '' };
    });
  }

  if (typeof nearbyPlaces === 'string') {
    try {
      const cleaned = nearbyPlaces.replace(/\\n/g, '').replace(/\\'/g, "'").trim();
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed)) return parsed;
    } catch (e) {
      console.log('Could not parse nearbyPlaces string as JSON:', e.message);
    }
  }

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

    // Fetch real places from OpenStreetMap (free, no API key)
    console.log('🗺️ Fetching real places from OpenStreetMap for:', destination);
    let realPlacesData = null;
    try {
      realPlacesData = await placesService.fetchDestinationData(destination, budget / days);
      if (realPlacesData) {
        console.log('✅ Real places fetched:', {
          attractions: realPlacesData.touristAttractions?.length || 0,
          hotels: realPlacesData.hotels?.length || 0,
          restaurants: realPlacesData.restaurants?.length || 0
        });
      }
    } catch (placesError) {
      console.warn('⚠️ Could not fetch real places, continuing without:', placesError.message);
    }

    // Generate itinerary using AI (with real places data injected)
    console.log('🤖 Generating AI itinerary...');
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
      }, realPlacesData);
      console.log('✅ AI itinerary generated successfully');
    } catch (aiError) {
      console.error('❌ AI itinerary generation error:', aiError.message);
      itineraryData = geminiAI.createFallbackItinerary({
        source,
        destination,
        startDate,
        endDate,
        days,
        budget,
        members,
        preferences: preferences || ''
      }, realPlacesData);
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
          ...JSON.parse(JSON.stringify(lastDay)),
          day: itineraryData.days.length + 1,
          date: new Date(new Date(startDate).setDate(
            new Date(startDate).getDate() + itineraryData.days.length
          )).toISOString().split('T')[0]
        };
        itineraryData.days.push(newDay);
      }
    }

    // Clean each day's data
    itineraryData.days.forEach((day, index) => {
      day.day = index + 1;

      if (!day.date) {
        const dayDate = new Date(startDate);
        dayDate.setDate(dayDate.getDate() + index);
        day.date = dayDate.toISOString().split('T')[0];
      }

      if (!Array.isArray(day.activities)) {
        day.activities = [];
      }

      day.activities = day.activities.map((activity, actIndex) => {
        const defaultTime = ['09:00 AM', '11:00 AM', '01:00 PM', '03:00 PM', '07:00 PM'][actIndex] || '12:00 PM';
        if (typeof activity === 'string') {
          return { time: defaultTime, title: activity.split(' ').slice(0, 5).join(' '), description: activity, location: destination, category: 'sightseeing', estimatedCost: 'Varies', duration: '1-2 hours', tips: '' };
        }
        if (typeof activity === 'object' && activity !== null) {
          return {
            time: activity.time || defaultTime,
            title: activity.title || activity.description?.split('.')[0] || `Activity ${actIndex + 1}`,
            description: activity.description || `Activity ${actIndex + 1}`,
            location: activity.location || destination,
            category: activity.category || 'sightseeing',
            estimatedCost: activity.estimatedCost || 'Varies',
            duration: activity.duration || '1-2 hours',
            tips: activity.tips || ''
          };
        }
        return { time: defaultTime, title: `Activity ${actIndex + 1}`, description: `Activity ${actIndex + 1}`, location: destination, category: 'sightseeing', estimatedCost: 'Varies', duration: '1-2 hours', tips: '' };
      });

      if (!day.hotelSuggestion || typeof day.hotelSuggestion !== 'object') {
        day.hotelSuggestion = {
          name: `${destination} Hotel`,
          address: 'Address to be determined',
          priceRange: budget > 2000 ? '$$$' : budget > 1000 ? '$$' : '$',
          rating: 4.0,
          highlight: 'Centrally located'
        };
      }

      day.hotelSuggestion = {
        name: day.hotelSuggestion.name || `${destination} Hotel`,
        address: day.hotelSuggestion.address || 'Address to be determined',
        priceRange: day.hotelSuggestion.priceRange || '$$',
        rating: typeof day.hotelSuggestion.rating === 'number' ? day.hotelSuggestion.rating : 4.0,
        highlight: day.hotelSuggestion.highlight || 'Great location'
      };

      day.nearbyPlaces = ensureNearbyPlacesArray(day.nearbyPlaces);

      if (!day.notes) {
        day.notes = `Day ${day.day}: Enjoy your time in ${destination}!`;
      }

      // Carry over new fields from AI if present
      day.theme = day.theme || `Day ${day.day}`;
      day.area = day.area || destination;
      day.estimatedDailySpend = day.estimatedDailySpend || `$${Math.round(budget / days)}`;
    });

    console.log('✅ Itinerary data cleaned and validated');

    // Save itinerary to database
    console.log('Saving itinerary to database...');
    const itineraryPromises = itineraryData.days.map(dayData => {
      const itineraryDataToSave = {
        trip: trip._id,
        day: dayData.day,
        date: dayData.date,
        activities: dayData.activities,
        hotelSuggestion: dayData.hotelSuggestion,
        nearbyPlaces: dayData.nearbyPlaces,
        notes: dayData.notes,
        theme: dayData.theme,
        area: dayData.area,
        estimatedDailySpend: dayData.estimatedDailySpend
      };

      console.log(`Saving day ${dayData.day}:`, {
        activitiesCount: itineraryDataToSave.activities.length,
        nearbyPlacesCount: itineraryDataToSave.nearbyPlaces.length,
        theme: itineraryDataToSave.theme
      });

      return new Itinerary(itineraryDataToSave).save();
    });

    await Promise.all(itineraryPromises);
    console.log('✅ Itinerary saved successfully');

    if (!itineraryData.summary) {
      itineraryData.summary = {
        totalEstimatedCost: `$${budget}`,
        transportationTips: 'Use public transportation for convenience',
        packingSuggestions: 'Pack according to weather and planned activities'
      };
    }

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

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Validation Error',
        message: error.message,
        details: error.errors
      });
    }

    if (error.name === 'CastError') {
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

    if (!trip) return res.status(404).json({ error: 'Trip not found' });

    if (trip.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const itinerary = await Itinerary.find({ trip: trip._id }).sort('day');
    res.json({ trip, itinerary });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.deleteTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) return res.status(404).json({ error: 'Trip not found' });

    if (trip.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await Itinerary.deleteMany({ trip: trip._id });
    await trip.deleteOne();

    res.json({ message: 'Trip deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};