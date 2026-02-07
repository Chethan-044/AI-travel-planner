const GeocodingService = require('../utils/geocoding');

const geocodingService = new GeocodingService(process.env.OPENCAGE_API_KEY);

exports.geocodeLocation = async (req, res) => {
  try {
    const { location } = req.query;
    
    if (!location) {
      return res.status(400).json({ error: 'Location parameter is required' });
    }

    const result = await geocodingService.geocodeLocation(location);
    
    res.json(result);
  } catch (error) {
    console.error('Geocode Error:', error);
    res.status(500).json({ error: error.message || 'Failed to geocode location' });
  }
};

exports.getRoute = async (req, res) => {
  try {
    const { source, destination } = req.query;
    
    if (!source || !destination) {
      return res.status(400).json({ 
        error: 'Source and destination parameters are required' 
      });
    }

    const route = await geocodingService.getRouteCoordinates(source, destination);
    
    res.json(route);
  } catch (error) {
    console.error('Route Error:', error);
    res.status(500).json({ error: error.message || 'Failed to get route' });
  }
};