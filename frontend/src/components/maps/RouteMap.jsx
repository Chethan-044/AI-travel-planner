import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import { Icon } from 'leaflet';
import { motion } from 'framer-motion';
import { FaMapMarkerAlt, FaRoute } from 'react-icons/fa';
import { mapService } from '../../services/mapService';
import { MAP_TILE_URL, MAP_ATTRIBUTION } from '../../utils/constants';
import LoadingSpinner from '../common/LoadingSpinner';

// Custom icons
const startIcon = new Icon({
  iconUrl: `data:image/svg+xml;base64,${btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#3b82f6" width="32" height="32">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z"/>
    </svg>
  `)}`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32]
});

const endIcon = new Icon({
  iconUrl: `data:image/svg+xml;base64,${btoa(`
    <svg xmlns="http://www.w3.org2000/svg" viewBox="0 0 24 24" fill="#ef4444" width="32" height="32">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z"/>
    </svg>
  `)}`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32]
});

const RouteMap = ({ source, destination, sourceCoords, destinationCoords }) => {
  const [routeData, setRouteData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRoute = async () => {
      try {
        setLoading(true);
        setError(null);

        let data;
        
        // If coordinates are provided, use them directly + fetch OSRM route
        if (sourceCoords && destinationCoords) {
          data = {
            source: {
              lat: sourceCoords.lat,
              lng: sourceCoords.lng,
              formatted: source
            },
            destination: {
              lat: destinationCoords.lat,
              lng: destinationCoords.lng,
              formatted: destination
            }
          };

          // Fetch actual road route from OSRM directly
          try {
            const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${sourceCoords.lng},${sourceCoords.lat};${destinationCoords.lng},${destinationCoords.lat}?overview=full&geometries=geojson`;
            const osrmRes = await fetch(osrmUrl);
            const osrmData = await osrmRes.json();
            if (osrmData && osrmData.routes && osrmData.routes.length > 0) {
              const route = osrmData.routes[0];
              data.routeGeometry = route.geometry.coordinates.map(coord => [coord[1], coord[0]]);
              data.distance = route.distance;
              data.duration = route.duration;
            }
          } catch (osrmErr) {
            console.warn('OSRM routing failed, using straight line:', osrmErr.message);
          }
        } else if (source && destination) {
          // Otherwise fetch from API
          data = await mapService.getRoute(source, destination);
        } else {
          throw new Error('Source and destination are required');
        }

        setRouteData(data);
      } catch (err) {
        console.error('Error fetching route:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRoute();
  }, [source, destination, sourceCoords, destinationCoords]);

  // Calculate map center and bounds
  const calculateMapCenter = () => {
    if (routeData) {
      return [
        (routeData.source.lat + routeData.destination.lat) / 2,
        (routeData.source.lng + routeData.destination.lng) / 2
      ];
    }
    return [20, 0]; // Default center
  };

  const calculateZoom = () => {
    if (!routeData) return 3;
    
    const latDiff = Math.abs(routeData.source.lat - routeData.destination.lat);
    const lngDiff = Math.abs(routeData.source.lng - routeData.destination.lng);
    const maxDiff = Math.max(latDiff, lngDiff);
    
    if (maxDiff > 50) return 3;
    if (maxDiff > 20) return 4;
    if (maxDiff > 10) return 5;
    if (maxDiff > 5) return 6;
    if (maxDiff > 2) return 7;
    if (maxDiff > 1) return 8;
    if (maxDiff > 0.5) return 9;
    return 10;
  };

  // Calculate distance between points (Haversine formula)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50 rounded-lg">
        <LoadingSpinner text="Loading map..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50 rounded-lg">
        <div className="text-center">
          <FaRoute className="text-4xl text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Unable to load map</p>
          <p className="text-sm text-gray-500 mt-1">{error}</p>
        </div>
      </div>
    );
  }

  if (!routeData) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50 rounded-lg">
        <div className="text-center">
          <FaMapMarkerAlt className="text-4xl text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No route data available</p>
        </div>
      </div>
    );
  }

  const center = calculateMapCenter();
  const zoom = calculateZoom();
  const distance = calculateDistance(
    routeData.source.lat,
    routeData.source.lng,
    routeData.destination.lat,
    routeData.destination.lng
  );
  // Use actual road route geometry from OSRM if available, else fall back to straight line
  const routeLine = routeData.routeGeometry && routeData.routeGeometry.length > 0
    ? routeData.routeGeometry
    : [
        [routeData.source.lat, routeData.source.lng],
        [routeData.destination.lat, routeData.destination.lng]
      ];

  // Use OSRM distance/duration if available, else fall back to Haversine estimate
  const displayDistance = routeData.distance
    ? (routeData.distance / 1000) // OSRM returns meters, convert to km
    : distance;
  const displayDuration = routeData.duration
    ? (routeData.duration / 3600) // OSRM returns seconds, convert to hours
    : (distance / 60); // rough estimate: 60 km/h average

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="h-full rounded-lg overflow-hidden relative"
    >
      {/* Map Stats */}
      <div className="absolute top-4 left-4 right-4 z-10">
        <div className="bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-lg font-bold text-blue-600">
                {displayDistance.toFixed(0)}
              </div>
              <div className="text-xs text-gray-600">Distance (km)</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">
                {displayDuration.toFixed(1)}
              </div>
              <div className="text-xs text-gray-600">Drive Time (hrs)</div>
            </div>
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
        <TileLayer
          attribution={MAP_ATTRIBUTION}
          url={MAP_TILE_URL}
        />
        
        {/* Start Marker */}
        <Marker position={[routeData.source.lat, routeData.source.lng]} icon={startIcon}>
          <Popup>
            <div className="text-center">
              <div className="font-bold text-blue-700">Starting Point</div>
              <div className="text-sm">{routeData.source.formatted}</div>
              <div className="text-xs text-gray-500 mt-1">
                Lat: {routeData.source.lat.toFixed(4)}, Lng: {routeData.source.lng.toFixed(4)}
              </div>
            </div>
          </Popup>
        </Marker>

        {/* End Marker */}
        <Marker position={[routeData.destination.lat, routeData.destination.lng]} icon={endIcon}>
          <Popup>
            <div className="text-center">
              <div className="font-bold text-red-700">Destination</div>
              <div className="text-sm">{routeData.destination.formatted}</div>
              <div className="text-xs text-gray-500 mt-1">
                Lat: {routeData.destination.lat.toFixed(4)}, Lng: {routeData.destination.lng.toFixed(4)}
              </div>
            </div>
          </Popup>
        </Marker>

        {/* Route Line */}
        <Polyline
          pathOptions={{ color: '#3b82f6', weight: 4, opacity: 0.7 }}
          positions={routeLine}
        />
      </MapContainer>


    </motion.div>
  );
};

export default RouteMap;