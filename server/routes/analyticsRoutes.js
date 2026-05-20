const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getSummary,
  getMonthlyData,
  getCategoryData,
  getAiInsights,
} = require('../controllers/analyticsController');

router.use(protect);

router.get('/summary', getSummary);
router.get('/monthly', getMonthlyData);
router.get('/categories', getCategoryData);
router.get('/insights', getAiInsights);

module.exports = router;
