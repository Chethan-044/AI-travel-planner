import React from 'react';
import { 
  FaRobot, 
  FaMap, 
  FaHotel, 
  FaWallet, 
  FaCalendarAlt,
  FaUsers,
  FaRoute,
  FaDatabase
} from 'react-icons/fa';
import { motion } from 'framer-motion';

const Features = () => {
  const features = [
    {
      icon: <FaRobot className="text-3xl" />,
      title: "AI-Powered Planning",
      description: "Google Gemini AI generates personalized day-wise itineraries based on your preferences and budget.",
      color: "from-purple-500 to-pink-500"
    },
    {
      icon: <FaMap className="text-3xl" />,
      title: "Interactive Maps",
      description: "OpenStreetMap integration with real-time geocoding and route visualization using Leaflet.",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: <FaHotel className="text-3xl" />,
      title: "Hotel Suggestions",
      description: "Get AI-recommended hotels with price ranges, ratings, and proximity to attractions.",
      color: "from-green-500 to-emerald-500"
    },
    {
      icon: <FaWallet className="text-3xl" />,
      title: "Budget Management",
      description: "Plan trips within your budget with cost estimates and expense tracking features.",
      color: "from-yellow-500 to-orange-500"
    },
    {
      icon: <FaCalendarAlt className="text-3xl" />,
      title: "Day-wise Itinerary",
      description: "Detailed daily plans with activities, timings, and location-specific recommendations.",
      color: "from-red-500 to-pink-500"
    },
    {
      icon: <FaUsers className="text-3xl" />,
      title: "Group Planning",
      description: "Plan for multiple travelers with shared itineraries and collaborative features.",
      color: "from-indigo-500 to-purple-500"
    },
    {
      icon: <FaRoute className="text-3xl" />,
      title: "Route Optimization",
      description: "Get the shortest routes between locations with real-time distance calculation.",
      color: "from-teal-500 to-green-500"
    },
    {
      icon: <FaDatabase className="text-3xl" />,
      title: "Data Persistence",
      description: "All trip data saved securely in MongoDB Atlas with cloud storage and backup.",
      color: "from-gray-500 to-blue-500"
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-b from-white to-gray-50">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Powerful Features for Perfect Trips
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Everything you need to plan, organize, and visualize your journeys
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="group"
            >
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 h-full border border-gray-100">
                <div className={`w-16 h-16 rounded-xl bg-gradient-to-r ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <div className="text-white">
                    {feature.icon}
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        
         
       
      </div>
    </section>
  );
};

export default Features;