const mongoose = require('mongoose');
const { TIME_SLOTS, VISIT_TYPES } = require('../constants/appointment');

function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;
  const errors = [];
  if (!doctorId || !mongoose.isValidObjectId(doctorId)) errors.push('doctorId must be a valid MongoDB ObjectId.');
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    errors.push('date must use YYYY-MM-DD format.');
  } else {
    const parsedDate = new Date(`${date}T00:00:00.000Z`);
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
      errors.push('date must be a valid calendar date.');
    } else {
      const today = new Date();
      const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
      if (parsedDate.getTime() < todayUtc) errors.push('Appointment date cannot be in the past.');
    }
  }
  if (!TIME_SLOTS.includes(timeSlot)) errors.push('timeSlot is not an allowed time slot.');
  if (visitType !== undefined && !VISIT_TYPES.includes(visitType)) {
    errors.push('visitType must be either in-person or video.');
  }
  if (errors.length) return res.status(400).json({ success: false, message: errors.join(' ') });
  next();
}
module.exports = validateAppointment;
