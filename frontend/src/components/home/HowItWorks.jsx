import React from 'react';
import { 
  FaSignInAlt, 
  FaMapMarkerAlt, 
  FaRobot, 
  FaMap,
  FaFileAlt,
  FaShareAlt
} from 'react-icons/fa';
import { motion } from 'framer-motion';

const HowItWorks = () => {
  const steps = [
    {
      number: "01",
      icon: <FaSignInAlt className="text-2xl" />,
      title: "Sign Up & Login",
      description: "Create your account using JWT authentication for secure access.",
      color: "bg-blue-500"
    },
    {
      number: "02",
      icon: <FaMapMarkerAlt className="text-2xl" />,
      title: "Enter Trip Details",
      description: "Fill in source, destination, dates, budget, and preferences.",
      color: "bg-green-500"
    },
    {
      number: "03",
      icon: <FaRobot className="text-2xl" />,
      title: "AI Itinerary Generation",
      description: "Google Gemini AI creates personalized day-wise travel plans.",
      color: "bg-purple-500"
    },
    {
      number: "04",
      icon: <FaMap className="text-2xl" />,
      title: "Map Visualization",
      description: "View interactive maps with routes using OpenStreetMap.",
      color: "bg-red-500"
    },
    {
      number: "05",
      icon: <FaFileAlt className="text-2xl" />,
      title: "Save & Manage",
      description: "Store all trip data in MongoDB Atlas for future access.",
      color: "bg-yellow-500"
    },
    {
      number: "06",
      icon: <FaShareAlt className="text-2xl" />,
      title: "Share & Enjoy",
      description: "Access your itinerary anywhere and start your journey!",
      color: "bg-indigo-500"
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            How It Works
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Get your perfect trip planned in just 6 simple steps
          </p>
        </motion.div>

        <div className="relative">
          {/* Connection Line */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-green-500 to-indigo-500 transform -translate-y-1/2 -z-10"></div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ scale: 1.05 }}
                className="relative"
              >
                <div className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 h-full border border-gray-100">
                  <div className="flex items-start space-x-4">
                    <div className={`${step.color} w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <div className="text-white">
                        {step.icon}
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-2xl font-bold text-gray-300">
                          {step.number}
                        </span>
                        <h3 className="text-xl font-bold text-gray-800">
                          {step.title}
                        </h3>
                      </div>
                      <p className="text-gray-600">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Arrow for mobile */}
                {index < steps.length - 1 && (
                  <div className="lg:hidden flex justify-center mt-4 mb-4">
                    <div className="w-6 h-6 transform rotate-90">
                      <svg className="w-full h-full text-gray-300" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z" />
                      </svg>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-16 text-center"
        >
          <div className="bg-gradient-to-r from-primary-600 to-blue-600 rounded-2xl p-8 text-white">
            <h3 className="text-2xl font-bold mb-4">
              Ready to Plan Your Adventure?
            </h3>
            <p className="text-primary-100 mb-6 max-w-2xl mx-auto">
              Join thousands of travelers who are already planning smarter trips with our AI-powered platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/register"
                className="px-8 py-3 bg-white text-primary-700 font-bold rounded-lg hover:bg-primary-50 transform hover:scale-105 transition-all duration-300"
              >
                Get Started Free
              </a>
              <a
                href="/login"
                className="px-8 py-3 bg-transparent border-2 border-white text-white font-bold rounded-lg hover:bg-white hover:text-primary-700 transform hover:scale-105 transition-all duration-300"
              >
                Sign In
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorks;