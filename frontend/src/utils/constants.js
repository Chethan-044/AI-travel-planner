export const MAP_TILE_URL = process.env.REACT_APP_MAP_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

export const MAP_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

export const DEFAULT_MAP_CENTER = [20, 0];
export const DEFAULT_ZOOM_LEVEL = 2;

export const PRICE_RANGES = {
  '$': 'Budget',
  '$$': 'Moderate',
  '$$$': 'Expensive',
  '$$$$': 'Luxury'
};

export const PLACE_TYPES = {
  museum: 'Museum',
  park: 'Park',
  restaurant: 'Restaurant',
  monument: 'Monument',
  beach: 'Beach',
  shopping: 'Shopping',
  entertainment: 'Entertainment',
  historical: 'Historical Site',
  religious: 'Religious Site',
  nature: 'Nature'
};

export const ACTIVITY_TIMES = [
  '06:00 AM', '07:00 AM', '08:00 AM', '09:00 AM', '10:00 AM',
  '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM',
  '04:00 PM', '05:00 PM', '06:00 PM', '07:00 PM', '08:00 PM'
];