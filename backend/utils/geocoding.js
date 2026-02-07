const axios = require('axios');

class GeocodingService {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseURL = 'https://api.opencagedata.com/geocode/v1/json';
  }

  async geocodeLocation(location) {
    try {
      const response = await axios.get(this.baseURL, {
        params: {
          q: location,
          key: this.apiKey,
          limit: 1,
          no_annotations: 1
        }
      });

      if (response.data.results && response.data.results.length > 0) {
        const result = response.data.results[0];
        return {
          lat: result.geometry.lat,
          lng: result.geometry.lng,
          formatted: result.formatted,
          components: result.components
        };
      }
      
      throw new Error('Location not found');
    } catch (error) {
      console.error('Geocoding Error:', error.message);
      throw new Error('Failed to geocode location');
    }
  }

  async getRouteCoordinates(source, destination) {
    try {
      const [sourceCoords, destCoords] = await Promise.all([
        this.geocodeLocation(source),
        this.geocodeLocation(destination)
      ]);

      return {
        source: sourceCoords,
        destination: destCoords
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = GeocodingService;