import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { 
  FaMapMarkerAlt, 
  FaCalendarAlt, 
  FaMoneyBillWave,
  FaUsers,
  FaLightbulb,
  FaPaperPlane
} from 'react-icons/fa';
import { tripService } from '../../services/tripService';
import { validateTripForm } from '../../utils/validators';
import { formatDate } from '../../utils/formatters';

const TripForm = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    source: '',
    destination: '',
    startDate: '',
    endDate: '',
    days: 1,
    budget: 1000,
    members: 1,
    preferences: ''
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    
    const newValue = type === 'number' ? parseFloat(value) || 0 : value;
    
    setFormData(prev => ({
      ...prev,
      [name]: newValue
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    // Calculate days if dates are changed
    if ((name === 'startDate' || name === 'endDate') && formData.startDate && formData.endDate) {
      const start = new Date(name === 'startDate' ? value : formData.startDate);
      const end = new Date(name === 'endDate' ? value : formData.endDate);
      if (start && end && end > start) {
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        setFormData(prev => ({
          ...prev,
          days: diffDays
        }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validation = validateTripForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      toast.error('Please fix the errors in the form');
      return;
    }

    setIsLoading(true);
    try {
      const response = await tripService.createTrip(formData);
      toast.success('Trip created successfully!');
      navigate(`/trip/${response.trip._id}`);
    } catch (error) {
      console.error('Error creating trip:', error);
      toast.error(error.response?.data?.error || 'Failed to create trip');
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate end date minimum
  const getMinEndDate = () => {
    if (!formData.startDate) return '';
    const date = new Date(formData.startDate);
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-4xl mx-auto"
    >
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Plan Your Next Adventure
          </h1>
          <p className="text-gray-600">
            Fill in your trip details and let AI create the perfect itinerary
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Location Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Source */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center space-x-2">
                  <FaMapMarkerAlt className="text-primary-600" />
                  <span>Starting Location</span>
                </div>
              </label>
              <input
                type="text"
                name="source"
                value={formData.source}
                onChange={handleChange}
                placeholder="e.g., New York, USA"
                className={`input-field ${errors.source ? 'border-red-300 focus:ring-red-500' : ''}`}
              />
              {errors.source && (
                <p className="mt-1 text-sm text-red-600">{errors.source}</p>
              )}
            </div>

            {/* Destination */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center space-x-2">
                  <FaMapMarkerAlt className="text-primary-600" />
                  <span>Destination</span>
                </div>
              </label>
              <input
                type="text"
                name="destination"
                value={formData.destination}
                onChange={handleChange}
                placeholder="e.g., Paris, France"
                className={`input-field ${errors.destination ? 'border-red-300 focus:ring-red-500' : ''}`}
              />
              {errors.destination && (
                <p className="mt-1 text-sm text-red-600">{errors.destination}</p>
              )}
            </div>
          </div>

          {/* Dates Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Start Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center space-x-2">
                  <FaCalendarAlt className="text-primary-600" />
                  <span>Start Date</span>
                </div>
              </label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                min={new Date().toISOString().split('T')[0]}
                className={`input-field ${errors.startDate ? 'border-red-300 focus:ring-red-500' : ''}`}
              />
              {errors.startDate && (
                <p className="mt-1 text-sm text-red-600">{errors.startDate}</p>
              )}
            </div>

            {/* End Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center space-x-2">
                  <FaCalendarAlt className="text-primary-600" />
                  <span>End Date</span>
                </div>
              </label>
              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                min={getMinEndDate()}
                className={`input-field ${errors.endDate ? 'border-red-300 focus:ring-red-500' : ''}`}
              />
              {errors.endDate && (
                <p className="mt-1 text-sm text-red-600">{errors.endDate}</p>
              )}
            </div>

            {/* Days */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center space-x-2">
                  <FaCalendarAlt className="text-primary-600" />
                  <span>Number of Days</span>
                </div>
              </label>
              <input
                type="number"
                name="days"
                value={formData.days}
                onChange={handleChange}
                min="1"
                max="365"
                className={`input-field ${errors.days ? 'border-red-300 focus:ring-red-500' : ''}`}
              />
              {errors.days && (
                <p className="mt-1 text-sm text-red-600">{errors.days}</p>
              )}
              {formData.startDate && formData.endDate && (
                <p className="mt-1 text-sm text-gray-500">
                  Calculated from selected dates
                </p>
              )}
            </div>
          </div>

          {/* Budget and Members Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Budget */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center space-x-2">
                  <FaMoneyBillWave className="text-primary-600" />
                  <span>Total Budget (USD)</span>
                </div>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                  $
                </span>
                <input
                  type="number"
                  name="budget"
                  value={formData.budget}
                  onChange={handleChange}
                  min="0"
                  step="100"
                  className={`input-field pl-8 ${errors.budget ? 'border-red-300 focus:ring-red-500' : ''}`}
                />
              </div>
              {errors.budget && (
                <p className="mt-1 text-sm text-red-600">{errors.budget}</p>
              )}
              <p className="mt-1 text-sm text-gray-500">
                Estimated per person: ${(formData.budget / formData.members).toFixed(0)}
              </p>
            </div>

            {/* Members */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center space-x-2">
                  <FaUsers className="text-primary-600" />
                  <span>Number of Travelers</span>
                </div>
              </label>
              <input
                type="number"
                name="members"
                value={formData.members}
                onChange={handleChange}
                min="1"
                max="20"
                className={`input-field ${errors.members ? 'border-red-300 focus:ring-red-500' : ''}`}
              />
              {errors.members && (
                <p className="mt-1 text-sm text-red-600">{errors.members}</p>
              )}
            </div>
          </div>

          {/* Preferences */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <div className="flex items-center space-x-2">
                <FaLightbulb className="text-primary-600" />
                <span>Travel Preferences (Optional)</span>
              </div>
            </label>
            <textarea
              name="preferences"
              value={formData.preferences}
              onChange={handleChange}
              rows="3"
              placeholder="e.g., Interested in historical sites, prefer luxury hotels, vegetarian food..."
              className="input-field"
            />
            <p className="mt-1 text-sm text-gray-500">
              Help AI understand your preferences for better itinerary suggestions
            </p>
          </div>

          {/* Trip Summary */}
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Trip Summary
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-600">From</p>
                <p className="font-medium text-gray-800">{formData.source || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">To</p>
                <p className="font-medium text-gray-800">{formData.destination || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Duration</p>
                <p className="font-medium text-gray-800">{formData.days} days</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Budget per person</p>
                <p className="font-medium text-gray-800">
                  ${(formData.budget / formData.members).toFixed(0)}
                </p>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-center pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary px-12 py-4 text-lg flex items-center space-x-3"
            >
              {isLoading ? (
                <>
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Creating Your Itinerary...</span>
                </>
              ) : (
                <>
                  <FaPaperPlane />
                  <span>Generate AI Itinerary</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default TripForm;