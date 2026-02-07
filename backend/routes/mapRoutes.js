const express = require('express');
const router = express.Router();
const mapController = require('../controllers/mapController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/geocode', authMiddleware, mapController.geocodeLocation);
router.get('/route', authMiddleware, mapController.getRoute);

module.exports = router;