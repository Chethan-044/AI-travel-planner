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

      // Fetch actual road route from OSRM (free, no API key needed)
      let routeGeometry = null;
      let distance = null;
      let duration = null;

      try {
        const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${sourceCoords.lng},${sourceCoords.lat};${destCoords.lng},${destCoords.lat}?overview=full&geometries=geojson`;
        const routeResponse = await axios.get(osrmUrl);

        if (routeResponse.data && routeResponse.data.routes && routeResponse.data.routes.length > 0) {
          const route = routeResponse.data.routes[0];
          // OSRM returns [lng, lat] — convert to [lat, lng] for Leaflet
          routeGeometry = route.geometry.coordinates.map(coord => [coord[1], coord[0]]);
          distance = route.distance; // meters
          duration = route.duration; // seconds
        }
      } catch (osrmError) {
        console.warn('OSRM routing failed, falling back to straight line:', osrmError.message);
      }

      return {
        source: sourceCoords,
        destination: destCoords,
        routeGeometry,
        distance,
        duration
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = GeocodingService;