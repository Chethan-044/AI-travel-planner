import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { 
  FaMapMarkerAlt, 
  FaCalendarAlt, 
  FaMoneyBillWave,
  FaUsers,
  FaEye,
  FaTrash,
  FaRoute,
  FaPlus
} from 'react-icons/fa';
import { tripService } from '../../services/tripService';
import { formatDate, formatCurrency, calculateTripDuration } from '../../utils/formatters';

const TripList = () => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      setLoading(true);
      const response = await tripService.getUserTrips();
      setTrips(response.trips || []);
    } catch (error) {
      console.error('Error fetching trips:', error);
      toast.error('Failed to load trips');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (tripId) => {
    if (!window.confirm('Are you sure you want to delete this trip?')) {
      return;
    }

    try {
      setDeletingId(tripId);
      await tripService.deleteTrip(tripId);
      setTrips(trips.filter(trip => trip._id !== tripId));
      toast.success('Trip deleted successfully');
    } catch (error) {
      console.error('Error deleting trip:', error);
      toast.error('Failed to delete trip');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Loading your trips...</p>
        </div>
      </div>
    );
  }

  if (trips.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12"
      >
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <FaRoute className="text-4xl text-gray-400" />
        </div>
        <h3 className="text-2xl font-bold text-gray-700 mb-3">
          No Trips Yet
        </h3>
        <p className="text-gray-600 mb-8 max-w-md mx-auto">
          Start planning your first adventure! Create a trip to get AI-generated itineraries and interactive maps.
        </p>
        <Link
          to="/plan-trip"
          className="btn-primary inline-flex items-center space-x-2"
        >
          <FaPlus />
          <span>Plan Your First Trip</span>
        </Link>
      </motion.div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">My Trips</h1>
          <p className="text-gray-600">Manage and view all your planned trips</p>
        </div>
        <Link
          to="/plan-trip"
          className="btn-primary flex items-center space-x-2"
        >
          <FaPlus />
          <span>New Trip</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {trips.map((trip, index) => (
          <motion.div
            key={trip._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            whileHover={{ y: -5 }}
            className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
          >
            <div className="p-6">
              {/* Trip Header */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-1">
                    {trip.source} → {trip.destination}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Created {formatDate(trip.createdAt)}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <Link
                    to={`/trip/${trip._id}`}
                    className="p-2 bg-primary-50 text-primary-600 rounded-lg hover:bg-primary-100 transition duration-200"
                    title="View Details"
                  >
                    <FaEye />
                  </Link>
                  <button
                    onClick={() => handleDelete(trip._id)}
                    disabled={deletingId === trip._id}
                    className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition duration-200 disabled:opacity-50"
                    title="Delete Trip"
                  >
                    {deletingId === trip._id ? (
                      <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <FaTrash />
                    )}
                  </button>
                </div>
              </div>

              {/* Trip Details Grid */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                    <FaCalendarAlt className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Dates</p>
                    <p className="font-medium text-gray-800">
                      {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                    <FaMoneyBillWave className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Budget</p>
                    <p className="font-medium text-gray-800">
                      {formatCurrency(trip.budget)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                    <FaUsers className="text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Travelers</p>
                    <p className="font-medium text-gray-800">
                      {trip.members} {trip.members === 1 ? 'person' : 'people'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-yellow-50 rounded-lg flex items-center justify-center">
                    <FaRoute className="text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Duration</p>
                    <p className="font-medium text-gray-800">
                      {trip.days} days
                    </p>
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Trip Progress</span>
                  <span>
                    {calculateTripDuration(trip.startDate, trip.endDate)} days total
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        (calculateTripDuration(new Date(), trip.endDate) / 
                         calculateTripDuration(trip.startDate, trip.endDate)) * 100,
                        100
                      )}%`
                    }}
                  ></div>
                </div>
              </div>

              {/* Action Button */}
              <Link
                to={`/trip/${trip._id}`}
                className="block w-full text-center py-3 bg-primary-50 text-primary-700 font-medium rounded-lg hover:bg-primary-100 transition duration-200"
              >
                View Full Itinerary & Map
              </Link>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Stats Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="mt-12 bg-gradient-to-r from-primary-50 to-blue-50 rounded-xl p-6 border border-primary-100"
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-600 mb-2">
              {trips.length}
            </div>
            <p className="text-gray-600">Total Trips</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">
              ${trips.reduce((sum, trip) => sum + trip.budget, 0).toLocaleString()}
            </div>
            <p className="text-gray-600">Total Budget</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">
              {trips.reduce((sum, trip) => sum + trip.days, 0)}
            </div>
            <p className="text-gray-600">Total Days</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-600 mb-2">
              {trips.reduce((sum, trip) => sum + trip.members, 0)}
            </div>
            <p className="text-gray-600">Total Travelers</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default TripList;