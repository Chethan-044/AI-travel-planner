import React from 'react';
import { motion } from 'framer-motion';
import { 
  FaStar, 
  FaMapMarkerAlt, 
  FaPhone, 
  FaWifi,
  FaParking,
  FaSwimmingPool,
  FaDumbbell,
  FaUtensils
} from 'react-icons/fa';
import { PRICE_RANGES } from '../../utils/constants';

const HotelCard = ({ hotel }) => {
  const getPriceRangeLabel = (priceRange) => {
    return PRICE_RANGES[priceRange] || priceRange;
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<FaStar key={`full-${i}`} className="text-yellow-400" />);
    }

    if (hasHalfStar) {
      stars.push(<FaStar key="half" className="text-yellow-400 opacity-50" />);
    }

    const emptyStars = 5 - stars.length;
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<FaStar key={`empty-${i}`} className="text-gray-300" />);
    }

    return stars;
  };

  const getAmenities = () => {
    const amenities = [];
    if (hotel.priceRange === '$$$$' || hotel.priceRange === '$$$') {
      amenities.push(
        { icon: <FaWifi />, label: 'Free WiFi', color: 'text-blue-600' },
        { icon: <FaParking />, label: 'Parking', color: 'text-green-600' },
        { icon: <FaSwimmingPool />, label: 'Pool', color: 'text-cyan-600' },
        { icon: <FaDumbbell />, label: 'Gym', color: 'text-red-600' },
        { icon: <FaUtensils />, label: 'Restaurant', color: 'text-yellow-600' }
      );
    } else if (hotel.priceRange === '$$') {
      amenities.push(
        { icon: <FaWifi />, label: 'Free WiFi', color: 'text-blue-600' },
        { icon: <FaParking />, label: 'Parking', color: 'text-green-600' },
        { icon: <FaUtensils />, label: 'Breakfast', color: 'text-yellow-600' }
      );
    } else {
      amenities.push(
        { icon: <FaWifi />, label: 'WiFi', color: 'text-blue-600' },
        { icon: <FaParking />, label: 'Paid Parking', color: 'text-green-600' }
      );
    }
    return amenities;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-200 overflow-hidden"
    >
      <div className="p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Hotel Info */}
          <div className="flex-1">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">
                  {hotel.name}
                </h3>
                <div className="flex items-center space-x-4 mb-4">
                  <div className="flex items-center space-x-1">
                    {renderStars(hotel.rating)}
                    <span className="ml-2 text-gray-700 font-medium">
                      {hotel.rating?.toFixed(1) || '4.0'}
                    </span>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    hotel.priceRange === '$$$$' ? 'bg-purple-100 text-purple-800' :
                    hotel.priceRange === '$$$' ? 'bg-red-100 text-red-800' :
                    hotel.priceRange === '$$' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {getPriceRangeLabel(hotel.priceRange)}
                  </span>
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="flex items-start space-x-3 mb-6">
              <FaMapMarkerAlt className="text-gray-400 mt-1 flex-shrink-0" />
              <p className="text-gray-600">{hotel.address}</p>
            </div>

            {/* Amenities */}
            <div className="mb-6">
              <h4 className="font-medium text-gray-700 mb-3">Amenities</h4>
              <div className="flex flex-wrap gap-3">
                {getAmenities().map((amenity, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-2 bg-white px-3 py-2 rounded-lg shadow-sm"
                  >
                    <span className={amenity.color}>{amenity.icon}</span>
                    <span className="text-sm text-gray-600">{amenity.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Price and Actions */}
          <div className="md:w-64 flex-shrink-0">
            <div className="bg-white rounded-lg p-4 shadow-md">
              <div className="text-center mb-4">
                <div className="text-3xl font-bold text-gray-800 mb-1">
                  {hotel.priceRange === '$$$$' ? '$300+' :
                   hotel.priceRange === '$$$' ? '$150-$300' :
                   hotel.priceRange === '$$' ? '$80-$150' :
                   '$40-$80'}
                </div>
                <p className="text-sm text-gray-600">per night</p>
              </div>
              <button className="w-full btn-primary mb-3">
              <a 
  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hotel.name + ' ' + hotel.address)}`} 
  target="_blank" 
  rel="noopener noreferrer"
  className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition duration-300 inline-flex items-center gap-2"
>
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
  </svg>
  View on Google Maps
</a>
              </button>
              <button className="w-full btn-secondary">
               <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hotel.name + ' ' + hotel.address)}`} target="_blank" rel="noopener noreferrer">Nearby hotels</a>
              </button>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-6 pt-6 border-t border-blue-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-lg p-4">
              <h4 className="font-medium text-gray-700 mb-2">Check-in / Check-out</h4>
              <p className="text-gray-600">Check-in: 2:00 PM | Check-out: 11:00 AM</p>
            </div>
            <div className="bg-white rounded-lg p-4">
              <h4 className="font-medium text-gray-700 mb-2">Contact</h4>
              <div className="flex items-center space-x-2 text-gray-600">
                <FaPhone className="text-gray-400" />
                <span>+1 (555) 123-4567</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default HotelCard;