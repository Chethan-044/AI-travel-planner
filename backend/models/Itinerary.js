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
  activities: [{
    time: String,
    description: String,
    location: String
  }],
  hotelSuggestion: {
    name: String,
    address: String,
    priceRange: String,
    rating: Number
  },
  nearbyPlaces: [{
    name: {
      type: String,
      required: true
    },
    type: {
      type: String,
      default: 'attraction'
    },
    description: {
      type: String,
      default: 'Nearby place to visit'
    },
    distance: {
      type: String,
      default: '1 km'
    }
  }],
  notes: String
});

module.exports = mongoose.model('Itinerary', itinerarySchema);