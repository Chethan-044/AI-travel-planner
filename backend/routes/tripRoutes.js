const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const tripController = require('../controllers/tripController');
const authMiddleware = require('../middleware/authMiddleware');

// Validation rules
const tripValidation = [
  body('source').notEmpty().withMessage('Source location is required'),
  body('destination').notEmpty().withMessage('Destination is required'),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('endDate').isISO8601().withMessage('Valid end date is required'),
  body('days').isInt({ min: 1 }).withMessage('Days must be at least 1'),
  body('budget').isFloat({ min: 0 }).withMessage('Budget must be a positive number'),
  body('members').isInt({ min: 1 }).withMessage('Members must be at least 1')
];

// Routes
router.post('/', authMiddleware, tripValidation, tripController.createTrip);
router.get('/', authMiddleware, tripController.getUserTrips);
router.get('/:id', authMiddleware, tripController.getTripDetails);
router.delete('/:id', authMiddleware, tripController.deleteTrip);

module.exports = router;