import React from 'react';
import { motion } from 'framer-motion';
import { 
  FaClock, 
  FaMapMarkerAlt, 
  FaUtensils,
  FaHotel,
  FaMonument,
  FaShoppingBag,
  FaHiking,
  FaSwimmingPool
} from 'react-icons/fa';

const ItineraryCard = ({ activity, index }) => {
  const getActivityIcon = (description) => {
    const desc = description.toLowerCase();
    if (desc.includes('breakfast') || desc.includes('lunch') || desc.includes('dinner') || desc.includes('meal')) {
      return <FaUtensils className="text-green-600" />;
    } else if (desc.includes('hotel') || desc.includes('check-in') || desc.includes('check-out')) {
      return <FaHotel className="text-blue-600" />;
    } else if (desc.includes('museum') || desc.includes('monument') || desc.includes('historical')) {
      return <FaMonument className="text-purple-600" />;
    } else if (desc.includes('shopping') || desc.includes('market')) {
      return <FaShoppingBag className="text-yellow-600" />;
    } else if (desc.includes('hiking') || desc.includes('trek') || desc.includes('walk')) {
      return <FaHiking className="text-green-600" />;
    } else if (desc.includes('beach') || desc.includes('pool') || desc.includes('swim')) {
      return <FaSwimmingPool className="text-cyan-600" />;
    } else {
      return <FaMapMarkerAlt className="text-primary-600" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all duration-300"
    >
      <div className="flex items-start space-x-4">
        {/* Time Badge */}
        <div className="flex-shrink-0">
          <div className="bg-primary-50 rounded-lg p-3">
            <div className="flex items-center space-x-2">
              <FaClock className="text-primary-600" />
              <span className="font-bold text-primary-700">{activity.time}</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                {getActivityIcon(activity.description)}
              </div>
              <div>
                <h4 className="font-bold text-gray-800">Activity</h4>
                <p className="text-sm text-gray-600">{activity.location}</p>
              </div>
            </div>
          </div>

          <p className="text-gray-700 mb-4">
            {activity.description}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-2">
            {activity.description.toLowerCase().includes('breakfast') && (
              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                Meal
              </span>
            )}
            {activity.description.toLowerCase().includes('shopping') && (
              <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                Shopping
              </span>
            )}
            {activity.description.toLowerCase().includes('museum') && (
              <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
                Culture
              </span>
            )}
            {activity.description.toLowerCase().includes('beach') && (
              <span className="px-2 py-1 bg-cyan-100 text-cyan-800 text-xs rounded-full">
                Leisure
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ItineraryCard;