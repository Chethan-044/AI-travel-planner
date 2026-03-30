import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FaClock, FaMapMarkerAlt, FaUtensils, FaHotel,
  FaMonument, FaShoppingBag, FaHiking, FaSwimmingPool,
  FaCamera, FaMusic, FaDollarSign, FaLightbulb,
  FaChevronDown, FaChevronUp, FaStopwatch
} from 'react-icons/fa';

const CATEGORIES = {
  dining:        { icon: <FaUtensils />,    color: 'text-green-600',   bg: 'bg-green-50',   badge: 'bg-green-100 text-green-800',    label: 'Dining' },
  accommodation: { icon: <FaHotel />,       color: 'text-blue-600',    bg: 'bg-blue-50',    badge: 'bg-blue-100 text-blue-800',      label: 'Stay' },
  culture:       { icon: <FaMonument />,    color: 'text-purple-600',  bg: 'bg-purple-50',  badge: 'bg-purple-100 text-purple-800',  label: 'Culture' },
  shopping:      { icon: <FaShoppingBag />, color: 'text-yellow-600',  bg: 'bg-yellow-50',  badge: 'bg-yellow-100 text-yellow-800',  label: 'Shopping' },
  nature:        { icon: <FaHiking />,      color: 'text-emerald-600', bg: 'bg-emerald-50', badge: 'bg-emerald-100 text-emerald-800', label: 'Nature' },
  leisure:       { icon: <FaSwimmingPool />,color: 'text-cyan-600',    bg: 'bg-cyan-50',    badge: 'bg-cyan-100 text-cyan-800',      label: 'Leisure' },
  photo:         { icon: <FaCamera />,      color: 'text-pink-600',    bg: 'bg-pink-50',    badge: 'bg-pink-100 text-pink-800',      label: 'Photo Spot' },
  entertainment: { icon: <FaMusic />,       color: 'text-orange-600',  bg: 'bg-orange-50',  badge: 'bg-orange-100 text-orange-800',  label: 'Entertainment' },
  sightseeing:   { icon: <FaMapMarkerAlt />,color: 'text-indigo-600',  bg: 'bg-indigo-50',  badge: 'bg-indigo-100 text-indigo-800',  label: 'Sightseeing' },
};

const inferCategory = (activity) => {
  if (activity.category && CATEGORIES[activity.category]) return CATEGORIES[activity.category];
  const text = `${activity.title || ''} ${activity.description || ''}`.toLowerCase();
  if (/breakfast|lunch|dinner|eat|restaurant|food|cafe|cuisine|meal/.test(text))  return CATEGORIES.dining;
  if (/hotel|check.?in|check.?out|resort|stay/.test(text))                        return CATEGORIES.accommodation;
  if (/museum|monument|historic|temple|church|palace|heritage|fort/.test(text))   return CATEGORIES.culture;
  if (/shop|market|mall|souvenir|bazaar|store/.test(text))                        return CATEGORIES.shopping;
  if (/hik|trek|nature|forest|mountain|waterfall|wildlife/.test(text))            return CATEGORIES.nature;
  if (/beach|pool|swim|spa|relax/.test(text))                                     return CATEGORIES.leisure;
  if (/photo|viewpoint|sunset|sunrise|panorama|lookout/.test(text))               return CATEGORIES.photo;
  if (/show|concert|nightlife|bar|theater|festival/.test(text))                   return CATEGORIES.entertainment;
  return CATEGORIES.sightseeing;
};

const ItineraryCard = ({ activity, index }) => {
  const [expanded, setExpanded] = useState(false);
  const cat = inferCategory(activity);
  const hasTips = activity.tips && activity.tips.trim().length > 0;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activity.location)}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.07 }}
      className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300"
    >
      <div className="flex items-stretch">
        {/* Left accent bar */}
        <div className={`w-1.5 flex-shrink-0 ${cat.bg}`} />

        <div className="flex-1 p-4">
          <div className="flex items-start gap-3">

            {/* Time + Icon column */}
            <div className="flex flex-col items-center gap-2 flex-shrink-0">
              <div className="bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                <FaClock className="text-gray-400 text-xs" />
                <span className="font-bold text-gray-700 text-xs whitespace-nowrap">
                  {activity.time}
                </span>
              </div>
              <div className={`w-9 h-9 ${cat.bg} rounded-lg flex items-center justify-center text-sm ${cat.color}`}>
                {cat.icon}
              </div>
            </div>

            {/* Main content */}
            <div className="flex-1 min-w-0">

              {/* Title + Badge */}
              <div className="flex items-start justify-between gap-2 mb-1">
                <h4 className="font-bold text-gray-800 text-sm leading-snug">
                  {activity.title || activity.description?.split('.')[0]}
                </h4>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${cat.badge}`}>
                  {cat.label}
                </span>
              </div>

              {/* Location — Google Maps link */}
              <div className="mb-2">
                <a
                
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs hover:underline"
                >
                  <FaMapMarkerAlt className="text-xs flex-shrink-0" />
                  <span className="truncate">{activity.location}</span>
                </a>
              </div>

              {/* Description */}
              <p className="text-gray-600 text-sm leading-relaxed mb-3">
                {activity.description}
              </p>

              {/* Meta pills */}
              <div className="flex flex-wrap gap-2 mb-2">
                {activity.estimatedCost && activity.estimatedCost !== 'Varies' && (
                  <span className="inline-flex items-center gap-1 text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full border border-green-100">
                    <FaDollarSign className="text-green-500 text-xs" />
                    {activity.estimatedCost}
                  </span>
                )}
                {activity.duration && (
                  <span className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full border border-blue-100">
                    <FaStopwatch className="text-blue-500 text-xs" />
                    {activity.duration}
                  </span>
                )}
              </div>

              {/* Insider tip toggle */}
              {hasTips && (
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="flex items-center gap-1 text-xs text-amber-600 hover:text-amber-800 font-medium mt-1"
                >
                  <FaLightbulb className="text-amber-500" />
                  Insider Tip
                  {expanded
                    ? <FaChevronUp className="text-xs" />
                    : <FaChevronDown className="text-xs" />
                  }
                </button>
              )}

              {expanded && hasTips && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-2 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 text-xs text-amber-800"
                >
                  💡 {activity.tips}
                </motion.div>
              )}

            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ItineraryCard;