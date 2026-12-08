const mongoose = require('mongoose');
const { TIME_SLOTS, VISIT_TYPES } = require('../constants/appointment');

const schema = new mongoose.Schema({
  appointmentNo: { type: String, required: true, unique: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: { type: Date, required: true },
  timeSlot: { type: String, enum: TIME_SLOTS, required: true },
  visitType: { type: String, enum: VISIT_TYPES, default: 'in-person' },
  status: { type: String, enum: ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'], default: 'booked' },
  fee: { type: Number, required: true, min: 0 }
}, { timestamps: true });

schema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['booked', 'checked-in', 'in-consultation', 'completed'] }
    }
  }
);
schema.index({ patientId: 1, date: -1 });

module.exports = mongoose.model('Appointment', schema);
