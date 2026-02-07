import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { 
  FaArrowLeft,
  FaCalendarAlt,
  FaMoneyBillWave,
  FaUsers,
  FaMapMarkerAlt,
  FaRoute,
  FaPrint,
  FaShareAlt,
  FaDownload
} from 'react-icons/fa';
import { tripService } from '../../services/tripService';
import { formatDate, formatCurrency } from '../../utils/formatters';
import ItineraryCard from './ItineraryCard';
import HotelCard from './HotelCard';
import RouteMap from '../maps/RouteMap';

const TripDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [itinerary, setItinerary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeDay, setActiveDay] = useState(1);

  useEffect(() => {
    fetchTripDetails();
  }, [id]);

  const fetchTripDetails = async () => {
    try {
      setLoading(true);
      const response = await tripService.getTripDetails(id);
      setTrip(response.trip);
      setItinerary(response.itinerary || []);
    } catch (error) {
      console.error('Error fetching trip details:', error);
      toast.error('Failed to load trip details');
      navigate('/my-trips');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    const shareData = {
      title: `My Trip: ${trip.source} to ${trip.destination}`,
      text: `Check out my trip plan from ${trip.source} to ${trip.destination} created with Smart Trip Planner!`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Link copied to clipboard!');
      }
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Loading trip details...</p>
        </div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="text-center py-12">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <FaRoute className="text-4xl text-gray-400" />
        </div>
        <h3 className="text-2xl font-bold text-gray-700 mb-3">
          Trip Not Found
        </h3>
        <p className="text-gray-600 mb-8">
          The trip you're looking for doesn't exist or has been deleted.
        </p>
        <button
          onClick={() => navigate('/my-trips')}
          className="btn-primary inline-flex items-center space-x-2"
        >
          <FaArrowLeft />
          <span>Back to My Trips</span>
        </button>
      </div>
    );
  }

  const currentDayItinerary = itinerary.find(item => item.day === activeDay) || {};

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="max-w-7xl mx-auto"
    >
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/my-trips')}
          className="inline-flex items-center space-x-2 text-primary-600 hover:text-primary-700 mb-4"
        >
          <FaArrowLeft />
          <span>Back to My Trips</span>
        </button>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                {trip.source} → {trip.destination}
              </h1>
              <p className="text-gray-600">
                Created on {formatDate(trip.createdAt)}
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handlePrint}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition duration-200 flex items-center space-x-2"
              >
                <FaPrint />
                <span>Print</span>
              </button>
              <button
                onClick={handleShare}
                className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition duration-200 flex items-center space-x-2"
              >
                <FaShareAlt />
                <span>Share</span>
              </button>
              <button
                onClick={handlePrint}
                className="px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition duration-200 flex items-center space-x-2"
              >
                <FaDownload />
                <span>Export</span>
              </button>
            </div>
          </div>

          {/* Trip Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FaCalendarAlt className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Travel Dates</p>
                  <p className="font-medium text-gray-800">
                    {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <FaMoneyBillWave className="text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Budget</p>
                  <p className="font-medium text-gray-800">
                    {formatCurrency(trip.budget)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-purple-50 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <FaUsers className="text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Travelers</p>
                  <p className="font-medium text-gray-800">
                    {trip.members} {trip.members === 1 ? 'person' : 'people'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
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
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Days Navigation */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-lg p-6 sticky top-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Itinerary Days
            </h2>
            <div className="space-y-2">
              {Array.from({ length: trip.days }, (_, i) => i + 1).map((day) => {
                const dayItinerary = itinerary.find(item => item.day === day);
                return (
                  <button
                    key={day}
                    onClick={() => setActiveDay(day)}
                    className={`w-full text-left p-4 rounded-lg transition duration-200 ${
                      activeDay === day
                        ? 'bg-primary-50 border border-primary-200'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="flex items-center space-x-2">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            activeDay === day
                              ? 'bg-primary-600 text-white'
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            {day}
                          </div>
                          <span className="font-medium">Day {day}</span>
                        </div>
                        {dayItinerary?.date && (
                          <p className="text-sm text-gray-500 mt-1">
                            {formatDate(dayItinerary.date)}
                          </p>
                        )}
                      </div>
                      {dayItinerary?.activities?.length > 0 && (
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                          {dayItinerary.activities.length} activities
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Map Section */}
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Route Map
              </h3>
              <div className="h-64 rounded-lg overflow-hidden">
                <RouteMap
                  source={trip.source}
                  destination={trip.destination}
                  sourceCoords={trip.sourceCoords}
                  destinationCoords={trip.destinationCoords}
                />
              </div>
              <div className="mt-4 flex items-center justify-center space-x-4 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span>Start: {trip.source}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span>End: {trip.destination}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Day Details */}
        <div className="lg:col-span-2">
          {/* Current Day Header */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  Day {activeDay}: {currentDayItinerary?.date ? formatDate(currentDayItinerary.date) : ''}
                </h2>
                <p className="text-gray-600">
                  {currentDayItinerary?.notes || 'Plan your activities for the day'}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <FaMapMarkerAlt className="text-primary-600" />
                <span className="text-sm text-gray-600">
                  {activeDay === 1 ? trip.source : trip.destination}
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-8">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Trip Progress</span>
                <span>Day {activeDay} of {trip.days}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(activeDay / trip.days) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Activities */}
          {currentDayItinerary?.activities?.length > 0 ? (
            <div className="mb-8">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                Daily Activities
              </h3>
              <div className="space-y-4">
                {currentDayItinerary.activities.map((activity, index) => (
                  <ItineraryCard
                    key={index}
                    activity={activity}
                    index={index}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FaCalendarAlt className="text-yellow-600 text-2xl" />
                </div>
                <h3 className="text-xl font-bold text-yellow-800 mb-2">
                  No Activities Planned
                </h3>
                <p className="text-yellow-700">
                  AI is generating activities for this day. Check back soon or add your own activities.
                </p>
              </div>
            </div>
          )}

          {/* Hotel Suggestion */}
          {currentDayItinerary?.hotelSuggestion && (
            <div className="mb-8">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                Hotel Suggestion
              </h3>
              <HotelCard hotel={currentDayItinerary.hotelSuggestion} />
            </div>
          )}

          {/* Nearby Places */}
         
        </div>
      </div>
    </motion.div>
  );
};

export default TripDetails;