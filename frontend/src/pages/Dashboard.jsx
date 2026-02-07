import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaRoute, 
  FaMapMarkedAlt, 
  FaCalendarAlt,
  FaMoneyBillWave,
  FaUsers,
  FaPlus,
  FaChartLine,
  FaGlobeAmericas,
  FaHotel
} from 'react-icons/fa';
import { tripService } from '../services/tripService';
import { formatDate, formatCurrency } from '../utils/formatters';

const Dashboard = () => {
  const [trips, setTrips] = useState([]);
  const [stats, setStats] = useState({
    totalTrips: 0,
    totalBudget: 0,
    totalDays: 0,
    upcomingTrips: 0
  });
  const [recentTrips, setRecentTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await tripService.getUserTrips();
      const tripsData = response.trips || [];
      
      setTrips(tripsData);
      
      // Calculate stats
      const totalTrips = tripsData.length;
      const totalBudget = tripsData.reduce((sum, trip) => sum + trip.budget, 0);
      const totalDays = tripsData.reduce((sum, trip) => sum + trip.days, 0);
      
      // Count upcoming trips (starting in the next 30 days)
      const upcomingTrips = tripsData.filter(trip => {
        const startDate = new Date(trip.startDate);
        const today = new Date();
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(today.getDate() + 30);
        return startDate >= today && startDate <= thirtyDaysFromNow;
      }).length;

      setStats({
        totalTrips,
        totalBudget,
        totalDays,
        upcomingTrips
      });

      // Get recent trips (last 3)
      setRecentTrips(tripsData.slice(0, 3));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Welcome to Your Dashboard
        </h1>
        <p className="text-gray-600">
          Plan, manage, and visualize all your trips in one place
        </p>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-primary-500"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Trips</p>
              <p className="text-3xl font-bold text-gray-800">{stats.totalTrips}</p>
            </div>
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <FaRoute className="text-primary-600 text-2xl" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Budget</p>
              <p className="text-3xl font-bold text-gray-800">
                {formatCurrency(stats.totalBudget)}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <FaMoneyBillWave className="text-green-600 text-2xl" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Upcoming Trips</p>
              <p className="text-3xl font-bold text-gray-800">{stats.upcomingTrips}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <FaCalendarAlt className="text-purple-600 text-2xl" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
          className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-yellow-500"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Days</p>
              <p className="text-3xl font-bold text-gray-800">{stats.totalDays}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <FaGlobeAmericas className="text-yellow-600 text-2xl" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="mb-8"
      >
        <div className="bg-gradient-to-r from-primary-600 to-blue-600 rounded-2xl p-8 text-white">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Ready for a new adventure?</h2>
              <p className="text-primary-100">
                Create your next trip with AI-powered planning
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/plan-trip"
                className="px-8 py-3 bg-white text-primary-700 font-bold rounded-lg hover:bg-primary-50 transform hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2"
              >
                <FaPlus />
                <span>Plan New Trip</span>
              </Link>
              <Link
                to="/my-trips"
                className="px-8 py-3 bg-transparent border-2 border-white text-white font-bold rounded-lg hover:bg-white hover:text-primary-700 transform hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2"
              >
                <FaMapMarkedAlt />
                <span>View All Trips</span>
              </Link>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Recent Trips & Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Trips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="lg:col-span-2"
        >
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">Recent Trips</h2>
              <Link
                to="/my-trips"
                className="text-primary-600 hover:text-primary-700 font-medium"
              >
                View All →
              </Link>
            </div>

            {recentTrips.length > 0 ? (
              <div className="space-y-4">
                {recentTrips.map((trip, index) => (
                  <div
                    key={trip._id}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition duration-200"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-bold text-gray-800">
                          {trip.source} → {trip.destination}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                        </p>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="font-medium text-gray-800">
                            {formatCurrency(trip.budget)}
                          </p>
                          <p className="text-sm text-gray-600">{trip.days} days</p>
                        </div>
                        <Link
                          to={`/trip/${trip._id}`}
                          className="px-4 py-2 bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 transition duration-200"
                        >
                          View
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FaRoute className="text-gray-400 text-2xl" />
                </div>
                <h3 className="text-lg font-semibold text-gray-700 mb-2">
                  No Trips Yet
                </h3>
                <p className="text-gray-600 mb-4">
                  Start planning your first trip!
                </p>
                <Link
                  to="/plan-trip"
                  className="btn-primary inline-flex items-center space-x-2"
                >
                  <FaPlus />
                  <span>Create First Trip</span>
                </Link>
              </div>
            )}
          </div>
        </motion.div>

        {/* Analytics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="lg:col-span-1"
        >
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <FaChartLine className="text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-800">Trip Analytics</h2>
            </div>

            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Average Trip Duration</span>
                  <span>
                    {stats.totalTrips > 0 
                      ? (stats.totalDays / stats.totalTrips).toFixed(1) 
                      : 0} days
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: '60%' }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Average Budget per Trip</span>
                  <span>
                    {stats.totalTrips > 0 
                      ? formatCurrency(stats.totalBudget / stats.totalTrips)
                      : formatCurrency(0)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{ width: '75%' }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Trip Planning Rate</span>
                  <span>{stats.totalTrips} total</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-purple-600 h-2 rounded-full"
                    style={{ width: `${Math.min(stats.totalTrips * 20, 100)}%` }}
                  ></div>
                </div>
              </div>

              {/* Popular Destinations */}
              <div className="pt-4 border-t">
                <h3 className="font-medium text-gray-700 mb-3">Popular Destinations</h3>
                <div className="space-y-3">
                  {trips.slice(0, 3).map((trip, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                          <FaHotel className="text-primary-600 text-sm" />
                        </div>
                        <span className="text-sm text-gray-600">{trip.destination}</span>
                      </div>
                      <span className="text-sm font-medium text-gray-800">
                        {trip.days}d
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;