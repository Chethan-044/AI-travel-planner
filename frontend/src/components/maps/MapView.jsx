import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, LayersControl } from 'react-leaflet';
import { Icon } from 'leaflet';
import { motion } from 'framer-motion';
import { 
  FaSearch, 
  FaMapMarkerAlt, 
  FaHotel, 
  FaUtensils,
  FaMonument,
  FaShoppingBag,
  FaFilter
} from 'react-icons/fa';
import { mapService } from '../../services/mapService';
import { MAP_TILE_URL, MAP_ATTRIBUTION } from '../../utils/constants';
import LoadingSpinner from '../common/LoadingSpinner';

const { BaseLayer } = LayersControl;

// Custom icons for different place types
const placeIcons = {
  hotel: new Icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#3b82f6" width="24" height="24">
        <path d="M7 13c1.66 0 3-1.34 3-3S8.66 7 7 7s-3 1.34-3 3 1.34 3 3 3zm12-6h-8v7H3V5H1v15h2v-3h18v3h2v-9c0-2.21-1.79-4-4-4z"/>
      </svg>
    `)}`,
    iconSize: [24, 24],
    iconAnchor: [12, 24]
  }),
  restaurant: new Icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#10b981" width="24" height="24">
        <path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z"/>
      </svg>
    `)}`,
    iconSize: [24, 24],
    iconAnchor: [12, 24]
  }),
  museum: new Icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#8b5cf6" width="24" height="24">
        <path d="M12 2L1 7v10h2v6h4v-6h2v6h4v-6h2v6h4v-6h2V7l-11-5zm0 5.5l7 3.5v3h-2v-3l-5-2.5-5 2.5v3H5v-3l7-3.5z"/>
      </svg>
    `)}`,
    iconSize: [24, 24],
    iconAnchor: [12, 24]
  }),
  shopping: new Icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#f59e0b" width="24" height="24">
        <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49A1.003 1.003 0 0 0 20 4H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
      </svg>
    `)}`,
    iconSize: [24, 24],
    iconAnchor: [12, 24]
  }),
  default: new Icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#6b7280" width="24" height="24">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z"/>
      </svg>
    `)}`,
    iconSize: [24, 24],
    iconAnchor: [12, 24]
  })
};

const MapView = ({ location, places = [], radius = 5000 }) => {
  const [mapData, setMapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredPlaces, setFilteredPlaces] = useState(places);
  const [selectedFilters, setSelectedFilters] = useState({
    hotel: true,
    restaurant: true,
    museum: true,
    shopping: true,
    other: true
  });

  useEffect(() => {
    const fetchLocationData = async () => {
      if (!location) return;

      try {
        setLoading(true);
        const data = await mapService.geocodeLocation(location);
        setMapData(data);
      } catch (error) {
        console.error('Error fetching location:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLocationData();
  }, [location]);

  useEffect(() => {
    if (places.length > 0) {
      setFilteredPlaces(places);
    }
  }, [places]);

  const handleSearch = (query) => {
    setSearchQuery(query);
    const filtered = places.filter(place =>
      place.name.toLowerCase().includes(query.toLowerCase()) ||
      place.type.toLowerCase().includes(query.toLowerCase()) ||
      place.description.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredPlaces(filtered);
  };

  const handleFilterChange = (filterType) => {
    const newFilters = {
      ...selectedFilters,
      [filterType]: !selectedFilters[filterType]
    };
    setSelectedFilters(newFilters);

    const filtered = places.filter(place => {
      const type = place.type?.toLowerCase() || 'other';
      return newFilters[type] || (type === 'other' && newFilters.other);
    });
    setFilteredPlaces(filtered);
  };

  const getIconForPlace = (placeType) => {
    const type = placeType?.toLowerCase();
    return placeIcons[type] || placeIcons.default;
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50 rounded-lg">
        <LoadingSpinner text="Loading map..." />
      </div>
    );
  }

  const center = mapData ? [mapData.lat, mapData.lng] : [20, 0];
  const zoom = mapData ? 13 : 3;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="h-full rounded-lg overflow-hidden relative"
    >
      {/* Controls Panel */}
      <div className="absolute top-4 left-4 right-4 z-10">
        <div className="bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg">
          {/* Search Bar */}
          <div className="relative mb-4">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaSearch className="text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search places..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleFilterChange('hotel')}
              className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${
                selectedFilters.hotel
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              <FaHotel />
              <span>Hotels</span>
            </button>
            <button
              onClick={() => handleFilterChange('restaurant')}
              className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${
                selectedFilters.restaurant
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              <FaUtensils />
              <span>Restaurants</span>
            </button>
            <button
              onClick={() => handleFilterChange('museum')}
              className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${
                selectedFilters.museum
                  ? 'bg-purple-100 text-purple-800'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              <FaMonument />
              <span>Museums</span>
            </button>
            <button
              onClick={() => handleFilterChange('shopping')}
              className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${
                selectedFilters.shopping
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              <FaShoppingBag />
              <span>Shopping</span>
            </button>
            <button
              onClick={() => handleFilterChange('other')}
              className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${
                selectedFilters.other
                  ? 'bg-gray-200 text-gray-800'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              <FaFilter />
              <span>Others</span>
            </button>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <MapContainer
        center={center}
        zoom={zoom}
        className="h-full w-full"
        scrollWheelZoom={true}
      >
        <LayersControl position="topright">
          <BaseLayer checked name="OpenStreetMap">
            <TileLayer
              attribution={MAP_ATTRIBUTION}
              url={MAP_TILE_URL}
            />
          </BaseLayer>
          <BaseLayer name="Satellite">
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution="Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community"
            />
          </BaseLayer>
        </LayersControl>

        {/* Main Location Marker */}
        {mapData && (
          <Marker position={[mapData.lat, mapData.lng]} icon={placeIcons.default}>
            <Popup>
              <div className="text-center">
                <div className="font-bold text-gray-800">Current Location</div>
                <div className="text-sm">{mapData.formatted}</div>
                <div className="text-xs text-gray-500 mt-1">
                  Search radius: {radius / 1000}km
                </div>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Search Radius Circle */}
        {mapData && (
          <Circle
            center={[mapData.lat, mapData.lng]}
            radius={radius}
            pathOptions={{ color: '#3b82f6', fillColor: '#3b82f6', fillOpacity: 0.1 }}
          />
        )}

        {/* Places Markers */}
        {filteredPlaces.map((place, index) => (
          <Marker
            key={index}
            position={[
              mapData.lat + (Math.random() - 0.5) * 0.02,
              mapData.lng + (Math.random() - 0.5) * 0.02
            ]}
            icon={getIconForPlace(place.type)}
          >
            <Popup>
              <div className="text-center min-w-[200px]">
                <div className="font-bold text-gray-800 mb-1">{place.name}</div>
                <div className="text-sm text-gray-600 mb-2">{place.type}</div>
                <p className="text-xs text-gray-500 mb-2">{place.description}</p>
                <div className="text-xs text-gray-400">{place.distance}</div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Stats Panel */}
      <div className="absolute bottom-4 left-4 right-4 z-10">
        <div className="bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-lg font-bold text-blue-600">
                {filteredPlaces.length}
              </div>
              <div className="text-xs text-gray-600">Places Found</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">
                {filteredPlaces.filter(p => p.type === 'restaurant').length}
              </div>
              <div className="text-xs text-gray-600">Restaurants</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-purple-600">
                {filteredPlaces.filter(p => p.type === 'hotel').length}
              </div>
              <div className="text-xs text-gray-600">Hotels</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-yellow-600">
                {filteredPlaces.filter(p => p.type === 'shopping').length}
              </div>
              <div className="text-xs text-gray-600">Shopping</div>
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="absolute top-20 right-4 z-10">
        <div className="bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <FaHotel className="text-blue-600" />
              <span className="text-xs text-gray-700">Hotels</span>
            </div>
            <div className="flex items-center space-x-2">
              <FaUtensils className="text-green-600" />
              <span className="text-xs text-gray-700">Restaurants</span>
            </div>
            <div className="flex items-center space-x-2">
              <FaMonument className="text-purple-600" />
              <span className="text-xs text-gray-700">Museums</span>
            </div>
            <div className="flex items-center space-x-2">
              <FaShoppingBag className="text-yellow-600" />
              <span className="text-xs text-gray-700">Shopping</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default MapView;