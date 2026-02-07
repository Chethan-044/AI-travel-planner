import api from './api';

export const mapService = {
  geocodeLocation: async (location) => {
    const response = await api.get('/maps/geocode', {
      params: { location }
    });
    return response.data;
  },

  getRoute: async (source, destination) => {
    const response = await api.get('/maps/route', {
      params: { source, destination }
    });
    return response.data;
  }
};