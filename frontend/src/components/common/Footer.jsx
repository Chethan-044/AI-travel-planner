import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FaGithub, 
  FaLinkedin, 
  FaTwitter, 
  FaMapMarkerAlt,
  FaRoute,
  FaGlobe
} from 'react-icons/fa';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-800 text-white mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center">
                <FaRoute className="text-white text-xl" />
              </div>
              <h2 className="text-2xl font-bold">Smart Trip Planner</h2>
            </div>
            <p className="text-gray-300 mb-6 max-w-md">
              AI-powered trip planning with immersive maps. Create personalized itineraries, 
              discover nearby places, and visualize your journey with intelligent routing.
            </p>
            <div className="flex space-x-4">
              <a
                href="#"
                className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center hover:bg-primary-500 transition duration-200"
                aria-label="GitHub"
              >
                <FaGithub />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center hover:bg-primary-500 transition duration-200"
                aria-label="LinkedIn"
              >
                <FaLinkedin />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center hover:bg-primary-500 transition duration-200"
                aria-label="Twitter"
              >
                <FaTwitter />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-3">
              <li>
                <Link
                  to="/"
                  className="text-gray-300 hover:text-primary-300 transition duration-200"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/plan-trip"
                  className="text-gray-300 hover:text-primary-300 transition duration-200"
                >
                  Plan Trip
                </Link>
              </li>
              <li>
                <Link
                  to="/my-trips"
                  className="text-gray-300 hover:text-primary-300 transition duration-200"
                >
                  My Trips
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard"
                  className="text-gray-300 hover:text-primary-300 transition duration-200"
                >
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Features */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Features</h3>
            <ul className="space-y-3">
              <li className="flex items-center space-x-2 text-gray-300">
                <FaRoute className="text-primary-400" />
                <span>AI Itinerary Generation</span>
              </li>
              <li className="flex items-center space-x-2 text-gray-300">
                <FaMapMarkerAlt className="text-primary-400" />
                <span>Interactive Maps</span>
              </li>
              <li className="flex items-center space-x-2 text-gray-300">
                <FaGlobe className="text-primary-400" />
                <span>Route Optimization</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
          <p>
            &copy; {currentYear} Smart Trip Planner. Built with MERN stack, 
            Google Gemini AI, and OpenStreetMap.
          </p>
          <p className="mt-2 text-sm">
            This project is for portfolio demonstration purposes.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;