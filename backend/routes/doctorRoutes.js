const router = require('express').Router();
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const {
  getDoctors,
  getMyDoctorProfile,
  updateMyAvailability,
  toggleAvailability
} = require('../controllers/doctorController');
router.get('/', getDoctors);
router.get('/me', authGuard, authorize('doctor'), getMyDoctorProfile);
router.patch('/me/availability', authGuard, authorize('doctor'), updateMyAvailability);
router.patch('/:id', authGuard, authorize('doctor'), toggleAvailability);
module.exports = router;
