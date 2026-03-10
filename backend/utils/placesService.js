'use strict';

const axios = require('axios');

class PlacesService {
  constructor() {
    this.nominatimBase = 'https://nominatim.openstreetmap.org';
    this.overpassBase = 'https://overpass-api.de/api/interpreter';
    this.headers = { 'User-Agent': 'AITripPlanner/1.0 (localhost development)' };
  }

  geocode(destination) {
    return axios.get(`${this.nominatimBase}/search`, {
      params: { q: destination, format: 'json', limit: 1, addressdetails: 1 },
      headers: this.headers
    }).then(function(res) {
      if (!res.data || !res.data.length) return null;
      var place = res.data[0];
      return {
        lat: parseFloat(place.lat),
        lng: parseFloat(place.lon),
        formattedAddress: place.display_name
      };
    }).catch(function(e) {
      console.error('Geocode error:', e.message);
      return null;
    });
  }

  overpassQuery(lat, lng, amenityTypes, radius, limit) {
    radius = radius || 5000;
    limit = limit || 6;

    var unionParts = amenityTypes.map(function(type) {
      if (type.startsWith('tourism=')) {
        var val = type.split('=')[1];
        return 'node["tourism"="' + val + '"](around:' + radius + ',' + lat + ',' + lng + ');';
      }
      if (type.startsWith('leisure=')) {
        var val2 = type.split('=')[1];
        return 'node["leisure"="' + val2 + '"](around:' + radius + ',' + lat + ',' + lng + ');';
      }
      if (type.startsWith('shop=')) {
        var val3 = type.split('=')[1];
        return 'node["shop"="' + val3 + '"](around:' + radius + ',' + lat + ',' + lng + ');';
      }
      return 'node["amenity"="' + type + '"](around:' + radius + ',' + lat + ',' + lng + ');';
    });

    var query = '[out:json][timeout:25];(' + unionParts.join('') + ');out body ' + limit + ';';

    var self = this;
    return axios.post(this.overpassBase, query, {
      headers: Object.assign({}, this.headers, { 'Content-Type': 'text/plain' }),
      timeout: 30000
    }).then(function(res) {
      return (res.data.elements || [])
        .filter(function(el) { return el.tags && el.tags.name; })
        .map(function(el) { return self.formatOverpassPlace(el); });
    }).catch(function(e) {
      console.error('Overpass error:', e.message);
      return [];
    });
  }

  formatOverpassPlace(el) {
    var tags = el.tags || {};
    return {
      name: tags.name || tags['name:en'] || 'Unnamed Place',
      address: [tags['addr:street'], tags['addr:city'], tags['addr:country']]
        .filter(Boolean).join(', ') || tags['addr:full'] || '',
      type: tags.amenity || tags.tourism || tags.leisure || tags.shop || 'place',
      website: tags.website || tags['contact:website'] || null,
      phone: tags.phone || tags['contact:phone'] || null,
      openHours: tags.opening_hours || null,
      cuisine: tags.cuisine || null,
      stars: tags.stars || null,
      placeId: 'osm-' + el.id,
      location: { lat: el.lat, lng: el.lon }
    };
  }

  fetchDestinationData(destination, dailyBudget) {
    var self = this;
    return self.geocode(destination).then(function(coords) {
      if (!coords) {
        console.error('Could not geocode:', destination);
        return null;
      }

      var lat = coords.lat;
      var lng = coords.lng;
      console.log('Fetching real OSM places for ' + destination + ' (' + lat + ', ' + lng + ')...');

      return Promise.all([
        self.overpassQuery(lat, lng, ['tourism=attraction', 'tourism=artwork', 'tourism=viewpoint'], 6000, 8),
        self.overpassQuery(lat, lng, ['tourism=hotel', 'tourism=guest_house', 'tourism=hostel'], 5000, 6),
        self.overpassQuery(lat, lng, ['restaurant', 'fast_food', 'food_court'], 3000, 8),
        self.overpassQuery(lat, lng, ['museum', 'tourism=museum', 'tourism=gallery'], 6000, 6),
        self.overpassQuery(lat, lng, ['leisure=park', 'leisure=garden', 'leisure=nature_reserve'], 6000, 6),
        self.overpassQuery(lat, lng, ['cafe', 'juice_bar'], 2000, 5),
        self.overpassQuery(lat, lng, ['place_of_worship'], 4000, 5),
        self.overpassQuery(lat, lng, ['shop=mall', 'shop=department_store', 'marketplace'], 5000, 5)
      ]).then(function(results) {
        console.log('Found: ' + results[0].length + ' attractions, ' + results[1].length + ' hotels, ' + results[2].length + ' restaurants');
        return {
          coords: coords,
          touristAttractions: results[0],
          hotels:             results[1],
          restaurants:        results[2],
          museums:            results[3],
          parks:              results[4],
          cafes:              results[5],
          temples:            results[6],
          shoppingMalls:      results[7]
        };
      });
    });
  }
}

module.exports = PlacesService;