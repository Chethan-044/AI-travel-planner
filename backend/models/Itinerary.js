const mongoose = require('mongoose');

const itinerarySchema = new mongoose.Schema({
  
  trip: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip',
    required: true
  },
  day: {
    type: Number,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
// Add these 3 fields to your existing itinerarySchema:
theme: { type: String, default: '' },
area: { type: String, default: '' },
estimatedDailySpend: { type: String, default: '' },

// Replace activities array with:
activities: [{
  time: String,
  title: String,
  description: String,
  location: String,
  category: { type: String, default: 'sightseeing' },
  estimatedCost: { type: String, default: 'Varies' },
  duration: { type: String, default: '1-2 hours' },
  tips: { type: String, default: '' }
}],

// Replace nearbyPlaces array with:
nearbyPlaces: [{
  name: { type: String, required: true },
  type: { type: String, default: 'attraction' },
  description: { type: String, default: '' },
  distance: { type: String, default: '1 km' },
  openHours: { type: String, default: '' },
  mustTry: { type: String, default: '' },
  osmId: { type: String, default: '' }
}],
  notes: String
});

module.exports = mongoose.model('Itinerary', itinerarySchema);